/**
 * The one place that loads ViroReact.
 *
 * `@reactvision/react-viro` is a native module with no JavaScript fallback. Its
 * JS layer reaches for `NativeModules.VRTMaterialManager` as soon as it is
 * evaluated, and a build without the Viro binaries (Expo Go, a web preview)
 * answers with `undefined`. A static import therefore breaks every screen that
 * happens to pull the AR code in, Settings included, even though Settings only
 * wants to say that AR is unavailable.
 *
 * So the module is imported at use, inside a `try`/`catch`, and the native
 * modules it needs are checked before anything is rendered. A build without
 * them comes back as an explicit "unavailable" result with a readable reason
 * instead of an exception.
 */
import { NativeModules, TurboModuleRegistry } from 'react-native';
import type * as ViroReact from '@reactvision/react-viro';

// Metro and Jest both provide `require`; the app never runs on a bundler that
// does not. It is used instead of a dynamic `import()` so the load stays
// synchronous and the failure is caught at the call, not in a promise.
declare const require: (id: string) => unknown;

export type ViroModule = typeof ViroReact;

export type ViroModuleLoad =
  | { status: 'ready'; module: ViroModule }
  | { status: 'unavailable'; reason: string };

/** The native modules the AR stage and its materials cannot work without. */
const REQUIRED_NATIVE_MODULES = ['VRTMaterialManager', 'VRTARSceneNavigator'] as const;

function isNativeModuleRegistered(name: string): boolean {
  if (NativeModules[name]) {
    return true;
  }
  // The New Architecture registers them as TurboModules instead.
  return Boolean(TurboModuleRegistry.get(name));
}

/** Names of the Viro native modules this build does not have. Empty when it has them. */
export function missingViroNativeModules(): string[] {
  return REQUIRED_NATIVE_MODULES.filter((name) => !isNativeModuleRegistered(name));
}

let cached: ViroModuleLoad | null = null;

/** Turns whatever the import threw into one line a screen can show. */
export function describeViroLoadFailure(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : '';
  const trimmed = message.trim();
  return trimmed.length > 0 ? trimmed : 'The native react-viro module is not part of this build.';
}

/**
 * Requires ViroReact once, on demand, and remembers the outcome. A build without
 * the native modules is remembered as unavailable: they cannot appear mid-session.
 */
export function loadViroModule(): ViroModuleLoad {
  if (cached) {
    return cached;
  }

  try {
    const module = require('@reactvision/react-viro') as ViroModule;
    const missing = missingViroNativeModules();
    cached =
      missing.length === 0
        ? { status: 'ready', module }
        : { status: 'unavailable', reason: `${missing.join(', ')} is not registered in this build.` };
  } catch (error) {
    cached = { status: 'unavailable', reason: describeViroLoadFailure(error) };
  }

  return cached;
}

/** Forgets the cached outcome. Tests only; the app loads ViroReact once. */
export function resetViroModuleCache(): void {
  cached = null;
}

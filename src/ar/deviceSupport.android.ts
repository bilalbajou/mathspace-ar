import type { ARSupport } from './types';
import { AR_UNAVAILABLE_DETAIL } from './status';
import { loadViroModule } from './viroModule';

/**
 * Asks ARCore whether this phone can run an AR session.
 *
 * ViroReact is loaded here, at use, never at import time: in a build without the
 * native module (Expo Go, a web preview) the loader reports the build as
 * unavailable instead of throwing and taking the screen down with it.
 */
export async function checkARSupport(): Promise<ARSupport> {
  const viro = loadViroModule();
  if (viro.status === 'unavailable') {
    return { status: 'unavailable', detail: AR_UNAVAILABLE_DETAIL, reason: viro.reason };
  }

  try {
    const { isARSupported } = await viro.module.isARSupportedOnDevice();
    return isARSupported
      ? { status: 'supported', detail: 'ARCore is available on this device.' }
      : { status: 'unsupported-device', detail: 'This phone does not support ARCore.' };
  } catch (error) {
    return {
      status: 'unsupported-device',
      detail: 'AR support could not be checked on this build.',
      reason: error instanceof Error ? error.message : undefined,
    };
  }
}

import { isARSupportedOnDevice } from '@reactvision/react-viro';
import type { ARSupport } from './types';

/** Asks ARCore whether this phone can run an AR session. */
export async function checkARSupport(): Promise<ARSupport> {
  try {
    const { isARSupported } = await isARSupportedOnDevice();
    return isARSupported
      ? { status: 'supported', detail: 'ARCore is available on this device.' }
      : { status: 'unsupported-device', detail: 'This phone does not support ARCore.' };
  } catch {
    return {
      status: 'unsupported-device',
      detail: 'AR support could not be checked on this build.',
    };
  }
}

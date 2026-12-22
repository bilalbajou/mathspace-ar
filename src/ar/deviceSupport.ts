import { Platform } from 'react-native';
import type { ARSupport } from './types';

/**
 * The default check, used everywhere except Android. The Android build replaces
 * this file with deviceSupport.android.ts, which asks ARCore directly.
 */
export async function checkARSupport(): Promise<ARSupport> {
  if (Platform.OS === 'android') {
    return {
      status: 'unsupported-device',
      detail: 'AR support could not be verified on this build.',
    };
  }
  return {
    status: 'android-only',
    detail: 'Augmented reality runs on Android phones with ARCore. Here you get the 3D preview.',
  };
}

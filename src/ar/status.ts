import type { ARSupportStatus } from './types';

/** Short labels for the AR status tag. Sentences live in `detail`. */
export const AR_STATUS_LABELS: Record<ARSupportStatus, string> = {
  checking: 'Checking',
  supported: 'Available',
  'unsupported-device': 'Not on this phone',
  'android-only': 'Android only',
  unavailable: 'Not in this build',
};

/**
 * What a student sees when the native ViroReact module is not in the build,
 * which is the case in Expo Go and in the web preview.
 */
export const AR_UNAVAILABLE_DETAIL =
  'AR needs a development build that includes the native react-viro module. Expo Go does not carry it, so AR stays off here; the 3D viewer and every lesson still work.';

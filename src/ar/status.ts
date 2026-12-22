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

/**
 * Turns whatever loading ViroReact threw into one line a screen can show.
 *
 * It lives here, away from the loader, so screens that only report AR status
 * never pull `@reactvision/react-viro` into their bundle: on web that package
 * resolves to a renderer this app does not ship.
 */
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

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { usePreferencesStore } from '../store/preferences';

/**
 * The user's own switch, or the system-wide accessibility setting. Either one
 * turns animation down.
 */
export function useReducedMotion(): boolean {
  const preference = usePreferencesStore((state) => state.reducedMotion);
  const [systemPreference, setSystemPreference] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) {
          setSystemPreference(enabled);
        }
      })
      .catch(() => {
        /* No answer from the platform: the app's own switch still applies. */
      });

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setSystemPreference(enabled);
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return preference || systemPreference;
}

import { useEffect, useState } from 'react';
import { checkARSupport } from '../ar/deviceSupport';
import type { ARSupport } from '../ar/types';
import { describeViroLoadFailure } from '../ar/viroModule';

export interface ARSupportState {
  support: ARSupport;
  checking: boolean;
}

export function useARSupport(): ARSupportState {
  const [state, setState] = useState<ARSupportState>({
    support: { status: 'checking', detail: 'Checking AR support on this device.' },
    checking: true,
  });

  useEffect(() => {
    let active = true;
    checkARSupport()
      .then((support) => {
        if (active) {
          setState({ support, checking: false });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            support: {
              status: 'unavailable',
              detail: 'AR support could not be checked on this build.',
              reason: describeViroLoadFailure(error),
            },
            checking: false,
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}

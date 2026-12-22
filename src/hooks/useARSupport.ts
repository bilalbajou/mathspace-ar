import { useEffect, useState } from 'react';
import { checkARSupport } from '../ar/deviceSupport';
import type { ARSupport } from '../ar/types';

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
      .catch(() => {
        if (active) {
          setState({
            support: { status: 'unsupported-device', detail: 'AR support could not be checked.' },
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

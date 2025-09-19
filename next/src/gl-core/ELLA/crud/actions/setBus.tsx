// /gl-core/ELLA/crud/actions/setBus.tsx
import { TBusEntry } from '../../types';
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { setUbereduxKey } from '../../../cartridges/Uberedux';
import { showFeedback } from '../../../cartridges/System';

export const setBus = (busKey: string, value: Record<string, unknown> | null) =>
  async (dispatch: TUbereduxDispatch, getState: any) => {
    try {
      const state = getState();
      const currentBus = state?.redux?.bus ?? {};

      // START: value === null
      if (value === null) {
        const entry: TBusEntry = {
          lastFetched: Date.now(),
          fetching: true,
          fetched: false,
          error: null,
          data: null,
        };
        return dispatch(setUbereduxKey({
          key: 'bus',
          value: { ...currentBus, [busKey]: entry },
        }));
      }

      // ERROR: API-style error envelope
      const isError =
        value &&
        (value as any).severity === 'error' &&
        typeof (value as any).title === 'string';

      const entry: TBusEntry = isError
        ? {
            lastFetched: Date.now(),
            fetching: false,
            fetched: true,
            error: {
              code: (value as any).code as number | undefined,
              severity: (value as any).severity as string,
              title: (value as any).title as string,
              description: typeof (value as any).description === 'string'
                ? (value as any).description
                : undefined,
            },
            data: null,
          }
        : {
            lastFetched: Date.now(),
            fetching: false,
            fetched: true,
            error: null,
            data: value,
          };

      dispatch(setUbereduxKey({
        key: 'bus',
        value: { ...currentBus, [busKey]: entry },
      }));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      dispatch(showFeedback({
        severity: 'error',
        title: 'setBus fail',
        description: msg,
      }));
    }
  };

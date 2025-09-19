// /src/gl-core/cartridges/System/actions/crashApp.tsx
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { setUbereduxKey } from '../../Uberedux';

/**
 * Crashes the app. Which opens a Dialog
 */
export const crashApp =
  (
    severity: string,
    title: string,
    description?: string
  ) =>
  async (dispatch: TUbereduxDispatch) => {
    try {
      dispatch(
        setUbereduxKey({
          key: 'crash',
          value: { severity, title, description },
        })
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      dispatch(
        setUbereduxKey({
          key: 'error',
          value: msg,
        })
      );
    }
  };

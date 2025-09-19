// ella/next/src/gl-core/cartridges/System/actions/setHelperText.tsx
import { TUbereduxDispatch, TFeedback } from '../../../../gl-core/types';
import { setUbereduxKey } from '../../Uberedux';


/**
 * Updates or creates a setting by key in the Uberedux store.
 * If the key exists, it is updated. If not, it is created.
 * Ensures that critical default keys (like theme) are always present.
 */
export const setHelperText =
  (helperText: TFeedback) =>
  async (dispatch: TUbereduxDispatch, getState: any) => {
    try {
      const state = getState();
      const currentSettings = state?.redux.helperText;
      const updatedHelperText = {
        ...currentSettings,
        ...helperText,
      };
      dispatch(
        setUbereduxKey({
          key: 'helperText',
          value: updatedHelperText,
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

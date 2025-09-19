// /gl-core/ELLA/crud/actions/setAkte.tsx
import { TAkte } from '../../types';
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { setUbereduxKey } from '../../../cartridges/Uberedux';

/**
 * Setter
 *
 * Usage:
 *   dispatch(setAkte("id", "123xyz"))
 */
export const setAkte =
  (key: string, value?: unknown) =>
  async (dispatch: TUbereduxDispatch, getState: any) => {
    try {
      const state = getState();
      const current: TAkte = state?.redux?.crud?.akte || {};

      const akte: TAkte = {
        ...current,
        [key]: value,
      };

      // console.log('akte', akte);
      dispatch(
        setUbereduxKey({
          key: 'crud.akte',
          value: akte,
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

/**
 * Reset Akte (clear back to empty object)
 *
 * Usage:
 *   dispatch(resetAkte())
 */
export const resetAkte =
  () => async (dispatch: TUbereduxDispatch) => {
    dispatch(
      setUbereduxKey({
        key: 'crud.akte',
        value: null,
      })
    );
  };

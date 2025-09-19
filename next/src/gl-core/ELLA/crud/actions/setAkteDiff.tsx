// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/actions/setAkteDiff.tsx
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { setUbereduxKey } from '../../../cartridges/Uberedux';

export const setAkteDiff = (diff: Record<string, any>) =>
  async (dispatch: TUbereduxDispatch) => {
    dispatch(
      setUbereduxKey({
        key: 'crud.akteDiff',
        value: diff,
      })
    );
  };

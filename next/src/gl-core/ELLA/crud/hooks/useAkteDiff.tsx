// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/hooks/useAkteDiff.tsx

import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

/*
    Hook returning the value of useAkteDiff
*/

export function useAkteDiff() {
  return useSelector((state: TRootState) => state.redux.crud.akteDiff);
}

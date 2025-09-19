// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/hooks/useAkte.tsx

import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

/*
    Hook returning the value of akte
*/

export function useAkte() {
  return useSelector((state: TRootState) => state.redux.crud.akte);
}

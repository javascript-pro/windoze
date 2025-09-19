// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/hooks/useCRUD.tsx

import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

/*
    Hook returning the value of CRUD
*/

export function useCRUD() {
  return useSelector((state: TRootState) => state.redux.crud);
}

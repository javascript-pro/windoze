// ella/next/src/gl-core/ELLA/hooks/useSchema.tsx

import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

/*
    Hook returning /ella/ella.accdb schema
*/

export function useSchema() {
  return useSelector((state: TRootState) => state.redux.bus?.schema?.data?.data);
}

// ella/next/src/gl-core/cartridges/System/hooks/useSettings.tsx
/*
    Hook returning settings
*/
import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

export function useSettings(): any {
  return useSelector((state: TRootState) => state.redux.settings);
}
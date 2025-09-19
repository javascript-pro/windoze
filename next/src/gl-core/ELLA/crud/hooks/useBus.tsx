// ella/next/src/gl-core/ELLA/hooks/useBus.tsx
/*
    Hook returning Ella's bus
*/
import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

export function useBus() {
  return useSelector((state: TRootState) => state.redux.bus);
}
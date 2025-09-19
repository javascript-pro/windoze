// ella/next/src/gl-core/cartridges/System/hooks/useCrash.tsx
import { useSelector } from 'react-redux';
import { TRootState } from '../../../types';

export function useCrash() {
  return useSelector((state: TRootState) => state.redux.crash);
}

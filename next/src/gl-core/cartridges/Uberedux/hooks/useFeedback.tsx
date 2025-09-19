// abgeschottet-ki/next.js/src/gl-core/hooks/useFeedback.tsx
/*
    Hook returning the feedback from root slice 
*/
import { useSelector } from 'react-redux';
import { TRootState } from '../';

export function useFeedback() {
  return useSelector((state: TRootState) => state.redux.feedback);
}

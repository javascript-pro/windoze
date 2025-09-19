// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/actions/init.tsx
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { showFeedback } from '../../../cartridges/System';
import { fetchSchema, readAPI } from '../../../ELLA';

/**
 * Initialise Ella's CRUD and fetch schema.
 */
export const init =
  () => async (dispatch: TUbereduxDispatch) => {
    try {
      // console.log('init');
      await dispatch(fetchSchema());
      await dispatch(readAPI('_etiketten'));
      await dispatch(readAPI('Akten'));
      await dispatch(readAPI('Mandanten'));
      await dispatch(readAPI('Versicherer'));
      await dispatch(readAPI('Schadenpositionen'));
      await dispatch(readAPI('Schadentyp'));
      await dispatch(readAPI('Zahlungen'));
      // await dispatch(readAPI('Beteiligte'));
      // await dispatch(readAPI('Polizei'));
      // await dispatch(readAPI('Sachverstaendige'));
      // await dispatch(readAPI('Staatsanwaltschaften'));
      // 
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      dispatch(showFeedback({
        severity: 'error',
        title: 'init fail',
        description: msg,
      }));
    }
  };

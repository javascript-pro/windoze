// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/actions/fetchSchema.tsx
import { showFeedback, crashApp } from '../../../cartridges/System';
import { TUbereduxDispatch } from '../../../cartridges/Uberedux';
import { setBus } from '../../../ELLA';

/**
 * First fetcher that loads scheme from Ella's API,
 * and stores the result using setBus(bus, data)
 */
export const fetchSchema = () => async (dispatch: TUbereduxDispatch, getState: () => any) => {
  try {
    const endpoint = `${process.env.NEXT_PUBLIC_API}/schema/v2`;
    const state = getState();
    const current = state?.ELLA?.bus?.['schema'];

    if (!current) {
      dispatch(setBus('schema', { fetched: false, fetching: true }));
    } else {
      dispatch(setBus('schema', { ...current, fetching: true }));
    }

    const res = await fetch(endpoint);
    const text = await res.text();
    const json = JSON.parse(text);

    if (json.severity !== "success") {
      dispatch(crashApp(
        json.severity || 'error',
        json.title || `Crashed`,
        json.description || `Failed to fetch schema`
      ));
    }
    dispatch(setBus('schema', { ...json, fetched: true, fetching: false }));
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    dispatch(setBus('schema', { fetched: true, fetching: false }));
    dispatch(showFeedback({
      severity: 'error',
      title: `Fetch schema failed`,
      description: msg,
    }));
  }
};

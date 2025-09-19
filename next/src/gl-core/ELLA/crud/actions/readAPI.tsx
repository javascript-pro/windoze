// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/actions/readAPI.tsx
import { showFeedback, crashApp } from '../../../cartridges/System';
import { TUbereduxDispatch } from '../../../cartridges/Uberedux';
import { setBus } from '../../../ELLA';

/**
 * Generic fetcher that loads JSON from Ella's API,
 * and stores the result using setBus(endpoint, data)
 */
export const readAPI = (
  bus: string,
) => async (dispatch: TUbereduxDispatch, getState: () => any) => {
  try {
    const endpoint = `${process.env.NEXT_PUBLIC_API}/read/${bus}`;
    const current = getState()?.ELLA?.bus?.[bus];
    
    await dispatch(setBus(bus, { ...(current || {}), fetching: true }));

    const res = await fetch(endpoint);
    const text = await res.text();
    const json = JSON.parse(text);

    if (json.severity !== "success") {
      await dispatch(crashApp(
        json.severity || 'error',
        json.title || `fetch API failed`
      ));
    }

    await dispatch(setBus(bus, {
      ...(json || {}),
      fetching: false,
      fetched: true,
    }));

  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);

    await dispatch(setBus(bus, {
      ...(getState()?.ELLA?.bus?.[bus] || {}),
      fetching: false,
      fetched: true,
      error: msg,
    }));

    await dispatch(showFeedback({
      severity: 'error',
      title: `Fetch failed: ${bus}`,
      description: msg,
    }));
  }
};

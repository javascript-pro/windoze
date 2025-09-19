// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/actions/deleteAPI.tsx
import { showFeedback } from '../../../cartridges/System';
import { TUbereduxDispatch } from '../../../cartridges/Uberedux';
import { setBus, readAPI } from '../../../ELLA';

/**
 * Delete from table by id
 */
export const deleteAPI = (
  table: string,
  id: string,
  onSuccessMessage?: string   // 👈 NEW optional param
) =>
  async (dispatch: TUbereduxDispatch) => {
    try {
      const endpoint = `${process.env.NEXT_PUBLIC_API}/delete/${table}/${id}`;

      await dispatch(
        setBus(`delete/${table}/${id}`, {
          fetching: true,
          table,
          id,
        })
      );

      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();

      if (!res.ok) {
        await dispatch(
          setBus(`delete/${table}/${id}`, {
            fetching: false,
            error: json?.message || res.statusText,
          })
        );
        await dispatch(
          showFeedback({
            severity: 'error',
            title: `Failed to delete [${id}] from [${table}]`,
            description: json?.message || `${res.status} ${res.statusText}`,
          })
        );
        return;
      }

      await dispatch(
        setBus(`delete/${table}/${id}`, {
          fetching: false,
          table,
          result: json,
        })
      );

      if (onSuccessMessage) {
        await dispatch(
          showFeedback({
            severity: 'success',
            title: onSuccessMessage,
          })
        );
      }

      // Re-sync after a short delay
      setTimeout(() => {
        dispatch(readAPI(table));
      }, 1000);

    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      dispatch(setBus(`delete/${table}/${id}`, { fetching: false, error: msg }));
      dispatch(
        showFeedback({
          severity: 'error',
          title: `Failed to delete [${id}] from [${table}]`,
          description: msg,
        })
      );
    }
  };

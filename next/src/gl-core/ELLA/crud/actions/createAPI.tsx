// ella/next/src/gl-core/ELLA/crud/actions/createAPI.tsx
import { showFeedback } from '../../../cartridges/System';
import { TUbereduxDispatch } from '../../../cartridges/Uberedux';
import { setBus, readAPI } from '../../../ELLA';

/**
 * Generic creator that posts JSON to Ella's API,
 * and stores the result under bus.create
 */
export const createAPI = (
  table: string,
  data: any,
  onSuccessMessage?: string,
) =>
  async (dispatch: TUbereduxDispatch, getState: () => any) => {
    try {
      const endpoint = `${process.env.NEXT_PUBLIC_API}/create/${table}`;

      await dispatch(
        setBus(`create/${table}`, {
          fetching: true,
          table,
          data,
        })
      );

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          created: Date.now(),
          updated: Date.now(),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        await dispatch(
          setBus(`create/${table}`, {
            fetching: false,
            error: json?.message || res.statusText,
          })
        );

        await dispatch(
          showFeedback({
            severity: 'error',
            title: `Failed to create record in [${table}]`,
            description: json?.message || `${res.status} ${res.statusText}`,
          })
        );
        return;
      }

      // ✅ Optimistic insert into current table
      const currentTable = getState()?.ELLA?.bus?.[table] || {};
      const currentData = currentTable.data || [];

      await dispatch(
        setBus(table, {
          ...currentTable,
          fetching: false,
          data: [...currentData, json], // append new record
        })
      );

      await dispatch(
        setBus(`create/${table}`, {
          fetching: false,
          fetched: true,
          table,
          data,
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
      dispatch(setBus(`create/${table}`, { fetching: false, error: msg }));
      dispatch(
        showFeedback({
          severity: 'error',
          title: `Failed to create record in [${table}]`,
          description: msg,
        })
      );
    }
  };

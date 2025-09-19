// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/actions/updateAPI.tsx
import { showFeedback } from '../../../cartridges/System';
import { TUbereduxDispatch } from '../../../cartridges/Uberedux';
import { setBus, readAPI } from '../../../ELLA';

/**
 * Update table by id
 */
export const updateAPI = (
  table: string, 
  id: string | number, 
  updatedFields: any,
  onSuccessMessage?: string,
) =>
  async (dispatch: TUbereduxDispatch, getState: () => any) => {
    try {
      const endpoint = `${process.env.NEXT_PUBLIC_API}/update/${table}/${id}`;

      // Mark both the individual record + table as fetching
      await dispatch(setBus(`update/${table}/${id}`, { fetching: true, table, id }));
      await dispatch(setBus(table, { ...getState()?.ELLA?.bus?.[table], fetching: true }));

      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...updatedFields,
          updated: Date.now(),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        await dispatch(setBus(`update/${table}/${id}`, {
          fetching: false,
          error: json?.message || res.statusText,
        }));
        await dispatch(setBus(table, { ...getState()?.ELLA?.bus?.[table], fetching: false }));
        await dispatch(showFeedback({
          severity: 'error',
          title: `Failed to update [${id}] from [${table}]`,
          description: json?.message || `${res.status} ${res.statusText}`,
        }));
        return;
      }

      // Optimistic update of table data
      const currentTable = getState()?.ELLA?.bus?.[table] || {};
      const currentData = currentTable.data || [];

      await dispatch(setBus(table, {
        ...currentTable,
        fetching: false,
        data: currentData.map((row: any) =>
          row.id === id ? { ...row, ...json } : row
        ),
      }));

      await dispatch(setBus(`update/${table}/${id}`, {
        fetching: false,
        table,
        result: json,
      }));

      if (onSuccessMessage) {
        await dispatch(showFeedback({
          severity: 'success',
          title: onSuccessMessage,
        }));
      }

      setTimeout(() => {
        dispatch(readAPI(table));
      }, 1000);

    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      dispatch(setBus(`update/${table}/${id}`, { fetching: false, error: msg }));
      dispatch(setBus(table, { ...getState()?.ELLA?.bus?.[table], fetching: false }));
      dispatch(showFeedback({
        severity: 'error',
        title: `Failed to update [${id}] from [${table}]`,
        description: msg,
      }));
    }
  };

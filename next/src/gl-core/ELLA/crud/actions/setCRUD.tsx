// /gl-core/ELLA/crud/actions/setCRUD.tsx
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { setUbereduxKey } from '../../../cartridges/Uberedux';

type TFieldUpdate = {
  fieldName: string;
  value: unknown;
};

/**
 * Updates a top-level key, or a nested field inside form.fields if fieldUpdate is provided.
 * Special case: "crudDialog" is stored under crud.crudDialog.
 *
 * Usage:
 *   dispatch(setCRUD("akten", "open", true))
 *   dispatch(setCRUD("akten", "form", null, { fieldName: "microID", value: "123/25" }))
 *   dispatch(setCRUD("crudDialog", null, { type: "mandanten", open: true }))
 *   dispatch(setCRUD("crudDialog", null)) // closes dialog
 */
export const setCRUD =
  (
    key: string,
    subkey?: string | null,
    value?: unknown,
    fieldUpdate?: TFieldUpdate
  ) =>
  async (dispatch: TUbereduxDispatch, getState: any) => {
    try {
      const state = getState();
      const currentCRUD = state?.redux.crud || {};
      let updatedCRUD: Record<string, any>;

      if (subkey == null) {
        if (key === 'crudDialog') {
          // set or clear the entire dialog state
          updatedCRUD = {
            ...currentCRUD,
            crudDialog: value ?? null,
          };
        } else {
          // remove or clear the top-level key without creating an unused binding
          const rest = Object.fromEntries(
            Object.entries(currentCRUD).filter(([k]) => k !== key)
          );
          updatedCRUD = rest;
        }
      } else {
        if (key === 'crudDialog') {
          // update dialog subkey
          updatedCRUD = {
            ...currentCRUD,
            crudDialog: {
              ...(currentCRUD.crudDialog ?? {}),
              [subkey]: value,
            },
          };
        } else {
          // Default nested CRUD update
          const existingSub = currentCRUD[key] || {};
          const updatedSub: Record<string, any> = { ...existingSub };

          if (subkey === 'form' && fieldUpdate && updatedSub.form?.fields) {
            updatedSub.form = {
              ...updatedSub.form,
              fields: updatedSub.form.fields.map((f: any) =>
                f.name === fieldUpdate.fieldName ? { ...f, value: fieldUpdate.value } : f
              ),
            };
          } else {
            updatedSub[subkey] = value;
          }

          updatedCRUD = {
            ...currentCRUD,
            [key]: updatedSub,
          };
        }
      }

      dispatch(
        setUbereduxKey({
          key: 'crud',
          value: updatedCRUD,
        })
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      dispatch(
        setUbereduxKey({
          key: 'error',
          value: msg,
        })
      );
    }
  };

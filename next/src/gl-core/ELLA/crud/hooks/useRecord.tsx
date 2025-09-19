// ella/next/src/gl-core/ELLA/hooks/useRecord.tsx
/*
    Hook returning a single record from a table by id
*/
import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

export function useRecord<T = Record<string, any>>(table: string, id?: string | number): T | undefined {
  const allTables = useSelector(
    (state: TRootState) => state.redux.bus
  ) as Record<string, any>;

  if (!id) return undefined;

  const tableRows = allTables[table]?.data?.data as Array<T> | undefined;
  if (!tableRows) return undefined;

  const row = tableRows.find(
    (r: any) => String(r[`${table}ID`]) === String(id)
  );

  return row;
}

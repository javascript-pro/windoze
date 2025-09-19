// ella/next/src/gl-core/ELLA/hooks/useLabel.tsx
import { useSelector } from 'react-redux';
import { TRootState } from '../../../cartridges/Uberedux';

export function useLabel(table: string, id?: string | number) {
  const etiketten = useSelector(
    (state: TRootState) => state.redux.bus['_etiketten']?.data?.data
  ) as Array<{ table: string; template: string }> | undefined;

  const allTables = useSelector(
    (state: TRootState) => state.redux.bus
  ) as Record<string, any>;

  if (!etiketten) return '';

  const match = etiketten.find((t) => t.table === table);
  if (!match) return '';

  if (!id) return match.template;

  const tableRows = allTables[table]?.data?.data as Array<Record<string, any>> | undefined;
  if (!tableRows) return '';

  const row = tableRows.find((r) => String(r[`${table}ID`]) === String(id));
  if (!row) return '';

  const resolved = match.template.replace(/\[([^\]]+)\]/g, (_, expr) => {
    const [refTable, field] = expr.split('.');
    if (!field) return '';

    let value: any = '';

    if (refTable === table) {
      value = row[field] ?? '';
    } else {
      const refRows = allTables[refTable]?.data?.data as Array<Record<string, any>> | undefined;
      if (!refRows) return '';
      const foreignKey = `${refTable}ID`;
      const refId = row[foreignKey];
      if (!refId) return '';
      const refRow = refRows.find((r) => String(r[foreignKey]) === String(refId));
      value = refRow?.[field] ?? '';
    }

    // Special case for Mandanten.Geschlecht
    if (refTable === 'Mandanten' && field === 'Geschlecht') {
      switch (value) {
        case 'm':
          return 'Herr';
        case 'w':
          return 'Frau';
        case 'd':
          return 'Divers';
        default:
          return '';
      }
    }

    return value ?? '';
  });

  return resolved || '';
}

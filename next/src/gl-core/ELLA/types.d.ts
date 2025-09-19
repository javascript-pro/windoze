export interface TAkte {
  AktenID?: string | number | null;

  // [key: string]: any;
}

export type TEditableFieldProps = {
  label?: string;
  value?: string | number | null;
  onClick?: (val: string | number) => void;
  onChange?: (val: string | number) => void;
  disabled?: boolean;
  type?: 'text' | 'number' | 'date' | 'datetime' | 'email' | 'password' | 'boolean';
  multiline?: boolean;
  rows?: number;
};

export type TUnfalldaten = {
  id?: string | number | null;
};

export type FieldDef = {
  key: string;
  labelEn: string;
  labelDe: string;
};

export type TSchadenpositionen = {
  id?: string | null;
};

export type TAppHulle = {
  [key: string]: any;
};

export interface TBusEntry {
  lastFetched: number;
  fetching: boolean;
  fetched: boolean;
  error: null | {
    severity: string;
    title: string;
    description?: string;
    code?: number;
  };
  data: Record<string, unknown> | null;
}

export interface TCRUDState {
  akte: TAkte | null;
  akteDiff: any;
  akten: TTableState;
  Mandanten: TTableState;
  Versicherer: TTableState;
  crudDialog: TCRUDDialogConfig | null;
}

export interface TCRUDDialogConfig {
  icon: string;
  table: string;
  singular?: string;
  pk: string;
  valid?: boolean;
  id?: string | number;
  onSelect?: (row: unknown) => void;
  payload?: Record<string, unknown>;
}

export type TFormFieldType = 'text' | 'radio' | 'select' | 'number' | 'date' | 'boolean';

export interface TTableState {
  open?: boolean;
  fields: TFormField[];
}

export interface TFormField {
  required: boolean;
  name: string;
  value: string | number | boolean;
  label: string;
  type: TFormFieldType;
  options?: { value: string | number; label: string }[]; // for select type
}

export interface CrudState {
  crudDialog?: CrudDialogConfig;
  [table: string]: any;
}

export type FormularProps = Record<string, never>;

export interface CrudDialogConfig {
  icon: string;
  table: string;
  singular?: string;
  pk: string;
  id?: string | number;
  payload?: Record<string, unknown>;
  valid?: boolean;
}

export interface DatabaseSchema {
  tables: TableSchema[];
  primaryKeys: { table: string; primaryKey: string }[];
}

export interface TableSchema {
  table: string;
  primaryKey: string | null;
  columns: ColumnSchema[];
}

export interface ColumnSchema {
  COLUMN_NAME: string;
  TYPE_NAME: string;
  ORDINAL_POSITION: number;
  REMARKS: string | null;
}


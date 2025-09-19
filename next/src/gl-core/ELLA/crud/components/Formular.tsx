// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/components/Formular.tsx
'use client';
import * as React from 'react';
import { TUbereduxDispatch } from '../../../../gl-core/types';
import { CrudState, DatabaseSchema } from '../../types';
import {
  Box,
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  RadioGroup,
  Radio,
} from '@mui/material';
import { useDispatch } from 'react-redux';
import {
  useCRUD,
  setCRUD,
  useSchema,
  updateAPI,
  createAPI,
  useBus,
} from '../../../ELLA';
import { MightyButton } from '../../../cartridges/System';

export default function Formular({
  selectedId,
  onDirtyChange,
  onSaved, // parent receives the new ID if available
}: {
  selectedId?: string | number | null;
  onDirtyChange?: (dirty: boolean) => void;
  onSaved?: (newId?: string | number) => void;
}) {
  const crud: CrudState = useCRUD();
  const schema: DatabaseSchema = useSchema();
  const bus = useBus();
  const dispatch = useDispatch<TUbereduxDispatch>();

  const table: string | undefined = crud?.crudDialog?.table;
  const singular: string = crud?.crudDialog?.singular || table || '';
  const id: string | number | null | undefined =
    selectedId ?? crud?.crudDialog?.id;

  const createMode = !id;

  const payload = React.useMemo<Record<string, unknown>>(
    () => crud?.crudDialog?.payload || {},
    [crud?.crudDialog?.payload]
  );

  const fields = React.useMemo(
    () => crud?.[table as any]?.fields ?? [],
    [crud, table]
  );

  const tableSchema = schema?.tables?.find((t) => t.table === table) || null;
  const { columns, primaryKey } = tableSchema || {};

  const rows = bus?.[table as any]?.data?.data ?? [];
  const record =
    id && primaryKey
      ? rows.find((r: any) => r[primaryKey] === id)
      : null;

  const validate = React.useCallback(
    (nextPayload: Record<string, unknown>) => {
      const allValid = fields.every((f: any) => {
        if (!f.required) return true;
        const val = nextPayload[f.name] ?? record?.[f.name];
        return val !== '' && val !== undefined && val !== null;
      });
      dispatch(setCRUD('crudDialog', 'valid', allValid));
    },
    [dispatch, fields, record]
  );

  const handleFieldChange = React.useCallback(
    (fieldName: string, value: unknown) => {
      const existingPayload = crud?.crudDialog?.payload || {};
      const nextPayload = {
        ...existingPayload,
        [fieldName]: value,
      };
      dispatch(setCRUD('crudDialog', 'payload', nextPayload));
      validate(nextPayload);
    },
    [dispatch, crud, validate]
  );

const handleUpdate = React.useCallback(async () => {
  let newId: string | number | undefined;

  if (createMode) {
    const result = (await dispatch(createAPI(table as string, payload))) as Record<string, any> | undefined;
    if (primaryKey && result) {
      newId = result[primaryKey] ?? result["id"];
    } else {
      newId = result?.["id"];
    }
  } else {
    await dispatch(updateAPI(table as string, id as string, payload));
    newId = id ?? undefined;
  }

  dispatch(setCRUD('crudDialog', 'payload', {}));
  onSaved?.(newId);
}, [dispatch, table, id, payload, createMode, onSaved, primaryKey]);


  const isDirty = Object.keys(payload).length > 0;
  const isValid = crud?.crudDialog?.valid ?? false;

  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  if (!table) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary">
          Kein Formular-Schema gefunden (kein aktiver Tabellenkontext).
        </Typography>
      </Box>
    );
  }
  if (!tableSchema) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary">
          {`Kein Formular-Schema für ${table} gefunden.`}
        </Typography>
      </Box>
    );
  }
  if (!columns?.length || !primaryKey) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary">
          {`Keine Spalten oder Primärschlüssel für ${table} gefunden.`}
        </Typography>
      </Box>
    );
  }
  if (!crud?.[table]) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary">
          {`Kein Eintrag im CRUD-Objekt für ${table} gefunden.`}
        </Typography>
      </Box>
    );
  }

  const requiredFields = fields.filter((f: any) => f.required);
  const optionalFields = fields.filter((f: any) => !f.required);

  const renderField = (f: any) => {
    const fieldValue =
      payload[f.name] ??
      (record ? record[f.name] : '') ??
      '';

    switch (f.type) {
      case 'boolean':
        return (
          <FormControlLabel
            sx={{ mt: 2 }}
            key={f.name}
            control={
              <Checkbox
                checked={Boolean(fieldValue)}
                onChange={(e) =>
                  handleFieldChange(f.name, e.target.checked)
                }
              />
            }
            label={f.label || f.name}
          />
        );

      case 'number':
        return (
          <TextField
            key={f.name}
            label={f.label || f.name}
            value={fieldValue}
            type="number"
            required={f.required}
            fullWidth
            margin="normal"
            variant="standard"
            size="small"
            onChange={(e) =>
              handleFieldChange(
                f.name,
                e.target.value === '' ? '' : Number(e.target.value)
              )
            }
          />
        );

      case 'select':
        return (
          <FormControl
            key={f.name}
            fullWidth
            variant="standard"
            margin="normal"
            size="small"
          >
            <InputLabel>{f.label || f.name}</InputLabel>
            <Select
              value={fieldValue}
              onChange={(e) =>
                handleFieldChange(f.name, e.target.value)
              }
            >
              {(f.options ?? []).map((opt: any) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl
            key={f.name}
            component="fieldset"
            sx={{ mt: 2 }}
            fullWidth
          >
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              {f.label || f.name}
            </Typography>
            <RadioGroup
              row
              value={fieldValue}
              onChange={(e) =>
                handleFieldChange(f.name, e.target.value)
              }
            >
              {(f.options ?? []).map((opt: any) => (
                <FormControlLabel
                  key={opt.value}
                  value={opt.value}
                  control={<Radio />}
                  label={opt.label}
                />
              ))}
            </RadioGroup>
          </FormControl>
        );

      default:
        return (
          <TextField
            key={f.name}
            label={f.label || f.name}
            value={fieldValue}
            type="text"
            required={f.required}
            fullWidth
            margin="normal"
            variant="standard"
            size="small"
            onChange={(e) =>
              handleFieldChange(f.name, e.target.value)
            }
          />
        );
    }
  };

  return (
    <Box>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          {requiredFields.map(renderField)}
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          {optionalFields.map(renderField)}
        </Grid>
      </Grid>

      {createMode ? (
        isValid && (
          <Box sx={{ mt: 3 }}>
            <MightyButton
              fullWidth
              icon="add"
              variant="contained"
              label={`${singular} erstellen`}
              onClick={handleUpdate}
            />
          </Box>
        )
      ) : (
        isDirty && (
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <MightyButton
              label={`${singular} aktualisieren`}
              fullWidth
              icon="save"
              variant="contained"
              onClick={handleUpdate}
            />
          </Box>
        )
      )}
    </Box>
  );
}

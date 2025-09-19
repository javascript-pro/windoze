'use client';
import * as React from 'react';
import {
  Box,
  Autocomplete,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  useBus,
  useLabel,
} from '../../../ELLA';
import { Icon } from '../../../cartridges/System';

type TIDSelect = {
  config: {
    id?: string | number | null;
    defaultValue?: string;
    label: string;
    table: string;
    singular?: string;
    primaryKey: string;
  };
  onChange: (val: string | number | null) => void;
  icon?: string;
  disabled?: boolean;
};

// helper child to resolve label via hook
function IDSelectOptionLabel({
  table,
  id,
  onReady,
}: {
  table: string;
  id: string | number;
  onReady: (id: string | number, label: string) => void;
}) {
  const label = useLabel(table, id);
  React.useEffect(() => {
    if (label) onReady(id, label);
  }, [id, label, onReady]);
  return null;
}

export default function IDSelect({
  config,
  onChange,
  icon,
  disabled = false,
}: TIDSelect) {
  const bus = useBus();
  const { table, primaryKey, label, defaultValue, id } = config;
  const rows = bus?.[table];
  const { data = [] } = rows?.data ?? {};

  const [labels, setLabels] = React.useState<Map<string | number, string>>(new Map());

  const handleLabelReady = React.useCallback(
    (id: string | number, lbl: string) => {
      setLabels(prev => {
        if (prev.get(id) === lbl) return prev;
        const next = new Map(prev);
        next.set(id, lbl);
        return next;
      });
    },
    []
  );

  // build options (sorted by updated desc, undefined last)
  const options = React.useMemo(() => {
    return data
      .map((row: any) => ({
        id: row[primaryKey],
        key: `${table}_${row[primaryKey]}`,
        group: 'Vorhandene',
        updated: row.updated ? Number(row.updated) : null,
      }))
      .sort((a: any, b: any) => {
        if (!a.updated && !b.updated) return 0;
        if (!a.updated) return 1;
        if (!b.updated) return -1;
        return b.updated - a.updated;
      });
  }, [data, primaryKey, table]);

  // local selected state
  const [selectedOption, setSelectedOption] = React.useState<any>(
    options.find((opt: any) => String(opt.id) === String(id)) ?? null
  );

React.useEffect(() => {
  // console.log("IDSelect.sync effect", {
  //   id,
  //   options,
  //   selectedOption,
  //   normalizedId: String(id ?? ''),
  // });

  const idKey = String(id ?? '');
  const selKey = String(selectedOption?.id ?? '');
  if (idKey !== selKey) {
    const match = options.find((opt: any) => String(opt.id) === idKey) ?? null;
    // console.log("IDSelect found match:", match);
    setSelectedOption(match);
  }
}, [id, options, selectedOption?.id]);


  return (
    <Box sx={{ display: 'flex' }}>
      <Box sx={{ flexGrow: 1 }}>
        <Autocomplete
          sx={{ mt: 1 }}
          value={selectedOption}
          onChange={(_, newValue: any) => {
            setSelectedOption(newValue);
            onChange(newValue?.id ?? null);
          }}
          options={options}
          getOptionLabel={opt => labels.get(opt.id) ?? `#${opt.id}`}
          // compare by stringified ids to avoid number/string mismatches
          isOptionEqualToValue={(opt, val) => String(opt.id) === String(val.id)}
          groupBy={opt => opt.group}
          disabled={disabled}
          renderInput={params => (
            <TextField
              {...params}
              label={label}
              variant="standard"
              disabled={disabled}
              placeholder={selectedOption ? undefined : defaultValue}
              InputProps={{
                ...params.InputProps,
                startAdornment: icon ? (
                  <InputAdornment position="start">
                    <Icon icon={icon as any} color="primary" />
                  </InputAdornment>
                ) : (
                  params.InputProps.startAdornment
                ),
              }}
            />
          )}
          renderOption={(props, option) => {
            const { key, ...rest } = props; // don't spread key
            const lbl = labels.get(option.id) ?? `#${option.id}`;
            return (
              <li key={key} {...rest}>
                {lbl}
              </li>
            );
          }}
          fullWidth
          clearOnEscape
          slotProps={{
            popupIndicator: { sx: { color: 'primary.main' } },
          }}
        />
      </Box>

      {/* Hidden label resolvers */}
      {options.map((opt: any) => (
        <IDSelectOptionLabel
          key={`${table}_${opt.id}`}
          table={table}
          id={opt.id}
          onReady={handleLabelReady}
        />
      ))}
    </Box>
  );
}

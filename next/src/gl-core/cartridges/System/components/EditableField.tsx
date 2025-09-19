'use client';
import * as React from 'react';
import { Box, Typography, TextField } from '@mui/material';
import { MightyButton } from '../../System';
import moment, { Moment } from 'moment';
import 'moment/locale/de';
import {
  DatePicker,
  DateTimePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';

export type TEditableFieldProps = {
  label?: string;
  value?: string | number | null;
  onChange?: (val: string | number) => void;
  disabled?: boolean;
  type?: 'text' | 'number' | 'date' | 'datetime' | 'email' | 'password';
  multiline?: boolean;
  rows?: number;
};

export default function EditableField({
  label,
  value = '',
  onChange = () => {},
  disabled = false,
  type = 'text',
  multiline = false,
  rows = 3,
}: TEditableFieldProps) {
  const [editing, setEditing] = React.useState(false);
  const [internalValue, setInternalValue] = React.useState<
    Moment | string | number | null
  >(value ? (type === 'date' || type === 'datetime' ? moment(value) : value) : null);

  React.useEffect(() => {
    moment.locale('de');
    if (value) {
      setInternalValue(
        type === 'date' || type === 'datetime' ? moment(value) : value
      );
    } else {
      setInternalValue(null);
    }
  }, [value, type]);

  const handleCancel = () => {
    setInternalValue(
      value ? (type === 'date' || type === 'datetime' ? moment(value) : value) : null
    );
    setEditing(false);
  };

  const handleSave = () => {
    setEditing(false);
    if (internalValue !== undefined && internalValue !== null) {
      if (moment.isMoment(internalValue)) {
        const formatted =
          type === 'date'
            ? internalValue.format('YYYY-MM-DD')
            : internalValue.format('YYYY-MM-DD HH:mm:ss');
        onChange?.(formatted);
      } else {
        onChange?.(internalValue);
      }
    } else {
      onChange?.('');
    }
  };

  const renderValue = () => {
    if (value === null || value === undefined || value === '') {
      return (
        <span style={{ color: '#888' }}>
          {label ?? '—'}
        </span>
      );
    }

    if (type === 'date') {
      const m = moment(value);
      return m.isValid() ? m.format('LL') : String(value);
    }

    if (type === 'datetime') {
      const m = moment(value);
      if (!m.isValid()) return String(value);
      return m.hours() === 0 && m.minutes() === 0
        ? m.format('LL')
        : m.format('LLL');
    }

    return String(value);
  };

  const renderInput = () => {
    if (type === 'date') {
      return (
        <DatePicker
          value={internalValue && moment.isMoment(internalValue) ? internalValue : null}
          onChange={(newVal) => setInternalValue(newVal ?? null)}
          views={['year', 'month', 'day']}
          slotProps={{
            textField: { variant: 'standard', fullWidth: true },
            openPickerButton: { color: 'primary' },
          }}
        />
      );
    }

    if (type === 'datetime') {
      return (
        <DateTimePicker
          value={internalValue && moment.isMoment(internalValue) ? internalValue : null}
          onChange={(newVal) => setInternalValue(newVal ?? null)}
          ampm={false}
          views={['year', 'month', 'day', 'hours', 'minutes']}
          slotProps={{
            textField: { variant: 'standard', fullWidth: true },
            openPickerButton: { color: 'primary' },
          }}
        />
      );
    }

    return (
      <TextField
        autoFocus
        fullWidth
        type={type}
        value={internalValue ?? ''}
        disabled={disabled}
        onChange={(e) =>
          setInternalValue(type === 'number' ? Number(e.target.value) : e.target.value)
        }
        multiline={multiline}
        variant={multiline ? 'outlined' : 'standard'}
        rows={multiline ? rows : undefined}
      />
    );
  };

  return (
    <Box
      display="flex"
      alignItems={multiline ? 'flex-start' : 'center'}
      sx={{
        cursor: disabled ? 'default' : 'pointer',
        '&:hover': !disabled ? { backgroundColor: 'action.hover', borderRadius: 1 } : {},
        width: '100%',
      }}
      onClick={() => !disabled && setEditing(true)}
    >
      {editing ? (
        <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale="de">
          <Box
            display="flex"
            alignItems="flex-end"
            onClick={(e) => e.stopPropagation()}
            sx={{ width: '100%' }}
          >
            <Box sx={{ flex: 1 }}>{renderInput()}</Box>
            <Box sx={{ ml: 2, display: 'flex', gap: 1 }}>
              {internalValue !== value && ( // 👈 Only show save if changed
                <MightyButton
                  mode="icon"
                  icon="save"
                  label="Speichern"
                  onClick={handleSave}
                />
              )}
              <MightyButton
                mode="icon"
                icon="cancel"
                label="Abbrechen"
                onClick={handleCancel}
              />
            </Box>
          </Box>
        </LocalizationProvider>
      ) : (
        <Typography
          component="span"
          variant={multiline ? 'body1' : 'body1'}
          sx={multiline ? { whiteSpace: 'pre-wrap' } : {}}
        >
          {renderValue()}
        </Typography>
      )}
    </Box>
  );
}

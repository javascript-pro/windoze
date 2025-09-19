// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/Akten/AkteField.tsx
'use client';
import { TEditableFieldProps } from '../types';
import * as React from 'react';
import { Box, Typography, Checkbox, TextField } from '@mui/material';
import moment, { Moment } from 'moment';
import 'moment/locale/de';
import {
  LocalizationProvider,
  DatePicker,
  DateTimePicker,
} from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';

type AkteFieldProps = TEditableFieldProps & {
  variant?: 'standard' | 'outlined' | 'filled' | null;
};

export default function AkteField({
  label,
  value = '',
  type = 'text',
  multiline = false,
  rows = 3,
  variant = null,
  onChange = () => {
    console.log('no onChange');
  },
}: AkteFieldProps) {
  const [internalValue, setInternalValue] = React.useState(
    value ? (type === 'date' || type === 'datetime' ? moment(value) : value) : null
  );

  // keep internal state in sync with external value
  React.useEffect(() => {
    if (value) {
      setInternalValue(
        type === 'date' || type === 'datetime' ? moment(value) : value
      );
    } else {
      setInternalValue(null);
    }
  }, [value, type]);

  const handleChange = (val: any) => {
    setInternalValue(val);
    if (moment.isMoment(val)) {
      const formatted =
        type === 'date'
          ? val.format('YYYY-MM-DD')
          : val.format('YYYY-MM-DD HH:mm:ss');
      onChange(formatted);
    } else {
      onChange(val);
    }
  };

  const handleBlur = () => {
    if (internalValue !== value) {
      if (moment.isMoment(internalValue)) {
        const formatted =
          type === 'date'
            ? internalValue.format('YYYY-MM-DD')
            : internalValue.format('YYYY-MM-DD HH:mm:ss');
        onChange(formatted);
      } else {
        onChange(internalValue as string);
      }
    }
  };

  const textFieldVariant: 'standard' | 'outlined' | 'filled' =
    variant ?? 'standard';

  const renderValue = () => {
    if (type === 'boolean') {
      const checked = Boolean(value) && value !== '0' && value !== 'false';
      return (
        <Checkbox
          color="primary"
          checked={checked}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange(e.target.checked)
          }
        />
      );
    }

    if (type === 'date') {
      return (
        <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale="de">
          <DatePicker
            value={moment.isMoment(internalValue) ? internalValue : null}
            onChange={(newVal: Moment | null) => handleChange(newVal)}
            slotProps={{
              textField: { variant: textFieldVariant },
              openPickerButton: { color: 'primary' },
            }}
          />
        </LocalizationProvider>
      );
    }

    if (type === 'datetime') {
      return (
        <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale="de">
          <DateTimePicker
            ampm={false}
            value={moment.isMoment(internalValue) ? internalValue : null}
            onChange={(newVal: Moment | null) => handleChange(newVal)}
            slotProps={{
              openPickerButton: { color: 'primary' },
              textField: {
                variant: textFieldVariant,
                onBlur: handleBlur,
              },
            }}
          />
        </LocalizationProvider>
      );
    }

    // default: text field
    return (
      <TextField
        variant={textFieldVariant}
        fullWidth
        value={internalValue ?? ''}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        multiline={multiline}
        rows={multiline ? rows : undefined}
      />
    );
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="flex-start"
      sx={{
        width: '100%',
        p: 1,
        borderRadius: 1,
      }}
    >
      {label && (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
          {label}
        </Typography>
      )}
      {renderValue()}
    </Box>
  );
}

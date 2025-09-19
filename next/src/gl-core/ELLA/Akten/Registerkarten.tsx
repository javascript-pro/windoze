// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/Akten/Registerkarten.tsx
'use client';
import * as React from 'react';
import { Box, Tabs, Tab, Typography } from '@mui/material';
import { Icon } from '../../cartridges/System';
import {
  Unfalldaten,
  Schadenpositionen,
  Zahlungen,
} from '../../ELLA';

export type TRegisterkarten = {
  id?: string | number | null;
};

export default function Registerkarten({ id = null }: TRegisterkarten) {

  const [value, setValue] = React.useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: '100%', pb: 5 }}>
      <Tabs
        value={value}
        onChange={handleChange}
        variant="fullWidth"
        indicatorColor="primary"
        aria-label="Akten Registerkarten"
      >
        <Tab
          icon={<Box sx={{ mr: 1 }}><Icon icon="fallmanager" /></Box>}
          label={
            <Box sx={{ display: { xs: 'none', sm: 'inline' } }}>
              <Typography color="text.primary" variant="caption">Unfall</Typography>
            </Box>
          }
          iconPosition="start"
        />
        <Tab
          icon={<Box sx={{ mr: 1 }}><Icon icon="schadenpositionen" /></Box>}
          label={
            <Box sx={{ display: { xs: 'none', sm: 'inline' } }}>
              <Typography color="text.primary" variant="caption">Schadenpositionen</Typography>
            </Box>
          }
          iconPosition="start"
        />
        <Tab
          icon={<Box sx={{ mr: 1 }}><Icon icon="zahlungen" /></Box>}
          label={
            <Box sx={{ display: { xs: 'none', sm: 'inline' } }}>
              <Typography color="text.primary" variant="caption">Zahlungen</Typography>
            </Box>
          }
          iconPosition="start"
        />
      </Tabs>

      {/* Tab content */}
      <Box sx={{ p: 2 }}>
        {value === 0 && <Box><Unfalldaten id={id as any} /></Box>}
        {value === 1 && <Box><Schadenpositionen id={id as any} /></Box>}
        {value === 2 && <Box><Zahlungen id={id as any} /></Box>}
      </Box>
    </Box>
  );
}

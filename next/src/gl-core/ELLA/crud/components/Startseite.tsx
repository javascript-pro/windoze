// ella/next/src/gl-core/ELLA/components/Startseite.tsx
'use client';
import * as React from 'react';
import { Box, Grid } from '@mui/material';
// import { useDispatch } from '../../../cartridges/Uberedux';
import {
  Tabellen,
  Topbar,
} from '../../../ELLA';

export default function Startseite() {
  // const dispatch = useDispatch();

  return (
    <Box sx={{ mb: '80px' }}>
      <Box sx={{ mb: 2 }}>
        <Topbar />
      </Box>
      <Grid container spacing={2}>
        <Grid size={{xs: 12}}>
          <Tabellen 
            table="Akten"
            pk="AktenID"
            icon="cases"
          />
        </Grid>
        {/* <Grid size={{xs: 12, sm: 6}}>
          <Tabellen 
            table="Mandanten"
            pk="MandantenID"
            icon="mandanten"
          />
        </Grid>
        <Grid size={{xs: 12, sm: 6}}>
          <Tabellen 
            table="Versicherer"
            pk="VersichererID"
            icon="versicherer"
          />
        </Grid> */}
      </Grid>
    </Box>
  );
}

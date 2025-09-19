// ella/next/src/gl-core/Core.tsx
'use client';
import React, { useEffect, useRef, useMemo } from 'react';
import {
  Box,
  CssBaseline,
} from '@mui/material';
import { useDispatch } from './cartridges/Uberedux';
import { useBus } from './ELLA';
import { 
  System, 
  Crash, 
  Feedback,
  usePrefersColorScheme,
  setSetting,
  useSettings,
} from './cartridges/System';
import {
  ELLA,
  Geladen,
  AppHulle,
  init,
  useSchema,
} from './ELLA';

export default function Core() {
  const systemThemeMode = usePrefersColorScheme();
  const schema = useSchema();
  const bus = useBus();
  const settings = useSettings();
  const { themes, themeMode } = settings;
  const dispatch = useDispatch();
  const hasInitRun = useRef(false);  
  let mode = systemThemeMode;
  if (themeMode) mode = themeMode;
  
  const theme = useMemo(() => themes[mode], [mode, themes]);

  useEffect(() => {
    if (!themeMode){
      dispatch(setSetting('themeMode', systemThemeMode));
    }
  }, [themeMode, systemThemeMode, dispatch]);

  useEffect(() => {
    if (!hasInitRun.current && (!bus || Object.keys(bus).length === 0)) {
      hasInitRun.current = true;
      dispatch(init());
    }
  }, [bus, dispatch]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Box sx={{ flex: 1 }}>
        <System theme={theme}>
          <CssBaseline />
          {/* <pre>zahlungen:{JSON.stringify(zahlungen, null, 2)}</pre> */}
          <Crash />
          <Feedback />
          { schema 
          ? <AppHulle>
              <ELLA />
            </AppHulle> 
          : <Geladen /> } 
        </System>
      </Box>
    </Box>
  );
}

/*
<pre>userMode:{JSON.stringify(userMode, null, 2)}</pre>
*/
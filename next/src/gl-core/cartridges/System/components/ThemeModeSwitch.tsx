// ella/next/src/gl-core/cartridges/System/components/ThemeModeSwitch.tsx
'use client';
import * as React from 'react';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Icon, MightyButton } from '../../../cartridges/System';
import { useSettings, useDispatch } from '../../../cartridges/Uberedux';
import { setSetting } from '../../../cartridges/System';

interface ThemeModeSwitchProps {
  mode?: 'icon' | 'list';
  onCloseDrawer?: () => void; // needed for list mode
}

export default function ThemeModeSwitch({ mode = 'icon', onCloseDrawer }: ThemeModeSwitchProps) {
  const dispatch = useDispatch();
  const settings = useSettings();
  const { themeMode } = settings;

  const handleToggle = () => {
    const newMode = themeMode === 'dark' ? 'light' : 'dark';
    dispatch(setSetting('themeMode', newMode));
  };

  if (mode === 'list') {
    return (
      <ListItemButton onClick={() => { handleToggle(); onCloseDrawer?.(); }}>
        <ListItemIcon>
          <Icon icon={themeMode === 'dark' ? 'lightmode' : ('darkmode' as any)} color="primary" />
        </ListItemIcon>
        <ListItemText
          primary={themeMode === 'dark' ? 'Heller Modus' : 'Dunkler Modus'}
        />
      </ListItemButton>
    );
  }

  return (
    <MightyButton
      mode="icon"
      icon={themeMode === 'dark' ? 'lightmode' : ('darkmode' as any)}
      label={themeMode === 'dark' ? 'Heller Modus' : 'Dunkler Modus'}
      onClick={handleToggle}
    />
  );
}

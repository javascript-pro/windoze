'use client';
import React from 'react';
import {
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Icon, useSettings } from '../../System';

export type TMightyButton = {
  mode?: 'button' | 'icon' | 'listitem' | 'noicon' | null;
  disabled?: boolean;
  iconPlacement?: 'right' | 'left';
  label?: string | undefined;
  variant?: 'contained' | 'outlined' | 'text' | undefined;
  sx?: any;
  size?: 'small' | 'medium' | 'large';
  color?: any;
  icon?: string | undefined;
  fullWidth?: boolean;
  onClick?: () => void;
};

export default function MightyButton({
  mode = 'button',
  size = 'medium',
  iconPlacement = 'left',
  disabled = false,
  color = 'primary',
  sx = null,
  icon = undefined,
  variant = undefined,
  label = 'No Label',
  fullWidth = false,
  onClick = () => {
    console.log('no onClick');
  },
}: TMightyButton) {
  const settings = useSettings();
  const { tooltips } = settings;

  if (mode === 'icon') {
    const iconButton = (
      <IconButton 
        color={color} 
        size={size}
        onClick={onClick} 
        disabled={disabled}
      >
        <Icon icon={icon as any} />
      </IconButton>
    );

    return tooltips ? <Tooltip title={label}><span>{iconButton}</span></Tooltip> : iconButton;
  }

  return (
    <Button
      disabled={disabled}
      sx={{ ...sx, boxShadow: 0 }}
      fullWidth={fullWidth}
      variant={variant}
      color={color}
      onClick={onClick}
      startIcon={
        iconPlacement === 'left' ? <Icon icon={icon as any} /> : undefined
      }
      endIcon={
        iconPlacement === 'right' ? <Icon icon={icon as any} /> : undefined
      }
    >
      {label}
    </Button>
  );
}

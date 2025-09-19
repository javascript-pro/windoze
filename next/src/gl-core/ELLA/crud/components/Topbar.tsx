// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/components/Topbar.tsx
'use client';
import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Box,
  Avatar,
  IconButton,
} from '@mui/material';
// import { Icon, MightyButton } from '../../../cartridges/System';
// import { useSettings, useDispatch } from '../../cartridges/Uberedux';
import { 
  Suchen,
} from '../../../ELLA';

export default function Topbar() {
  
  const router = useRouter();
  const pathname = usePathname();

  const handleStartseite = () => {
    router.push('/');
  };
  
  return (
    <>
    <Box
      sx={{
        display: 'flex',
      }}
    >
      <Box sx={{ mr: 1 }} >
        <IconButton
          disabled={pathname === '/' ? true : false }
          onClick={handleStartseite}
        >
          <Avatar src="/png/favicon.png" />
        </IconButton>
        
      </Box>
      <Box sx={{ flexGrow: 1 }} >
        <Suchen />
      </Box>      
    </Box>
  </> 
  );
}

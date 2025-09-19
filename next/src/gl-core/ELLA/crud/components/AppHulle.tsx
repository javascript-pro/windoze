// ella/next/src/gl-core/ELLA/components/AppHulle.tsx
'use client';
import * as React from 'react';
import { TAppHulle } from '../../types';
import { useRouter } from 'next/navigation';
import {
  Container,
  Box,
  Grid,
  Drawer,
  useTheme,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
} from '@mui/material';
import {
  ThemeModeSwitch,
  Icon,
  setSetting,
} from '../../../cartridges/System';
import { useSettings, useDispatch } from '../../../cartridges/Uberedux';
import { setCRUD } from '../../../ELLA';

export const drawerNav = [
  {
    label: 'Google Doc',
    icon: 'google',
    route: 'https://docs.google.com/document/d/1MR7sGHZMgIwEQePDCU9t6K0hgWceUB_XKxcreaUJIgc/edit?usp=sharing',
  },
  {
    label: 'Project Management',
    icon: 'github',
    route: 'https://github.com/orgs/goldlabel-apps/projects/33',
  },
  {
    label: 'Neue Akte',
    icon: 'case',
    action: 'NEWCASE',
  },
];

export default function AppHulle({ children }: TAppHulle) {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useDispatch();
  const { drawerOpen } = useSettings();

  const handleOpenDrawer = () => {
    dispatch(setSetting('drawerOpen', true));
  };

  const handleCloseDrawer = () => {
    dispatch(setSetting('drawerOpen', false));
  };

  const handleAction = (action: string) => {
    if (action === 'NEWCASE') {
      dispatch(setCRUD("akten", "open", true));
    }
    if (action === 'NEWMANDANT') {
      dispatch(
        setCRUD('crudDialog', null, {
          icon: 'mandant',
          table: 'Mandanten',
          singular: 'Mandant',
          pk: 'MandantenID',
          onSelect: (row: any) => console.log('openMandantDialog selected', row),
        })
      );
    }
    if (action === 'NEWVERSICHERER') {
      dispatch(
        setCRUD('crudDialog', null, {
          icon: 'versicherer',
          table: 'Versicherer',
          singular: 'Versicherer',
          pk: 'VersichererID',
          onSelect: (row: any) => console.log('openVersichererDialog selected', row),
        })
      )
    }
    handleCloseDrawer();
  };

  const handleNavigate = (route?: string) => {
    if (!route) return;
    if (route.startsWith('http')) {
      window.open(route, '_blank');
    } else {
      router.push(route);
    }
    handleCloseDrawer();
  };

  const drawerContent = (
    <Grid container>
      
      <Grid size={{ xs: 12, md: 6 }}>
        <Box
          sx={{
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <List>
            
            <ListItemButton onClick={() => handleNavigate('/')}>
              <ListItemIcon>
                <Icon icon="home" color="primary" />
              </ListItemIcon>
              <ListItemText primary="Startseite" />
            </ListItemButton>

            
            
            <ThemeModeSwitch onCloseDrawer={handleCloseDrawer} mode="list" />

            <ListItemButton onClick={handleCloseDrawer}>
              <ListItemIcon>
                <Icon icon="cancel" color="primary" />
              </ListItemIcon>
              <ListItemText primary="Schließen" />
            </ListItemButton>
          </List>
        </Box>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Box
          sx={{
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <List>
            {drawerNav.map((item, index) => (
              <ListItemButton
                key={index}
                onClick={() =>
                  item.action
                    ? handleAction(item.action)
                    : handleNavigate(item.route)
                }
              >
                <ListItemIcon>
                  <Icon icon={item.icon as any} color="primary" />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Main content */}
      <Box component="main" sx={{ flexGrow: 1, py: 3 }}>
        <Container>{children}</Container>
      </Box>

      {/* Floating Action Button (bottom-right fixed) */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: theme.zIndex.drawer + 1, // stays above content, below drawer
        }}
      >
        <IconButton
          color="primary"
          onClick={handleOpenDrawer}
          sx={{
            bgcolor: theme.palette.background.paper,
            boxShadow: 3,
            '&:hover': {
              bgcolor: theme.palette.action.hover,
            },
          }}
        >
          <Icon icon="fingerprint" />
        </IconButton>
      </Box>


      {/* Bottom Drawer */}
      <Drawer
        anchor="bottom"
        open={drawerOpen}
        onClose={handleCloseDrawer}
        variant="temporary"
        sx={{
          '& .MuiDrawer-paper': {
            height: 'auto',
            boxSizing: 'border-box',
            backgroundColor: theme.palette.background.paper,
            transition: theme.transitions.create('height', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.shortest,
            }),
          },
        }}
      >
        <Container>{drawerContent}</Container>
      </Drawer>

    </Box>
  );
}

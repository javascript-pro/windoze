// ella/next/src/gl-core/cartridges/System/components/ThumbMenu.tsx
'use client';
import pJSON from '../../../../../../package.json';
import * as React from 'react';
import {
  Avatar,
  Box,
  Fab,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Icon,
} from '../../System';
import {
  useDispatch,
  reset,
} from "../../Uberedux";

export type TThumbMenu = {
  [key: string]: any;
};

export default function ThumbMenu({ 
}: TThumbMenu) {

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [thumbDialogOpen, setThumbDialogOpen] = React.useState(false);
  const dispatch = useDispatch();

  const handleThumbClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleGithub = () => {
    window.open('https://github.com/goldlabel-apps/ella');
    setAnchorEl(null);
  };

  const handleThumbOpen = () => {
    setThumbDialogOpen(true);
    handleCloseMenu();
  };

  const handleThumbClose = () => {
    setThumbDialogOpen(false);
  };

  return (
    <>
      {/* Floating Action Button in bottom-right corner */}
      <Tooltip title="Monkey Menu">
        <Fab
          onClick={handleThumbClick}
          color='secondary'
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            boxShadow: 0,
            zIndex: (theme) => theme.zIndex.modal + 2,
          }}
        >
          <Avatar src="/png/favicon.png" />
        </Fab>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleCloseMenu}
        onClick={handleCloseMenu}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        sx={{ mt: -1 }}
      >
        <Typography 
          sx={{ ml: 2 }}
          variant='button'>
          Monkey Menu
        </Typography>
        
        <MenuItem
          onClick={() => {
            dispatch(reset());
          }}
        >
          <ListItemIcon>
            <Icon icon="home" color="primary" />
          </ListItemIcon>
          <ListItemText primary="Home" />
        </MenuItem>

        {/* GitHub */}
        <MenuItem sx={{ minWidth: 220}} onClick={handleGithub}>
          <ListItemIcon>
            <Icon icon="github" color="primary" />
          </ListItemIcon>
          <ListItemText primary="GitHub" />
        </MenuItem>

        <MenuItem
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            handleThumbOpen();
          }}
        >
          <ListItemIcon>
            <Icon icon="settings" color="primary" />
          </ListItemIcon>
          <ListItemText primary="Settings" />
        </MenuItem>

        {/* App Version */}
        <Box sx={{ pr: 2.5, display: "flex" }}>
          <Typography
            align='right'
            sx={{
              width: '100%',
              flexGrow: 1,
            }}
            variant="caption"
          >
            vs {pJSON.version}
          </Typography>
        </Box>
      </Menu>

      {/* Thumb Dialog */}
      <Dialog
        open={thumbDialogOpen}
        onClose={handleThumbClose}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
          }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon icon="settings" color="primary"/>
            <Typography variant="h6">
                Settings
            </Typography>
          </Box>

          <IconButton onClick={handleThumbClose}>
            <Icon icon="close" color="primary" />
          </IconButton>
        
        </DialogTitle>

        <DialogContent>

          <Typography variant="body1">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse consequat dictum tortor vestibulum blandit. Praesent ornare dignissim sapien eu eleifend. Proin cursus, sapien vitae volutpat mattis, tellus elit vehicula risus, vitae porttitor eros nisl non enim. Cras sed mauris ac tortor vehicula condimentum. Nulla vulputate, nisi consequat elementum efficitur, nunc dui dignissim diam, ut rutrum massa quam sagittis leo. In sed libero nec elit accumsan volutpat. Nulla tincidunt luctus finibus. Fusce eu blandit ante. Aenean urna massa, mollis ut sapien id, fringilla ullamcorper erat. Proin tincidunt dolor volutpat ligula imperdiet, vitae efficitur nunc efficitur. Nunc vitae commodo mauris. Donec sagittis eu nulla et pulvinar. Morbi consequat sodales egestas. Ut ullamcorper quis nibh vitae ullamcorper. Donec rhoncus sagittis lorem, luctus posuere nulla iaculis sagittis.
          </Typography>
        </DialogContent>
      </Dialog>
    </>
  );
}

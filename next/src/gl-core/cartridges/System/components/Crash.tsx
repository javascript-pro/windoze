// /src/gl-core/cartridges/System/components/Crash.tsx
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from '@mui/material';
import { MightyButton, useCrash } from '../../System';
import { useDispatch, reset } from '../../Uberedux';

export default function Crash() {
  const dispatch = useDispatch();
  const crashObj = useCrash();

  if (!crashObj) return null;

  const { title, description } = crashObj;

  const handleRestart = () => {
    dispatch(reset());
  };

  return (
    <Dialog open fullWidth maxWidth="xs">
      <DialogTitle>
        <Typography>{title}</Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2">{description}</Typography>
      </DialogContent>
      <DialogActions>
        <MightyButton
          fullWidth
          label="Seite neu laden"
          variant="contained"
          color="primary"
          icon="reset"
          iconPlacement="right"
          onClick={handleRestart}
        />
      </DialogActions>
    </Dialog>
  );
}

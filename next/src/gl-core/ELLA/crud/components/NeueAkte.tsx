'use client';
import * as React from 'react';
import {
  CardHeader,
  TextField,
  InputAdornment,
  CardMedia,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Backdrop,
  CircularProgress,
} from '@mui/material';
import { useDispatch } from '../../../cartridges/Uberedux';
import { Icon, MightyButton, useThemeMode } from '../../../cartridges/System';
import { useCRUD, createAPI, setCRUD, Selected } from '../../../ELLA';

type CrudField = { name: string; value: any; required?: boolean };

export default function NeueAkte({}: { id?: string | number }) {
  const crudState = useCRUD();
  const akten = crudState?.akten;
  const open = akten?.open ?? false;
  const dispatch = useDispatch();
  const themeMode = useThemeMode();
  const iconSrc =
    themeMode === 'light' ? '/png/RA-MICRO_dark.png' : '/png/RA-MICRO_light.png';

  const fields: CrudField[] = akten?.fields ?? [];
  const getField = (name: string) => fields.find((f) => f.name === name);

  const microIDField = getField('microID');
  const mandantenField = getField('MandantenID');
  const versichererField = getField('VersichererID');

  const MandantenID = mandantenField?.value ?? 0;
  const VersichererID = versichererField?.value ?? 0;

  const microIDRef = React.useRef<HTMLInputElement>(null);
  const [overlay, setOverlay] = React.useState(false);
  const [validationOpen, setValidationOpen] = React.useState(false);
  const [validationMsg, setValidationMsg] = React.useState('');
  const [localValid, setLocalValid] = React.useState(false);

  // Focus microID on open
  React.useEffect(() => {
    if (open) {
      const t = setTimeout(() => microIDRef.current?.focus(), 250);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Validators
  const validateMicroID = (val: string) => /^\d+\/\d{2}$/.test(val.trim());
  const validateNumber = (val: string | number | null) =>
    val !== null && /^\d+$/.test(String(val).trim()) && Number(val) !== 0;

  // Recompute validity
  const computeValid = (arr: CrudField[]) => {
    const byName = Object.fromEntries(arr.map((f) => [f.name, f.value]));
    return (
      validateMicroID(String(byName.microID ?? '')) &&
      validateNumber(byName.MandantenID ?? 0) &&
      validateNumber(byName.VersichererID ?? 0)
    );
  };

  const handleFieldUpdate = (fieldName: string, value: string | number) => {
    if (!fields.length) return;

    const nextFields = fields.map((f) =>
      f.name === fieldName ? { ...f, value } : f
    );

    dispatch(setCRUD('akten', 'fields', nextFields));
    setLocalValid(computeValid(nextFields));
  };

  const resetForm = () => {
    if (!fields.length) return;
    const cleared = fields.map((f) => ({
      ...f,
      value:
        f.name === 'MandantenID' || f.name === 'VersichererID'
          ? 0
          : typeof f.value === 'number'
          ? 0
          : '',
    }));
    dispatch(setCRUD('akten', 'fields', cleared));
    setLocalValid(false);
  };

  const onCancel = () => {
    resetForm();
    dispatch(setCRUD('akten', 'open', false));
  };

  const handleSave = async () => {
    const microID = String(microIDField?.value ?? '');
    const mandanten = MandantenID;
    const versicherer = VersichererID;

    const currentValid =
      validateMicroID(microID) &&
      validateNumber(mandanten) &&
      validateNumber(versicherer);

    if (!currentValid) {
      const errors: string[] = [];
      if (!validateMicroID(microID))
        errors.push('- RA Micro ID muss im Format „123/25“ vorliegen');
      if (!validateNumber(mandanten)) errors.push('- Mandant ist erforderlich');
      if (!validateNumber(versicherer)) errors.push('- Versicherer ist erforderlich');
      setValidationMsg(errors.join('\n'));
      setValidationOpen(true);
      return;
    }

    setOverlay(true);
    try {
      await dispatch(
        createAPI('Akten', {
          microID,
          MandantenID: mandanten,
          VersichererID: versicherer,
        })
      );
      await new Promise((r) => setTimeout(r, 1000));
      resetForm();
      dispatch(setCRUD('akten', 'open', false));
    } catch (error) {
      console.error(error);
    } finally {
      setOverlay(false);
    }
  };

  const microIDValid = validateMicroID(String(microIDField?.value ?? ''));
  const getMicroIDAdornment = () => {
    if (!(microIDField?.value ?? '').trim()) return null;
    return (
      <InputAdornment position="end">
        <Icon icon={microIDValid ? 'tick' : ('info' as any)} color="primary" />
      </InputAdornment>
    );
  };

  const openMandantDialog = () => {
    dispatch(
      setCRUD('crudDialog', null, {
        icon: 'mandant',
        table: 'Mandanten',
        singular: 'Mandant',
        pk: 'MandantenID',
        id: MandantenID || null,
        onSelect: (row: any) =>
          handleFieldUpdate('MandantenID', row?.MandantenID ?? 0),
      })
    );
  };

  const openVersichererDialog = () => {
    dispatch(
      setCRUD('crudDialog', null, {
        icon: 'versicherer',
        table: 'Versicherer',
        singular: 'Versicherer',
        pk: 'VersichererID',
        id: VersichererID || null,
        onSelect: (row: any) =>
          handleFieldUpdate('VersichererID', row?.VersichererID ?? 0),
      })
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={() => {}}
        disableEscapeKeyDown
        fullWidth
        PaperProps={{ sx: { p: 2 } }}
      >
        <CardHeader
          avatar={<Icon icon="case" color="primary" />}
          subheader="Akte anlegen"
          action={
            <MightyButton
              mode="icon"
              label="Abbrechen"
              icon="cancel"
              onClick={onCancel}
            />
          }
        />

        <Grid container spacing={2} sx={{ mx: 2 }}>
          {/* Micro ID */}
          <Grid size={{ xs: 12 }}>
            <TextField
              inputRef={microIDRef}
              fullWidth
              variant="standard"
              value={microIDField?.value ?? ''}
              onChange={(e) => handleFieldUpdate('microID', e.target.value)}
              error={
                microIDField?.value !== undefined &&
                !microIDValid &&
                String(microIDField.value).trim() !== ''
              }
              helperText={
                microIDField?.value !== undefined &&
                !microIDValid &&
                String(microIDField.value).trim() !== ''
                  ? 'muss im Format „123/25“ vorliegen'
                  : ''
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ minWidth: 100, pr: 1 }}>
                    <CardMedia
                      component="img"
                      src={iconSrc}
                      alt="Micro"
                      sx={{ mt: -0.5, height: 24, width: '100%', objectFit: 'contain' }}
                    />
                  </InputAdornment>
                ),
                endAdornment: getMicroIDAdornment(),
              }}
            />
          </Grid>

          {/* Mandant */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Selected
              icon="mandant"
              table="Mandanten"
              pk="MandantenID"
              id={MandantenID || null}
              onClick={openMandantDialog}
              fallback="Mandant"
            />
          </Grid>

          {/* Versicherer */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Selected
              icon="versicherer"
              table="Versicherer"
              pk="VersichererID"
              id={VersichererID || null}
              onClick={openVersichererDialog}
              fallback="Versicherer"
            />
          </Grid>

          {/* Submit */}
          <Grid size={{ xs: 12 }}>
            <MightyButton
              fullWidth
              variant={localValid ? 'contained' : 'text'}
              sx={{ mt: 1 }}
              label="Neue Akte anlegen"
              icon="save"
              onClick={handleSave}
              disabled={overlay}
            />
          </Grid>
        </Grid>
      </Dialog>

      {/* Validation Dialog */}
      <Dialog
        open={validationOpen}
        onClose={() => setValidationOpen(false)}
        fullWidth
      >
        <DialogTitle>Formular ungültig</DialogTitle>
        <DialogContent sx={{ whiteSpace: 'pre-line' }}>
          {validationMsg}
        </DialogContent>
        <DialogActions>
          <MightyButton
            onClick={() => setValidationOpen(false)}
            variant="contained"
            label="OK"
            icon="tick"
            iconPlacement="right"
          />
        </DialogActions>
      </Dialog>

      {/* Busy overlay */}
      <Backdrop
        open={overlay}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          backgroundColor: 'rgba(0,0,0,0.4)',
        }}
      >
        <CircularProgress color="inherit" size={60} />
      </Backdrop>
    </>
  );
}

// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/Akten/AkteSheet.tsx
'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import {
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  InputAdornment,
  CardMedia,
  Backdrop,
  CircularProgress,
  IconButton as MuiIconButton,
  Grid,
} from '@mui/material';
import {
  useBus,
  useRecord,
  deleteAPI,
  updateAPI,
  readAPI,
  Selected,
  setCRUD,
  Registerkarten,
  useAkteDiff,
} from '../../ELLA';
import { useDispatch } from '../../cartridges/Uberedux';
import { MightyButton, Icon, useThemeMode } from '../../cartridges/System';

const validateMicroID = (val: string) => /^\d+\/\d{2}$/.test(val?.trim());
const validateNumber = (val: string | number | null) =>
  val !== null && /^\d+$/.test(String(val).trim());

function useFormState(record: any) {
  const [formData, setFormData] = React.useState<any>(null);
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [hasChanges, setHasChanges] = React.useState(false);

  React.useEffect(() => {
    if (record) {
      setFormData(record);
      setTouched({});
      setHasChanges(false);
    }
  }, [record]);

  const handleChange = (field: string, value: any) => {
    if (!formData) return;
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    setHasChanges(JSON.stringify(updated) !== JSON.stringify(record));
    if (!touched[field]) setTouched((t) => ({ ...t, [field]: true }));
  };

  const isValid =
    formData &&
    validateMicroID(formData.microID) &&
    validateNumber(formData.MandantenID) &&
    validateNumber(formData.VersichererID);

  return { formData, handleChange, touched, hasChanges, isValid };
}

export default function AkteSheet({ id }: { id: string | number }) {
  const akteDiff = useAkteDiff();
  const router = useRouter();
  const dispatch = useDispatch();
  const themeMode = useThemeMode();
  const record = useRecord('Akten', id);
  const bus = useBus();

  // --- Bus wiring
  const aktenBus = bus?.['Akten'] as
    | { lastFetched: number; fetching: boolean; fetched: boolean; data: any }
    | undefined;

  const rows: any[] = React.useMemo(
    () => (aktenBus?.data?.data as any[]) ?? [],
    [aktenBus?.data]
  );

  const akte = React.useMemo(
    () => rows.find((row: any) => row.AktenID === Number(id)),
    [rows, id]
  );

  const createdStr =
    akte?.created && akte.created !== '0'
      ? `erstellt ${moment(Number(akte.created)).fromNow()}`
      : '';
  const updatedStr =
    akte?.updated && akte.updated !== '0'
      ? `aktualisiert ${moment(Number(akte.updated)).fromNow()}`
      : '';
  const timeStr = [createdStr, updatedStr].filter(Boolean).join(', ');

  const { formData, handleChange, touched, hasChanges, isValid } =
    useFormState(record);

  const iconSrc =
    themeMode === 'light' ? '/png/RA-MICRO_dark.png' : '/png/RA-MICRO_light.png';

  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [editingMicroID, setEditingMicroID] = React.useState(false);
  const [overlay, setOverlay] = React.useState(false);

  // --- freshness & loading gates
  const isReading = Boolean(aktenBus?.fetching);
  const [waitingFresh, setWaitingFresh] = React.useState(false);
  const lastSeenUpdatedRef = React.useRef<number>(0);

  React.useEffect(() => {
    const u = Number(akte?.updated || 0);
    if (u > lastSeenUpdatedRef.current) {
      lastSeenUpdatedRef.current = u;
    }
  }, [akte?.updated]);

  React.useEffect(() => {
    if (!waitingFresh) return;
    const currentU = Number(akte?.updated || 0);
    if (currentU > lastSeenUpdatedRef.current) {
      lastSeenUpdatedRef.current = currentU;
      setWaitingFresh(false);
      setEditingMicroID(false);
    } else if (!isReading && aktenBus?.fetched) {
      setWaitingFresh(false);
    }
  }, [waitingFresh, akte?.updated, isReading, aktenBus?.fetched]);

  const handleRouteBack = () => router.push('/');

  const handleDeleteConfirmed = async () => {
    setConfirmDelete(false);
    setOverlay(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 50));
      await dispatch(deleteAPI('Akten', id as any, 'DELETED'));
    } finally {
      setOverlay(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!formData || !record) return;

    // fields changed in formData (microID, MandantID, VersichererID etc.)
    const updatedFields = Object.keys(formData).reduce((acc, key) => {
      if (formData[key] !== record[key]) acc[key] = formData[key];
      return acc;
    }, {} as Record<string, any>);

    // fields changed in Akte (accordion fields) → only keep newVal
    const diffFields = Object.entries(akteDiff || {}).reduce(
      (acc, [key, { newVal }]: any) => {
        acc[key] = newVal;
        return acc;
      },
      {} as Record<string, any>
    );

    // final payload is the merge
    const payload = { ...updatedFields, ...diffFields };

    if (Object.keys(payload).length > 0) {
      // console.log('💾 Speichern payload:', payload);
      setOverlay(true);
      try {
        // console.log('updateAPI', 'Akten', id, payload);
        await dispatch(updateAPI('Akten', id, payload));
        setWaitingFresh(true);
        await new Promise((r) => setTimeout(r, 500));
        await dispatch(readAPI('Akten'));
      } finally {
        setOverlay(false);
      }
    }
  };

  const renderMicroIDAdornment = () =>
    touched.microID && formData?.microID ? (
      <InputAdornment position="end">
        <Icon
          icon={validateMicroID(formData.microID) ? 'tick' : 'info'}
          color="primary"
        />
      </InputAdornment>
    ) : null;

  const openMandantDialog = () => {
    dispatch(
      setCRUD('crudDialog', null, {
        icon: 'mandant',
        table: 'Mandanten',
        singular: 'Mandant',
        pk: 'MandantenID',
        id: akte?.MandantenID ?? null,
        onSelect: (row: any) => {
          if (row?.MandantenID != null) {
            handleChange('MandantenID', row.MandantenID);
          }
        },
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
        id: akte?.VersichererID ?? null,
        onSelect: (row: any) => {
          if (row?.VersichererID != null) {
            handleChange('VersichererID', row.VersichererID);
          }
        },
      })
    );
  };

  const hideContent = overlay || isReading || waitingFresh;

  return (
    <>
      {/* <pre style={{ fontSize: 10 }}>
        akteDiff: {JSON.stringify(akteDiff, null, 2)}
      </pre> */}

      <Box sx={{ mt: 2 }}>
        {hideContent ? (
          <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Daten werden aktualisiert …
            </Typography>
          </Box>
        ) : (
          <>
            {/* MicroID row + actions */}
            <Box>
              <Box sx={{ display: 'flex' }}>
                {editingMicroID ? (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TextField
                      value={formData?.microID || ''}
                      onChange={(e) => handleChange('microID', e.target.value)}
                      margin="normal"
                      error={
                        touched.microID && !validateMicroID(formData?.microID)
                      }
                      helperText={
                        touched.microID && !validateMicroID(formData?.microID)
                          ? 'MicroID muss dem Format N/NN entsprechen'
                          : ''
                      }
                      InputProps={{
                        startAdornment: (
                          <InputAdornment
                            position="start"
                            sx={{ minWidth: 100, pr: 1 }}
                          >
                            <CardMedia
                              component="img"
                              src={iconSrc}
                              alt="Micro"
                              sx={{
                                height: 24,
                                width: '100%',
                                objectFit: 'contain',
                              }}
                            />
                          </InputAdornment>
                        ),
                        endAdornment: renderMicroIDAdornment(),
                      }}
                    />
                    <MuiIconButton
                      onClick={() => setEditingMicroID(false)}
                      size="small"
                      sx={{ ml: 1, mt: '8px' }}
                    >
                      <Icon icon="cancel" color="primary" />
                    </MuiIconButton>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      mt: 2,
                      cursor: 'pointer',
                      '&:hover': { opacity: 0.8 },
                    }}
                    onClick={() => setEditingMicroID(true)}
                  >
                    <CardMedia
                      component="img"
                      src={iconSrc}
                      alt="Micro"
                      sx={{
                        height: 24,
                        width: 100,
                        objectFit: 'contain',
                        mr: 2,
                        mt: -0.5,
                      }}
                    />
                    <Typography variant="h6" sx={{ mr: 1, mt: 0.25 }}>
                      {formData?.microID ?? '-'}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ flexGrow: 1 }} />
                <Box sx={{ mt: 2 }}>
                  <MightyButton
                    onClick={() => setConfirmDelete(true)}
                    mode="icon"
                    label="Löschen"
                    icon="delete"
                    variant="outlined"
                  />
                  <MightyButton
                    onClick={handleRouteBack}
                    mode="icon"
                    label="Schließen"
                    icon="cancel"
                    variant="outlined"
                  />
                </Box>
              </Box>

              {formData && akte && (
                <Grid container spacing={2} sx={{ mt: 4 }}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Box>
                      <Selected
                        icon="mandant"
                        table="Mandanten"
                        pk="MandantenID"
                        id={formData.MandantenID ?? akte.MandantenID ?? null}
                        onClick={openMandantDialog}
                      />
                    </Box>
                    <Box sx={{ mt: 1 }}>
                      <Selected
                        icon="versicherer"
                        table="Versicherer"
                        pk="VersichererID"
                        id={formData.VersichererID ?? akte.VersichererID ?? null}
                        onClick={openVersichererDialog}
                      />
                    </Box>
                    {!hideContent && (
                      <Box sx={{ mt: 1 }}>
                        <Typography
                          variant="caption"
                          color="primary"
                          sx={{ my: 3, ml: 0.5 }}
                        >
                          {timeStr}
                        </Typography>
                      </Box>
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 8 }}>
                    <Box
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Registerkarten id={id} />
                    </Box>
                  </Grid>
                </Grid>
              )}
            </Box>

            {((hasChanges && isValid) ||
              Object.keys(akteDiff || {}).length > 0) && (
              <Box
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  p: 2,
                  zIndex: (theme) => theme.zIndex.drawer + 2,
                }}
              >
                <MightyButton
                  onClick={handleSaveChanges}
                  label="Speichern"
                  icon="save"
                  iconPlacement="right"
                  variant="contained"
                  fullWidth
                />
              </Box>
            )}
          </>
        )}
      </Box>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Bestätigung</DialogTitle>
        <DialogContent>
          Möchten Sie diesen Datensatz wirklich löschen?
        </DialogContent>
        <DialogActions>
          <MightyButton
            label="Löschen"
            icon="delete"
            onClick={handleDeleteConfirmed}
            variant="contained"
          />
          <MightyButton
            mode="icon"
            label="Abbrechen"
            icon="cancel"
            onClick={() => setConfirmDelete(false)}
          />
        </DialogActions>
      </Dialog>

      <Backdrop
        open={overlay || isReading}
        sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}

'use client';
import { TCRUDDialogConfig } from '../../types';
import * as React from 'react';
import {
  Box,
  CardHeader,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Backdrop,
  CircularProgress,
  Grid,
} from '@mui/material';
import { useDispatch } from '../../../cartridges/Uberedux';
import { Icon, MightyButton } from '../../../cartridges/System';
import {
  useCRUD,
  setCRUD,
  useBus,
  IDSelect,
  Formular,
  Selected,
  readAPI,
} from '../../../ELLA';

export default function CRUDDialog() {
  const crud = useCRUD();
  const dispatch = useDispatch();
  const bus = useBus();

  const dialog: TCRUDDialogConfig | undefined = crud?.crudDialog;
  const open = !!dialog;

  const {
    table = '',
    singular = '',
    icon = 'default',
    pk = 'id',
    id,
  } = dialog || {};

  const selectMode = !!dialog?.onSelect;

  const [mode, setMode] = React.useState<'select' | 'create' | 'edit'>(
    selectMode ? 'select' : 'create'
  );

  const toKey = React.useCallback(
    (v: string | number | null | undefined) => (v == null ? '' : String(v)),
    []
  );

  const rows = React.useMemo<any[]>(() => {
    if (!dialog) return [];
    return bus?.[dialog.table]?.data?.data ?? [];
  }, [bus, dialog]);

  const [overlay, setOverlay] = React.useState(false);
  const [validationOpen, setValidationOpen] = React.useState(false);
  const [validationMsg, setValidationMsg] = React.useState('');

  const initialId = id === 0 || id == null ? null : id;
  const [selectedId, setSelectedId] = React.useState<string | number | null>(
    initialId
  );

  const [formDirty, setFormDirty] = React.useState(false);

  const [formKey, setFormKey] = React.useState(0);
  const bumpFormKey = () => setFormKey((k) => k + 1);

  const patchDialog = React.useCallback(
    (patch: Partial<TCRUDDialogConfig>) => {
      if (!dialog) return;
      dispatch(setCRUD('crudDialog', null, { ...dialog, ...patch }));
    },
    [dispatch, dialog]
  );

  React.useEffect(() => {
    const next = dialog?.id === 0 || dialog?.id == null ? null : dialog?.id;
    setSelectedId(next ?? null);
  }, [dialog?.id]);

  React.useEffect(() => {
    if (!open) return;
    setMode(selectMode ? 'select' : 'create');
    bumpFormKey();
  }, [open, selectMode]);

  const selectedRow = React.useMemo(() => {
    if (selectedId == null) return null;
    return rows.find((r) => toKey(r[pk]) === toKey(selectedId)) ?? null;
  }, [rows, pk, selectedId, toKey]);

  const onCancel = () => dispatch(setCRUD('crudDialog', null));

  const handleSaved = async (newId?: string | number) => {
  console.debug("CRUDDialog.handleSaved called with newId:", newId);

  setOverlay(true);
  try {
    if (selectMode && newId != null) {
      console.debug("Preselecting newId before refresh:", newId);
      setSelectedId(newId);
      patchDialog({ id: newId });
    }

    await dispatch(readAPI(table));
    console.debug("Table refreshed. Current selectedId:", newId);

    if (selectMode) {
      setMode('select');
      bumpFormKey();
    } else {
      onCancel();
    }
  } finally {
    setOverlay(false);
    setFormDirty(false);
  }
};


  const handleSaveConfirm = async () => {
    if (!dialog) return;
    if (!selectedRow) {
      setValidationMsg(
        `Kein Datensatz mit ${pk}=${selectedId ?? '—'} gefunden`
      );
      setValidationOpen(true);
      return;
    }
    setOverlay(true);
    try {
      dialog?.onSelect?.(selectedRow);
    } finally {
      setOverlay(false);
      onCancel();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectMode && mode === 'select' && !formDirty) {
        void handleSaveConfirm();
      }
    }
  };

  if (!open) return null;

  const dialogValid = crud?.crudDialog?.valid ?? false;

  const subheaderText = (() => {
    if (!selectMode) return `${singular} anlegen`;
    if (mode === 'select') return `${singular} auswählen`;
    if (mode === 'create') return `${singular} anlegen`;
    return `${singular} bearbeiten`;
  })();

  const goToCreate = () => {
    setFormDirty(false);
    setSelectedId(null);
    patchDialog({ id: undefined });
    dispatch(setCRUD(table, 'form', null));
    setMode('create');
    bumpFormKey();
  };

  const goToEdit = () => {
    if (selectedId == null) return;
    setFormDirty(false);
    patchDialog({ id: selectedId as any });
    setMode('edit');
    bumpFormKey();
  };

  const backToSelect = () => {
    setFormDirty(false);
    setMode('select');
    bumpFormKey();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onCancel}
        fullWidth
        PaperProps={{ sx: { p: 2 } }}
        onKeyDown={onKeyDown}
      >
        <CardHeader
          avatar={<Icon icon={icon as any} color="primary" />}
          // title={table}
          title={subheaderText}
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
          <Grid size={{ xs: 12 }}>
            {selectMode && mode === 'select' && (
              <Box sx={{ mb: 2 }}>
                <IDSelect
                  onChange={(val) => {
                    setSelectedId(val);
                    setFormDirty(false);
                    patchDialog({
                      id: val == null ? undefined : (val as any),
                    });
                  }}
                  config={{
                    id: selectedId ?? undefined,
                    label: `auswählen`,
                    table,
                    primaryKey: pk,
                    singular,
                  }}
                />

                {selectedId != null ? (
                  <Box sx={{ mt: 2 }}>
                    <Selected
                      icon={icon}
                      table={table}
                      pk={pk}
                      id={selectedId}
                      clickable={false}
                      hideHeader={true}
                    />
                  </Box>
                ) : (
                  <Box sx={{ mt: 4 }}>
                    <MightyButton
                      fullWidth
                      variant="contained"
                      icon="add"
                      label={`${singular} anlegen`}
                      onClick={goToCreate}
                    />
                  </Box>
                )}
              </Box>
            )}

            {mode === 'create' && (
              <Box sx={{ mt: 3 }}>
                <Formular
                  key={`form-${table}-create-${formKey}`}
                  selectedId={null}
                  onDirtyChange={setFormDirty}
                  onSaved={(newId) => handleSaved(newId)}
                />
              </Box>
            )}

            {selectMode && mode === 'edit' && selectedId != null && (
              <>
                <Box sx={{ mt: 3 }}>
                  <Formular
                    key={`form-${table}-edit-${toKey(selectedId)}-${formKey}`}
                    selectedId={selectedId}
                    onDirtyChange={setFormDirty}
                    onSaved={(newId) => handleSaved(newId)}
                  />
                </Box>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 1,
                    mt: 2,
                  }}
                >
                  <MightyButton
                    fullWidth
                    variant="text"
                    label="Zurück zur Auswahl"
                    icon="left"
                    onClick={backToSelect}
                  />
                  <MightyButton
                    fullWidth
                    variant="contained"
                    label="Auswahl bestätigen"
                    icon="save"
                    onClick={handleSaveConfirm}
                    disabled={formDirty}
                  />
                </Box>
              </>
            )}
          </Grid>

          {!selectMode && mode === 'create' && dialogValid && (
            <Grid size={{ xs: 12 }}>
              <MightyButton
                fullWidth
                variant="contained"
                sx={{ mt: 3 }}
                label={`${singular} speichern`}
                icon="save"
                onClick={() => {
                  const event = new Event('submit');
                  window.dispatchEvent(event);
                }}
              />
            </Grid>
          )}
        </Grid>

        {/* Footer actions */}
        <DialogActions>
          {selectMode && mode === 'create' && (
            <MightyButton
              mode="icon"
              label="Zurück"
              icon="left"
              onClick={backToSelect}
            />
          )}

          <Box sx={{ flexGrow: 1 }} />

          <MightyButton
            mode="icon"
            variant="contained"
            label={`${singular} anlegen`}
            icon="add"
            onClick={goToCreate}
          />
          <MightyButton
            mode="icon"
            variant="contained"
            label={`${singular} bearbeiten`}
            icon="edit"
            onClick={goToEdit}
          />
          <MightyButton
            label="wählen"
            variant="contained"
            icon="tick"
            iconPlacement='right'
            onClick={handleSaveConfirm}
          />
        </DialogActions>
      </Dialog>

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

      <Backdrop
        open={overlay}
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}

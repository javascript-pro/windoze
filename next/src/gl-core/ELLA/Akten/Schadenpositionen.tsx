// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/Akten/Schadenpositionen.tsx
'use client';
import * as React from 'react';
import {
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CardHeader,
  Table,
  TableRow,
  TableCell,
  TableBody,
  Box,
  TextField,
  MenuItem,
} from '@mui/material';

import { Icon, MightyButton } from '../../cartridges/System';
import { useDispatch } from '../../cartridges/Uberedux';
import { useBus, createAPI, deleteAPI, updateAPI } from '../../ELLA';

export type TSchadenpositionen = {
  id?: string | null;
};

export default function Schadenpositionen({ id = null }: TSchadenpositionen) {
  const bus = useBus();
  const dispatch = useDispatch();
  const theme = useTheme();

  const busData = bus?.['Schadenpositionen'];
  const schadenTypBus = bus?.['Schadentyp'];

  const rows: any[] = busData?.data?.data ?? [];
  const schadenTypRows: any[] = schadenTypBus?.data?.data ?? [];

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedRow, setSelectedRow] = React.useState<any | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const [amount, setAmount] = React.useState<string>('');
  const [remark, setRemark] = React.useState<string>('');
  const [schadenTyp, setSchadenTyp] = React.useState<string>('1'); // default Sonstiges

  const [initialValues, setInitialValues] = React.useState<any | null>(null);

  // pristine tracking
  const [amountTouched, setAmountTouched] = React.useState(false);
  const [schadenTypTouched, setSchadenTypTouched] = React.useState(false);

  // Only rows for this Akte
  const filtered = id
    ? rows.filter((row) => String(row.AktenID) === String(id))
    : [];

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);

  const borderBottom = '1px solid ' + theme.palette.divider;

  // validation helpers
  const isNumeric = (val: string) => {
    if (!val) return false;
    const normalized = val.replace(',', '.');
    return !isNaN(Number(normalized));
  };
  const amountError = amountTouched && (amount === '' || !isNumeric(amount));
  const schadenTypError = schadenTypTouched && !schadenTyp;

  const resetForm = () => {
    setAmount('');
    setRemark('');
    setSchadenTyp('1'); // reset to Sonstiges
    setAmountTouched(false);
    setSchadenTypTouched(false);
    setSelectedRow(null);
    setInitialValues(null);
  };

  const handleCreate = () => {
    if (!amount || !isNumeric(amount)) return;

    const normalized = amount.replace(',', '.');

    const payload: any = {
      AktenID: id,
      SchadentypID: schadenTyp,
      Betrag: parseFloat(normalized),
    };
    if (remark.trim() !== '') {
      payload.Bemerkung = remark.trim();
    }

    const typLabel =
      schadenTypRows.find((t) => String(t.SchadentypID) === String(schadenTyp))
        ?.Bezeichnung ?? 'Schadenposition';
    const formattedAmount = formatCurrency(parseFloat(normalized));

    if (selectedRow) {
      // --- UPDATE ---
      const successMessage = `Schadenposition ${formattedAmount} aktualisiert`;
      const updatePayload = {
        ...payload,
      };

      dispatch(
        updateAPI(
          'Schadenpositionen',
          selectedRow.SchadenpositionenID,
          updatePayload,
          successMessage
        )
      );
    } else {
      // --- CREATE ---
      const successMessage = `Schadenposition ${formattedAmount} (${typLabel}) erfolgreich hinzugefügt`;

      dispatch(createAPI('Schadenpositionen', payload, successMessage));
    }

    resetForm();
    setDialogOpen(false);
  };

  const handleDeleteConfirmed = () => {
    if (!selectedRow) return;

    const successMessage = `Schadenposition erfolgreich gelöscht`;
    const idToDelete = String(selectedRow.SchadenpositionenID);

    dispatch(deleteAPI('Schadenpositionen', idToDelete, successMessage));

    resetForm();
    setDialogOpen(false);
    setConfirmDelete(false);
  };

  // compute dirty state
  const formChanged =
    amount !== (initialValues?.amount ?? '') ||
    remark !== (initialValues?.remark ?? '') ||
    schadenTyp !== (initialValues?.schadenTyp ?? '');

  return (
    <>
      <Box sx={{ m: 1 }}>
          <MightyButton
            fullWidth
            variant="contained"
            label="Neue Schadenposition"
            icon="add"
            iconPlacement="right"
            onClick={() => {
              resetForm();
              setInitialValues({
                amount: '',
                remark: '',
                schadenTyp: '1',
              });
              setDialogOpen(true);
            }}
          />
        </Box>
      {/* Existing Schadenpositionen list */}
      <Box sx={{ mt: 2 }}>
        {filtered.length === 0 ? null : (
          <Table size="small">
            <TableBody>
              {filtered.map((row) => (
                <TableRow
                  key={row.SchadenpositionenID}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => {
                    const init = {
                      amount: String(row.Betrag ?? ''),
                      remark: row.Bemerkung ?? '',
                      schadenTyp: String(row.SchadentypID ?? '1'),
                    };
                    setSelectedRow(row);
                    setAmount(init.amount);
                    setRemark(init.remark);
                    setSchadenTyp(init.schadenTyp);
                    setInitialValues(init);
                    setDialogOpen(true);
                  }}
                >
                  <TableCell sx={{ borderBottom }}>
                    {schadenTypRows.find(
                      (t) => String(t.SchadentypID) === String(row.SchadentypID)
                    )?.Bezeichnung ?? row.SchadentypID}
                  </TableCell>
                  <TableCell sx={{ borderBottom }}>
                    {row.Bemerkung ?? '-'}
                  </TableCell>
                  <TableCell sx={{ borderBottom, textAlign: 'right' }}>
                    {formatCurrency(row.Betrag)}
                  </TableCell>
                </TableRow>
              ))}

              {/* Total row */}
              <TableRow>
                <TableCell sx={{ borderBottom, fontWeight: 'bold' }}>
                  Gesamt
                </TableCell>
                <TableCell sx={{ borderBottom }} />
                <TableCell
                  sx={{ borderBottom, textAlign: 'right', fontWeight: 'bold' }}
                >
                  {formatCurrency(
                    filtered.reduce((sum, r) => sum + (r.Betrag ?? 0), 0)
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
        
      </Box>

      {/* Dialog with form */}
      <Dialog
        fullWidth
        open={dialogOpen}
        onClose={() => {
          resetForm();
          setDialogOpen(false);
        }}
      >
        <CardHeader
          avatar={<Icon icon="schadenpositionen" color="primary" />}
          subheader={
            selectedRow
              ? 'Schadenposition bearbeiten'
              : 'Schadenposition hinzufügen'
          }
          action={
            <MightyButton
              mode="icon"
              label="Abbrechen"
              icon="cancel"
              onClick={() => {
                resetForm();
                setDialogOpen(false);
              }}
            />
          }
        />
        <DialogContent>
          {/* Betrag */}
          <TextField
            autoFocus
            label="Betrag"
            variant="standard"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => setAmountTouched(true)}
            fullWidth
            InputProps={{
              startAdornment: <Box sx={{ mr: 1 }}>€</Box>,
            }}
            helperText={
              amountError
                ? amount === ''
                  ? 'Betrag ist erforderlich'
                  : 'Muss eine Zahl sein'
                : ' '
            }
            sx={{ mb: 2 }}
          />

          {/* Schadentyp */}
          <TextField
            select
            label="Schadentyp"
            variant="standard"
            value={schadenTyp}
            onChange={(e) => setSchadenTyp(e.target.value)}
            onBlur={() => setSchadenTypTouched(true)}
            error={schadenTypError}
            helperText={schadenTypError ? 'Schadentyp ist erforderlich' : ' '}
          >
            {schadenTypRows.map((typ) => (
              <MenuItem key={typ.SchadentypID} value={String(typ.SchadentypID)}>
                {typ.Bezeichnung}
              </MenuItem>
            ))}
          </TextField>

          {/* Bemerkung */}
          <TextField
            label="Bemerkung"
            variant="outlined"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            fullWidth
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          {selectedRow && (
            <MightyButton
              mode="icon"
              label="Löschen"
              icon="delete"
              onClick={() => setConfirmDelete(true)}
            />
          )}
          {formChanged && (
            <MightyButton
              variant="contained"
              label={selectedRow ? 'Speichern' : 'Hinzufügen'} // dynamic label
              icon="save"
              onClick={handleCreate}
              disabled={!amount || !isNumeric(amount)}
            />
          )}
        </DialogActions>
      </Dialog>

      {/* Confirm delete dialog */}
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
    </>
  );
}

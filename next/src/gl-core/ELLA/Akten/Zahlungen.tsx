// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/Akten/Zahlungen.tsx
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
  Alert,
} from '@mui/material';

import { Icon, MightyButton } from '../../cartridges/System';
import { useDispatch } from '../../cartridges/Uberedux';
import moment from 'moment';
import 'moment/locale/de';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { useBus, createAPI, deleteAPI, updateAPI } from '../../ELLA';

export type TZahlungen = {
  id?: string | null;
};

export default function Zahlungen({ id = null }: TZahlungen) {
  const bus = useBus();
  const dispatch = useDispatch();
  const theme = useTheme();

  const busData = bus?.['Zahlungen'];
  const schadenTypBus = bus?.['Schadentyp'];
  const schadenposBus = bus?.['Schadenpositionen'];

  // memoised source rows
  const rows: any[] = React.useMemo(() => busData?.data?.data ?? [], [busData]);
  const schadenTypRows: any[] = React.useMemo(() => schadenTypBus?.data?.data ?? [], [schadenTypBus]);
  const schadenposRows: any[] = React.useMemo(() => schadenposBus?.data?.data ?? [], [schadenposBus]);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedRow, setSelectedRow] = React.useState<any | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const [amount, setAmount] = React.useState<string>('');
  const [date, setDate] = React.useState<string>(moment().format('YYYY-MM-DD'));
  const [remark, setRemark] = React.useState<string>('');
  const [schadenTyp, setSchadenTyp] = React.useState<string>('1');
  const [schadenposID, setSchadenposID] = React.useState<string>('');

  const [initialValues, setInitialValues] = React.useState<any | null>(null);

  // success/info messages local
  const [message, setMessage] = React.useState<{ type: 'success' | 'info'; text: string } | null>(
    null
  );

  // pristine tracking
  const [amountTouched, setAmountTouched] = React.useState(false);
  const [dateTouched, setDateTouched] = React.useState(false);
  const [schadenTypTouched, setSchadenTypTouched] = React.useState(false);
  const [schadenposTouched, setSchadenposTouched] = React.useState(false);

  // Zahlungen received (memoised)
  const filtered = React.useMemo(
    () => (id ? rows.filter((row) => String(row.AktenID) === String(id)) : []),
    [id, rows]
  );

  // Schadenpositionen available (memoised too)
  const availableSchadenpos = React.useMemo(
    () => (id ? schadenposRows.filter((row) => String(row.AktenID) === String(id)) : []),
    [id, schadenposRows]
  );

  // Group Zahlungen by SchadenpositionenID
  const grouped = React.useMemo(() => {
    const byPos: Record<string, any[]> = {};
    filtered.forEach((row) => {
      const posID = String(row.SchadenpositionenID ?? 'unknown');
      if (!byPos[posID]) byPos[posID] = [];
      byPos[posID].push(row);
    });
    return byPos;
  }, [filtered]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);

  // validation helpers
  const isNumeric = (val: string) => {
    if (!val) return false;
    const normalized = val.replace(',', '.');
    return !isNaN(Number(normalized));
  };
  const amountError = amountTouched && (amount === '' || !isNumeric(amount));
  const dateError = dateTouched && date === '';
  const schadenTypError = schadenTypTouched && !schadenTyp;
  const schadenposError = schadenposTouched && !schadenposID;

  const resetForm = () => {
    setAmount('');
    setDate(moment().format('YYYY-MM-DD'));
    setRemark('');
    setSchadenTyp('1');
    setSchadenposID('');
    setAmountTouched(false);
    setDateTouched(false);
    setSchadenTypTouched(false);
    setSchadenposTouched(false);
    setSelectedRow(null);
    setInitialValues(null);
  };

  const handleCreate = () => {
    if (!amount || !isNumeric(amount) || !date || !schadenposID) return;

    const normalized = amount.replace(',', '.');
    const accessDate = moment(date, 'YYYY-MM-DD').format('YYYY-MM-DD HH:mm:ss');

    const payload: any = {
      AktenID: String(id),
      SchadentypID: String(schadenTyp),
      SchadenpositionenID: String(schadenposID),
      Betrag: parseFloat(normalized),
      Datum: accessDate,
    };
    if (remark.trim() !== '') payload.Bemerkung = remark.trim();

    const typLabel =
      schadenTypRows.find((t) => String(t.SchadentypID) === String(schadenTyp))?.Bezeichnung ??
      'Schadentyp';
    const formattedAmount = formatCurrency(parseFloat(normalized));
    const formattedDate = moment(accessDate, 'YYYY-MM-DD HH:mm:ss').format('L');

    const successMessage = selectedRow
      ? `Zahlung ${formattedAmount} am ${formattedDate} aktualisiert`
      : `Zahlung von ${formattedAmount} am ${formattedDate} (${typLabel}) erfolgreich hinzugefügt`;

    if (selectedRow) {
      dispatch(updateAPI('Zahlungen', selectedRow.ZahlungenID, { ...payload }, successMessage));
    } else {
      dispatch(createAPI('Zahlungen', payload, successMessage));
    }

    setMessage({ type: 'success', text: successMessage });

    resetForm();
    setDialogOpen(false);
  };

  const handleDeleteConfirmed = () => {
    if (!selectedRow) return;
    const successMessage = `Zahlung vom ${moment(selectedRow.Datum, [
      'YYYY-MM-DD HH:mm:ss',
      moment.ISO_8601,
    ]).format('L')} erfolgreich gelöscht`;

    dispatch(deleteAPI('Zahlungen', selectedRow.ZahlungenID, successMessage));
    setMessage({ type: 'info', text: successMessage });

    resetForm();
    setDialogOpen(false);
    setConfirmDelete(false);
  };

  // dirty state
  const formChanged =
    !selectedRow ||
    amount !== (initialValues?.amount ?? '') ||
    date !== (initialValues?.date ?? '') ||
    remark !== (initialValues?.remark ?? '') ||
    schadenTyp !== (initialValues?.schadenTyp ?? '') ||
    schadenposID !== (initialValues?.schadenposID ?? '');

  // totals
  const totalSoll = availableSchadenpos.reduce((sum, pos) => sum + (pos.Betrag ?? 0), 0);
  const totalHaben = filtered.reduce((sum, row) => sum + (row.Betrag ?? 0), 0);
  const totalDiff = totalSoll - totalHaben;
  const totalSettled = Math.abs(totalDiff) < 0.005;

  return (
    <>
      {message && (
        <Alert severity={message.type} sx={{ mt: 1 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Box sx={{}}>
        <Box sx={{ m: 1 }}>
          <MightyButton
            fullWidth
            variant="contained"
            label="Neue Zahlung"
            icon="add"
            iconPlacement="right"
            onClick={() => {
              resetForm();
              setInitialValues({
                amount: '',
                date: moment().format('YYYY-MM-DD'),
                remark: '',
                schadenTyp: '1',
                schadenposID: '',
              });
              setDialogOpen(true);
            }}
          />
        </Box>
      </Box>

      {/* Existing Zahlungen list, grouped by Schadenposition */}
      <Box sx={{ mt: 2 }}>
        {availableSchadenpos.length === 0 ? null : (
          <Table size="small">
            <TableBody>
              {availableSchadenpos.map((pos) => {
                const posID = String(pos.SchadenpositionenID);
                const zahlungen = grouped[posID] ?? [];
                const requestedAmount = pos?.Betrag ?? 0;
                const receivedAmount = zahlungen.reduce((sum, r) => sum + (r.Betrag ?? 0), 0);
                const diff = requestedAmount - receivedAmount;
                const settled = Math.abs(diff) < 0.005;

                return (
                  <React.Fragment key={posID}>
                    <TableRow sx={{ backgroundColor: theme.palette.action.hover }}>
                      <TableCell colSpan={4} sx={{ fontWeight: 'bold' }}>
                        {`${
                          schadenTypRows.find((t) => String(t.SchadentypID) === String(pos.SchadentypID))
                            ?.Bezeichnung ?? 'Unbekannt'
                        } - Soll: ${formatCurrency(requestedAmount)}`}
                      </TableCell>
                    </TableRow>

                    {zahlungen.length > 0 ? (
                      zahlungen.map((row) => (
                        <TableRow
                          key={row.ZahlungenID}
                          hover
                          sx={{ cursor: 'pointer' }}
                          onClick={() => {
                            const init = {
                              amount: String(row.Betrag ?? ''),
                              date: row.Datum
                                ? moment(row.Datum, ['YYYY-MM-DD HH:mm:ss', moment.ISO_8601]).format(
                                    'YYYY-MM-DD'
                                  )
                                : moment().format('YYYY-MM-DD'),
                              remark: row.Bemerkung ?? '',
                              schadenTyp: String(row.SchadentypID ?? '1'),
                              schadenposID: String(row.SchadenpositionenID ?? ''),
                            };
                            setSelectedRow(row);
                            setAmount(init.amount);
                            setDate(init.date);
                            setRemark(init.remark);
                            setSchadenTyp(init.schadenTyp);
                            setSchadenposID(init.schadenposID);
                            setInitialValues(init);
                            setDialogOpen(true);
                          }}
                        >
                          <TableCell>
                            {row.Datum
                              ? moment(row.Datum, ['YYYY-MM-DD HH:mm:ss', moment.ISO_8601])
                                  .locale('de')
                                  .format('L')
                              : '—'}
                          </TableCell>
                          <TableCell>
                            {schadenTypRows.find(
                              (t) => String(t.SchadentypID) === String(row.SchadentypID)
                            )?.Bezeichnung ?? row.SchadentypID}
                          </TableCell>
                          <TableCell>{row.Bemerkung ?? '-'}</TableCell>
                          <TableCell sx={{ textAlign: 'right' }}>
                            {formatCurrency(row.Betrag)}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          sx={{ fontStyle: 'italic', color: theme.palette.text.secondary }}
                        >
                          Keine Zahlungen
                        </TableCell>
                      </TableRow>
                    )}

                    <TableRow>
                      <TableCell colSpan={3} sx={{ border: 'none', textAlign: 'right', fontWeight: 'bold' }} />
                      <TableCell
                        sx={{
                          border: 'none',
                          textAlign: 'right',
                          fontWeight: 'bold',
                          color: settled
                            ? theme.palette.success.main
                            : diff > 0
                            ? theme.palette.warning.main
                            : theme.palette.info.main,
                        }}
                      >
                        {formatCurrency(settled ? 0 : diff)}
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                );
              })}

              {/* Totals */}
              <TableRow sx={{ backgroundColor: theme.palette.action.selected }}>
                <TableCell colSpan={2} sx={{ border: 0 }} />
                <TableCell sx={{ fontWeight: 'bold', border: 0 }}>Gesamt Soll</TableCell>
                <TableCell sx={{ textAlign: 'right', border: 0, fontWeight: 'bold' }}>
                  {formatCurrency(totalSoll)}
                </TableCell>
              </TableRow>
              <TableRow sx={{ backgroundColor: theme.palette.action.selected }}>
                <TableCell colSpan={2} sx={{ border: 0 }} />
                <TableCell sx={{ fontWeight: 'bold', border: 0 }}>Gesamt Haben</TableCell>
                <TableCell sx={{ textAlign: 'right', border: 0, fontWeight: 'bold' }}>
                  {formatCurrency(totalHaben)}
                </TableCell>
              </TableRow>
              <TableRow sx={{ backgroundColor: theme.palette.action.selected }}>
                <TableCell colSpan={2} sx={{ border: 0 }} />
                <TableCell sx={{ fontWeight: 'bold', border: 0 }}>Differenz</TableCell>
                <TableCell
                  sx={{
                    border: 0,
                    textAlign: 'right',
                    fontWeight: 'bold',
                    color: totalSettled
                      ? theme.palette.success.main
                      : totalDiff > 0
                      ? theme.palette.warning.main
                      : theme.palette.info.main,
                  }}
                >
                  {formatCurrency(totalSettled ? 0 : totalDiff)}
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
          avatar={<Icon icon="zahlungen" color="primary" />}
          subheader={selectedRow ? 'Zahlung bearbeiten' : 'Zahlung hinzufügen'}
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
          <TextField
            select
            label="Schadenposition auswählen"
            variant="outlined"
            value={schadenposID}
            onChange={(e) => setSchadenposID(e.target.value)}
            onBlur={() => setSchadenposTouched(true)}
            error={schadenposError}
            helperText={schadenposError ? 'Schadenposition ist erforderlich' : ' '}
            fullWidth
            sx={{ mb: 2 }}
          >
            {availableSchadenpos.map((pos) => {
              const typLabel =
                schadenTypRows.find((t) => String(t.SchadentypID) === String(pos.SchadentypID))
                  ?.Bezeichnung ?? 'Unbekannt';
              return (
                <MenuItem key={pos.SchadenpositionenID} value={String(pos.SchadenpositionenID)}>
                  {`${typLabel} - ${formatCurrency(pos.Betrag)}`}
                </MenuItem>
              );
            })}
          </TextField>

          <TextField
            autoFocus
            label="Betrag"
            variant="standard"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => setAmountTouched(true)}
            fullWidth
            InputProps={{ startAdornment: <Box sx={{ mr: 1 }}>€</Box> }}
            helperText={
              amountError ? (amount === '' ? 'Betrag ist erforderlich' : 'Muss eine Zahl sein') : ' '
            }
            sx={{ mb: 2 }}
          />

          <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale="de">
            <DatePicker
              label="Datum"
              value={date ? moment(date, 'YYYY-MM-DD') : null}
              onChange={(newVal) => {
                setDateTouched(true);
                setDate(newVal ? newVal.format('YYYY-MM-DD') : '');
              }}
              slotProps={{
                textField: {
                  variant: 'standard',
                  error: dateError,
                  helperText: dateError ? 'Datum ist erforderlich' : ' ',
                },
                openPickerButton: { color: 'primary' },
              }}
            />
          </LocalizationProvider>

          <TextField
            select
            label="Schadentyp"
            variant="standard"
            value={schadenTyp}
            onChange={(e) => setSchadenTyp(e.target.value)}
            onBlur={() => setSchadenTypTouched(true)}
            error={schadenTypError}
            helperText={schadenTypError ? 'Schadentyp ist erforderlich' : ' '}
            sx={{ ml: 2, mb: 2 }}
          >
            {schadenTypRows.map((typ) => (
              <MenuItem key={typ.SchadentypID} value={String(typ.SchadentypID)}>
                {typ.Bezeichnung}
              </MenuItem>
            ))}
          </TextField>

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
              label="Speichern"
              icon="save"
              onClick={handleCreate}
              disabled={!amount || !isNumeric(amount) || !date || !schadenposID}
            />
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Bestätigung</DialogTitle>
        <DialogContent>Möchten Sie diesen Datensatz wirklich löschen?</DialogContent>
        <DialogActions>
          <MightyButton label="Löschen" icon="delete" onClick={handleDeleteConfirmed} variant="contained" />
          <MightyButton mode="icon" label="Abbrechen" icon="cancel" onClick={() => setConfirmDelete(false)} />
        </DialogActions>
      </Dialog>
    </>
  );
}

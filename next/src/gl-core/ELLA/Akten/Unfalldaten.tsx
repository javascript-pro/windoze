// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/Akten/Unfalldaten.tsx
'use client';
import * as React from 'react';
import { TUnfalldaten } from '../types';
import {
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
} from '@mui/material';
import { Icon } from '../../cartridges/System';
import { useDispatch } from '../../cartridges/Uberedux';
import {
  useAkte,
  useBus,
  AkteField,
  setAkte,
  resetAkte,
  setAkteDiff,
} from '../../ELLA';

export default function Unfalldaten({ id = null }: TUnfalldaten) {
  const dispatch = useDispatch();
  const akte = useAkte();

  const bus = useBus();
  const busData = bus?.['Akten'] as
    | { lastFetched: number; fetching: boolean; fetched: boolean; data: any }
    | undefined;

  const rows: any[] = busData?.data?.data ?? [];
  const record = id
    ? rows.find((row) => String(row.AktenID) === String(id))
    : null;

  // --- initialize akte from record once
  const didInitRef = React.useRef(false);
  React.useEffect(() => {
    if (record && !didInitRef.current) {
      Object.entries(record).forEach(([key, val]) => {
        dispatch(setAkte(key, val));
      });
      didInitRef.current = true;
    }
    return () => {
      dispatch(resetAkte());
      didInitRef.current = false;
    };
  }, [id, record, dispatch]);

  // --- compute diff between record (DB) and akte (form state)
  const diff = React.useMemo(() => {
    if (!record || !akte) return {};
    const changes: Record<string, { oldVal: any; newVal: any }> = {};
    Object.keys({ ...record, ...akte }).forEach((key) => {
      const oldVal = record[key];
      const newVal = akte[key];
      if (oldVal !== newVal) {
        changes[key] = { oldVal, newVal };
      }
    });
    return changes;
  }, [record, akte]);

  // --- push diff into Redux, but only if changed
  const lastDiffRef = React.useRef<string>('');
  React.useEffect(() => {
    const str = JSON.stringify(diff);
    if (str !== lastDiffRef.current) {
      lastDiffRef.current = str;
      dispatch(setAkteDiff(diff));
    }
  }, [diff, dispatch]);

  if (!record) {
    return (
      <Typography variant="body2" color="text.secondary">
        No record found.
      </Typography>
    );
  }

  return (
    <>
      {/* Debug */}
      {/* <pre style={{ fontSize: 10 }}>{JSON.stringify(diff, null, 2)}</pre> */}

      {/* Grunddaten */}
      <Accordion variant="outlined">
        <AccordionSummary expandIcon={<Icon icon="down" color="primary" />}>
          <Typography variant="body1">Grunddaten</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="datetime"
              label="Datum und Uhrzeit"
              value={akte?.UnfallDatum ?? null}
              onChange={(val) => dispatch(setAkte('UnfallDatum', val))}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Straße"
              value={akte?.UnfallStraße ?? null}
              onChange={(val) => dispatch(setAkte('UnfallStraße', val))}
            />
            <AkteField
              type="text"
              label="Ort"
              value={akte?.UnfallOrt ?? null}
              onChange={(val) => dispatch(setAkte('UnfallOrt', val))}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <AkteField
              type="text"
              variant="outlined"
              multiline
              rows={3}
              label="Schilderung"
              value={akte?.Unfallschilderung ?? null}
              onChange={(val) => dispatch(setAkte('Unfallschilderung', val))}
            />
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Mandant & Versicherung */}
      <Accordion variant="outlined" sx={{}}>
        <AccordionSummary expandIcon={<Icon icon="down" color="primary" />}>
          <Typography variant="body1">Mandant & Versicherung</Typography>
        </AccordionSummary>
        <AccordionDetails>
          
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Versicherungsscheinnummer"
              value={akte?.VersicherungsscheinNR ?? null}
              onChange={(val) => dispatch(setAkte('VersicherungsscheinNR', val))}
            />
            <AkteField
              type="text"
              label="Schadennummer"
              value={akte?.Schadennummer ?? null}
              onChange={(val) => dispatch(setAkte('Schadennummer', val))}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AkteField
              type="boolean"
              label="Fahrzeughalter"
              value={akte?.Halter ?? null}
              onChange={(val) => dispatch(setAkte('Halter', val))}
            />
            <AkteField
              type="boolean"
              label="Vollmacht"
              value={akte?.Vollmacht ?? null}
              onChange={(val) => dispatch(setAkte('Vollmacht', val))}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <AkteField
              type="text"
              variant="outlined"
              multiline
              rows={2}
              label="Beteiligte"
              value={akte?.Beteiligte ?? null}
              onChange={(val) => dispatch(setAkte('Beteiligte', val))}
            />
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Behörden */}
      <Accordion variant="outlined" sx={{ }}>
        <AccordionSummary expandIcon={<Icon icon="down" color="primary" />}>
          <Typography variant="body1">Behörden</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Polizei"
              value={akte?.Polizei ?? null}
              onChange={(val) => dispatch(setAkte('Polizei', val))}
            />
            <AkteField
              type="text"
              label="Polizeivorgangsnummer"
              value={akte?.VorgangsNRPol ?? null}
              onChange={(val) => dispatch(setAkte('VorgangsNRPol', val))}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Staatsanwaltschaft"
              value={akte?.Staatsanwaltschaft ?? null}
              onChange={(val) => dispatch(setAkte('Staatsanwaltschaft', val))}
            />
            <AkteField
              type="text"
              label="Aktenzeichen StA"
              value={akte?.AzStA ?? null}
              onChange={(val) => dispatch(setAkte('AzStA', val))}
            />
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Gutachten */}
      <Accordion variant="outlined" sx={{ }}>
        <AccordionSummary expandIcon={<Icon icon="down" color="primary" />}>
          <Typography variant="body1">Gutachten</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="date"
              label="Gutachtendatum"
              value={akte?.GutachtenDatum ?? null}
              onChange={(val) => dispatch(setAkte('GutachtenDatum', val))}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Sachverständiger"
              value={akte?.Sachverstaendiger ?? null}
              onChange={(val) => dispatch(setAkte('Sachverstaendiger', val))}
            />
            <AkteField
              type="text"
              label="Gutachtensnummer"
              value={akte?.Gutachtennummer ?? null}
              onChange={(val) => dispatch(setAkte('Gutachtennummer', val))}
            />
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Fahrzeuge */}
      <Accordion variant="outlined" sx={{ }}>
        <AccordionSummary expandIcon={<Icon icon="down" color="primary" />}>
          <Typography variant="body1">Fahrzeuge</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="boolean"
              label="Fahrbereit"
              value={akte?.fahrbereit ?? null}
              onChange={(val) => dispatch(setAkte('fahrbereit', val))}
            />
            <AkteField
              type="boolean"
              label="Vorfinanzierung möglich"
              value={akte?.VorfinanzierungMöglich ?? null}
              onChange={(val) =>
                dispatch(setAkte('VorfinanzierungMöglich', val))
              }
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Kennzeichen Mandant"
              value={akte?.KennzeichenMandant ?? null}
              onChange={(val) => dispatch(setAkte('KennzeichenMandant', val))}
            />
            <AkteField
              type="text"
              label="Kennzeichen Gegner"
              value={akte?.KennzeichenGegner ?? null}
              onChange={(val) => dispatch(setAkte('KennzeichenGegner', val))}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Eigentümerstatus"
              value={akte?.EigentuemerStatus ?? null}
              onChange={(val) => dispatch(setAkte('EigentuemerStatus', val))}
            />
            <AkteField
              type="text"
              label="Leasinggeber"
              value={akte?.Leasinggeber ?? null}
              onChange={(val) => dispatch(setAkte('Leasinggeber', val))}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Leasingnummer"
              value={akte?.LeasingNr ?? null}
              onChange={(val) => dispatch(setAkte('LeasingNr', val))}
            />
            <AkteField
              type="text"
              label="Bank"
              value={akte?.Bank ?? null}
              onChange={(val) => dispatch(setAkte('Bank', val))}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AkteField
              type="text"
              label="Darlehensnummer"
              value={akte?.DarlehensNr ?? null}
              onChange={(val) => dispatch(setAkte('DarlehensNr', val))}
            />
          </Box>
        </AccordionDetails>
      </Accordion>
    </>
  );
}

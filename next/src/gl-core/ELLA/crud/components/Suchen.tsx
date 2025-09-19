// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/components/Suchen.tsx
'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Paper,
  InputBase,
  IconButton,
  List,
  Popper,
  ListItemButton,
  ListItemText,
  ClickAwayListener,
  Typography,
} from '@mui/material';
import { Icon } from '../../../cartridges/System';
import { useBus, useLabel } from '../../../ELLA';

// Hidden helper that resolves a label and reports it up
function LabelResolver({
  id,
  onReady,
}: {
  id: number | string;
  onReady: (id: number | string, label: string) => void;
}) {
  const label = useLabel('Akten', id);
  React.useEffect(() => {
    if (label) onReady(id, label);
  }, [id, label, onReady]);
  return null;
}

export default function Suchen() {
  const router = useRouter();
  const bus = useBus();
  const akten = bus?.['Akten'];
  const { data = [] } = akten?.data ?? {};

  const [query, setQuery] = React.useState('');
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [labels, setLabels] = React.useState<Map<number | string, string>>(new Map());

  // Reset function
  const handleClear = React.useCallback(() => {
    setQuery('');
  }, []);

  // Escape key closes search
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClear();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleClear]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setAnchorEl(event.currentTarget);
  };

  const handleLabelReady = React.useCallback((id: number | string, lbl: string) => {
    setLabels(prev => {
      if (prev.get(id) === lbl) return prev;
      const next = new Map(prev);
      next.set(id, lbl);
      return next;
    });
  }, []);

  // Count how many labels we’ve resolved so far
  const resolvedCount = React.useMemo(() => {
    if (!data.length) return 0;
    let n = 0;
    for (const row of data) {
      if (labels.has(row.AktenID)) n++;
    }
    return n;
  }, [data, labels]);

  // Filter by label only (case-insensitive)
  const filteredData = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return data;
    return data.filter((akte: any) => {
      const lbl = labels.get(akte.AktenID);
      return lbl ? lbl.toLocaleLowerCase().includes(q) : false;
    });
  }, [data, labels, query]);

  return (
    <ClickAwayListener onClickAway={handleClear}>
      <Box>
        <Paper
          variant="outlined"
          sx={{ p: '2px 4px', display: 'flex', alignItems: 'center' }}
          ref={setAnchorEl}
        >
          <IconButton color="primary" sx={{ p: '10px' }} aria-label="search">
            <Icon icon="search" />
          </IconButton>
          <InputBase
            sx={{ ml: 1, flex: 1 }}
            placeholder="Akten durchsuchen..."
            inputProps={{ 'aria-label': 'Akten durchsuchen' }}
            value={query}
            onChange={handleInputChange}
          />

          {query && (
            <IconButton
              onClick={handleClear}
              sx={{ p: '10px' }}
              aria-label="Suche zurücksetzen"
            >
              <Icon icon="cancel" color="primary" />
            </IconButton>
          )}
        </Paper>

        <Popper
          open={!!query}
          anchorEl={anchorEl}
          placement="bottom-start"
          style={{ zIndex: 1300, width: anchorEl?.offsetWidth }}
        >
          <Paper
            variant="outlined"
            sx={{
              mt: 0.5,
              maxHeight: 300,
              overflow: 'auto',
              width: anchorEl?.offsetWidth,
            }}
          >
            {query && resolvedCount === 0 ? (
              // Labels not ready yet → avoid false "no hits"
              <List dense>
                <ListItemText
                  primary={
                    <Typography variant="body2" color="text.secondary">
                      Suche… (Labels werden geladen)
                    </Typography>
                  }
                />
              </List>
            ) : filteredData.length > 0 ? (
              <List dense>
                {filteredData.map((akte: any, i: number) => (
                  <ListItemButton
                    key={`suchen_akte_${akte.AktenID ?? i}`}
                    onClick={() => {
                      setQuery('');
                      router.push(`/akte/${akte.AktenID}`);
                    }}
                  >
                    <ListItemText
                      primary={
                        <Typography variant="body1" noWrap>
                          {labels.get(akte.AktenID) || `Akte #${akte.AktenID}`}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                ))}
              </List>
            ) : (
              <List dense>
                <ListItemText primary={`Keine Treffer für "${query}"`} />
              </List>
            )}

            {/* Hidden resolvers to populate the labels map (like in IDSelect) */}
            {Boolean(query) &&
              data.map((akte: any) => (
                <LabelResolver
                  key={`resolver_${akte.AktenID}`}
                  id={akte.AktenID}
                  onReady={handleLabelReady}
                />
              ))}
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
}

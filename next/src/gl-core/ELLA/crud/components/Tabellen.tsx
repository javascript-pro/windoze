// /gl-core/ELLA/crud/components/Tabellen.tsx
'use client';
import * as React from 'react';
import {
  Card,
  CardHeader,
  Box,
  List,
  Pagination,
  Select,
  MenuItem,
  FormControl,
  SelectChangeEvent,
  Typography,
} from '@mui/material';
import { 
  useBus, 
  Record,
  setCRUD,
} from '../../../ELLA';
import {
  Icon,
  MightyButton,
} from '../../../cartridges/System';
import {
  useDispatch,
} from '../../../cartridges/Uberedux';

export default function Tabellen({
  table = "Akten",
  pk="AktenID",
  mode = "latest",
  icon = "star",
}: {
  table: string;
  pk: string;
  mode?: 'latest' | 'other';
  icon?: string;
}) {
  const defaultPerPage = 10;
  const dispatch = useDispatch();
  const bus = useBus();
  const akten = bus?.[table];
  const { data = [] } = akten?.data ?? {};

  // state
  const [query] = React.useState('');
  const [labels, setLabels] = React.useState<Map<number, string>>(new Map());
  const [showNew] = React.useState(false);

  const [page, setPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(defaultPerPage);

  const handleLabelReady = React.useCallback((id: number, label: string) => {
    setLabels((prev) => {
      const next = new Map(prev);
      next.set(id, label);
      return next;
    });
  }, []);

  const handleNewAkte = () => {
    dispatch(setCRUD("akten", "open", true));
  };

  const filtered = React.useMemo(() => {
    let result = data;
    if (query) {
      const lower = query.toLowerCase();
      result = data.filter((akte: any) => {
        const labelStr = labels.get(akte?.AktenID)?.toLowerCase() ?? '';
        const matchesLabel = labelStr.includes(lower);
        const matchesFields = Object.values(akte).some((val) =>
          val?.toString().toLowerCase().includes(lower)
        );
        return matchesLabel || matchesFields;
      });
    }
    return [...result].sort((a: any, b: any) => {
      const aTime = Number(a.updated) || Number(a.created) || 0;
      const bTime = Number(b.updated) || Number(b.created) || 0;
      return bTime - aTime;
    });
  }, [query, data, labels]);

  const pageCount = Math.ceil(filtered.length / rowsPerPage);
  const paginated = React.useMemo(() => {
    if (query) return filtered;
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, query, rowsPerPage]);

  if (mode === 'other') return null;

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) =>
    setPage(value);
  const handleRowsPerPageChange = (event: SelectChangeEvent) => {
    setRowsPerPage(Number(event.target.value));
    setPage(1);
  };

  return (
    <Card variant="outlined">
      <CardHeader 
        avatar={<Icon icon={icon as any} color="primary" />}
        title={<Typography variant='h6'>{table}</Typography>}
        action={
          <MightyButton 
            label="neuen Akte"
            mode="icon"
            icon="add"
            iconPlacement="right"
            variant="outlined"
            onClick={ handleNewAkte }
          />
        }
      />

      {!showNew && filtered.length > 0 && (
        <>
          <List dense>
            {paginated.map((record: any, i: number) => (
              <Record
                key={`record_${i}`}
                mode="list"
                table={table}
                id={record[pk]}
                onLabelReady={handleLabelReady as any}
              />
            ))}
          </List>

          {/* ✅ Pagination + per-page selector underneath, centered */}
          {filtered.length > rowsPerPage && (
            <Box
              sx={{
                mt: 2,
                mb: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              
              <FormControl size="small" variant="standard">
                <Box sx={{display: "flex"}}>
                  
                  <Box>
                    <Select
                      labelId="rows-per-page-label"
                      value={rowsPerPage.toString()}
                      onChange={handleRowsPerPageChange}
                      disableUnderline
                    >
                      {[5, 10, 25, 50, 100].map((option) => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>
                  <Box>
                    <Typography variant='body2' sx={{mt: 0.25, ml: 0.5}}>
                      Einträge pro Seite anzeigen
                    </Typography>
                  </Box>
                </Box>
              </FormControl>
              {pageCount > 1 && (
                <Pagination
                  size="small"
                  color="standard"
                  count={pageCount}
                  page={page}
                  onChange={handlePageChange}
                />
              )}
            </Box>
          )}
        </>
      )}
    </Card>
  );
}

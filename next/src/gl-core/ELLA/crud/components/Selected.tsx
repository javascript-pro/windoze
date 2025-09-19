'use client';
import * as React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Typography,
  CardActionArea,
  Box,
} from '@mui/material';
import { Icon } from '../../../cartridges/System';
import { useBus, useLabel } from '../../../ELLA';

export type TSelected = {
  icon: string;
  table: string;
  pk: string;
  id: string | number | null;
  onClick?: () => void;
  clickable?: boolean;
  hideHeader?: boolean;
  fallback?: string; // placeholder if no selection
};

export default function Selected({
  icon,
  table,
  pk,
  id,
  onClick,
  clickable = true,
  hideHeader = false,
  fallback,
}: TSelected) {
  const bus = useBus();
  const data = bus?.[table]?.data?.data ?? [];
  const label = useLabel(table, id ?? undefined);

  const row = id ? data.find((item: any) => String(item[pk]) === String(id)) : null;
  const title = row ? label : fallback ?? label ?? '';

  const values = row
    ? [
        row.Straße || null,
        row.PLZ && row.Ort ? `${row.PLZ} ${row.Ort}` : row.PLZ || row.Ort || null,
        row.Telefonnummer || null,
        row.EMail || null,
      ].filter(Boolean)
    : [];

  const Inner = (
    <>
      {!hideHeader && (
        <CardHeader
          avatar={<Icon icon={icon as any} />}
          title={<Typography variant="body1">{title}</Typography>}
        />
      )}
      {values.length > 0 && (
        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <CardContent>
            {values.map((v, idx) => (
              <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                {v}
              </Typography>
            ))}
          </CardContent>
        </Box>
      )}
    </>
  );

  // --- if hideHeader: no Card wrapper, render raw content
  if (hideHeader) {
    return <>{Inner}</>;
  }

  // --- default: wrapped in Card
  return (
    <Card variant="outlined">
      {clickable ? (
        <CardActionArea onClick={onClick}>{Inner}</CardActionArea>
      ) : (
        Inner
      )}
    </Card>
  );
}

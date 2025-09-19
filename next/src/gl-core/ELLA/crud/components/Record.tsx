// /Users/goldlabel/GitHub/ella/next/src/gl-core/ELLA/crud/components/Record.tsx
'use client';
import * as React from 'react';
// import moment from 'moment';
// import 'moment/locale/de';
import { useRouter } from 'next/navigation';
import { ListItemButton, ListItemText, Typography } from '@mui/material';
import { 
  useLabel,
} from '../../../ELLA';

export default function Record({
  mode,
  table,
  id,
  onLabelReady,
}: {
  mode: 'list' | 'full';
  table: string;
  id: string | number;
  onLabelReady?: (id: string | number, label: string) => void;
}) {
  // moment.locale('de');

  const label = useLabel(table, id);
  const router = useRouter();

  const handleRouteTo = () => {
    // console.log("handleRouteTo", table, id);
    if (table === "Akten"){
      router.push(`/akte/${id.toString()}`);
    }
    // 
  };

  React.useEffect(() => {
    if (mode !== 'list') {
      window.alert(`No mode for ${mode}`);
    }
  }, [mode]);

  React.useEffect(() => {
    if (onLabelReady && label) {
      onLabelReady(id, label.toString());
    }
  }, [id, label, onLabelReady]);

  return (
    <ListItemButton onClick={handleRouteTo}>
      <ListItemText 
        primary={<Typography variant='body1'>
                    {label}
                  </Typography>} 
      />
    </ListItemButton>
  );
}

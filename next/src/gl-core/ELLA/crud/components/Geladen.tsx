// ella/next/src/gl-core/ELLA/components/Geladen.tsx
'use client';
import * as React from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Avatar,
  LinearProgress,
  Typography,
  Container,
} from '@mui/material';
import { MightyButton } from '../../../cartridges/System';
import { useSettings } from '../../../cartridges/Uberedux';

export default function Geladen() {
  const settings = useSettings();
  const { vs } = settings;

  const [timedOut, setTimedOut] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, 15000);
    return () => clearTimeout(timer);
  }, []);

  const handleErneut = () => {
    window.open('/', '_self');
  };

  return (

    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
      }}
    >
      <Container>
      <Card variant="outlined" sx={{ maxWidth: 350, mx: 'auto' }}>

        <CardHeader
          avatar={<Avatar src="/svg/favicon.svg" />}
          title={<Typography variant="body1">Ella vs {vs}</Typography>}
          subheader="wird geladen..."
        />
        <CardContent>
          {timedOut ? (
            <>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Entschuldigung… ELLA funktioniert nicht
              </Typography>
              
              <MightyButton
                fullWidth
                label="Seite neu laden"
                variant="contained"
                color="primary"
                icon="reset"
                iconPlacement='right'
                onClick={handleErneut}
              />
            </>
          ) : (
            null
          )}
          {!timedOut && <LinearProgress sx={{ width: '100%' }} />}
        </CardContent>
      </Card>
      </Container>
    </Box>
  );
}

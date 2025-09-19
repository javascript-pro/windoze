// ella/next/src/gl-core/ELLA/ELLA.tsx
'use client';
import * as React from 'react';
import { usePathname } from 'next/navigation';
import {
  Topbar,
  NeueAkte,
  CRUDDialog,
  Startseite,
  AkteSheet,
} from '../ELLA';

export default function ELLA() {
  let mc = <>Der Router hat nichts zu routen.</>;
  const pathname = usePathname();
  const lowerPath = pathname.toLowerCase();
  const isHome = lowerPath === '/';
  const isAkte = /^\/akte\/([^/]+)$/.test(lowerPath);

  if (isHome) {
    mc = <Startseite />;
  } else if (isAkte) {
    const match = lowerPath.match(/^\/akte\/([^/]+)$/);
    const id = match ? match[1] : '';
    mc = <>
      <Topbar />
      <AkteSheet id={id} />
    </>;
  }
  return <>
          <NeueAkte /> 
          <CRUDDialog />
          {mc}
        </>;
}

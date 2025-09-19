// ella/next/src/gl-core/cartridges/System/components/WordLink.tsx
'use client';
import * as React from 'react';
import { MightyButton } from '../../../cartridges/System';

type WordLinkProps = {
  link?: string;
};

export default function WordLink({ link }: WordLinkProps) {
  if (!link) return null;


  const handleClick = () => {
  const officeUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(window.location.origin + link)}`;
    window.open(officeUrl, '_blank');
  };


  return (
    <MightyButton
      mode="icon"
      icon="windows"
      label={link}
      onClick={handleClick}
    />
  );
}

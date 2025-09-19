// ella/next/src/app/layout.tsx
import pJSON from '../../../package.json';
import type { Metadata } from "next";
import { UbereduxProvider } from '../gl-core/cartridges/Uberedux';

export const metadata: Metadata = {
  title: `Ella ${pJSON.version}`,
  description: "Easy Legal Letter Assistant",
};

const appleTouchIcon = '/png/apple-touch-icon.png';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#001321" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href={appleTouchIcon} />
        <style>{`
          input:-webkit-autofill,
          textarea:-webkit-autofill,
          select:-webkit-autofill {
            -webkit-box-shadow: 0 0 0 1000px white inset !important;
            box-shadow: 0 0 0 1000px white inset !important;
            -webkit-text-fill-color: #001321 !important;
            transition: background-color 5000s ease-in-out 0s;
          }
        `}</style>
      </head>
      <body>
        <UbereduxProvider>{children}</UbereduxProvider>
      </body>
    </html>
  );
}

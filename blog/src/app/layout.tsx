import './globals.css';

import type { ReactNode } from 'react';

/**
 * `<html>` dil bilgisini `[locale]/layout.tsx` içinde alır. Burada istek
 * verisi (dil, oturum) okumak bütün sayfaları dinamik yapar.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}

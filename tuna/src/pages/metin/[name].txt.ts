import type { APIRoute } from 'astro';
import { YEARS, type Locale } from '../../data/content';
import { CODES } from '../../data/status';
import { monitorText, statusText } from '../../lib/terminal';

const locales: Locale[] = ['tr', 'en'];

/** tr.txt ana ekran, tr-2024.txt bir yıl, tr-404.txt bir durum kodu. */
export const getStaticPaths = () =>
  locales.flatMap((locale) => [
    { params: { name: locale }, props: { body: monitorText(locale, 2026) } },
    ...YEARS.map((year) => ({ params: { name: `${locale}-${year}` }, props: { body: monitorText(locale, year) } })),
    ...CODES.map((code) => ({ params: { name: `${locale}-${code}` }, props: { body: statusText(locale, code) } })),
  ]);

export const GET: APIRoute<{ body: string }> = ({ props }) => new Response(props.body);

import type { Locale, Year } from './content';

type Text = Record<Locale, string>;

/** `at` yıl ya da yıl-ay; `era` hangi yıl tuşunda öne çıkacağı. Şirket adı yazılmaz. */
export const log: { at: string; era: Year; text: Text }[] = [
  {
    at: '2026-01',
    era: 2026,
    text: { tr: 'Yeniden bağımsızım: anlık kurye ve QR menü sistemi, kendi sunucularım.', en: 'Independent again: a real-time courier and QR menu system, my own servers.' },
  },
  {
    at: '2025-04',
    era: 2024,
    text: { tr: 'Frontend, backend, mobil ve yapay zekâ takımlarının teknik lideri oldum.', en: 'Became technical lead of the frontend, backend, mobile and AI teams.' },
  },
  {
    at: '2024-09',
    era: 2024,
    text: { tr: "Bağımsız işlerde .NET Core ve NestJS ile kurumsal API'ler, iyzico ile ödeme akışları.", en: 'Independent work: enterprise APIs in .NET Core and NestJS, payment flows with iyzico.' },
  },
  {
    at: '2024-08',
    era: 2024,
    text: { tr: 'Bir insan kaynakları platformunun Next.js arayüzünü iyileştirdim.', en: 'Improved the Next.js interface of an HR platform.' },
  },
  {
    at: '2024-07',
    era: 2024,
    text: { tr: 'Bağımsız geliştirmeye döndüm: eski Node.js ve PHP projelerine ödeme sistemleri.', en: 'Back to independent development: payment systems for older Node.js and PHP projects.' },
  },
  {
    at: '2023-04',
    era: 2022,
    text: { tr: 'Blogdaki ilk yazım.', en: 'My first blog post.' },
  },
  {
    at: '2022-11',
    era: 2022,
    text: { tr: 'Bir yazılım şirketinde full stack geliştirici olarak işe başladım.', en: 'Joined a software company as a full stack developer.' },
  },
  {
    at: '2020-04',
    era: 2019,
    text: { tr: "GitHub'ı ilk kez kullandım. Kod yazmaya devam ediyordum ama çoğu GitHub'da değildi.", en: 'Used GitHub for the first time. I kept writing code, most of it outside GitHub.' },
  },
  {
    at: '2019',
    era: 2019,
    text: { tr: 'İki yıllık biyomedikal cihaz teknolojisi bölümüne ve bağımsız yazılım işlerine başladım.', en: 'Started a two-year biomedical device technology degree and independent software work.' },
  },
  {
    at: '2018',
    era: 2019,
    text: { tr: "Kod yazmaya başladım. O zamanlar GitHub kullanmıyordum.", en: 'Started writing code. I was not using GitHub back then.' },
  },
  {
    at: '2017',
    era: 2013,
    text: { tr: 'Meslek lisesinin tıbbi sekreterlik bölümünü bitirdim.', en: 'Finished medical administration at vocational high school.' },
  },
];

/** Her aracın yanında, özgeçmişe ya da projelere göre kullanıldığı dönemler. */
export const tools: { name: Text; items: [string, ...Year[]][] }[] = [
  {
    name: { tr: 'Web', en: 'Web' },
    items: [['Next.js', 2019, 2022, 2024, 2026], ['React', 2019], ['Svelte', 2022], ['Three.js', 2022]],
  },
  {
    name: { tr: 'Sunucu', en: 'Server' },
    items: [['NestJS', 2022, 2024, 2026], ['GraphQL', 2022, 2024], ['.NET Core', 2024], ['Node.js', 2024], ['PHP', 2024], ['Go', 2026], ['Java', 2026]],
  },
  {
    name: { tr: 'Mobil ve masaüstü', en: 'Mobile and desktop' },
    items: [['C#', 2019], ['Python', 2019, 2026], ['React Native', 2024], ['Flutter', 2026]],
  },
  {
    name: { tr: 'Veri', en: 'Data' },
    items: [['Prisma', 2022, 2026], ['TypeORM', 2022, 2026], ['Knex.js', 2022], ['Redis', 2022], ['RabbitMQ', 2022], ['PostgreSQL', 2026]],
  },
  {
    name: { tr: 'Altyapı', en: 'Infrastructure' },
    items: [['Kubernetes', 2026], ['GitLab', 2026], ['Harbor', 2026], ['MinIO', 2026], ['n8n', 2026]],
  },
];

export const repos: { slug: string; name: string; text: Text }[] = [
  { slug: 'pofuduk', name: 'Pofuduk', text: { tr: 'Masaüstünde yaşayan, sohbet edip iş yapabilen panda asistan.', en: 'A panda assistant that lives on the desktop, chats and gets things done.' } },
  { slug: 'ai-usage', name: 'AI Usage', text: { tr: 'Claude Code, Codex ve benzeri araçların limit ve token takibi.', en: 'Tracks limits and token use of Claude Code, Codex and similar tools.' } },
  { slug: 'tipis', name: 'Tıpış', text: { tr: 'Kanal hayvanlarını masaüstüne ve OBS yayınına indiren şerit.', en: 'Brings channel pets to the desktop and to OBS streams.' } },
  { slug: 'claude-asistan', name: 'Claude Asistan', text: { tr: 'Claude Code için Türkçe yardımcı panel.', en: 'A Turkish helper panel for Claude Code.' } },
];

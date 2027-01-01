import updated from './updated.json';

export type Locale = 'tr' | 'en';
type Text = Record<Locale, string>;

export const YEARS = [2013, 2019, 2022, 2024, 2026] as const;
export type Year = (typeof YEARS)[number];

/** Zaman çizelgesi 2013'ün başından verinin geldiği yılın sonuna uzanır. */
const [updatedYear, updatedMonth] = updated.date.split('-').map(Number);
export const TREND = { from: 2013, to: updatedYear + 1 };
const now = updatedYear + updatedMonth / 12;

export const eras: Record<Year, { key: Text; screen: Text; title: Text; note: Text; alarm: Text }> = {
  2013: {
    key: { tr: 'lise', en: 'school' },
    screen: { tr: 'Kâğıt şerit', en: 'Paper strip' },
    title: { tr: 'Önce hasta dosyaları', en: 'Patient files came first' },
    note: {
      tr: "Yazılımdan önce sağlık vardı: 2013'ten 2017'ye kadar meslek lisesinde tıbbi sekreterlik okudum.",
      en: 'Health care came before software: from 2013 to 2017 I studied medical administration at a vocational high school.',
    },
    alarm: {
      tr: "Elektrot takılı değil: kod yazmaya 2018'de başladım.",
      en: 'Lead off: I started writing code in 2018.',
    },
  },
  2019: {
    key: { tr: 'cihaz', en: 'devices' },
    screen: { tr: 'Ölçü aleti ekranı', en: 'Test meter' },
    title: { tr: 'Tıbbi cihazlar ve ilk bağımsız işler', en: 'Medical devices and first independent jobs' },
    note: {
      tr: "Isparta'da iki yıllık biyomedikal cihaz teknolojisi bölümüne başladım. Kod yazmaya 2018'de başlamıştım; bu yıl bağımsız yazılım işleri de almaya başladım: C# ve Python ile masaüstü otomasyonu, React ve Next.js ile web siteleri.",
      en: 'I started a two-year degree in biomedical device technology in Isparta. I had been writing code since 2018, and this year I also took on independent software work: desktop automation in C# and Python, websites in React and Next.js.',
    },
    alarm: {
      tr: "Nabız var, elektrot takılı değil: 2018'den beri kod yazıyordum ama GitHub kullanmıyordum.",
      en: 'There is a pulse, the lead is off: I had been writing code since 2018, just not on GitHub.',
    },
  },
  2022: {
    key: { tr: 'ekip', en: 'team' },
    screen: { tr: 'Klinik LCD', en: 'Clinic LCD' },
    title: { tr: 'Bir yazılım ekibinin içinde', en: 'Inside a software team' },
    note: {
      tr: "Kasım 2022'de bir yazılım şirketinde full stack geliştirici oldum. Bir turizm acentesi için üç dilli bir portalı tek başıma yazdım, Svelte ile televizyon ve yönetim uygulamaları geliştirdim.",
      en: 'In November 2022 I joined a software company as a full stack developer. I built a trilingual portal for a travel agency on my own, and TV and back-office apps in Svelte.',
    },
    alarm: {
      tr: 'Zayıf sinyal: 22 katkı. Şirket depolarındaki işler burada görünmez.',
      en: 'Weak signal: 22 contributions. Work in company repositories does not show here.',
    },
  },
  2024: {
    key: { tr: 'serbest', en: 'solo' },
    screen: { tr: 'Gece vardiyası', en: 'Night shift' },
    title: { tr: 'Yeniden bağımsız, ardından ekip lideri', en: 'Independent again, then team lead' },
    note: {
      tr: "Bir yerde çalışmadığım her dönemde olduğu gibi, Temmuz 2024'te de bağımsız geliştirmeye döndüm: ödeme sistemleri, .NET Core ve NestJS ile API'ler, Next.js ile siteler. Nisan 2025'te frontend, backend, mobil ve yapay zekâ takımlarının teknik liderliğini üstlendim.",
      en: 'As in every stretch without a job, I went back to independent development in July 2024: payment systems, APIs in .NET Core and NestJS, sites in Next.js. In April 2025 I became technical lead of the frontend, backend, mobile and AI teams at a company.',
    },
    alarm: {
      tr: 'Sinyal güçleniyor: 559 katkı, 2023 yılının yaklaşık on katı.',
      en: 'Signal rising: 559 contributions, about ten times 2023.',
    },
  },
  2026: {
    key: { tr: 'ürünler', en: 'products' },
    screen: { tr: 'Hasta başı monitörü', en: 'Bedside monitor' },
    title: { tr: 'Kendi ürünlerim, kendi sunucularım', en: 'My own products, my own servers' },
    note: {
      tr: "Yeniden bağımsızım; bir yerde çalışmadığım dönemlerde kendi başıma geliştirmeyi hiç bırakmadım. Flutter, Next.js ve NestJS ile anlık çalışan kurye ve QR menü sistemleri yazdım. Kubernetes, GitLab, Harbor ve MinIO'yu kendi fiziksel sunucularımda kurup yönetiyorum.",
      en: 'Independent again; whenever I was not employed somewhere, I kept building on my own. I built real-time courier and QR menu systems with Flutter, Next.js and NestJS. I set up and run Kubernetes, GitLab, Harbor and MinIO on my own physical servers.',
    },
    alarm: {
      tr: 'Nabız yüksek: katkı sayısı 2025 yılının yaklaşık on altı katı.',
      en: 'Heart rate high: about sixteen times the contributions of 2025.',
    },
  },
};

export const lanes: { id: string; name: Text; spans: { from: number; to: number; label?: Text; employed?: boolean }[] }[] = [
  {
    id: 'edu',
    name: { tr: 'Eğitim', en: 'Education' },
    spans: [
      { from: 2013.7, to: 2017.5, label: { tr: 'Tıbbi sekreterlik', en: 'Medical admin' } },
      { from: 2019.7, to: 2021.5, label: { tr: 'Biyomedikal', en: 'Biomedical' } },
    ],
  },
  {
    id: 'job',
    name: { tr: 'İş', en: 'Work' },
    spans: [
      // Bir yerde çalışmadığı her dönem bağımsız geliştirmeyle dolu; `employed` şirket işleridir.
      { from: 2019, to: 2022.83, label: { tr: 'Bağımsız', en: 'Independent' } },
      { from: 2022.83, to: 2024.5, label: { tr: 'Ekip', en: 'Team' }, employed: true },
      { from: 2024.5, to: 2024.6 },
      { from: 2024.6, to: 2024.7, employed: true },
      { from: 2024.7, to: 2025.25 },
      { from: 2025.25, to: 2026, label: { tr: 'Ekip', en: 'Team' }, employed: true },
      { from: 2026, to: now, label: { tr: 'Bağımsız', en: 'Solo' } },
    ],
  },
  {
    // GitHub sayıları 2020'de başlar; kod yazmak ondan önce başladı ve hiç kesilmedi.
    id: 'craft',
    name: { tr: 'Kod', en: 'Code' },
    spans: [{ from: 2018, to: now, label: { tr: "2018'den beri kod yazıyorum", en: 'Writing code since 2018' } }],
  },
];

const project = (id: string): Text => ({
  tr: `https://blog.tunahanipek.com/tr/proje/${id}`,
  en: `https://blog.tunahanipek.com/en/project/${id}`,
});

export const projects: { name: string; text: Text; stack: string; url: Text }[] = [
  {
    name: 'Dişcim',
    text: { tr: 'Diş klinikleri için randevu, hasta dosyası ve tahsilat platformu.', en: 'Appointments, patient files and payments for dental clinics.' },
    stack: 'Next.js, Prisma, PostgreSQL',
    url: project('44c0a85b-ff13-4327-903e-fb0bbecc65fb'),
  },
  {
    name: 'Possy',
    text: { tr: 'Garsondan mutfağa ve kasaya, restoranlar için POS.', en: 'POS for restaurants, from waiter to kitchen to till.' },
    stack: 'NestJS, Next.js, Flutter',
    url: project('6a6c0101-5069-478b-bfdd-3024bb160592'),
  },
  {
    name: 'Alicinvar',
    text: { tr: 'Alıcının ilan verdiği, eşleşmeleri puanlayan emlak pazarı.', en: 'A property market where buyers post and matches are scored.' },
    stack: 'NestJS, BullMQ, Next.js',
    url: project('032ac1ad-1c77-4b31-ade9-88e74f26e98c'),
  },
  {
    name: 'KSHUP',
    text: { tr: 'Satın alınan ürünü oyun sunucusuna kendisi teslim eden Minecraft pazar yeri.', en: 'A Minecraft marketplace that delivers purchases to the game server.' },
    stack: 'NestJS, Socket.IO, Next.js',
    url: project('49be9ba9-c2d7-4f21-baab-1e62b7722457'),
  },
  {
    name: 'Sofra',
    text: { tr: 'Evinde yemek yapanlarla ev yemeği arayanları buluşturan pazar yeri.', en: 'A marketplace connecting home cooks with people nearby.' },
    stack: 'NestJS, Prisma, Next.js',
    url: project('3578de13-a60f-4d6f-ad8e-5a7074aed6be'),
  },
  {
    name: 'Rift Roulette',
    text: { tr: "Sonucu Riot API'den kontrol eden League of Legends görevleri.", en: 'League of Legends challenges checked through the Riot API.' },
    stack: 'Next.js, Prisma, Riot API',
    url: project('e6843913-523d-4a75-b881-4060609033e0'),
  },
];

export const links = [
  { name: { tr: 'E-posta', en: 'E-mail' }, text: 'hello@tunahanipek.com', url: 'mailto:hello@tunahanipek.com' },
  { name: { tr: 'Blog', en: 'Blog' }, text: 'blog.tunahanipek.com', url: 'https://blog.tunahanipek.com' },
  { name: { tr: 'GitHub', en: 'GitHub' }, text: 'ipeq32', url: 'https://github.com/ipeq32' },
  { name: { tr: 'LinkedIn', en: 'LinkedIn' }, text: 'tunahanipek', url: 'https://www.linkedin.com/in/tunahanipek' },
];

export const ui = {
  tr: {
    title: 'Tunahan İPEK',
    description: 'Tunahan İPEK: full stack geliştirici. Kariyerimi bir hasta başı monitörü gibi okuyabileceğin tek sayfa.',
    role: 'Full stack geliştirici ve DevOps, Denizli',
    code: 'Kod nabzı',
    unit: 'GitHub katkısı',
    peak: 'En yoğun hafta',
    active: 'Etkin hafta',
    posts: 'Blog yazısı',
    noSignal: 'sinyal yok',
    scale: 'Her atım bir hafta. Yükseklikler karekök ölçekli, bütün yıllar aynı ölçekte.',
    scaleSmall: 'Her atım dört hafta. Yükseklikler karekök ölçekli, bütün yıllar aynı ölçekte.',
    honest: "Nabız ve sayılar yalnızca GitHub'ı gösterir. GitHub'dan önce de kod yazıyordum; GitHub'ı kullanırken de işlerimin bir bölümü şirketlerin özel depolarında ve kendi başka depolarımdaydı.",
    trend: 'Yıllara göre',
    codeLane: 'GitHub',
    postLane: 'Yazı',
    projects: 'Bağlı cihazlar',
    projectsNote: 'Seçtiğim altı proje. Her biri blogda ayrıntılı anlatılıyor.',
    keys: 'Yıl seç',
    other: 'English',
    otherHref: '/en/',
    base: '/',
    why: 'Neden görünmüyorlar?',
  },
  en: {
    title: 'Tunahan İPEK',
    description: 'Tunahan İPEK, full stack developer. My career on one page, read like a bedside patient monitor.',
    role: 'Full stack developer and DevOps, Denizli',
    code: 'Code pulse',
    unit: 'GitHub contributions',
    peak: 'Busiest week',
    active: 'Active weeks',
    posts: 'Blog posts',
    noSignal: 'no signal',
    scale: 'One beat is one week. Heights use a square-root scale, the same for every year.',
    scaleSmall: 'One beat is four weeks. Heights use a square-root scale, the same for every year.',
    honest: 'The pulse and the numbers show GitHub only. I was writing code before GitHub, and while using it part of my work stayed in private company repositories and in other repositories of my own.',
    trend: 'Year by year',
    codeLane: 'GitHub',
    postLane: 'Posts',
    projects: 'Connected devices',
    projectsNote: 'Six projects I picked. Each one is described in detail on the blog.',
    keys: 'Choose a year',
    other: 'Türkçe',
    otherHref: '/',
    base: '/en/',
    why: 'Why not?',
  },
} satisfies Record<Locale, Record<string, string>>;

export const panels = {
  tr: {
    days: (year: number) => `Gün gün ${year}`,
    daysSummary: (date: string, count: string, weekday: string) => `En yoğun gün ${date}, ${count} katkı. Haftanın en hareketli günü ${weekday.toLocaleLowerCase('tr')}.`,
    noDays: 'Bu yıldan GitHub kaydı yok.',
    weekdays: 'Haftanın günlerine göre katkı',
    perDay: 'Günlük katkı',
    log: 'Nöbet defteri',
    logNote: 'Seçtiğin yılın dönemi öne çıkar.',
    tools: 'Kullandıklarım',
    toolsNote: 'Seçtiğin dönemde elimde olanlar dolu görünür.',
    languages: 'Diller',
    languagesNote: (count: number) => `Herkese açık ${count} depomdaki kodun boyutuna göre.`,
    other: 'Diğer',
    repos: 'Açık depolar',
    reposNote: "Kodunu GitHub'da okuyabileceklerin.",
    posts: 'Son yazılar',
    postsNote: (count: number) => `Blogdaki ${count} yazının en yenileri.`,
    measured: 'Son ölçüm',
    version: 'Sürüm',
    privacy: 'Çerez ve izleyici yok',
  },
  en: {
    days: (year: number) => `${year}, day by day`,
    daysSummary: (date: string, count: string, weekday: string) => `Busiest day: ${date}, ${count} contributions. Busiest weekday: ${weekday}.`,
    noDays: 'No GitHub record from this year.',
    weekdays: 'Contributions by weekday',
    perDay: 'Contributions a day',
    log: 'Shift log',
    logNote: 'The period of the year you pick stands out.',
    tools: 'Tools',
    toolsNote: 'Filled ones were in use in the period you picked.',
    languages: 'Languages',
    languagesNote: (count: number) => `By code size in my ${count} public repositories.`,
    other: 'Other',
    repos: 'Open repositories',
    reposNote: 'You can read the code on GitHub.',
    posts: 'Latest posts',
    postsNote: (count: number) => `The newest of ${count} posts, written in Turkish.`,
    measured: 'Last reading',
    version: 'Version',
    privacy: 'No cookies, no trackers',
  },
};

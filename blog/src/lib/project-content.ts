import { decodeHtmlEntities } from '@/lib/html-entities';
import { stripHtmlText } from '@/lib/translation-form-utils';

/** Etiket olarak gösterilen teknolojiler: yazılış biçimleri → doğru ad. */
const TECHNOLOGIES: Record<string, string> = {
  nextjs: 'Next.js',
  react: 'React',
  reactnative: 'React Native',
  vue: 'Vue',
  vuejs: 'Vue',
  nuxt: 'Nuxt',
  nuxtjs: 'Nuxt',
  angular: 'Angular',
  svelte: 'Svelte',
  astro: 'Astro',
  typescript: 'TypeScript',
  nodejs: 'Node.js',
  nestjs: 'NestJS',
  express: 'Express',
  expressjs: 'Express',
  fastify: 'Fastify',
  python: 'Python',
  django: 'Django',
  fastapi: 'FastAPI',
  go: 'Go',
  rust: 'Rust',
  java: 'Java',
  spring: 'Spring',
  springboot: 'Spring Boot',
  kotlin: 'Kotlin',
  swift: 'Swift',
  php: 'PHP',
  laravel: 'Laravel',
  wordpress: 'WordPress',
  net: '.NET',
  flutter: 'Flutter',
  dart: 'Dart',
  electron: 'Electron',
  electronjs: 'Electron',
  tauri: 'Tauri',
  prisma: 'Prisma',
  drizzle: 'Drizzle',
  typeorm: 'TypeORM',
  postgresql: 'PostgreSQL',
  postgres: 'PostgreSQL',
  mysql: 'MySQL',
  sqlite: 'SQLite',
  mongodb: 'MongoDB',
  redis: 'Redis',
  minio: 'MinIO',
  bull: 'BullMQ',
  bullmq: 'BullMQ',
  rabbitmq: 'RabbitMQ',
  kafka: 'Kafka',
  graphql: 'GraphQL',
  websocket: 'WebSocket',
  websockets: 'WebSocket',
  socketio: 'Socket.IO',
  docker: 'Docker',
  kubernetes: 'Kubernetes',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  bootstrap: 'Bootstrap',
  supabase: 'Supabase',
  firebase: 'Firebase',
  stripe: 'Stripe',
  iyzico: 'iyzico',
  riotapi: 'Riot API',
  openai: 'OpenAI',
  gemini: 'Gemini',
  threejs: 'Three.js',
};

const TECHNOLOGY_HEADING =
  /^(teknolojiler|teknoloji yığını|kullanılan teknolojiler|technologies|tech stack|technology stack)$/i;
const INTRO_HEADING = /^(giriş|introduction)$/i;

const HEADING = /<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i;
const LIST_ITEM = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;

const LEAD_MAX = 420;
const SUMMARY_MAX = 220;

function toText(html?: string): string {
  return decodeHtmlEntities(stripHtmlText(html));
}

function technologyName(value: string): string | undefined {
  return TECHNOLOGIES[value.toLowerCase().replace(/[^a-z0-9]/g, '')];
}

/** Sınıra sığan tam cümleler; ilk cümle bile sığmıyorsa boş döner. */
function takeSentences(text: string, max: number): string {
  if (text.length <= max) return text;

  const sentences = text.match(/\S[\s\S]*?[.!?]+(?=\s|$)\s*/g) ?? [];
  let result = '';
  for (const sentence of sentences) {
    if ((result + sentence).trim().length > max) break;
    result += sentence;
  }
  return result.trim();
}

/** Cümle ortasında kesmez; ilk cümle uzunsa kelime sınırında kısaltır. */
function shorten(text: string, max: number): string {
  const sentences = takeSentences(text, max);
  if (sentences || !text) return sentences;

  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export type ProjectContent = {
  /** Kart, arama sonucu ve paylaşım metni. */
  summary: string;
  /** Sayfanın girişinde gösterilen ilk paragraf; uzunsa yalnızca ilk cümleleri. */
  lead: string;
  /** Başta gösterilenler çıkarılmış gövde. */
  body: string;
  technologies: string[];
};

/** Proje açıklamasını (güvenli HTML) sayfada ayrı gösterilen parçalara ayırır. */
export function parseProjectContent(html: string): ProjectContent {
  let body = html.trim();

  const firstHeading = body.match(HEADING);
  if (
    firstHeading?.index === 0 &&
    INTRO_HEADING.test(toText(firstHeading[1]))
  ) {
    body = body.slice(firstHeading[0].length).trim();
  }

  const technologies = new Set<string>();
  const technologySection = [
    ...body.matchAll(
      /<h[1-6]\b[^>]*>((?:(?!<\/h[1-6]>)[\s\S])*)<\/h[1-6]>\s*<(ul|ol)\b[^>]*>([\s\S]*?)<\/\2>/gi
    ),
  ].find((match) => TECHNOLOGY_HEADING.test(toText(match[1])));

  if (technologySection) {
    const items = [...technologySection[3].matchAll(LIST_ITEM)].map((match) =>
      toText(match[1])
    );
    for (const item of items) {
      const name = technologyName(item.split(/:|\s[–—-]\s/)[0]);
      if (name) technologies.add(name);
    }
    // Yalnızca adlardan oluşan liste etiketlerle aynı şeyi söyler.
    if (items.every((item) => technologyName(item))) {
      body = body.replace(technologySection[0], '').trim();
    }
  }

  const firstParagraph = body.match(/^<p\b[^>]*>([\s\S]*?)<\/p>/i);
  const introHtml = firstParagraph?.[1].trim() ?? '';
  const intro = toText(introHtml);
  let lead = intro.length <= LEAD_MAX ? intro : '';
  let restHtml = '';
  if (!lead && !introHtml.includes('<')) {
    // Uzun paragraf: ilk cümleler girişe çıkar, kalanı gövdede sürer.
    const start = takeSentences(introHtml, LEAD_MAX);
    lead = toText(start);
    restHtml = introHtml.slice(start.length).trim();
  }
  if (firstParagraph && lead) {
    const rest = body.slice(firstParagraph[0].length).trim();
    body = restHtml ? `<p>${restHtml}</p>${rest}` : rest;
  }

  return {
    summary: shorten(intro || toText(body), SUMMARY_MAX),
    lead,
    body,
    technologies: [...technologies],
  };
}

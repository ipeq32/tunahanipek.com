import type { Locale, Year } from './content';

type Text = Record<Locale, string>;

export const CODES = ['404', '418', '429', '451', '500'] as const;
export type Code = (typeof CODES)[number];

/** `screen` hangi yılın ekran renklerinin kullanılacağıdır. */
export const statuses: Record<Code, { screen: Year; key: Text; name: Text; title: Text; text: Text; hint: Text }> = {
  404: {
    screen: 2026,
    key: { tr: 'kayıp', en: 'lost' },
    name: { tr: 'sayfa bulunamadı', en: 'page not found' },
    title: { tr: 'Elektrot takılı değil', en: 'Lead off' },
    text: {
      tr: 'Aradığın sayfadan sinyal gelmiyor. Adres yanlış yazılmış olabilir ya da bu sayfa monitöre hiç takılmadı.',
      en: 'No signal from the page you are looking for. The address may be mistyped, or this page was never plugged in.',
    },
    hint: { tr: 'Önce adresi kontrol et, sonra kabloyu.', en: 'Check the address first, then the cable.' },
  },
  418: {
    screen: 2019,
    key: { tr: 'çay', en: 'tea' },
    name: { tr: 'ben bir çaydanlığım', en: "I'm a teapot" },
    title: { tr: 'Çay molası', en: 'Tea break' },
    text: {
      tr: 'Bu monitörden kahve istedin ama o şu an çay demliyor. Nabız düşük, keyif yerinde.',
      en: 'You asked this monitor for coffee, but it is busy brewing tea. Heart rate low, spirits high.',
    },
    hint: { tr: 'Demini alınca haber verir.', en: 'It will let you know when it has steeped.' },
  },
  429: {
    screen: 2013,
    key: { tr: 'yavaş', en: 'slow down' },
    name: { tr: 'çok fazla istek', en: 'too many requests' },
    title: { tr: 'Nabız fırladı', en: 'Heart racing' },
    text: {
      tr: 'Kısa sürede çok fazla istek geldi, monitör yetişemiyor. Derin bir nefes al, biraz sonra yeniden dene.',
      en: 'Too many requests in a short time and the monitor cannot keep up. Take a deep breath and try again in a moment.',
    },
    hint: { tr: 'Burnundan al, ağzından ver.', en: 'In through the nose, out through the mouth.' },
  },
  451: {
    screen: 2022,
    key: { tr: 'gizli', en: 'private' },
    name: { tr: 'gizlilik nedeniyle kapalı', en: 'withheld for privacy' },
    title: { tr: 'Hasta dosyası gizlidir', en: 'Patient files are confidential' },
    text: {
      tr: "2018'den beri kod yazıyorum ama hepsi burada görünmez. Bir bölümü GitHub'ı kullanmaya başlamadan öncesinden, bir bölümü şirketlerin özel depolarında ve kendi başka depolarımda. Özel olanların adlarını da içeriklerini de paylaşmıyorum.",
      en: 'I have been writing code since 2018, but not all of it shows here. Some of it predates my time on GitHub, some sits in private company repositories and in other repositories of my own. I share neither names nor contents of the private ones.',
    },
    hint: { tr: 'Anlatabildiklerim Bağlı cihazlar bölümünde.', en: 'What I can talk about is under Connected devices.' },
  },
  500: {
    screen: 2024,
    key: { tr: 'parazit', en: 'noise' },
    name: { tr: 'sunucu hatası', en: 'server error' },
    title: { tr: 'Kablolar karıştı', en: 'Crossed wires' },
    text: {
      tr: 'Sorun sende değil, monitörde. Sayfayı yenile; düzelmezse bana yaz, tornavidayla geliyorum.',
      en: 'It is not you, it is the monitor. Reload the page; if it stays like this, write to me and I will bring a screwdriver.',
    },
    hint: { tr: 'Biyomedikal servis yolda.', en: 'Biomedical service is on its way.' },
  },
};

export const statusUi: Record<Locale, { back: string; keys: string; pulse: string }> = {
  tr: { back: 'Monitöre dön', keys: 'Başka bir kod aç', pulse: 'Arıza kaydı' },
  en: { back: 'Back to the monitor', keys: 'Open another code', pulse: 'Fault log' },
};

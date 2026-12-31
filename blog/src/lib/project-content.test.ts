import { describe, expect, it } from 'vitest';

import { parseProjectContent } from '@/lib/project-content';

const NEW_TEXT = `<p>Salonun tanıtım sitesi. Randevu WhatsApp üzerinden alınır.</p>
<h3>Ne yaptım</h3><ul><li>Randevu düğmesi</li></ul>
<h3>Teknolojiler</h3><ul><li>Next.js</li><li>tailwind</li></ul>`;

describe('parseProjectContent', () => {
  it('uses the opening paragraph as lead and card text', () => {
    const content = parseProjectContent(NEW_TEXT);
    expect(content.lead).toBe(
      'Salonun tanıtım sitesi. Randevu WhatsApp üzerinden alınır.'
    );
    expect(content.summary).toBe(content.lead);
    expect(content.body).not.toContain('Salonun tanıtım sitesi');
    expect(content.body).toContain('Randevu düğmesi');
  });

  it('turns a plain technology list into labels and removes the section', () => {
    const content = parseProjectContent(NEW_TEXT);
    expect(content.technologies).toEqual(['Next.js', 'Tailwind CSS']);
    expect(content.body).not.toContain('Teknolojiler');
  });

  it('keeps explained or unknown entries in the text', () => {
    const content = parseProjectContent(
      '<p>Kısa.</p><h3>Teknoloji yığını</h3><ul><li><strong>NestJS</strong>: sunucu</li><li>Sigortalı taşıma: güvence</li><li>HTML: sayfa</li></ul>'
    );
    expect(content.technologies).toEqual(['NestJS']);
    expect(content.body).toContain('Sigortalı taşıma');
    expect(content.body).toContain('sunucu');
  });

  it('skips an introduction heading so the summary starts with a sentence', () => {
    const content = parseProjectContent(
      '<h3>Giriş</h3><p>Kurye uygulaması.</p><h3>Amaç</h3><p>Hız.</p>'
    );
    expect(content.summary).toBe('Kurye uygulaması.');
    expect(content.body).toBe('<h3>Amaç</h3><p>Hız.</p>');
  });

  it('leads with the first sentences of a long paragraph and keeps the rest', () => {
    const sentence =
      'Bu cümle yüz karakterden biraz kısa olsun diye yazılmış sıradan bir cümledir.';
    const text = Array.from({ length: 8 }, (_, i) => `${i + 1}) ${sentence}`);
    const content = parseProjectContent(`<p>${text.join(' ')}</p><p>Son.</p>`);
    expect(content.lead).toBe(text.slice(0, 5).join(' '));
    expect(content.body).toBe(`<p>${text.slice(5).join(' ')}</p><p>Son.</p>`);
    expect(content.summary).toBe(text.slice(0, 2).join(' '));
  });

  it('does not split a long paragraph that has links or bold text', () => {
    const html = `<p><strong>Site.</strong> ${'Kelime '.repeat(80)}biter.</p>`;
    const content = parseProjectContent(html);
    expect(content.lead).toBe('');
    expect(content.body).toBe(html);
  });

  it('does not take the dot in a domain name for the end of a sentence', () => {
    const content = parseProjectContent(
      `<p>Alicinvar.com, alıcı ile emlakçıyı buluşturur. ${'Uzun devam cümlesi '.repeat(14)}biter.</p>`
    );
    expect(content.summary).toBe(
      'Alicinvar.com, alıcı ile emlakçıyı buluşturur.'
    );
  });

  it('shows escaped characters as plain text', () => {
    expect(parseProjectContent('<p>Spa &amp; masaj</p>').summary).toBe(
      'Spa & masaj'
    );
  });

  it('handles text without paragraphs and empty text', () => {
    expect(parseProjectContent('').summary).toBe('');
    expect(parseProjectContent('<ul><li>Tek madde</li></ul>').summary).toBe(
      'Tek madde'
    );
  });
});

import { describe, expect, it } from 'vitest';

import { buildExpandPrompt } from '@/lib/ai/prompts';
import type { ProjectBrief } from '@/lib/validations/ai-settings';

function prompt(brief?: ProjectBrief, language = 'tr') {
  return buildExpandPrompt({
    contentType: 'project',
    language,
    fields: { title: 'Kurye' },
    brief,
  });
}

describe('project prompt', () => {
  it('asks only for what the sources can answer when the owner gives no notes', () => {
    const text = prompt();
    expect(text).toContain('### Neler yapabiliyor');
    expect(text).toContain('### Teknolojiler');
    expect(text).not.toContain('### Ne yaptım');
    expect(text).not.toContain('### Nasıl çalışıyor');
    expect(text).not.toContain('### Sonuç');
    expect(text).toContain('do not mention who did the work');
  });

  it('adds the sections the notes can fill', () => {
    const text = prompt({
      contribution: 'Sunucuyu yazdım',
      problem: 'Kuryeler sipariş seçiyor',
      result: 'Üç şubede kullanılıyor',
    });
    expect(text).toContain('- What the developer did: Sunucuyu yazdım');
    expect(text).toContain('### Ne yaptım');
    expect(text).toContain('### Nasıl çalışıyor');
    expect(text).toContain('### Sonuç');
    expect(text).toContain('Add nothing to it');
    expect(text).toContain('first person only in the "Ne yaptım" section');
    expect(text).toContain('### Neler yapabiliyor');
  });

  it('ignores blank notes and uses English headings for English', () => {
    const text = prompt({ contribution: '   ' }, 'en');
    expect(text).toContain('### What it can do');
    expect(text).not.toContain('### What I built');
  });
});

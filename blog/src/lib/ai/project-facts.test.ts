import { describe, expect, it } from 'vitest';

import {
  dropBusinessServices,
  dropUnsupportedTechnologies,
} from '@/lib/ai/project-facts';

const TEXT = `Panel.

### Teknolojiler
- Next.js
- **BullMQ**
- MongoDB

### Sonuç
Yayında.`;

describe('dropUnsupportedTechnologies', () => {
  it('removes technologies the sources never mention', () => {
    const result = dropUnsupportedTechnologies(
      TEXT,
      'Teknolojiler',
      'nextjs ile yazıldı, kuyruk bullmq'
    );
    expect(result).toContain('- Next.js');
    expect(result).toContain('- **BullMQ**');
    expect(result).not.toContain('MongoDB');
    expect(result).toContain('### Sonuç\nYayında.');
  });

  it('removes the whole section when nothing is supported', () => {
    const result = dropUnsupportedTechnologies(
      TEXT,
      'Teknolojiler',
      'bir panel'
    );
    expect(result).not.toContain('Teknolojiler');
    expect(result).toContain('Yayında.');
  });

  it('leaves text without that section alone', () => {
    expect(
      dropUnsupportedTechnologies('Yalnız metin.', 'Teknolojiler', '')
    ).toBe('Yalnız metin.');
  });
});

describe('dropBusinessServices', () => {
  const text = `Tesisatçı sitesi.

### Neler yapabiliyor
- Randevu alma
- Boru değişimi hizmeti
- **Musluk montajı**
- Hizmetleri inceleme

### Teknolojiler
- Next.js`;

  it('removes what the business sells and keeps what the site does', () => {
    const result = dropBusinessServices(text, 'Neler yapabiliyor', [
      'Boru değişimi',
      'Musluk montajı',
    ]);
    expect(result).toContain('- Randevu alma');
    expect(result).toContain('- Hizmetleri inceleme');
    expect(result).toContain('- Next.js');
    expect(result).not.toContain('Boru');
    expect(result).not.toContain('Musluk');
  });

  it('changes nothing when the project sells no services', () => {
    expect(dropBusinessServices(text, 'Neler yapabiliyor', [])).toBe(text);
  });
});

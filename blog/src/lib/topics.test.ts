import { describe, expect, it } from 'vitest';

import { sortTopics } from '@/lib/topics';

describe('sortTopics', () => {
  it('çok yazılı konuyu öne alır, eşitlikte Türkçe alfabeye uyar', () => {
    const topics = [
      { name: 'Şehirler', posts: 2 },
      { name: 'Güvenlik', posts: 5 },
      { name: 'Seyahat', posts: 2 },
    ];

    expect(sortTopics(topics).map((topic) => topic.name)).toEqual([
      'Güvenlik',
      'Seyahat',
      'Şehirler',
    ]);
    expect(topics[0].name).toBe('Şehirler');
  });
});

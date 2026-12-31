import { describe, expect, it } from 'vitest';
import { isPublicHttpUrl } from './public-url';

describe('isPublicHttpUrl', () => {
  it.each([
    'https://www.kshup.com',
    'http://example.com:8080/path',
    'https://8.8.8.8',
    'https://[2606:4700:4700::1111]/',
  ])('allows %s', (url) => {
    expect(isPublicHttpUrl(url)).toBe(true);
  });

  it.each([
    'http://localhost:3000',
    'http://localhost.',
    'http://app.localhost',
    'http://127.0.0.1:9001',
    'http://2130706433',
    'http://0x7f.1',
    'http://10.1.2.3',
    'http://172.20.0.1',
    'http://192.168.1.1',
    'http://169.254.169.254/latest/meta-data',
    'http://100.64.0.1',
    'http://[::1]/',
    'http://[::ffff:127.0.0.1]/',
    'http://[fd00::1]/',
    'http://[fe80::1]/',
    'http://metadata.google.internal',
    'http://printer.local',
    'http://intranet',
    'file:///etc/passwd',
    'not a url',
  ])('blocks %s', (url) => {
    expect(isPublicHttpUrl(url)).toBe(false);
  });
});

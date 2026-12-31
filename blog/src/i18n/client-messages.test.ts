import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import has from 'lodash/has';
import { describe, expect, it } from 'vitest';

import en from '../../messages/en.json';
import tr from '../../messages/tr.json';
import { pickPublicMessages } from './client-messages';

const SRC = path.resolve(__dirname, '..');

/** Yalnızca `FullMessagesLayout` altındaki sayfalarda çizilen bölümler. */
const PRIVATE_NAMESPACES =
  /^(Address|Admin|Auth|Authentication|Blog\.Form|Content|Settings|Upload)(\.|$)/;

type Usage = { file: string; key: string };

/** Dosyadaki `const t = useTranslations('X')` + `t('y')` çiftlerini `X.y` yapar. */
function findUsedKeys(file: string): Usage[] {
  const source = readFileSync(file, 'utf8');
  if (!source.startsWith("'use client'")) return [];

  return [...source.matchAll(/const (\w+) = useTranslations\('([^']+)'\)/g)]
    .filter(([, , namespace]) => !PRIVATE_NAMESPACES.test(namespace!))
    .flatMap(([, variable, namespace]) => {
      const calls = new RegExp(
        `\\b${variable}(?:\\.(?:raw|rich))?\\(\\s*'([^']+)'`,
        'g',
      );
      return [...source.matchAll(calls)].map(([, key]) => ({
        file: path.relative(SRC, file),
        key: `${namespace}.${key}`,
      }));
    });
}

const usages = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.tsx'))
  .flatMap((file) => findUsedKeys(path.join(SRC, file)));

describe('pickPublicMessages', () => {
  it('finds client components to check', () => {
    expect(usages.length).toBeGreaterThan(50);
  });

  it.each([
    ['tr', tr],
    ['en', en],
  ])('sends every key that public client components read (%s)', (_, messages) => {
    const picked = pickPublicMessages(messages as never);
    expect(usages.filter(({ key }) => !has(picked, key))).toEqual([]);
  });

  it('keeps the payload of public pages small', () => {
    expect(JSON.stringify(pickPublicMessages(tr as never)).length).toBeLessThan(
      14_000,
    );
  });
});

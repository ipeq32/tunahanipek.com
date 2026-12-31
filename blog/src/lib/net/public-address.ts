import 'server-only';

import { lookup } from 'node:dns/promises';
import { isPublicHttpUrl, isPublicIpAddress } from '@/lib/net/public-url';

/**
 * Alan adının gittiği IP'yi döner; sonuçlardan biri bile iç ağdaysa `null`.
 * Dışarıdan normal görünen bir alan adı iç ağdaki bir IP'ye yönlenebilir.
 */
export async function resolvePublicAddress(
  hostname: string
): Promise<string | null> {
  try {
    const addresses = await lookup(hostname.replace(/^\[|\]$/g, ''), {
      all: true,
    });
    if (
      addresses.length === 0 ||
      !addresses.every(({ address }) => isPublicIpAddress(address))
    ) {
      return null;
    }

    return (
      addresses.find(({ family }) => family === 4)?.address ??
      addresses[0]!.address
    );
  } catch {
    return null;
  }
}

export async function resolvesToPublicAddress(url: string): Promise<boolean> {
  return (
    isPublicHttpUrl(url) &&
    (await resolvePublicAddress(new URL(url).hostname)) !== null
  );
}

const MAX_REDIRECTS = 5;

/** Her yönlendirmeyi yeniden denetleyen `fetch`. */
export async function fetchPublicUrl(
  url: string,
  init: Omit<RequestInit, 'redirect'> = {}
): Promise<Response> {
  let current = url;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (!(await resolvesToPublicAddress(current))) {
      throw new Error('URL does not point to a public address');
    }

    const response = await fetch(current, { ...init, redirect: 'manual' });
    const location = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !location) {
      return response;
    }

    await response.body?.cancel();
    current = new URL(location, current).toString();
  }

  throw new Error('Too many redirects');
}

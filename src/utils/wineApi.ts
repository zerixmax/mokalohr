import mockVina from '../data/vina-mock.json';

import type { Wine, VinaResponse } from '../types/wine';
export type { Wine, VinaResponse };

const RAW_CMS_URL = import.meta.env.CMS_URL || 'https://cms.mokalo.hr';
const CMS_BASE_URL = RAW_CMS_URL.replace(/\/+$/, '').replace(/\/api\/vina$/, '');
const CMS_ENDPOINT = `${CMS_BASE_URL}/api/vina`;
const CMS_TIMEOUT = 5000;
const CACHE_TTL_MS = 60_000;

const cache = new Map<string, { value: VinaResponse; expires: number }>();

export function getCmsBaseUrl(): string {
  return CMS_BASE_URL;
}

export function getCmsApiUrl(): string {
  return CMS_ENDPOINT;
}

async function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CMS_TIMEOUT);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function getWina(lang: string = 'hr'): Promise<VinaResponse> {
  const cached = cache.get(lang);
  if (cached && cached.expires > Date.now()) {
    return cached.value;
  }

  try {
    const response = await fetchWithTimeout(`${CMS_ENDPOINT}?locale=${lang}&depth=1&limit=100`, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.docs && data.docs.length > 0) {
        const value = data as VinaResponse;
        cache.set(lang, { value, expires: Date.now() + CACHE_TTL_MS });
        return value;
      }
    }
  } catch (error) {
    console.warn('[WineAPI] CMS not available, using mock data:', error);
  }

  return mockVina as VinaResponse;
}

export async function getWineBySlug(slug: string, lang: string = 'hr'): Promise<Wine | null> {
  const vina = await getWina(lang);
  return vina.docs.find(w => w.slug === slug) || null;
}

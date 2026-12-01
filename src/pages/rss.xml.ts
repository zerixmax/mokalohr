import { getWina } from '../utils/wineApi';

export const prerender = false;

function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function descriptionFor(wine: any): string {
  if (typeof wine.opis === 'string' && wine.opis.trim()) return wine.opis;
  if (typeof wine.karakter === 'string' && wine.karakter.trim()) return wine.karakter;
  if (typeof wine.character === 'string' && wine.character.trim()) return wine.character;
  const aromas = (wine.aromas || []).map((a: any) => typeof a === 'string' ? a : a.aroma).filter(Boolean);
  return aromas.length ? `Arome: ${aromas.join(', ')}` : 'Mrgudić Bura — premium vina s Hvara.';
}

export async function GET() {
  const baseUrl = 'https://mokalo.hr';

  const [vinaHR, vinaEN] = await Promise.all([
    getWina('hr'),
    getWina('en'),
  ]);

  const items = [
    ...vinaHR.docs.filter(wine => wine.objavljeno !== false).map(wine => ({
      wine,
      lang: 'hr',
      url: `${baseUrl}/hr/vina/${wine.slug}`,
    })),
    ...vinaEN.docs.filter(wine => wine.objavljeno !== false).map(wine => ({
      wine,
      lang: 'en',
      url: `${baseUrl}/en/vina/${wine.slug}`,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Mrgudić Bura Vina</title>
    <link>${baseUrl}</link>
    <description>Najnovija vina i berbe Mrgudić Bura.</description>
    <language>hr-HR</language>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items.map(({ wine, lang, url }) => `    <item>
      <title>${escapeXml(wine.naziv || wine.name || wine.slug)} — ${escapeXml(wine.godiste || wine.year || '')}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(descriptionFor(wine))}</description>
      <language>${lang === 'hr' ? 'hr-HR' : 'en-US'}</language>
      <pubDate>${new Date(wine.updatedAt || wine.createdAt || Date.now()).toUTCString()}</pubDate>
    </item>`).join('\n')}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}

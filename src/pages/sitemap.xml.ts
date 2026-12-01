import { getWina } from '../utils/wineApi';

export const prerender = false;

function toISODate(dateStr?: string): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  return new Date(dateStr).toISOString().split('T')[0];
}

export async function GET() {
  const baseUrl = 'https://mokalo.hr';

  const [vinaHR, vinaEN] = await Promise.all([
    getWina('hr'),
    getWina('en'),
  ]);

  const staticPages = [
    { url: '/', changefreq: 'monthly', priority: 1.0 },
    { url: '/hr', changefreq: 'monthly', priority: 0.9 },
    { url: '/en', changefreq: 'monthly', priority: 0.9 },
  ];

  const wineEntries: string[] = [];
  const hrSlugs = new Set(vinaHR.docs.map(w => w.slug));
  const enSlugs = new Set(vinaEN.docs.map(w => w.slug));
  const allSlugs = new Set([...hrSlugs, ...enSlugs]);

  for (const slug of allSlugs) {
    const alternatives: { lang: string; href: string; updatedAt?: string }[] = [];

    if (hrSlugs.has(slug)) {
      alternatives.push({
        lang: 'hr',
        href: `${baseUrl}/hr/vina/${slug}`,
        updatedAt: vinaHR.docs.find(w => w.slug === slug)?.updatedAt,
      });
    }
    if (enSlugs.has(slug)) {
      alternatives.push({
        lang: 'en',
        href: `${baseUrl}/en/vina/${slug}`,
        updatedAt: vinaEN.docs.find(w => w.slug === slug)?.updatedAt,
      });
    }

    for (const entry of alternatives) {
      const hreflangTags = [
        ...alternatives.map(alt => `<xhtml:link rel="alternate" hreflang="${alt.lang}" href="${alt.href}" />`),
        `<xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}/hr/vina/${slug}" />`,
      ].join('\n');

      wineEntries.push(`  <url>
    <loc>${entry.href}</loc>
${hreflangTags}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <lastmod>${toISODate(entry.updatedAt)}</lastmod>
  </url>`);
    }
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${staticPages.map(page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
${wineEntries.join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}

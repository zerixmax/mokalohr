#!/usr/bin/env node
/**
 * QR CONTRACT TEST — 01.12.2026.
 *
 * Čuva "svetinju": tiskani QR kodovi i legacy redirecti moraju završiti na 200.
 * Pokreće se: npm run verify:qr
 * Opcijski: SITE_URL=http://localhost:4321 CMS_URL=https://cms.mokalo.hr npm run verify:qr
 */

const CMS_URL = (process.env.CMS_URL || 'https://cms.mokalo.hr').replace(/\/$/, '');
const SITE_URL = (process.env.SITE_URL || 'https://mokalo.hr').replace(/\/$/, '');

const CANONICAL_SLUGS = [
  'bura-dingac',
  'bura-galerija',
  'bura-plavac',
  'bura-rukatac',
  'bura-sivi-plavac',
  'mare',
  'marica',
  'nu-posip',
  'nu-plavac',
  'basina-rukatac',
  'basina-plavac',
  'mona-rose',
  'mona-tribidrag',
  'mona-rezerva',
];

const THEME_BY_SLUG = {
  'bura-dingac': { cms: 'Marica-Red', hex: '#800000' },
  'bura-galerija': { cms: 'Marica-Red', hex: '#800000' },
  'bura-plavac': { cms: 'Marica-Red', hex: '#800000' },
  'bura-rukatac': { cms: 'Rukatac-Blue', hex: '#004080' },
  'bura-sivi-plavac': { cms: 'Rukatac-Blue', hex: '#004080' },
  'mare': { cms: 'Amare-Gold', hex: '#b8860b' },
  'marica': { cms: 'Marica-Red', hex: '#800000' },
};

const PRINTED_QR_PATHS = Object.keys(THEME_BY_SLUG).map(
  (slug) => `/hr/vina/${slug}/25/b1`,
);

const LEGACY_REDIRECTS = [
  { from: '/QRvina/buraplavac.html', to: '/hr/vina/bura-plavac' },
  { from: '/QRvina/RukatacBura.html', to: '/hr/vina/bura-rukatac' },
  { from: '/en/QRvina/buraplavac.html', to: '/en/vina/bura-plavac' },
  { from: '/en/QRvina/RukatacBura.html', to: '/en/vina/bura-rukatac' },
  { from: '/hr/vina/bura-plavac-2024', to: '/hr/vina/bura-plavac' },
  { from: '/hr/vina/bura-rukatac-2024', to: '/hr/vina/bura-rukatac' },
  { from: '/vina/bura-plavac-2024', to: '/hr/vina/bura-plavac' },
  { from: '/vina/bura-rukatac-2024', to: '/hr/vina/bura-rukatac' },
  { from: '/en/vina/bura-plavac-2024', to: '/en/vina/bura-plavac' },
  { from: '/en/vina/bura-rukatac-2024', to: '/en/vina/bura-rukatac' },
];

let failures = 0;
let checks = 0;

function pass(message) {
  checks += 1;
  console.log(`  ✅ ${message}`);
}

function fail(message) {
  checks += 1;
  failures += 1;
  console.error(`  ❌ ${message}`);
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

async function resolvePath(path) {
  const steps = [];
  let current = `${SITE_URL}${path}`;

  for (let i = 0; i < 6; i += 1) {
    const response = await fetch(current, { redirect: 'manual' });
    steps.push({ status: response.status, url: current });
    const location = response.headers.get('location');
    const isRedirect = response.status >= 300 && response.status < 400;
    if (!location || !isRedirect) {
      return { steps, finalStatus: response.status, finalUrl: current, body: await response.text() };
    }
    current = new URL(location, current).toString();
  }

  return { steps, finalStatus: 0, finalUrl: current, body: '' };
}

async function verifyCms() {
  console.log(`\n[1/3] CMS kontrakt — ${CMS_URL}/api/vina?limit=100`);
  const data = await fetchJson(`${CMS_URL}/api/vina?limit=100`);
  const slugs = new Set((data.docs || []).map((wine) => wine.slug));

  for (const slug of CANONICAL_SLUGS) {
    if (slugs.has(slug)) pass(`slug "${slug}" postoji u CMS-u`);
    else fail(`slug "${slug}" NE postoji u CMS-u`);
  }

  const legacySlugs = [...slugs].filter((slug) => slug.includes('-2024'));
  if (legacySlugs.length === 0) pass('nema -2024 slugova (redirecti moraju ciljati kanonske slugove)');
  else fail(`pronađeni legacy slugovi: ${legacySlugs.join(', ')}`);

  const themes = new Map((data.docs || []).map((wine) => [wine.slug, wine.theme_type]));
  for (const [slug, expected] of Object.entries(THEME_BY_SLUG)) {
    if (themes.get(slug) === expected.cms) pass(`theme_type za "${slug}" = ${expected.cms}`);
    else fail(`theme_type za "${slug}" je ${themes.get(slug) || 'null'}, očekivano ${expected.cms}`);
  }

  if (data.limit !== 100) fail(`CMS je vratio limit=${data.limit}, očekivano 100`);
  else pass('CMS vratio svih 14 dokumenata (limit=100)');
}

async function verifyPrintedQr() {
  console.log(`\n[2/3] Tiskani QR kodovi — ${SITE_URL}`);
  for (const path of PRINTED_QR_PATHS) {
    const result = await resolvePath(path);
    const slug = path.split('/')[3];

    if (result.finalStatus === 200) pass(`${path} → 200`);
    else fail(`${path} → ${result.finalStatus} (lanac: ${result.steps.map((s) => s.status).join(' → ')})`);

    if (!result.body.includes('>25/b1<')) fail(`${path} ne prikazuje LOT "25/b1"`);
    else pass(`${path} prikazuje LOT "25/b1"`);

    const theme = THEME_BY_SLUG[slug].hex;
    if (result.body.includes(`--theme-color: ${theme}`)) pass(`${path} koristi temu ${theme}`);
    else fail(`${path} ne koristi temu ${theme}`);
  }
}

async function verifyRedirects() {
  console.log(`\n[3/3] Legacy redirecti — ${SITE_URL}`);
  for (const { from, to } of LEGACY_REDIRECTS) {
    const result = await resolvePath(from);
    const firstStatus = result.steps[0]?.status;
    const finalPath = new URL(result.finalUrl).pathname;

    if ([301, 302, 308].includes(firstStatus)) pass(`${from} → ${firstStatus}`);
    else fail(`${from} → prvi status ${firstStatus}, očekivano 301/302/308`);

    if (result.finalStatus === 200 && finalPath === to) pass(`${from} završava na ${to} (200)`);
    else fail(`${from} završava na ${finalPath} (${result.finalStatus}), očekivano ${to} (200)`);
  }
}

async function main() {
  console.log('QR CONTRACT TEST — 01.12.2026.');
  try {
    await verifyCms();
    await verifyPrintedQr();
    await verifyRedirects();
  } catch (error) {
    fail(`Kritična greška: ${error.message}`);
  }

  console.log(`\n${checks - failures}/${checks} provjera prošlo.`);
  if (failures > 0) {
    console.error(`QR KONTRAKT PREKRŠEN — ${failures} grešaka. Ne deployati.`);
    process.exit(1);
  }
  console.log('QR KONTRAKT NETAKNUT — sve tiskane putanje i redirecti rade.');
}

main();

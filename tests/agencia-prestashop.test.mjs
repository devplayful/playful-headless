import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const {
  FAQ_ITEMS,
  PRESTASHOP_META,
  HERO,
  CTA,
  SERVICE_BOOKING_HREF,
  CONTACT_HREF,
  SOCIAL_PROOF,
  buildFaqPageJsonLd,
} = await import('../app/(frontend)/agencia-prestashop/copy.ts');
const { buildSitemapXml, SITEMAP_UNPUBLISHED_PATHS } = await import('../utils/apex-sitemap.ts');
const unpublishedLandingRedirects = readFileSync(
  new URL('../utils/unpublished-landing-redirect-map.json', import.meta.url),
  'utf8',
);

const landing = readFileSync(new URL('../app/(frontend)/agencia-prestashop/page.tsx', import.meta.url), 'utf8');

test('meta title, description and path match playful-copy ad8a838', () => {
  assert.equal(PRESTASHOP_META.title, 'Agencia PrestaShop: tienda, SEO y migración | Playful');
  assert.equal(
    PRESTASHOP_META.description,
    'Agencia PrestaShop para tu tienda: catálogo, fichas, SEO y cobros desde el mismo equipo. Reserva 30 a 40 minutos y miramos tu tienda con Playful Agency.',
  );
  assert.equal(PRESTASHOP_META.path, '/agencia-prestashop');
});

test('FAQPage JSON-LD uses all signed PrestaShop questions', () => {
  const jsonLd = buildFaqPageJsonLd();
  assert.equal(jsonLd.mainEntity.length, 8);
  assert.deepEqual(
    jsonLd.mainEntity.map((item) => item.name),
    FAQ_ITEMS.map((item) => item.question),
  );
});

test('landing keeps one H1, hero art slot and reunion CTAs', () => {
  assert.equal((landing.match(/<h1\b/g) || []).length, 1);
  assert.match(landing, /data-illustration-slot="hero"/);
  assert.match(landing, /hero-pR8sT5hP1x@1x/);
  assert.match(landing, /max-w-\[552px\]/);
  assert.match(landing, /lg:grid-cols-2/);
  assert.match(landing, /CaseStudyCard/);
  assert.match(landing, /toPrestaShopCaseCards/);
  assert.match(landing, /ServiceFaqAccordion/);
  assert.match(landing, /TwoColumnCtaSection/);
  assert.doesNotMatch(landing, /imagen-nueva-cta-home/);
  assert.match(landing, /cierre-wN3kL7mP9x/);
  assert.doesNotMatch(landing, /imageUrl=\{publicWebpIfPresent\(HERO_ART/);
  assert.equal(HERO.cta, 'Reserva una reunión de 30 a 40 minutos');
  assert.equal(CTA.cta, 'Reserva una reunión de 30 a 40 minutos');
  assert.match(landing, /buttonLink=\{SERVICE_BOOKING_HREF\}/);
  assert.match(landing, /href=\{CONTACT_HREF\}/);
});

test('Jumex and SoyTechno cards use signed lines', () => {
  assert.deepEqual(
    SOCIAL_PROOF.cases.map((item) => item.href.replace('https://playfulagency.com/casos-de-exito/', '')),
    ['jumex-shopify-dtc-ecommerce', 'soytechno-ecommerce-venezuela'],
  );
  for (const item of SOCIAL_PROOF.cases) {
    assert.doesNotMatch(item.line, /https:\/\//);
  }
});

test('prestashop stays out of production sitemap until explicitly published', () => {
  assert.equal(SITEMAP_UNPUBLISHED_PATHS.includes('/agencia-prestashop'), true);
  const xml = buildSitemapXml();
  assert.doesNotMatch(xml, /https:\/\/playfulagency\.com\/agencia-prestashop</);
  assert.doesNotMatch(unpublishedLandingRedirects, /"\/agencia-prestashop"/);
});
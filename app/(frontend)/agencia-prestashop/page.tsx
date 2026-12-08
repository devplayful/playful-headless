import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { canonicalForPath } from '@/utils/canonical';
import { pageSocialMetadata } from '@/utils/page-seo-overrides.mjs';
import { ogJpegForPath, ogJpegMeta } from '@/lib/og-images';
import { resolveImageAlt } from '@/lib/image-alt-overrides';
import { publicWebpIfPresent } from '@/lib/public-webp-src';
import { CaseStudyCard } from '@/components/CarouselResultados';
import { CASE_FEATURE_CARD_SIZES } from '@/lib/blog-image-sizes';
import TestimonialsSection from '@/components/TestimonialsSectionClient';
import BlogRelatedPostsSection from '@/components/sections/BlogRelatedPostsSection';
import TwoColumnCtaSection from '@/components/ui/TwoColumnCtaSection';
import { getAllCaseStudies, getLatestBlogPosts } from '@/services/wordpress';
import ServiceFaqAccordion from '../agencia-shopify/ServiceFaqAccordion';
import { toPrestaShopCaseCards } from './prestashop-cases';
import {
  CONTACT_HREF,
  SERVICE_BOOKING_HREF,
  CTA,
  FAQ,
  HERO,
  INTRO,
  CONTENT_BANDS,
  PROCESS,
  SOCIAL_PROOF,
  PRESTASHOP_META,
  PLAYFUL_URL_RE,
  buildFaqPageJsonLd,
} from './copy';
import {
  buildServiceLandingJsonLd,
  serializeServiceLandingJsonLd,
} from '@/utils/service-landing-jsonld';

const PAGE_URL = canonicalForPath(PRESTASHOP_META.path);
const HERO_ART_1X = '/images/agencia-prestashop/hero-pR8sT5hP1x@1x.png';
const HERO_ART_2X = '/images/agencia-prestashop/hero-pR8sT5hP1x@2x.png';
const CIERRE_ART = '/images/agencia-prestashop/cierre-wN3kL7mP9x.png';

function PrestaShopHeroArt() {
  return (
    <div
      data-illustration-slot="hero"
      className="relative w-full max-w-[552px] lg:ml-auto min-h-[280px] md:min-h-[360px] h-[360px] overflow-hidden rounded-[32px]"
    >
      <Image
        src={publicWebpIfPresent(HERO_ART_1X)}
        alt={resolveImageAlt(HERO_ART_1X, 'Ilustración de tienda PrestaShop con catálogo y panel de administración')}
        width={552}
        height={360}
        priority
        fetchPriority="high"
        sizes="(min-width: 1024px) 552px, calc(100vw - 2rem)"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

function LinkedCopy({ text }: { text: string }) {
  const parts = text.split(PLAYFUL_URL_RE);
  return (
    <>
      {parts.map((part, index) => {
        if (!part.startsWith('https://playfulagency.com/')) {
          return <span key={`${part}-${index}`}>{part}</span>;
        }
        const href = part.replace('https://playfulagency.com', '') || '/';
        return (
          <Link
            key={part}
            href={href}
            className="text-[#440099] font-semibold underline underline-offset-2 break-all"
          >
            {part}
          </Link>
        );
      })}
    </>
  );
}

function BodyParagraphs({ text, className = 'playful-contenido-p' }: { text: string; className?: string }) {
  return (
    <>
      {text.split('\n\n').map((paragraph) => (
        <p key={paragraph.slice(0, 40)} className={className}>
          <LinkedCopy text={paragraph} />
        </p>
      ))}
    </>
  );
}

function TalkCta() {
  return (
    <a
      href={SERVICE_BOOKING_HREF}
      data-hero-cta="prestashop"
      className="playful-boton scroll-mb-24 block w-full max-w-[17.5rem] sm:max-w-none sm:w-auto !text-[14px] !leading-[18px] md:!text-base md:!leading-normal"
    >
      {HERO.cta}
    </a>
  );
}

function PurpleBand({ title, body }: { title: string; body: string }) {
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-[#440099] p-8 md:p-[60px]">
      <div className="pointer-events-none absolute inset-0 bg-[url('/images/background.webp')] bg-cover bg-center bg-no-repeat opacity-40" />
      <div className="relative z-10 max-w-4xl">
        <h2 className="mb-6 [font-family:var(--font-paytone-one),var(--font-montserrat),sans-serif] text-[36px] leading-[1.1] md:text-[45px] font-normal !text-white">
          {title}
        </h2>
        <div className="space-y-4 [font-family:var(--font-dm-sans),sans-serif] text-base leading-normal font-normal">
          <BodyParagraphs
            text={body}
            className="[font-family:var(--font-dm-sans),sans-serif] text-base leading-normal font-normal !text-[#E9D7FF]"
          />
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: PRESTASHOP_META.title,
    description: PRESTASHOP_META.description,
    alternates: { canonical: PAGE_URL },
    ...pageSocialMetadata({
      title: PRESTASHOP_META.title,
      description: PRESTASHOP_META.description,
      url: PAGE_URL,
      images: ogJpegForPath(PRESTASHOP_META.path)
        ? [ogJpegMeta(ogJpegForPath(PRESTASHOP_META.path), PRESTASHOP_META.title)]
        : undefined,
      type: 'website',
    }),
  };
}

export default async function AgenciaPrestaShopPage() {
  const faqJsonLd = buildFaqPageJsonLd();
  const schemaJsonLd = buildServiceLandingJsonLd('agencia-prestashop', PRESTASHOP_META.description);
  const [casosDeExito, blogPosts] = await Promise.all([
    getAllCaseStudies().catch(() => []),
    getLatestBlogPosts(6).catch(() => []),
  ]);
  const caseCards = toPrestaShopCaseCards(casosDeExito);

  return (
    <>
      <link
        rel="preload"
        as="image"
        href={publicWebpIfPresent(HERO_ART_1X)}
        imageSrcSet={`${publicWebpIfPresent(HERO_ART_1X)} 552w, ${publicWebpIfPresent(HERO_ART_2X)} 1104w`}
        imageSizes="(min-width: 1024px) 552px, calc(100vw - 2rem)"
      />
      <script
        id="playful-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeServiceLandingJsonLd(faqJsonLd) }}
      />
      {schemaJsonLd ? (
        <>
          <script
            id="playful-service"
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeServiceLandingJsonLd(schemaJsonLd.service) }}
          />
          <script
            id="playful-breadcrumb"
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeServiceLandingJsonLd(schemaJsonLd.breadcrumb) }}
          />
        </>
      ) : null}

      <article className="w-full pb-20">
        <section data-cta-section="hero" className="relative overflow-hidden pb-24">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-4 pb-16 md:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              <div className="space-y-6 md:space-y-8 min-w-0">
                <h1 className="playful-h1 text-[36px] leading-[42px] md:text-[45px] md:leading-[52px] lg:text-[56px] lg:leading-[1.1]">
                  {HERO.h1}
                </h1>
                {HERO.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)} className="playful-contenido-p">
                    {paragraph}
                  </p>
                ))}
                <div className="space-y-3">
                  <TalkCta />
                  <p className="playful-contenido-p">
                    <Link
                      href={CONTACT_HREF}
                      className="text-[#440099] font-semibold underline underline-offset-2"
                    >
                      O escríbenos por el formulario
                    </Link>
                  </p>
                </div>
              </div>
              <PrestaShopHeroArt />
            </div>
          </div>
        </section>

        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12">
          <div className="playful-contenedor playful-contenedor-FFEFD1 rounded-[32px] md:rounded-[48px]">
            <h2 className="playful-h2 text-center">{INTRO.h2}</h2>
            <div className="max-w-3xl mx-auto space-y-4">
              {INTRO.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)} className="playful-contenido-p text-center">
                  <LinkedCopy text={paragraph} />
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12">
          <div className="space-y-6 md:space-y-8">
            {CONTENT_BANDS.map((band) => (
              <PurpleBand key={band.title} title={band.title} body={band.body} />
            ))}
          </div>
        </section>

        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12">
          <h2 className="playful-h2 text-center mb-6">{SOCIAL_PROOF.h2}</h2>
          <p className="playful-contenido-p max-w-3xl mx-auto text-center mb-10">{SOCIAL_PROOF.intro}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
            {caseCards.map((caseStudy) => (
              <CaseStudyCard
                key={caseStudy.slug}
                caseStudy={caseStudy}
                sizes={CASE_FEATURE_CARD_SIZES}
              />
            ))}
          </div>
          <div className="bg-white rounded-3xl shadow-lg overflow-hidden w-full flex flex-col justify-center items-center text-center p-6 md:p-10">
            <div className="w-20 h-20 relative mb-4">
              <Image
                src="/images/avatar-playful.svg"
                alt={resolveImageAlt('/images/avatar-playful.svg', 'Avatar Playful')}
                fill
                className="object-contain"
              />
            </div>
            <h4 className="font-semibold text-lg mb-2 text-[#4A4453]">{SOCIAL_PROOF.attribution}</h4>
            <div className="flex justify-center mb-4">
              <div className="text-yellow-400 text-xl">
                {Array.from({ length: 5 }).map((_, star) => (
                  <span key={star}>★</span>
                ))}
              </div>
            </div>
            <p className="text-sm md:text-base px-2 text-[#4A4453]">«{SOCIAL_PROOF.quote}»</p>
          </div>
        </section>

        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12">
          <div className="playful-contenedor playful-contenedor-B3FFF3 rounded-[32px] md:rounded-[48px] !mt-0">
            <h2 className="playful-h2 text-center">{PROCESS.h2}</h2>
            <div className="space-y-6 max-w-4xl mx-auto">
              {PROCESS.items.map((item) => (
                <p key={item.lead} className="playful-contenido-p">
                  <strong className="font-bold">{item.lead}</strong> {item.body}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12">
          <h2 className="playful-h2 text-center mb-10">{FAQ.h2}</h2>
          <div className="max-w-4xl mx-auto">
            <ServiceFaqAccordion
              items={FAQ.items.map((item) => ({
                question: item.question,
                answer: <LinkedCopy text={item.answer} />,
              }))}
            />
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6">
            <TestimonialsSection />
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6">
            <BlogRelatedPostsSection posts={blogPosts} />
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6">
            <TwoColumnCtaSection
              contentBgColor="#E9D7FF"
              imageUrl={publicWebpIfPresent(CIERRE_ART)}
              imageAlt="Ilustración de equipo e-commerce Playful revisando una tienda PrestaShop"
              title={CTA.h2}
              subtitle={CTA.body}
              ctaTitle={CTA.question}
              buttonText={CTA.cta}
              buttonLink={SERVICE_BOOKING_HREF}
            />
          </div>
        </section>
      </article>
    </>
  );
}
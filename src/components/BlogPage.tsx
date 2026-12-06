import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useI18n, SupportedLocale } from '../i18n';
import { HeaderLogo } from './HeaderLogo';
import { Footer } from './Footer';
import { FloatingChatButton } from './FloatingChatButton';
import { LandingBand, SplitChars } from './LandingSections';
import { trackBookCallClick } from '../utils/analytics';

/** Holo AI blog widget. It renders into #holo-blog and opens posts via ?post=<slug>. */
const HOLO_EMBED_SRC =
  'https://prod-api-holo-ai.fly.dev/public/seo/embed/a5422718-b054-4ed0-8175-ecdbf0a5d2ba.js';

const COPY: Record<
  SupportedLocale,
  {
    kicker: string;
    line1: string;
    line2: string;
    sub: string;
    listKicker: string;
    listTitle: string;
    listItalic: string;
    ctaKicker: string;
    ctaTitle: string;
    ctaItalic: string;
    ctaText: string;
  }
> = {
  sr: {
    kicker: 'VDigital blog',
    line1: 'Saveti koji donose',
    line2: 'više klijenata.',
    sub: 'Sajtovi, video, reklame i automatizacija, objašnjeni bez žargona.',
    listKicker: 'Najnoviji tekstovi',
    listTitle: 'Čitajte, primenite,',
    listItalic: 'rastite.',
    ctaKicker: 'Sledeći korak',
    ctaTitle: 'Hoćete ovo i za',
    ctaItalic: 'vaš biznis?',
    ctaText: 'Za 3 nedelje postavljamo sajt, video i reklame koji vam donose upite. Javite se i dogovorićemo kratak poziv.',
  },
  en: {
    kicker: 'VDigital blog',
    line1: 'Ideas that bring',
    line2: 'more clients.',
    sub: 'Websites, video, ads and automation, explained without the jargon.',
    listKicker: 'Latest articles',
    listTitle: 'Read it, use it,',
    listItalic: 'grow.',
    ctaKicker: 'Next step',
    ctaTitle: 'Want this for',
    ctaItalic: 'your business?',
    ctaText: 'In 3 weeks we set up the website, video and ads that bring you inquiries. Get in touch and we will book a short call.',
  },
  ru: {
    kicker: 'Блог VDigital',
    line1: 'Советы, которые приносят',
    line2: 'больше клиентов.',
    sub: 'Сайты, видео, реклама и автоматизация простым языком.',
    listKicker: 'Новые статьи',
    listTitle: 'Читайте, применяйте,',
    listItalic: 'растите.',
    ctaKicker: 'Следующий шаг',
    ctaTitle: 'Хотите так же для',
    ctaItalic: 'вашего бизнеса?',
    ctaText: 'За 3 недели запускаем сайт, видео и рекламу, которые приносят заявки. Напишите нам, и мы договоримся о коротком звонке.',
  },
};

/** Memoized so React never re-renders the node the Holo script writes into. */
const HoloEmbed = React.memo(() => {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = HOLO_EMBED_SRC;
    script.defer = true;
    script.dataset.holoEmbed = 'true';
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);

  return (
    <>
      <div id="holo-blog" className="vd-holo" />
      <div className="vd-holo-skeleton" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="vd-holo-skeleton__card">
            <span className="vd-holo-skeleton__img" />
            <span className="vd-holo-skeleton__line" />
            <span className="vd-holo-skeleton__line vd-holo-skeleton__line--short" />
          </div>
        ))}
      </div>
    </>
  );
});

export const BlogPage: React.FC = () => {
  const { locale, t, contactPath } = useI18n();
  const navigate = useNavigate();
  const copy = COPY[locale] || COPY.en;
  const listRef = useRef<HTMLElement>(null);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.location.search.includes('post=')) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [locale]);

  // Holo swaps the list for a single article in place (?post=slug). Collapse the
  // hero while an article is open and bring its top into view.
  useEffect(() => {
    const host = document.getElementById('holo-blog');
    if (!host) return;
    let last = false;
    const sync = () => {
      const isArticle = Boolean(host.querySelector('.holo-blog-article'));
      if (isArticle !== last) {
        last = isArticle;
        setReading(isArticle);
        if (isArticle) {
          requestAnimationFrame(() => {
            const top = (listRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 24;
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
          });
        }
      }
    };
    const mo = new MutationObserver(sync);
    mo.observe(host, { childList: true, subtree: true });
    sync();
    return () => mo.disconnect();
  }, []);

  const goContact = (e: React.MouseEvent<HTMLAnchorElement>, source: string) => {
    e.preventDefault();
    trackBookCallClick(source);
    navigate(contactPath);
  };

  return (
    <div className={`lp vd-blog min-h-screen w-full relative flex flex-col overflow-x-clip${reading ? ' is-reading' : ''}`}>
      <main className="w-full flex flex-col">
        <section aria-label={copy.kicker} className="relative">
          <HeaderLogo />
          <div className="lp-hero vd-blog__hero">
            <div className="vd-hero-fx" aria-hidden="true">
              <i className="vd-blob vd-blob--1" />
              <i className="vd-blob vd-blob--2" />
              <i className="vd-blob vd-blob--3" />
              <i className="vd-grid" />
            </div>
            <div className="lp-wrap lp-hero__inner">
              <span className="lp-kicker">{copy.kicker}</span>
              <h1 className="lp-h1" aria-label={`${copy.line1} ${copy.line2}`}>
                <span className="lp-h1__l1" aria-hidden="true">
                  <SplitChars text={copy.line1} />
                </span>
                <span className="lp-h1__l2" aria-hidden="true">
                  <em>
                    <SplitChars text={copy.line2} offset={copy.line1.length} />
                  </em>
                </span>
              </h1>
              <p className="lp-hero__sub">{copy.sub}</p>
              <a href="#clanci" className="vd-blog__scroll" aria-label={copy.listKicker}
                onClick={(e) => {
                  e.preventDefault();
                  listRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span />
              </a>
            </div>
          </div>
        </section>

        <div className="vd-blog__band">
          <LandingBand />
        </div>

        <section id="clanci" ref={listRef} className="lp-section vd-blog__list" aria-label={copy.listKicker}>
          <div className="lp-wrap">
            <header className="vd-blog__list-head">
              <span className="lp-kicker">{copy.listKicker}</span>
              <h2 className="lp-h2">
                {copy.listTitle} <em>{copy.listItalic}</em>
              </h2>
            </header>
            <HoloEmbed />
          </div>
        </section>

        <section className="lp-section lp-section--tint vd-blog__cta" aria-label={copy.ctaKicker}>
          <div className="lp-wrap">
            <span className="lp-kicker">{copy.ctaKicker}</span>
            <h2 className="lp-h2">
              {copy.ctaTitle} <em>{copy.ctaItalic}</em>
            </h2>
            <p className="lp-lead">{copy.ctaText}</p>
            <div className="lp-cta">
              <a href={contactPath} className="lp-btn lp-btn--primary" onClick={(e) => goContact(e, 'blog_cta')}>
                {t.hero.primaryCta}
                <ArrowRight />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingChatButton />
    </div>
  );
};

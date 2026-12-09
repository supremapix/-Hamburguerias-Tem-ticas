import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Calendar,
  Utensils,
} from 'lucide-react';
import { formatMenuPrice, KARATE_ID, KARATE_PARTNERS } from '../karateBurgers';

import heroDojoBurger from '../assets/images/hero_dojo_burger_1796830804210.jpg';
import heroCinemaCombos from '../assets/images/hero_cinema_combos_1796830807284.jpg';
import heroPubExperience from '../assets/images/hero_pub_experience_1796830804374.jpg';

interface HeroSlide {
  id: string;
  chapter: string;
  shortLabel: string;
  kicker: string;
  headlineLead: string;
  headlineAccent: string;
  description: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  accentGlow: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
    icon: 'map' | 'calendar' | 'menu';
  };
  spotlight: {
    eyebrow: string;
    title: string;
    detail: string;
    href: string;
  };
}

const SLIDE_DURATION_MS = 7500;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'classicos-cinema',
    chapter: '01',
    shortLabel: 'Clássicos',
    kicker: 'Em cartaz em Penha, SC · Duas unidades em Armação',
    headlineLead: 'Hamburgueria temática em',
    headlineAccent: 'Penha, SC',
    description:
      'Burgers artesanais de fraldinha na brasa, receitas inspiradas nos maiores clássicos das telonas e parada obrigatória pertinho do Beto Carrero World.',
    image: '/historia-burger-films-penha.webp',
    imageAlt:
      'Hambúrguer artesanal de fraldinha com cheddar derretido e bacon crocante em mesa de madeira no pub temático de cinema Burger Films em Penha SC',
    objectPosition: 'object-[68%_center] md:object-center',
    accentGlow: 'radial-gradient(ellipse at 72% 45%, rgba(255,184,0,0.22) 0%, transparent 58%)',
    primaryCta: {
      label: 'Ver cardápio completo',
      href: '#menu',
    },
    secondaryCta: {
      label: 'Planejar a visita',
      href: '/guia-beto-carrero',
      icon: 'map',
    },
    spotlight: {
      eyebrow: 'Destaque da sessão',
      title: 'Fraldinha na brasa & brioche',
      detail: 'Salão temático e delivery em toda Penha',
      href: '#menu',
    },
  },
  {
    id: 'karate-burgers',
    chapter: '02',
    shortLabel: 'Karatê Burgers',
    kicker: `Estreia especial · ${KARATE_PARTNERS}`,
    headlineLead: 'Linha exclusiva',
    headlineAccent: 'Karatê Burgers',
    description:
      'Quatro burgers lendários criados em parceria com o Miyagi-Do Sushibar: pão preto com gergelim, cream cheese, bacon crocante e mini burgers para dividir.',
    image: heroDojoBurger,
    imageAlt:
      'Hambúrguer artesanal em pão preto com gergelim, cream cheese cremoso e bacon crocante da linha Karatê Burgers sob luzes de lanternas orientais',
    objectPosition: 'object-[75%_center] md:object-right',
    accentGlow: 'radial-gradient(ellipse at 75% 40%, rgba(230,57,70,0.28) 0%, transparent 58%)',
    primaryCta: {
      label: 'Ver os 4 Karatê Burgers',
      href: `#${KARATE_ID}`,
    },
    secondaryCta: {
      label: 'Explorar cardápio',
      href: '#menu',
      icon: 'menu',
    },
    spotlight: {
      eyebrow: 'Edição limitada',
      title: 'Cobra Kai Sem Misericórdia',
      detail: `A partir de ${formatMenuPrice(29.9)} · 4 opções`,
      href: `#${KARATE_ID}`,
    },
  },
  {
    id: 'combos-cinema',
    chapter: '03',
    shortLabel: 'Combos & Chopp',
    kicker: 'Para compartilhar · Pães coloridos artesanais',
    headlineLead: 'Combos épicos para',
    headlineAccent: 'toda a galera',
    description:
      'Monte sua maratona com burgers de pães temáticos, fritas temperadas crocantes, maionese caseira da casa e chopp artesanal bem gelado.',
    image: heroCinemaCombos,
    imageAlt:
      'Combo de hambúrgueres artesanais com pães vermelho, brioche e preto acompanhados de batatas fritas crocantes, maionese caseira e chopp gelado',
    objectPosition: 'object-[64%_center] md:object-center',
    accentGlow: 'radial-gradient(ellipse at 68% 48%, rgba(245,158,0,0.26) 0%, transparent 60%)',
    primaryCta: {
      label: 'Conferir combos & rodízio',
      href: '#menu',
    },
    secondaryCta: {
      label: 'Ver agenda da semana',
      href: '#agenda',
      icon: 'calendar',
    },
    spotlight: {
      eyebrow: 'Sessão família',
      title: 'Combos com 4 burgers + fritas',
      detail: 'Rodízio de Mini Burgers de Dom a Qui',
      href: '#agenda',
    },
  },
  {
    id: 'experiencia-pub',
    chapter: '04',
    shortLabel: 'O Pub & Shows',
    kicker: 'Unidade Beto Carrero & Centro · Noites ao vivo',
    headlineLead: 'Uma noite de cinema',
    headlineAccent: 'fora das telas',
    description:
      'Poltronas estilo cinema, encontros com personagens aos finais de semana, música ao vivo aos sábados e milkshakes cremosos em um ambiente inesquecível.',
    image: heroPubExperience,
    imageAlt:
      'Interior do pub temático de cinema com cabines de veludo vermelho, projetor iluminado, hambúrguer duplo e milkshake cremoso na mesa',
    objectPosition: 'object-[70%_center] md:object-center',
    accentGlow: 'radial-gradient(ellipse at 65% 42%, rgba(255,184,0,0.22) 0%, transparent 60%)',
    primaryCta: {
      label: 'Ver programação do Pub',
      href: '#agenda',
    },
    secondaryCta: {
      label: 'Como chegar após o parque',
      href: '/guia-beto-carrero',
      icon: 'map',
    },
    spotlight: {
      eyebrow: 'Finais de semana',
      title: 'Personagens & música ao vivo',
      detail: 'Av. Alfredo Brunetti, 631 · Av. Eugênio Krause, 3045',
      href: '#agenda',
    },
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    if (media.matches) setIsPlaying(false);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) setIsPlaying(false);
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const isAutoAdvancing = isPlaying && !isHovered && !isFocused && !prefersReducedMotion;

  useEffect(() => {
    if (!isAutoAdvancing) return;

    const timer = window.setTimeout(() => {
      if (!document.hidden) {
        setActiveIndex((current) => (current + 1) % HERO_SLIDES.length);
      }
    }, SLIDE_DURATION_MS);

    const handleVisibility = () => {
      if (!document.hidden) {
        setActiveIndex((current) => (current + 1) % HERO_SLIDES.length);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [activeIndex, isAutoAdvancing]);

  const goToSlide = (nextIndex: number) => {
    setActiveIndex((nextIndex + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide(activeIndex - 1);
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      goToSlide(delta > 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const slide = HERO_SLIDES[activeIndex];

  const renderSecondaryIcon = (icon: HeroSlide['secondaryCta']['icon']) => {
    if (icon === 'calendar') return <Calendar size={18} aria-hidden="true" />;
    if (icon === 'menu') return <Utensils size={18} aria-hidden="true" />;
    return <MapPin size={18} aria-hidden="true" />;
  };

  return (
    <section
      role="region"
      aria-roledescription="carrossel"
      aria-label="Destaques da Burger Films em Penha, SC"
      aria-labelledby="hero-title"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative isolate flex min-h-[86vh] w-full flex-col justify-between overflow-hidden bg-[#120b08] pt-28 text-bf-white sm:pt-32 lg:min-h-[92vh] lg:pt-36"
    >
      {/* FULL-BLEED CINEMATIC BACKGROUND SLIDER (All frames mounted for zero-flicker crossfades) */}
      <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden bg-[#120b08]">
        {HERO_SLIDES.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={item.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity ease-out ${
                prefersReducedMotion ? 'duration-150' : 'duration-1000'
              } ${isCurrent ? 'z-10 opacity-100' : 'z-0 opacity-0'}`}
            >
              {!failedImages[item.id] ? (
                <img
                  key={isCurrent ? `${item.id}-active` : item.id}
                  src={item.image}
                  alt={isCurrent ? item.imageAlt : ''}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                  className={`h-full w-full object-cover ${item.objectPosition} ${
                    isCurrent && !prefersReducedMotion ? 'animate-hero-ken-burns' : 'scale-105'
                  }`}
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#2a170e] via-[#180d09] to-[#0c0705]" />
              )}

              {/* Dynamic Per-Scene Theatrical Color Aura */}
              <div
                className="absolute inset-0"
                style={{ background: item.accentGlow }}
                aria-hidden="true"
              />
            </div>
          );
        })}

        {/* Measured Multi-Layer Contrast Scrims for WCAG AAA Text Legibility */}
        <div
          className="absolute inset-0 z-20 bg-gradient-to-r from-[#0e0806]/95 via-[#0e0806]/82 to-[#0e0806]/35 md:via-[#0e0806]/65 md:to-[#0e0806]/10"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 z-20 bg-gradient-to-b from-[#0e0806]/75 via-transparent to-[#0e0806]/95"
          aria-hidden="true"
        />
        <div
          className="hero-film-grain absolute inset-0 z-20 opacity-35 mix-blend-overlay"
          aria-hidden="true"
        />
      </div>

      {/* Subtle Cinema Spotlight Sweep */}
      <div
        className="pointer-events-none absolute -top-24 left-1/4 -z-10 h-[520px] w-[380px] rounded-full bg-bf-yellow/10 blur-3xl animate-cinema-spotlight-l"
        aria-hidden="true"
      />

      {/* MAIN FOREGROUND STAGE */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-10 pt-6 sm:px-8 lg:px-10">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          {/* LEFT: EDITORIAL CINEMA HEADLINE & PRIMARY ACTIONS */}
          <div aria-live={isAutoAdvancing ? 'off' : 'polite'} aria-atomic="true">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: prefersReducedMotion ? 0.12 : 0.42, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Clean Unboxed Cinema Metadata Kicker */}
                <p className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-baloo text-xs font-extrabold tracking-[0.14em] text-bf-yellow uppercase sm:text-sm">
                  <span className="tabular-nums text-white/90">
                    Cena {slide.chapter} / 0{HERO_SLIDES.length}
                  </span>
                  <span aria-hidden="true" className="text-bf-yellow/55">
                    ·
                  </span>
                  <span>{slide.kicker}</span>
                </p>

                {/* Monumental Balanced Display Headline */}
                <h1
                  id="hero-title"
                  className="max-w-[16ch] text-balance font-display text-[clamp(2.65rem,6.2vw,4.85rem)] leading-[0.98] tracking-[0.02em] text-white drop-shadow-[0_6px_0_rgba(14,8,6,0.92)]"
                >
                  {slide.headlineLead}{' '}
                  <span className="text-bf-yellow">{slide.headlineAccent}</span>
                </h1>

                {/* Concise Storyline Copy */}
                <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-lg md:text-[1.15rem]">
                  {slide.description}
                </p>

                {/* Primary & Secondary Action Bar */}
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={slide.primaryCta.href}
                    className="group inline-flex min-h-12 items-center gap-2.5 whitespace-nowrap rounded-xl border-2 border-bf-black bg-bf-yellow px-6 py-3.5 font-baloo text-base font-extrabold tracking-wide text-bf-black shadow-[0_5px_0_#1A1A1A] transition-transform duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bf-yellow"
                  >
                    <span>{slide.primaryCta.label}</span>
                    <ArrowRight
                      size={19}
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:translate-x-1"
                    />
                  </a>

                  <a
                    href={slide.secondaryCta.href}
                    className="inline-flex min-h-12 items-center gap-2.5 whitespace-nowrap rounded-xl border border-white/35 bg-[#120b08]/65 px-5 py-3.5 font-baloo text-base font-bold text-white backdrop-blur-md transition-colors duration-150 hover:border-bf-yellow hover:bg-[#120b08]/85 hover:text-bf-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bf-yellow"
                  >
                    {renderSecondaryIcon(slide.secondaryCta.icon)}
                    <span>{slide.secondaryCta.label}</span>
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Unboxed Locations & Experience Line */}
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium tracking-wide text-white/75 sm:text-sm">
              <span>Av. Alfredo Brunetti, 631</span>
              <span aria-hidden="true" className="text-bf-yellow/70">
                ·
              </span>
              <span>Av. Eugênio Krause, 3045</span>
              <span aria-hidden="true" className="text-bf-yellow/70">
                ·
              </span>
              <span>Armação, Penha - SC</span>
            </div>
          </div>

          {/* RIGHT: FLOATING SCENE SPOTLIGHT TICKET (LEAVES HERO PHOTOGRAPHY UNOBSTRUCTED) */}
          <div className="hidden justify-end lg:flex">
            <AnimatePresence mode="wait" initial={false}>
              <motion.a
                key={slide.id}
                href={slide.spotlight.href}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: prefersReducedMotion ? 0.12 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="group block w-full max-w-xs rounded-2xl border border-white/15 bg-[#140d09]/72 p-5 backdrop-blur-md transition-colors duration-200 hover:border-bf-yellow/70 hover:bg-[#140d09]/88 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bf-yellow"
              >
                <div className="flex items-center justify-between gap-3 text-xs font-bold tracking-[0.12em] text-bf-yellow uppercase">
                  <span>{slide.spotlight.eyebrow}</span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                  />
                </div>
                <p className="mt-2 font-baloo text-xl font-extrabold leading-tight text-white">
                  {slide.spotlight.title}
                </p>
                <p className="mt-1.5 text-sm text-white/75">{slide.spotlight.detail}</p>
              </motion.a>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* BOTTOM CINEMA FILMSTRIP CONTROLS DOCK */}
      <div className="relative z-10 border-t border-white/10 bg-[#0d0806]/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          {/* 4 Interactive Scene Selectors with Micro Previews & Progress Bar */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:flex-1 lg:max-w-4xl">
            {HERO_SLIDES.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-current={isActive ? 'true' : undefined}
                  aria-label={`Ir para cena ${item.chapter}: ${item.shortLabel}`}
                  className={`group relative flex min-h-12 cursor-pointer items-center gap-3 overflow-hidden rounded-xl border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-yellow ${
                    isActive
                      ? 'border-bf-yellow/80 bg-white/10 text-white'
                      : 'border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  {/* Micro Scene Thumbnail */}
                  <div className="hidden h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-[#1d120d] sm:block">
                    {!failedImages[item.id] && (
                      <img
                        src={item.image}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span
                      className={`block font-mono text-[11px] font-semibold tabular-nums ${
                        isActive ? 'text-bf-yellow' : 'text-white/45'
                      }`}
                    >
                      {item.chapter}
                    </span>
                    <span className="block truncate font-baloo text-sm font-extrabold leading-tight">
                      {item.shortLabel}
                    </span>
                  </div>

                  {/* Active Slide Progress Rail (Compositor-Only scaleX) */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/10"
                    aria-hidden="true"
                  >
                    {isActive && (
                      <div
                        key={`${slide.id}-${isAutoAdvancing ? 'run' : 'pause'}`}
                        className={`h-full w-full bg-bf-yellow ${
                          isAutoAdvancing ? 'animate-hero-progress' : 'scale-x-100'
                        }`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cinema Transport Controls (Prev / Play-Pause / Next) */}
          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <span className="font-mono text-xs font-semibold tabular-nums text-white/60 lg:hidden">
              {slide.chapter} / 0{HERO_SLIDES.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pausar slider de fundo' : 'Reproduzir slider de fundo'}
                className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white transition-colors duration-150 hover:border-bf-yellow hover:bg-white/12 hover:text-bf-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-yellow"
              >
                {isPlaying ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              </button>

              <button
                type="button"
                onClick={() => goToSlide(activeIndex - 1)}
                aria-label="Slide anterior"
                className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white transition-colors duration-150 hover:border-bf-yellow hover:bg-white/12 hover:text-bf-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-yellow"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => goToSlide(activeIndex + 1)}
                aria-label="Próximo slide"
                className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white transition-colors duration-150 hover:border-bf-yellow hover:bg-white/12 hover:text-bf-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-yellow"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 35mm Cinema Film Sprocket Trim Separating Hero & Menu */}
        <div
          className="h-3 w-full border-t border-bf-yellow/35 bg-[#120b08] bg-[repeating-linear-gradient(90deg,transparent_0,transparent_14px,rgba(255,184,0,0.45)_14px,rgba(255,184,0,0.45)_26px)]"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}

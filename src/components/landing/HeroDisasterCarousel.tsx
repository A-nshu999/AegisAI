import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  category: string;
  regionContext: string;
  description: string;
  contextTag: string;
  credit: string;
}

const HERO_CAROUSEL_SLIDES: HeroSlide[] = [
  {
    id: 'flood-response',
    src: '/assets/disaster-response/ndrf-flood-bihar.jpg',
    alt: 'National Disaster Response Force boat evacuating flood-affected residents in Bihar, India',
    category: 'FLOOD RESPONSE',
    regionContext: 'ACROSS INDIA · RIVER BASINS',
    description:
      'Coordinated rescue and relief operations supporting communities during severe riverine flood emergencies.',
    contextTag: 'ILLUSTRATIVE RESPONSE SCENARIO',
    credit: 'Wikimedia Commons · CC BY-SA 3.0',
  },
  {
    id: 'disaster-logistics',
    src: '/assets/disaster-response/disaster-relief-logistics.jpg',
    alt: 'Indian Air Force personnel unloading relief supplies from a helicopter in Guptakashi, Uttarakhand',
    category: 'DISASTER LOGISTICS',
    regionContext: 'NORTHERN & MOUNTAIN CORRIDORS',
    description:
      'Rapid airlift and ground staging of food rations, shelter material, and medical supplies to isolated blocks.',
    contextTag: 'ILLUSTRATIVE RESPONSE SCENARIO',
    credit: 'Ministry of Defence (India) · GODL-India',
  },
  {
    id: 'cyclone-field-response',
    src: '/assets/disaster-response/ndrf-rescue-operation.jpg',
    alt: 'Indian Navy and NDRF personnel clearing cyclone debris at Visakhapatnam airport after Cyclone Hudhud',
    category: 'EMERGENCY RELIEF',
    regionContext: 'EASTERN & WESTERN COASTLINES',
    description:
      'Joint coastal teams restoring critical airport runways, power corridors, and transport lifelines after landfall.',
    contextTag: 'ILLUSTRATIVE RESPONSE SCENARIO',
    credit: 'Indian Navy · GODL-India',
  },
  {
    id: 'mountain-rescue',
    src: '/assets/disaster-response/mountain-landslide-rescue.jpg',
    alt: 'NDRF 128 Battalion rescuers clearing landslide debris and searching collapsed terrain in Darjeeling',
    category: 'MOUNTAIN RESCUE',
    regionContext: 'HIMALAYAN & WESTERN GHATS',
    description:
      'Specialized hill-rescue units operating along landslide-prone slopes and high-altitude highway corridors.',
    contextTag: 'ILLUSTRATIVE RESPONSE SCENARIO',
    credit: 'Wikimedia Commons · CC BY-SA 3.0',
  },
  {
    id: 'medical-assistance',
    src: '/assets/disaster-response/relief-camp-medical-assistance.jpg',
    alt: 'Army medical personnel providing oxygen and clinical care to an elderly citizen at a relief camp in Chamoli, Uttarakhand',
    category: 'MEDICAL ASSISTANCE',
    regionContext: 'EMERGENCY RELIEF CAMPS',
    description:
      'Mobile triage teams delivering oxygen therapy, trauma stabilization, and essential healthcare at relief camps.',
    contextTag: 'ILLUSTRATIVE RESPONSE SCENARIO',
    credit: 'Ministry of Defence (India) · GODL-India',
  },
  {
    id: 'satellite-intelligence',
    src: '/assets/disaster-response/satellite-cyclone-india.jpg',
    alt: 'NASA Suomi NPP satellite natural-color observation of Cyclone Tauktae approaching western India',
    category: 'SATELLITE INTELLIGENCE',
    regionContext: 'PAN-INDIA EARTH OBSERVATION',
    description:
      'Spaceborne optical and infrared sensing tracking severe storm envelopes and post-event surface impacts.',
    contextTag: 'ILLUSTRATIVE EARTH OBSERVATION',
    credit: 'NASA Earth Observatory · Public Domain',
  },
];

const AUTOPLAY_INTERVAL_MS = 6000;

export const HeroDisasterCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const total = HERO_CAROUSEL_SLIDES.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const autoplayActive = !userPaused && !isHovered && !tabHidden && !reducedMotion;

  useEffect(() => {
    if (!autoplayActive) return;
    const timer = window.setInterval(goNext, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoplayActive, goNext]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(total - 1);
    }
  };

  const activeSlide = HERO_CAROUSEL_SLIDES[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Pan-India Disaster Response Documentary Showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 42) {
          if (delta < 0) goNext();
          else goPrev();
        }
      }}
      className="group relative overflow-hidden rounded-[22px] border border-[#CBD5E1] bg-[#17243A] shadow-[0_24px_60px_rgba(23,36,58,0.16)] focus:outline-none focus:ring-2 focus:ring-[#1769AA]"
    >
      {/* Larger cinematic frame so disaster photography dominates the hero */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#17243A] sm:aspect-[16/10.5] lg:h-[500px] lg:aspect-auto">
        {HERO_CAROUSEL_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const isFailed = Boolean(failedSlides[slide.id]);
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 ${
                reducedMotion ? '' : 'transition-opacity duration-700 ease-out'
              } ${isCurrent ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}
            >
              {isFailed ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#17243A] px-8 text-center text-white">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F9D91]">
                    {slide.category}
                  </span>
                  <p className="mt-2 max-w-md text-[15px] text-[#E2E8F0]">{slide.description}</p>
                </div>
              ) : (
                <img
                  src={slide.src}
                  alt={slide.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding={idx === 0 ? 'sync' : 'async'}
                  onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                  className="h-full w-full object-cover object-center"
                />
              )}
            </div>
          );
        })}

        {/* Top-Right Compact Counter & Play/Pause Controls */}
        <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
          <span className="rounded-full border border-white/20 bg-[#17243A]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-white backdrop-blur-md">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setUserPaused((v) => !v)}
            aria-label={userPaused ? 'Resume slideshow autoplay' : 'Pause slideshow autoplay'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#17243A]/85 text-white backdrop-blur-md transition-colors hover:bg-[#1769AA]"
          >
            {userPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        </div>

        {/* Slim Floating Translucent Caption Bar (keeps >78% of image visible) */}
        <div className="absolute inset-x-3 bottom-3 z-20 rounded-[14px] border border-white/20 bg-[#17243A]/82 px-3.5 py-2.5 text-white backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="rounded bg-[#0F9D91] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.09em] text-white">
                {activeSlide.category}
              </span>
              <span className="truncate text-[10px] font-medium uppercase tracking-[0.07em] text-[#CBD5E1]">
                {activeSlide.regionContext}
              </span>
            </div>
            <span className="hidden sm:inline-block rounded border border-white/15 bg-[#0F1B2E]/90 px-1.5 py-0.5 font-mono-tabular text-[9px] tracking-[0.05em] text-[#E2E8F0]">
              {activeSlide.contextTag}
            </span>
          </div>

          <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-[#F8FAFC]">
            {activeSlide.description}
          </p>

          {/* Compact Bottom Controls Row */}
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/15 pt-2">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Select slide">
              {HERO_CAROUSEL_SLIDES.map((s, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Slide ${idx + 1}: ${s.category}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      selected ? 'w-6 bg-[#38BDF8]' : 'w-1.5 bg-white/40 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden md:inline text-[10px] text-[#CBD5E1]">
                {activeSlide.credit}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-[#111C2E]/90 text-white transition-colors hover:bg-[#1769AA]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-[#111C2E]/90 text-white transition-colors hover:bg-[#1769AA]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

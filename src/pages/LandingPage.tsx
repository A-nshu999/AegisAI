import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BellRing,
  ChevronRight,
  Layers,
  Menu,
  Navigation,
  RefreshCw,
  X,
} from 'lucide-react';
import { DISASTER_CATEGORY_LIST } from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import { AegisLogo } from '@/components/brand/AegisLogo';
import { HeroDisasterCarousel } from '@/components/landing/HeroDisasterCarousel';
import { IndiaCoverageVisual } from '@/components/landing/IndiaCoverageVisual';
import { TopographicBackdrop } from '@/components/landing/TopographicBackdrop';
import { AegisFooter } from '@/components/landing/AegisFooter';

interface CapabilityFeature {
  number: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  image: string;
  alt: string;
  credit: string;
  linkLabel: string;
  to: string;
}

const CAPABILITY_FEATURES: CapabilityFeature[] = [
  {
    number: '01',
    tag: 'DISASTER MONITORING',
    title: 'Continuous multi-source hazard & weather observation',
    description:
      'Brings together configured seismic bulletins, satellite thermal hotspot feeds, and regional meteorological observations into one structured national monitoring view.',
    highlights: [
      'USGS earthquake feed & NASA FIRMS thermal pipelines',
      'Open-Meteo & weather station observation telemetry',
      '12 structured hazard classes across 36 States and UTs',
    ],
    image: '/assets/disaster-response/imd-doppler-weather-radar.jpg',
    alt: 'India Meteorological Department Doppler Weather Radar station at Kailasagiri, Visakhapatnam',
    credit: 'Wikimedia Commons · CC BY-SA 4.0 (Illustrative observation infrastructure)',
    linkLabel: 'Open Public Disaster Explorer',
    to: '/explore',
  },
  {
    number: '02',
    tag: 'RISK INTELLIGENCE',
    title: 'Terrain-aware regional exposure & vulnerability framing',
    description:
      'Pairs hazard indicators with state and district terrain context to highlight potentially vulnerable corridors while clearly flagging zones with insufficient sensor data.',
    highlights: [
      'Rule-weighted state & district exposure assessment',
      'Explicit INSUFFICIENT_DATA safeguards without fabricated confidence',
      'All-India 36-region comparative risk matrix',
    ],
    image: '/assets/disaster-response/himalayas-modis-terrain.jpg',
    alt: 'NASA MODIS false-color Earth observation highlighting snowpack, valleys, and rugged elevation across the Himalayan arc',
    credit: 'NASA GSFC MODIS · Public Domain (Illustrative Earth observation)',
    linkLabel: 'Inspect Risk Analysis',
    to: '/risk',
  },
  {
    number: '03',
    tag: 'EMERGENCY RESPONSE',
    title: 'Coordinated SOS intake, routing & relief depot planning',
    description:
      'Connects citizen SOS reporting, verified incident workflows, hospital and shelter directories, and road-network evacuation routing for emergency coordinators.',
    highlights: [
      'OSRM driving routes separating citizen & rescue corridors',
      'Directory of hospitals, relief camps & evacuation shelters',
      'Depot stock tracking across medical, food, water & equipment',
    ],
    image: '/assets/disaster-response/ndrf-cyclone-evacuation.jpg',
    alt: 'NDRF rescue personnel evacuating schoolchildren by boat during flood conditions',
    credit: 'Wikimedia Commons · CC BY-SA 3.0 (Illustrative response scenario)',
    linkLabel: 'Explore Evacuation Routes',
    to: '/routes',
  },
  {
    number: '04',
    tag: 'DAMAGE ASSESSMENT',
    title: 'Satellite change inspection for post-disaster recovery',
    description:
      'Supports Sentinel-2 L2A True Color and NDWI water-extent comparison alongside uploaded aerial imagery to assist post-event infrastructure and inundation review.',
    highlights: [
      'Before & after interactive split-screen imagery comparison',
      'Copernicus Data Space Sentinel-2 L2A integration',
      'Human-reviewed detection overlays & situation report export',
    ],
    image: '/assets/disaster-response/kerala-flood-sentinel2.jpg',
    alt: 'Copernicus Sentinel-2 and NASA Earth Observatory imagery showing flooded coastal plains and agricultural catchments in Kerala',
    credit: 'NASA Earth Observatory / Copernicus Sentinel-2 · Public Domain',
    linkLabel: 'Open Satellite Assessment',
    to: '/damage',
  },
];

const WORKFLOW_STAGES = [
  {
    step: '01',
    key: 'MONITOR',
    icon: Activity,
    description: 'Gather information from available disaster and environmental data sources.',
  },
  {
    step: '02',
    key: 'ASSESS',
    icon: Layers,
    description: 'Evaluate hazard conditions and potential geographical impact.',
  },
  {
    step: '03',
    key: 'ALERT',
    icon: BellRing,
    description: 'Surface relevant warnings and incident information.',
  },
  {
    step: '04',
    key: 'RESPOND',
    icon: Navigation,
    description: 'Support rescue coordination, evacuation planning and resource allocation.',
  },
  {
    step: '05',
    key: 'RECOVER',
    icon: RefreshCw,
    description: 'Assist post-disaster assessment and recovery planning.',
  },
];

const STORY_SUPPORTING_ITEMS = [
  {
    id: 'mountain',
    category: 'MOUNTAIN RESCUE',
    title: 'High-terrain landslide clearance & slope extraction',
    src: '/assets/disaster-response/mountain-landslide-rescue.jpg',
    alt: 'NDRF 128 Battalion rescuers clearing mudslide and structural debris in Darjeeling',
    credit: 'Wikimedia Commons · CC BY-SA 3.0',
  },
  {
    id: 'relief',
    category: 'RELIEF OPERATIONS',
    title: 'Air-supported supply drops to cut-off valleys',
    src: '/assets/disaster-response/himalayan-air-rescue.jpg',
    alt: 'Indian Army and Air Force unloading flood and landslide relief supplies for northern mountain districts',
    credit: 'Ministry of Defence (India) · GODL-India',
  },
  {
    id: 'medical',
    category: 'MEDICAL ASSISTANCE',
    title: 'Frontline medical stabilization in relief camps',
    src: '/assets/disaster-response/relief-camp-medical-assistance.jpg',
    alt: 'Medical personnel administering oxygen and clinical assistance at an Indian relief camp',
    credit: 'Ministry of Defence (India) · GODL-India',
  },
  {
    id: 'satellite',
    category: 'SATELLITE INTELLIGENCE',
    title: 'Spaceborne tracking of coastal cyclonic systems',
    src: '/assets/disaster-response/satellite-cyclone-india.jpg',
    alt: 'NASA Suomi NPP satellite view of Cyclone Tauktae approaching western India',
    credit: 'NASA Earth Observatory · Public Domain',
  },
];

const SCROLL_HIDE_THRESHOLD = 64;
const SCROLL_DELTA_IGNORE = 6;
const MOBILE_REVEAL_DELTA = -12;
const TOP_EDGE_ZONE_PX = 28;
const HIDE_DELAY_MS = 600;

export const LandingPage: React.FC = () => {
  const { events, connectors } = useAegis();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);

  const headerRef = useRef<HTMLElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const scrollRafRef = useRef<number | null>(null);
  const navHoveredRef = useRef(false);
  const edgeHoveredRef = useRef(false);
  const focusInsideRef = useRef(false);
  const mobileOpenRef = useRef(false);
  const isCoarsePointerRef = useRef(false);

  const liveEventsCount = useMemo(
    () => events.filter((e) => e.dataClass === 'LIVE').length,
    [events]
  );
  const liveConnectorsCount = useMemo(
    () => connectors.filter((c) => c.status === 'LIVE_CONNECTED').length,
    [connectors]
  );

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const canAutoHideNow = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.scrollY > SCROLL_HIDE_THRESHOLD &&
      !navHoveredRef.current &&
      !edgeHoveredRef.current &&
      !focusInsideRef.current &&
      !mobileOpenRef.current
    );
  }, []);

  const revealNavbar = useCallback(() => {
    clearHideTimer();
    setNavVisible(true);
  }, [clearHideTimer]);

  const scheduleDelayedHide = useCallback(() => {
    if (!canAutoHideNow()) return;
    if (hideTimerRef.current !== null) return;
    hideTimerRef.current = window.setTimeout(() => {
      hideTimerRef.current = null;
      if (canAutoHideNow()) {
        setNavVisible(false);
      }
    }, HIDE_DELAY_MS);
  }, [canAutoHideNow]);

  useEffect(() => {
    mobileOpenRef.current = mobileNavOpen;
    if (mobileNavOpen) {
      revealNavbar();
    } else if (canAutoHideNow()) {
      scheduleDelayedHide();
    }
  }, [mobileNavOpen, revealNavbar, scheduleDelayedHide, canAutoHideNow]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScrollYRef.current = window.scrollY;

    const coarseMq = window.matchMedia?.('(hover: none), (pointer: coarse)');
    if (coarseMq) {
      isCoarsePointerRef.current = coarseMq.matches;
    }
    const onMqChange = (e: MediaQueryListEvent) => {
      isCoarsePointerRef.current = e.matches;
    };
    coarseMq?.addEventListener('change', onMqChange);

    const handleScrollFrame = () => {
      scrollRafRef.current = null;
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY <= SCROLL_HIDE_THRESHOLD) {
        lastScrollYRef.current = currentY;
        revealNavbar();
        return;
      }

      if (Math.abs(delta) < SCROLL_DELTA_IGNORE) {
        return;
      }

      lastScrollYRef.current = currentY;

      const touchLikeViewport = isCoarsePointerRef.current || window.innerWidth < 1024;
      if (touchLikeViewport && delta <= MOBILE_REVEAL_DELTA) {
        revealNavbar();
        return;
      }

      if (delta > 0 && canAutoHideNow()) {
        clearHideTimer();
        setNavVisible(false);
      }
    };

    const onScroll = () => {
      if (scrollRafRef.current === null) {
        scrollRafRef.current = window.requestAnimationFrame(handleScrollFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const inTopEdge = e.clientY <= TOP_EDGE_ZONE_PX;
      if (inTopEdge) {
        edgeHoveredRef.current = true;
        revealNavbar();
      } else if (edgeHoveredRef.current) {
        edgeHoveredRef.current = false;
        if (canAutoHideNow()) {
          scheduleDelayedHide();
        }
      }
    };

    const onTouchStart = () => {
      isCoarsePointerRef.current = true;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      coarseMq?.removeEventListener('change', onMqChange);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      clearHideTimer();
    };
  }, [clearHideTimer, revealNavbar, scheduleDelayedHide, canAutoHideNow]);

  return (
    <div className="relative min-h-screen bg-[#F6F8FB] text-[#17243A] antialiased">
      <TopographicBackdrop />

      {/* Top Navigation Bar (Auto-hides on scroll down, reveals on top-edge hover or upward touch scroll) */}
      <header
        ref={headerRef}
        onMouseEnter={() => {
          navHoveredRef.current = true;
          revealNavbar();
        }}
        onMouseLeave={() => {
          navHoveredRef.current = false;
          scheduleDelayedHide();
        }}
        onFocusCapture={() => {
          focusInsideRef.current = true;
          revealNavbar();
        }}
        onBlurCapture={() => {
          window.requestAnimationFrame(() => {
            const stillFocused = Boolean(
              headerRef.current && headerRef.current.contains(document.activeElement)
            );
            focusInsideRef.current = stillFocused;
            if (!stillFocused) {
              scheduleDelayedHide();
            }
          });
        }}
        style={{ transform: navVisible ? 'translateY(0)' : 'translateY(-110%)' }}
        className={`fixed left-0 right-0 top-0 z-[1500] px-4 pt-3 will-change-transform transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-6 ${
          navVisible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <nav
          aria-label="Public Navigation"
          className="glass-light mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-2 xl:gap-5 rounded-2xl px-3.5 sm:px-5"
        >
          <Link to="/" className="flex shrink-0 items-center gap-2.5 focus:outline-none">
            <AegisLogo size={34} tone="light" className="shrink-0" />
            <div className="leading-tight whitespace-nowrap">
              <span className="font-display text-[17px] font-bold tracking-tight text-[#17243A]">
                AEGIS<span className="text-[#1769AA]">AI</span>
              </span>
              <span className="hidden xl:block text-[10px] font-medium tracking-wide text-[#52647A]">
                Disaster Intelligence Across India
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-3.5 xl:gap-6 text-[12px] xl:text-[13px] font-medium text-[#52647A]">
            <a href="#home" className="whitespace-nowrap font-semibold text-[#17243A] hover:text-[#1769AA] transition-colors">
              Overview
            </a>
            <a href="#india-scope" className="whitespace-nowrap hover:text-[#1769AA] transition-colors">
              India Scope
            </a>
            <a href="#capabilities" className="whitespace-nowrap hover:text-[#1769AA] transition-colors">
              Capabilities
            </a>
            <a href="#workflow" className="whitespace-nowrap hover:text-[#1769AA] transition-colors">
              How It Works
            </a>
            <a href="#story" className="whitespace-nowrap hover:text-[#1769AA] transition-colors">
              Field Story
            </a>
          </div>

          <div className="hidden md:flex shrink-0 items-center gap-1.5 xl:gap-2">
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[12px] font-semibold text-[#52647A] transition-colors hover:bg-[#F1F5F9] hover:text-[#17243A]"
            >
              Sign In
            </button>
            <span className="h-4 w-px bg-[#E2E8F0]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => navigate('/citizen')}
              className="whitespace-nowrap rounded-xl border border-[#CBD5E1] bg-white px-2.5 xl:px-3.5 py-1.5 xl:py-2 text-[12px] font-semibold text-[#17243A] transition-colors hover:border-[#0F9D91] hover:text-[#0F9D91]"
            >
              Citizen Portal
            </button>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="whitespace-nowrap rounded-xl border border-[#CBD5E1] bg-white px-2.5 xl:px-3.5 py-1.5 xl:py-2 text-[12px] font-semibold text-[#17243A] transition-colors hover:border-[#1769AA] hover:text-[#1769AA]"
            >
              Disaster Map
            </button>
            <button
              type="button"
              onClick={() => navigate('/command')}
              className="whitespace-nowrap rounded-xl bg-[#1769AA] px-3 xl:px-4 py-1.5 xl:py-2 text-[12px] font-semibold text-white shadow-[0_4px_12px_rgba(23,105,170,0.2)] transition-colors hover:bg-[#13548A]"
            >
              Authority Portal
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileNavOpen}
            className="rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#17243A] md:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>

        {mobileNavOpen && (
          <div className="glass-light mx-auto mt-2 max-w-[1380px] rounded-2xl p-4 space-y-2 md:hidden">
            <a
              href="#home"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-[13px] font-semibold text-[#17243A]"
            >
              Overview
            </a>
            <a
              href="#india-scope"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#17243A]"
            >
              India Scope
            </a>
            <a
              href="#capabilities"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#17243A]"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#17243A]"
            >
              How It Works
            </a>
            <a
              href="#story"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#17243A]"
            >
              Field Story
            </a>
            <div className="flex flex-col gap-2 border-t border-[#E2E8F0] pt-3">
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className="rounded-xl bg-[#1769AA] py-2.5 text-[13px] font-semibold text-white"
              >
                Explore Disaster Map
              </button>
              <button
                type="button"
                onClick={() => navigate('/command')}
                className="rounded-xl border border-[#CBD5E1] bg-white py-2.5 text-[13px] font-semibold text-[#17243A]"
              >
                Authority Portal
              </button>
              <button
                type="button"
                onClick={() => navigate('/citizen')}
                className="rounded-xl border border-[#0F9D91]/40 bg-white py-2.5 text-[13px] font-semibold text-[#0F9D91]"
              >
                Citizen Portal
              </button>
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="rounded-xl border border-[#CBD5E1] bg-white py-2.5 text-[13px] font-semibold text-[#17243A]"
              >
                Sign In / Accounts
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section id="home" className="mx-auto max-w-[1380px] px-4 pb-16 pt-[108px] sm:px-6 lg:pb-24 lg:pt-[124px]">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT COLUMN — BRAND MESSAGE */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#17243A] backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#0F9D91]" />
                <span>PAN-INDIA DISASTER INTELLIGENCE PLATFORM</span>
              </div>

              <div className="space-y-4">
                <h1 className="max-w-xl font-display text-[38px] font-bold leading-[1.08] tracking-[-0.025em] text-[#17243A] sm:text-[48px] lg:text-[52px]">
                  Smarter Disaster Intelligence.{' '}
                  <span className="text-[#1769AA]">Faster Emergency Response.</span>
                </h1>

                <p className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#0F9D91]">
                  One Nation. Every Hazard. Smarter Response.
                </p>

                <p className="max-w-lg text-[16px] leading-[1.65] text-[#52647A]">
                  AegisAI connects disaster monitoring, risk intelligence, emergency coordination and
                  satellite-based assessment to help communities and response teams make
                  better-informed decisions across India.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1769AA] px-5 py-3.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(23,105,170,0.24)] transition-colors hover:bg-[#13548A]"
                >
                  <span>Explore Disaster Map</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/command')}
                  className="rounded-xl border border-[#CBD5E1] bg-white/95 px-5 py-3.5 text-[14px] font-semibold text-[#17243A] transition-colors hover:border-[#1769AA] hover:text-[#1769AA]"
                >
                  Authority Portal
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/citizen')}
                  className="rounded-xl border border-[#0F9D91]/40 bg-white/95 px-4 py-3.5 text-[14px] font-semibold text-[#0F9D91] transition-colors hover:bg-[#F0FDFA]"
                >
                  Citizen Portal
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#CBD5E1]/70 pt-4 text-[12px] text-[#52647A]">
                <span>
                  <strong className="font-semibold text-[#17243A]">28 States &amp; 8 UTs</strong>{' '}
                  supported
                </span>
                <span>·</span>
                <span>
                  <strong className="font-semibold text-[#17243A]">Multi-Agent</strong> decision
                  support
                </span>
                <span>·</span>
                <span>
                  <strong className="font-semibold text-[#17243A]">Human-verified</strong> workflows
                </span>
              </div>
            </div>

            {/* RIGHT COLUMN — CINEMATIC DISASTER RESPONSE CAROUSEL */}
            <div className="lg:col-span-7">
              <HeroDisasterCarousel />
            </div>
          </div>
        </section>

        {/* SECTION A — INDIA-WIDE COVERAGE (Soft translucent white to let topographic backdrop blend through) */}
        <section id="india-scope" className="border-y border-[#E2E8F0] bg-white/82 py-16 backdrop-blur-[2px] lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-8">
                <div className="max-w-2xl">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F9D91]">
                    Disaster Intelligence Across India
                  </span>
                  <h2 className="mt-2 font-display text-[32px] font-bold tracking-tight text-[#17243A] sm:text-[38px]">
                    One Platform. An Entire Nation.
                  </h2>
                  <p className="mt-3 text-[16px] leading-relaxed text-[#52647A]">
                    Designed to connect disaster intelligence and emergency response across
                    India&apos;s diverse geographical regions — from Himalayan valleys and riverine
                    plains to cyclonic coastlines and island territories.
                  </p>
                </div>

                {/* Restrained Numerical Typography Metrics */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB]/90 p-5">
                    <div className="font-display text-[34px] font-bold leading-none text-[#17243A]">
                      28
                    </div>
                    <div className="mt-2 text-[13px] font-semibold text-[#17243A]">States</div>
                    <div className="mt-1 text-[11px] text-[#52647A]">Full district indexing</div>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB]/90 p-5">
                    <div className="font-display text-[34px] font-bold leading-none text-[#17243A]">
                      08
                    </div>
                    <div className="mt-2 text-[13px] font-semibold text-[#17243A]">
                      Union Territories
                    </div>
                    <div className="mt-1 text-[11px] text-[#52647A]">Mainland &amp; islands</div>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB]/90 p-5">
                    <div className="font-display text-[34px] font-bold leading-none text-[#1769AA]">
                      {DISASTER_CATEGORY_LIST.length}
                    </div>
                    <div className="mt-2 text-[13px] font-semibold text-[#17243A]">
                      Hazard Classes
                    </div>
                    <div className="mt-1 text-[11px] text-[#52647A]">Hydro, geo &amp; climate</div>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB]/90 p-5">
                    <div className="font-display text-[34px] font-bold leading-none text-[#0F9D91]">
                      {liveConnectorsCount}/{connectors.length}
                    </div>
                    <div className="mt-2 text-[13px] font-semibold text-[#17243A]">
                      Live Feeds Active
                    </div>
                    <div className="mt-1 text-[11px] text-[#52647A]">
                      {liveEventsCount} live · {connectors.length} pipelines
                    </div>
                  </div>
                </div>

                {/* Supported Hazard Coverage & Data Distinction Note */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {DISASTER_CATEGORY_LIST.map((cat) => (
                      <span
                        key={cat.id}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F6F8FB]/90 px-3 py-1 text-[12px] font-medium text-[#17243A]"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.label}
                      </span>
                    ))}
                  </div>
                  <p className="text-[12px] text-[#52647A]">
                    Configured integrations include USGS Earthquakes, NASA FIRMS VIIRS, Copernicus
                    Sentinel-2 L2A, Open-Meteo, and OSRM. Live feeds are verified independently from
                    demonstration scenario baselines.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5">
                <IndiaCoverageVisual />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION B — PLATFORM CAPABILITIES */}
        <section id="capabilities" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1769AA]">
              Core Platform Architecture
            </span>
            <h2 className="mt-2 font-display text-[32px] font-bold tracking-tight text-[#17243A] sm:text-[38px]">
              From Intelligence to Action.
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#52647A]">
              Understand disasters, assess regional exposure, coordinate field response, and support
              post-event recovery within one cohesive operational workflow.
            </p>
          </div>

          <div className="mt-12 space-y-8">
            {CAPABILITY_FEATURES.map((feat, idx) => {
              const reverse = idx % 2 === 1;
              return (
                <article
                  key={feat.number}
                  className="group grid grid-cols-1 items-center overflow-hidden rounded-[22px] border border-[#E2E8F0] bg-white/95 shadow-[0_10px_30px_rgba(23,36,58,0.05)] backdrop-blur-sm transition-colors hover:border-[#1769AA]/60 lg:grid-cols-12"
                >
                  <div
                    className={`relative aspect-[16/10] w-full overflow-hidden bg-[#17243A] lg:col-span-6 lg:h-full ${
                      reverse ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <img
                      src={feat.image}
                      alt={feat.alt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div
                    className={`flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10 ${
                      reverse ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular text-[13px] font-bold text-[#1769AA]">
                          {feat.number}
                        </span>
                        <span className="h-px w-6 bg-[#CBD5E1]" />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F9D91]">
                          {feat.tag}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-[24px] font-bold leading-snug text-[#17243A] sm:text-[26px]">
                        {feat.title}
                      </h3>

                      <p className="mt-3 text-[15px] leading-relaxed text-[#52647A]">
                        {feat.description}
                      </p>

                      <ul className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4 text-[13px] text-[#17243A]">
                        {feat.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F9D91]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <Link
                        to={feat.to}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1769AA] transition-colors hover:text-[#13548A]"
                      >
                        <span>{feat.linkLabel}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <span className="text-[11px] text-[#52647A]">{feat.credit}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION C — HOW AEGISAI WORKS (5-Step Process) */}
        <section id="workflow" className="border-y border-[#E2E8F0] bg-white/82 py-16 backdrop-blur-[2px] lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F9D91]">
                Operational Lifecycle
              </span>
              <h2 className="mt-2 font-display text-[32px] font-bold tracking-tight text-[#17243A] sm:text-[38px]">
                From Early Signals to Recovery.
              </h2>
              <p className="mt-2 text-[15px] text-[#52647A]">
                Structured decision support from continuous sensing through emergency coordination
                and post-disaster damage review.
              </p>
            </div>

            <div className="relative mt-10">
              <div
                aria-hidden="true"
                className="absolute left-8 right-8 top-8 hidden h-px bg-[#CBD5E1] lg:block"
              />

              <ol className="relative grid grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-5">
                {WORKFLOW_STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  return (
                    <li
                      key={stage.key}
                      className="relative flex items-start gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F6F8FB]/90 p-5 transition-colors hover:border-[#1769AA] lg:block"
                    >
                      {idx < WORKFLOW_STAGES.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-4 left-9 top-14 w-px bg-[#CBD5E1] lg:hidden"
                        />
                      )}

                      <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#1769AA]">
                        <Icon className="h-5 w-5" />
                      </div>

                      <div className="lg:mt-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-[11px] font-bold tracking-[0.12em] text-[#0F9D91]">
                            {stage.step} · {stage.key}
                          </span>
                          {idx < WORKFLOW_STAGES.length - 1 && (
                            <ChevronRight className="hidden h-4 w-4 text-[#94A3B8] lg:inline" />
                          )}
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-[#52647A]">
                          {stage.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* SECTION D — DISASTER RESPONSE VISUAL STORY */}
        <section id="story" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1769AA]">
                Documentary Response Context
              </span>
              <h2 className="mt-2 font-display text-[32px] font-bold tracking-tight text-[#17243A] sm:text-[38px]">
                Response That Matters. Intelligence That Helps.
              </h2>
            </div>
            <p className="max-w-md text-[13px] text-[#52647A]">
              Authentic archival disaster response photography and NASA Earth observation presented
              strictly as illustrative context — distinct from live platform incident feeds.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Prominent Featured Left Photo */}
            <figure className="flex flex-col overflow-hidden rounded-[22px] border border-[#E2E8F0] bg-white/95 shadow-[0_12px_32px_rgba(23,36,58,0.06)] backdrop-blur-sm lg:col-span-6">
              <div className="aspect-[16/11] w-full overflow-hidden bg-[#17243A] lg:flex-1">
                <img
                  src="/assets/disaster-response/ndrf-flood-bihar.jpg"
                  alt="NDRF rescue boat evacuating citizens from flooded settlements in Bihar"
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <figcaption className="flex flex-col justify-between gap-2 border-t border-[#E2E8F0] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#1769AA]/10 px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold tracking-[0.1em] text-[#1769AA]">
                    FIELD RESPONSE
                  </span>
                  <span className="text-[11px] text-[#52647A]">Wikimedia Commons · CC BY-SA 3.0</span>
                </div>
                <p className="text-[15px] font-semibold text-[#17243A]">
                  Frontline boat rescue and community evacuation during monsoon river inundation.
                </p>
                <p className="text-[12px] text-[#52647A]">
                  Coordinated routing and situational intelligence help teams prioritize vulnerable
                  pockets before waters peak.
                </p>
              </figcaption>
            </figure>

            {/* Right Asymmetric 2x2 Mosaic */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
              {STORY_SUPPORTING_ITEMS.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-[18px] border border-[#E2E8F0] bg-white/95 shadow-[0_8px_24px_rgba(23,36,58,0.05)] backdrop-blur-sm"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#17243A]">
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <figcaption className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <span className="font-mono-tabular text-[10px] font-bold tracking-[0.1em] text-[#0F9D91]">
                        {item.category}
                      </span>
                      <p className="mt-1 text-[13px] font-semibold leading-snug text-[#17243A]">
                        {item.title}
                      </p>
                    </div>
                    <span className="mt-2 text-[10px] text-[#52647A]">{item.credit}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION E — FINAL CALL TO ACTION */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="rounded-[24px] border border-[#293B52] bg-[#17243A] px-6 py-12 text-center text-white shadow-[0_20px_50px_rgba(23,36,58,0.18)] sm:px-12 sm:py-16">
            <span className="inline-block rounded-full border border-white/15 bg-[#20324A] px-3.5 py-1 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2DD4BF]">
              Pan-India Preparedness Network
            </span>
            <h2 className="mt-4 font-display text-[32px] font-bold tracking-tight text-white sm:text-[40px]">
              Preparedness Starts with Intelligence.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[16px] leading-relaxed text-[#CBD5E1]">
              Explore how AegisAI connects disaster awareness, geospatial intelligence and
              coordinated emergency response to help build a more prepared India.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-[14px] font-semibold text-[#17243A] transition-colors hover:bg-[#F6F8FB]"
              >
                <span>Explore Disaster Map</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/command')}
                className="rounded-xl border border-[#38BDF8]/50 bg-[#1769AA] px-6 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#13548A]"
              >
                Access Authority Portal
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* NORTHWIND-INSPIRED DARK TOPOGRAPHIC FOOTER */}
      <AegisFooter />
    </div>
  );
};

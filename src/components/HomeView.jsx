import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import MediaDisplay from './MediaDisplay.jsx';

export default function HomeView({
  data,
  onSelectWork,
  onSelectArticle,
  onOpenContact,
  onGoAbout,
}) {
  const {
    profile = {},
    media = {},
    sectionHeadings = {},
    sectionVisibility = {},
    services: rawServices = [],
    series: rawSeries = [],
    insights: rawInsights = [],
    works: rawWorks = [],
    testimonials: rawTestimonials = [],
    skillsMarquee = [],
    articles: rawArticles = [],
  } = data || {};

  const services = rawServices.filter((x) => !x.hidden);
  const series = rawSeries.filter((x) => !x.hidden);
  const insights = rawInsights.filter((x) => !x.hidden);
  const works = rawWorks.filter((x) => !x.hidden);
  const testimonials = rawTestimonials.filter((x) => !x.hidden);
  const articles = rawArticles.filter((x) => !x.hidden);
  const isVisible = (k) => sectionVisibility[k] !== false;
  const H = sectionHeadings;

  // Parallax hero background
  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ['0%', '22%']);
  const heroTextY = useTransform(heroScroll, [0, 1], ['0%', '14%']);

  // Floating preview cursor for orange MY ALL SERVICES block
  const [hoveredService, setHoveredService] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  // Insights carousel scroll ref
  const insightsRef = useRef(null);
  const scrollInsights = (dir) => {
    if (!insightsRef.current) return;
    insightsRef.current.scrollBy({ left: dir * 380, behavior: 'smooth' });
  };

  // Testimonials slider state
  const [testIdx, setTestIdx] = useState(0);
  const activeTestimonial = testimonials[testIdx] || testimonials[0];

  // Articles carousel index
  const [articleOffset, setArticleOffset] = useState(0);
  const maxArticleOffset = Math.max(0, articles.length - 3);

  const handleServicesMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div className="bg-[#060606] text-[#f4f4f0] overflow-x-clip">
      {/* 1. HERO SECTION (matches 00:00–00:02) */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-between px-5 sm:px-8 pt-24 pb-8 sm:pb-10 overflow-hidden"
      >
        {/* Parallax dark cinematic background (image OR video!) */}
        <motion.div style={{ y: heroBgY }} className="absolute inset-0 z-0">
          <MediaDisplay
            src={media.heroBg || '/images/hero-bg.jpg'}
            alt="Cinematic Motion Light Trails"
            className="w-full h-full object-cover scale-105 opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-[#060606]" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-transparent to-black/35" />
        </motion.div>

        {/* Top Spacer */}
        <div className="relative z-10 h-6" />

        {/* Massive Stacked Headline */}
        <motion.div
          style={{ y: heroTextY }}
          className="relative z-10 max-w-7xl w-full mx-auto my-auto py-8"
        >
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="font-script-accent text-4xl sm:text-5xl md:text-6xl text-white/95 mb-1 sm:mb-2 ml-1 sm:ml-6"
          >
            {profile.heroScriptTop || 'Hi, world'}
          </motion.p>

          <div className="relative">
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="font-display-tight font-black uppercase text-[clamp(2.4rem,11.5vw,10.5rem)] leading-[0.86] tracking-[-0.045em] text-white break-words"
            >
              {profile.heroLine1 || 'CRAFTING'}
              <br />
              <span className="inline-block">
                {(profile.heroLine2 || 'THEVISUAL').slice(0, 7)}
                <span className="text-white/35">
                  {(profile.heroLine2 || 'THEVISUAL').slice(7)}
                </span>
              </span>
            </motion.h1>

            {/* Overlapping Script Italic Accent */}
            <motion.p
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.85, delay: 0.25 }}
              className="font-script-accent text-3xl sm:text-5xl md:text-6xl text-white/90 sm:absolute sm:right-2 md:right-10 sm:-bottom-4 mt-2 sm:mt-0"
            >
              {profile.heroScriptBottom || 'This is my portfolio'}
            </motion.p>
          </div>
        </motion.div>

        {/* Bottom Hero Copy & Scroll Cue */}
        <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4">
          <p className="max-w-md text-xs sm:text-[13px] leading-relaxed text-white/75">
            {profile.heroSummary}
          </p>
          <a
            href="#director-intro"
            className="text-[11px] font-display font-semibold tracking-[0.12em] uppercase text-white/80 hover:text-[#d9460f] transition-colors flex items-center gap-2 shrink-0"
          >
            <span>{H.heroScrollCue || 'Scroll for more'}</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
            >
              ↓
            </motion.span>
          </a>
        </div>
      </section>

      {/* 2. DIRECTOR / IDENTITY INTRO SECTION (matches 00:02–00:06) */}
      <section
        id="director-intro"
        className="relative min-h-[90svh] flex flex-col justify-between px-5 sm:px-8 py-16 sm:py-24 max-w-[1600px] mx-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="font-display-tight font-extrabold uppercase text-[clamp(2.5rem,7vw,6rem)] leading-[0.88] text-white">
            {profile.directorTitle1 || 'GRAPHIC DESIGN'}
            <br />
            {profile.directorTitle2 || 'VIDEO EDITOR'}
          </h2>
        </motion.div>

        {/* Center Orange Portrait Card */}
        <div className="relative my-10 sm:my-0 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            onClick={onGoAbout}
            className="relative w-[270px] sm:w-[340px] md:w-[390px] aspect-[3/4] cursor-pointer group"
          >
            <div className="absolute inset-0 bg-[#d90404]/40 blur-2xl scale-95 opacity-60 transition-opacity duration-500 group-hover:opacity-90" />
            <div className="relative w-full h-full overflow-hidden bg-[#d90404] shadow-[0_30px_90px_rgba(217,4,4,0.28)]">
              <MediaDisplay
                src={media.directorPortrait || '/images/portrait-orange.jpg'}
                alt={profile.name || 'Harsh Raj'}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </motion.div>
        </div>

        {/* Bottom Left & Right Taglines */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mt-6">
          <div className="max-w-xs">
            <p className="text-xs font-display font-bold uppercase tracking-[0.14em] text-[#d9460f] mb-1">
              {profile.sinceLabel || 'Since 2023'}
            </p>
            <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
              {profile.sinceCopy}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="font-script-accent text-3xl sm:text-4xl text-[#d9460f] leading-none mb-1">
              {profile.directorScript || 'Motion • Film • Print'}
            </p>
            <p className="font-display-tight font-extrabold uppercase text-[clamp(2.4rem,6vw,5rem)] text-white">
              I&apos;M {(profile.firstName || 'HARSH').toUpperCase()}
            </p>
          </div>
        </div>
      </section>

      {/* 3. FIERY ORANGE "MY ALL SERVICES" SECTION (matches 00:06–00:10) */}
      {isVisible('services') && (
      <section
        id="services"
        onMouseMove={handleServicesMouseMove}
        onMouseLeave={() => setHoveredService(null)}
        className="relative bg-[#d9460f] text-[#0a0a0a] px-5 sm:px-8 py-20 sm:py-28 overflow-hidden"
      >
        <div className="max-w-[1600px] mx-auto relative z-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-display-tight font-black uppercase text-[clamp(2.6rem,6.5vw,5.4rem)] leading-[0.88]"
            >
              {H.servicesHeading1 || 'MY ALL'}
              <br />
              {H.servicesHeading2 || 'SERVICES'}
            </motion.h2>
            <p className="font-script-accent text-3xl sm:text-4xl text-[#0a0a0a]/85">
              {H.servicesScript || 'From 2023 till now'}
            </p>
          </div>

          {/* Giant Interactive Service Rows */}
          <div className="divide-y divide-black/15 border-t border-b border-black/15">
            {services.map((svc) => {
              const isActive = hoveredService?.id === svc.id;
              return (
                <div
                  key={svc.id}
                  onMouseEnter={() => setHoveredService(svc)}
                  onTouchStart={() => setHoveredService(svc)}
                  onClick={() => onOpenContact()}
                  className="group relative py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer transition-all"
                >
                  {svc.metaPosition === 'left' && (
                    <span className="hidden sm:inline-block text-[11px] font-display font-bold uppercase tracking-[0.1em] text-black/60 shrink-0 mr-6">
                      {svc.meta}
                    </span>
                  )}

                  <h3
                    className={`font-display-tight font-black uppercase text-[clamp(1.5rem,6vw,5.2rem)] leading-[0.94] transition-all duration-300 ${
                      isActive
                        ? 'text-black translate-x-2'
                        : 'text-[#872704] group-hover:text-black'
                    } ${svc.metaPosition === 'left' ? 'sm:text-right sm:ml-auto' : ''}`}
                  >
                    {svc.title}
                  </h3>

                  {svc.metaPosition !== 'left' && (
                    <span className="text-[11px] font-display font-bold uppercase tracking-[0.1em] text-black/60 shrink-0 sm:ml-6">
                      {svc.meta}
                    </span>
                  )}
                  {svc.metaPosition === 'left' && (
                    <span className="sm:hidden text-[11px] font-display font-bold uppercase tracking-[0.1em] text-black/60">
                      {svc.meta}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile smooth animated service preview card (mirrors desktop hover!) */}
        <div className="md:hidden relative z-10 mt-8">
          <AnimatePresence mode="wait">
            {(hoveredService || services[0]) && (
              <motion.div
                key={`mob-${(hoveredService || services[0]).id}`}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ duration: 0.32 }}
                onClick={onOpenContact}
                className="relative aspect-[16/10] w-full overflow-hidden border border-black/25 bg-black shadow-2xl cursor-pointer"
              >
                <MediaDisplay
                  src={(hoveredService || services[0]).video || (hoveredService || services[0]).image}
                  poster={(hoveredService || services[0]).image}
                  alt={(hoveredService || services[0]).title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 text-white flex items-end justify-between gap-2">
                  <div>
                    <p className="text-xs font-display font-bold uppercase tracking-wider">
                      {(hoveredService || services[0]).title}
                    </p>
                    <p className="text-[11px] text-white/75 line-clamp-1">
                      {(hoveredService || services[0]).meta}
                    </p>
                  </div>
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider bg-[#d9460f] px-2.5 py-1 shrink-0">
                    {H.servicesHoverHint || 'Inquire →'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cursor-Following Floating Preview Image Card (Desktop) */}
        <AnimatePresence>
          {hoveredService && (
            <motion.div
              key={hoveredService.id}
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{
                opacity: 1,
                scale: 1,
                x: cursorPos.x - 125,
                y: cursorPos.y - 140,
              }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24, mass: 0.5 }}
              className="pointer-events-none hidden md:block absolute top-0 left-0 z-20 w-[250px] aspect-square overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.45)] border border-black/20 bg-black"
            >
              <MediaDisplay
                src={hoveredService.video || hoveredService.image}
                poster={hoveredService.image}
                alt={hoveredService.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-black/80 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-white/90 font-display font-semibold">
                {H.servicesHoverHint || 'Click to inquire →'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
      )}

      {/* 4. CREATIVE SERIES STACKED CARDS (matches 00:12–00:14) */}
      {isVisible('series') && (
      <section className="relative bg-[#060606] px-5 sm:px-8 py-24 sm:py-36 overflow-hidden">
        {/* Giant Background Watermark */}
        <div className="pointer-events-none sticky top-1/3 flex flex-col items-center justify-center text-center select-none z-0">
          <div className="relative">
            <span className="font-display-tight font-black uppercase text-[clamp(2.8rem,14vw,12rem)] leading-[0.84] text-white/[0.12] tracking-[-0.04em]">
              {H.seriesTitle1 || 'CREATIVE'}
              <br />
              {H.seriesTitle2 || 'SERIES'}
            </span>
            <span className="absolute top-2 -right-6 sm:-right-10 text-xs sm:text-sm font-mono text-white/35">
              [0{series.length}]
            </span>
          </div>
        </div>

        {/* Stacked Editorial Cards with White Top Bar */}
        <div className="relative z-10 max-w-md mx-auto -mt-40 sm:-mt-56 flex flex-col gap-10 sm:gap-14">
          {series.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 60, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: idx * 0.04 }}
              className="group bg-white text-black shadow-[0_30px_80px_rgba(0,0,0,0.7)] overflow-hidden"
            >
              <div className="px-5 py-4 flex items-center justify-between border-b border-black/10">
                <h3 className="font-display font-black uppercase text-xl sm:text-2xl tracking-tight">
                  {item.title}
                </h3>
                <span className="text-[10px] font-mono text-black/45">
                  0{idx + 1}
                </span>
              </div>
              <div className="relative aspect-square overflow-hidden bg-black">
                <MediaDisplay
                  src={item.video || item.image}
                  poster={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-4 text-white flex items-end justify-between gap-2">
                  <p className="text-xs text-white/85">{item.subtitle}</p>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {(item.tools || []).slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="text-[9px] uppercase tracking-wider px-2 py-0.5 bg-[#d9460f] text-white font-semibold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
      )}

      {/* 5. INSIGHTS! HORIZONTAL STATS CAROUSEL (matches 00:16–00:20) */}
      {isVisible('insights') && (
      <section
        id="insights"
        className="relative bg-[#060606] px-5 sm:px-8 py-20 sm:py-28 border-t border-white/10"
      >
        <div className="max-w-[1600px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-script-accent text-3xl sm:text-4xl text-[#d9460f] leading-tight">
                {H.insightsScript || 'What drives me every morning'}
              </p>
            </div>
            <div className="flex items-end gap-5">
              <h2 className="font-display-tight font-black uppercase text-[clamp(2.8rem,7vw,5.6rem)] leading-[0.88] text-white">
                {H.insightsTitle || 'INSIGHTS!'}
              </h2>
              <div className="hidden sm:flex items-center gap-2 pb-2">
                <button
                  onClick={() => scrollInsights(-1)}
                  aria-label="Scroll left"
                  className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollInsights(1)}
                  aria-label="Scroll right"
                  className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div
            ref={insightsRef}
            className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4"
          >
            {insights.map((ins, i) => (
              <motion.div
                key={ins.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="snap-start shrink-0 w-[85vw] sm:w-[420px] min-h-[300px] sm:min-h-[340px] bg-[#0c0c0c] border border-white/15 p-7 sm:p-9 flex flex-col justify-between hover:border-[#d9460f]/60 transition-colors"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display-tight font-black text-5xl sm:text-7xl text-white">
                    {ins.number}
                  </span>
                  <span className="text-sm sm:text-base font-display font-semibold text-white/60">
                    {ins.unit}
                  </span>
                </div>
                <div className="pt-8 border-t border-white/10">
                  <h3 className="font-display font-bold uppercase text-sm tracking-wide text-white mb-2">
                    {ins.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-white/60 leading-relaxed">
                    {ins.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 6. FEATURED WORKS SHOWCASE GRID (matches 00:22–00:24) */}
      {isVisible('works') && (
      <section
        id="works"
        className="relative bg-[#060606] px-5 sm:px-8 py-20 sm:py-28 border-t border-white/10"
      >
        <div className="max-w-[1600px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-script-accent text-3xl sm:text-4xl text-[#d9460f]">
                {H.worksScript || 'See my latest'}
              </p>
              <h2 className="font-display-tight font-black uppercase text-[clamp(2.8rem,7vw,5.4rem)] leading-[0.88] text-white">
                {H.worksTitle || 'SELECTED WORKS'}
              </h2>
            </div>
            <p className="text-xs uppercase tracking-[0.14em] text-white/45">
              {H.worksHint || 'Click any project for case study'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
            {works.map((work, i) => (
              <motion.article
                key={work.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => onSelectWork(work)}
                className={`group cursor-pointer ${i % 2 === 1 ? 'md:mt-16' : ''}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#111] border border-white/10">
                  <MediaDisplay
                    src={work.video || work.image}
                    poster={work.image}
                    alt={work.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-4 py-2 bg-[#d9460f] text-white text-xs font-display font-bold uppercase tracking-widest flex items-center gap-1.5">
                      {H.worksBtn || 'View Project'} <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display font-extrabold uppercase text-base sm:text-lg tracking-wide group-hover:text-[#d9460f] transition-colors">
                      {work.title}
                    </h3>
                    <p className="text-[11px] uppercase tracking-wider text-white/45">
                      {work.category}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-white/55">{work.date}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 7. TESTIMONIAL SLIDER (matches 00:24) */}
      {isVisible('testimonials') && activeTestimonial && (
        <section className="relative bg-[#0a0a0a] px-5 sm:px-8 py-20 sm:py-28 border-t border-white/10">
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-3 text-xs font-mono tracking-[0.2em] text-white/45 uppercase">
              {testIdx + 1} — {testimonials.length} SEEN
            </div>

            <div className="md:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="text-lg sm:text-2xl font-normal leading-relaxed text-white/90">
                    &ldquo;{activeTestimonial.quote}&rdquo;
                  </p>
                  <div className="mt-10 flex items-center gap-4">
                    <img
                      src={activeTestimonial.avatar}
                      alt={activeTestimonial.name}
                      className="w-11 h-11 rounded-full object-cover border border-white/20"
                    />
                    <div>
                      <p className="text-xs font-display font-bold uppercase tracking-wider text-white">
                        {activeTestimonial.name}
                      </p>
                      <p className="text-[11px] uppercase tracking-wider text-white/45">
                        {activeTestimonial.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="md:col-span-2 flex items-center md:justify-end gap-2 self-end">
              <button
                onClick={() =>
                  setTestIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length)
                }
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setTestIdx((prev) => (prev + 1) % testimonials.length)}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 8. SOFTWARE & SKILLS LOGO MARQUEE STRIP (matches 00:26) */}
      {isVisible('marquee') && (
      <section className="relative bg-[#060606] border-t border-b border-white/10 overflow-hidden py-6">
        <div className="flex w-max animate-marquee">
          {[...skillsMarquee, ...skillsMarquee].map((skill, idx) => (
            <div
              key={`${skill}-${idx}`}
              className="px-10 py-4 border-r border-white/10 text-sm sm:text-base font-display font-bold uppercase tracking-[0.12em] text-white/60 hover:text-[#d9460f] transition-colors whitespace-nowrap"
            >
              {skill}
            </div>
          ))}
        </div>
      </section>
      )}

      {/* 9. "DESIGN THINKING" CTA STATEMENT (matches 00:28) */}
      {isVisible('cta') && (
      <section className="relative bg-[#060606] px-5 sm:px-8 py-24 sm:py-36">
        <div className="max-w-[1400px] mx-auto text-center sm:text-left">
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display-tight font-black uppercase text-[clamp(2.35rem,10vw,8.8rem)] leading-[0.88] text-white"
          >
            <div>{H.ctaLine1 || 'BACKED'}</div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6">
              <span>{H.ctaLine2 || 'DESIGN'}</span>
              <button
                onClick={onOpenContact}
                className="group relative inline-flex items-center gap-3 bg-[#170904] border border-[#d9460f]/40 pr-4 pl-2 py-2 sm:py-2.5 overflow-hidden hover:border-[#d9460f] transition-colors"
              >
                <span className="inline-flex items-center gap-2 bg-[#d9460f] text-white text-xs sm:text-sm font-display font-bold tracking-wider uppercase px-4 py-2 rounded-sm group-hover:bg-[#e0470b] transition-colors">
                  {H.ctaButton || 'Say hello!'} <Mail className="w-3.5 h-3.5" />
                </span>
                <MediaDisplay
                  src={media.ctaThumb || '/images/service-flame.jpg'}
                  alt="Spark"
                  className="hidden sm:block w-14 h-10 object-cover rounded-sm"
                />
              </button>
            </div>
            <div className="sm:text-right">{H.ctaLine3 || 'THINKING'}</div>
          </motion.div>
        </div>
      </section>
      )}

      {/* 10. LATEST NOTES / ARTICLES CAROUSEL (matches 00:30–00:32) */}
      {isVisible('articles') && (
      <section className="relative bg-[#060606] px-5 sm:px-8 py-20 border-t border-white/10">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between mb-6">
            <p className="text-[11px] font-display font-bold tracking-[0.2em] uppercase text-white/55">
              {H.notesLabel || 'LATEST NOTES'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setArticleOffset((o) => Math.max(0, o - 1))}
                disabled={articleOffset === 0}
                aria-label="Previous notes"
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center disabled:opacity-30 hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setArticleOffset((o) => Math.min(maxArticleOffset, o + 1))}
                disabled={articleOffset >= maxArticleOffset}
                aria-label="Next notes"
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center disabled:opacity-30 hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-[1px] w-full bg-white/15 mb-10 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-[#d9460f] transition-all duration-300"
              style={{
                width: `${articles.length ? ((Math.min(3, articles.length) + articleOffset) / articles.length) * 100 : 100}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles.slice(articleOffset, articleOffset + 3).map((art) => (
              <motion.article
                key={art.id}
                whileHover={{ y: -6 }}
                onClick={() => onSelectArticle(art)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="aspect-square overflow-hidden bg-[#111] border border-white/10">
                  <MediaDisplay
                    src={art.video || art.image}
                    poster={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between text-[10px] font-mono text-white/45 uppercase">
                  <span>{art.date}</span>
                  <span>{art.readTime} READ</span>
                </div>
                <h3 className="mt-2 font-display font-bold uppercase text-lg sm:text-xl leading-snug group-hover:text-[#d9460f] transition-colors">
                  {art.title}
                </h3>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}

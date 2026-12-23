import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import MediaDisplay from './MediaDisplay.jsx';

export default function AboutView({ data, onBackHome }) {
  const {
    profile = {},
    media = {},
    sectionHeadings = {},
    sectionVisibility = {},
    experience: rawExp = [],
    disciplines: rawDisc = [],
    strengths: rawStr = [],
    passions: rawPas = [],
  } = data || {};

  const experience = rawExp.filter((x) => !x.hidden);
  const disciplines = rawDisc.filter((x) => !x.hidden);
  const strengths = rawStr.filter((x) => !x.hidden);
  const passions = rawPas.filter((x) => !x.hidden);
  const isVisible = (k) => sectionVisibility[k] !== false;
  const H = sectionHeadings;

  const [hoveredDisc, setHoveredDisc] = useState(disciplines[1] || disciplines[0] || null);
  const [activePassion, setActivePassion] = useState(passions[0] || null);

  return (
    <div className="bg-[#060606] text-[#f4f4f0] pt-24 overflow-x-clip">
      {/* 1. ABOUT HERO (matches 00:40–00:42) */}
      <section className="relative min-h-[90svh] flex flex-col items-center justify-center px-5 sm:px-8 py-14 max-w-[1400px] mx-auto">
        <button
          onClick={onBackHome}
          className="self-start mb-8 inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-[0.14em] text-white/60 hover:text-[#d9460f] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {H.aboutBack || 'Back to Home'}
        </button>

        <div className="relative w-full flex flex-col items-center">
          <div className="w-full max-w-4xl flex items-end justify-between mb-4 sm:mb-6">
            <p className="font-script-accent text-4xl sm:text-5xl text-white">Hi,</p>
            <p className="font-script-accent text-2xl sm:text-4xl text-[#d9460f]">
              {profile.directorScript || 'Creative Media & Design'}
            </p>
          </div>

          <div className="relative flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="relative w-[260px] sm:w-[330px] aspect-[3/4] bg-[#d90404] overflow-hidden shadow-[0_30px_90px_rgba(217,4,4,0.3)]"
            >
              <MediaDisplay
                src={media.directorPortrait || '/images/portrait-orange.jpg'}
                alt={profile.name || 'Harsh Raj'}
                className="w-full h-full object-cover object-top"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-center sm:text-left"
            >
              <p className="font-display-tight font-black uppercase text-6xl sm:text-8xl leading-[0.85] text-white">
                {H.aboutMeBig || 'ME'}
              </p>
              <p className="font-script-accent text-5xl sm:text-7xl text-white/95 -mt-2">
                {profile.name || 'Harsh Raj'}
              </p>
              <p className="mt-3 text-xs font-display font-bold uppercase tracking-[0.15em] text-[#d9460f]">
                {profile.location || 'Ranchi, Jharkhand – 835222'}
              </p>
            </motion.div>
          </div>

          <div className="mt-10 max-w-xl text-center space-y-3 text-xs sm:text-sm text-white/75 leading-relaxed">
            <p>{profile.aboutBio1}</p>
            <p className="text-white/55">{profile.aboutBio2}</p>
          </div>
        </div>
      </section>

      {/* 2. EXPERIENCE & EDUCATION TABLE (matches 00:44 AWARDS layout!) */}
      {isVisible('experience') && (
      <section className="relative bg-[#060606] px-5 sm:px-8 py-20 sm:py-28 border-t border-white/10">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#d9460f]">
              {H.aboutExpLabel || 'Career & Academics'}
            </p>
            <h2 className="font-display-tight font-black uppercase text-[clamp(2.15rem,7vw,5.6rem)] leading-[0.88] text-white text-left sm:text-right">
              {H.aboutExpTitle1 || 'EXPERIENCE'}
              <br />
              {H.aboutExpTitle2 || '& EDUCATION'}
            </h2>
          </div>

          <div className="divide-y divide-white/15 border-t border-b border-white/15">
            {experience.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start group hover:bg-white/[0.02] transition-colors px-2"
              >
                <div className="md:col-span-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#d9460f]">
                    {item.type === 'work' ? 'WORK' : 'EDUCATION'}
                  </span>
                  <h3 className="font-display font-extrabold uppercase text-lg sm:text-xl tracking-wide text-white group-hover:text-[#d9460f] transition-colors">
                    {item.title}
                  </h3>
                </div>
                <div className="md:col-span-6 text-xs sm:text-[13px] text-white/65 leading-relaxed">
                  <p className="text-white/90 mb-1.5">{item.role}</p>
                  <ul className="list-disc list-inside space-y-1 text-white/50">
                    {(item.bullets || []).slice(0, 3).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="md:col-span-2 md:text-right font-mono text-xs text-white/55">
                  [{item.year}]
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 3. INTERACTIVE DISCIPLINES STACK (matches 00:46–00:48 JACKET / BOXY TEE / SHOCKS) */}
      {isVisible('disciplines') && (
      <section className="relative bg-[#060606] px-5 sm:px-8 py-24 sm:py-32 overflow-hidden">
        <div className="max-w-[1600px] mx-auto relative">
          <div className="flex items-center justify-between text-[11px] font-display font-bold tracking-[0.2em] uppercase text-white/50 mb-8">
            <span>{H.discLeft || 'RECENT'}</span>
            <span>{H.discRight || 'DISCIPLINES'}</span>
          </div>

          <div className="relative flex items-center justify-center">
            {/* Left Floating Preview Thumbnail */}
            <AnimatePresence mode="wait">
              {hoveredDisc && (
                <motion.div
                  key={`left-${hoveredDisc.id}`}
                  initial={{ opacity: 0, x: -30, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -30, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-48 xl:w-56 aspect-[3/4] overflow-hidden border border-white/15 bg-black"
                >
                  <img
                    src={hoveredDisc.previewLeft}
                    alt={hoveredDisc.name}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Center Giant Stacked List */}
            <div className="flex flex-col items-center text-center gap-1 sm:gap-2 z-10">
              {disciplines.map((disc) => {
                const isActive = hoveredDisc?.id === disc.id;
                return (
                  <button
                    key={disc.id}
                    onMouseEnter={() => setHoveredDisc(disc)}
                    onFocus={() => setHoveredDisc(disc)}
                    className={`font-display-tight font-black uppercase text-[clamp(1.65rem,6vw,4.8rem)] leading-[0.96] transition-all duration-200 flex items-start gap-1.5 ${
                      isActive ? 'text-white scale-105' : 'text-white/25 hover:text-white/75'
                    }`}
                  >
                    <span>{disc.name}</span>
                    <sup className="text-[11px] sm:text-xs font-mono text-[#d9460f] mt-2">
                      ({disc.count})
                    </sup>
                  </button>
                );
              })}
            </div>

            {/* Right Floating Preview Thumbnail */}
            <AnimatePresence mode="wait">
              {hoveredDisc && (
                <motion.div
                  key={`right-${hoveredDisc.id}`}
                  initial={{ opacity: 0, x: 30, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 30, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-48 xl:w-56 aspect-[3/4] overflow-hidden border border-white/15 bg-black"
                >
                  <img
                    src={hoveredDisc.previewRight}
                    alt={hoveredDisc.name}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
      )}

      {/* 4. PERSONAL STRENGTHS (matches 00:50–00:52 HELPING HANDS) */}
      {isVisible('strengths') && (
      <section className="relative bg-[#060606] px-5 sm:px-8 py-24 sm:py-32 border-t border-white/10 overflow-hidden">
        <div className="max-w-[1600px] mx-auto relative">
          <h2 className="font-display-tight font-black uppercase text-[clamp(2.1rem,9vw,7.5rem)] leading-[0.88] text-white/15 text-center mb-10 select-none">
            {H.strengthsTitle || 'CORE STRENGTHS'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 -mt-12 sm:-mt-20">
            {strengths.map((str, i) => (
              <motion.div
                key={str.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative aspect-[3/4] overflow-hidden border border-white/10 bg-[#0f0f0f]"
              >
                <img
                  src={str.image}
                  alt={str.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 opacity-30 mix-blend-color"
                  style={{ backgroundColor: str.accent }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-display font-black uppercase text-xl sm:text-2xl text-white">
                    {str.title}
                  </h3>
                  <p className="text-xs text-white/75 mt-1">{str.subtitle}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Resume strengths tags */}
          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {(
              data?.strengthTags || [
                'Creative Thinking',
                'Quick Learning',
                'Problem-Solving',
                'Adaptability',
                'Team Collaboration',
                'Attention to Detail',
                'Communication',
                'Time Management',
                'English (Fluent)',
                'Hindi (Fluent)',
              ]
            ).map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-1.5 text-[11px] font-display uppercase tracking-wider border border-white/15 text-white/75"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 5. THINGS I LOVE TO DO (matches 00:54–00:56) */}
      {isVisible('passions') && (
      <section className="relative bg-[#0a0a0a] px-5 sm:px-8 py-24 sm:py-32 border-t border-white/10">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <h2 className="font-display-tight font-black uppercase text-[clamp(2.6rem,6vw,5rem)] leading-[0.88] text-white">
              {H.passionsTitle1 || 'THINGS'}
              <br />
              {H.passionsTitle2 || 'I LOVE TO DO'}
            </h2>
            <p className="font-script-accent text-3xl sm:text-4xl text-[#d9460f] mt-3">
              {H.passionsScript || 'Know my passion & motivation'}
            </p>

            <div className="mt-8 flex flex-col divide-y divide-white/10 border-t border-b border-white/10">
              {passions.map((p) => (
                <button
                  key={p.id}
                  onMouseEnter={() => setActivePassion(p)}
                  onClick={() => setActivePassion(p)}
                  className={`py-4 text-left flex items-center justify-between transition-colors ${
                    activePassion?.id === p.id ? 'text-[#d9460f]' : 'text-white/70 hover:text-white'
                  }`}
                >
                  <span className="font-display font-bold uppercase text-base sm:text-lg tracking-wide">
                    {p.title}
                  </span>
                  <span className="text-[11px] font-mono">→</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 flex justify-center">
            <AnimatePresence mode="wait">
              {activePassion && (
                <motion.div
                  key={activePassion.id}
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -16 }}
                  transition={{ duration: 0.35 }}
                  className="w-full max-w-md bg-white text-black shadow-2xl overflow-hidden"
                >
                  <div className="px-5 py-3 flex items-center justify-between border-b border-black/10">
                    <span className="font-display font-black uppercase text-sm tracking-wider">
                      {activePassion.title}
                    </span>
                    <span className="text-[10px] font-mono text-black/45">
                      {H.passionsBadge || 'PASSION'}
                    </span>
                  </div>
                  <div className="aspect-square overflow-hidden bg-black">
                    <MediaDisplay
                      src={activePassion.video || activePassion.image}
                      poster={activePassion.image}
                      alt={activePassion.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 text-xs text-black/75">{activePassion.caption}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}

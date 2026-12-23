import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';
import MediaDisplay from './MediaDisplay.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT ME' },
  { id: 'works', label: 'WORKS' },
  { id: 'insights', label: 'INSIGHT' },
  { id: 'contact', label: 'CONTACT' },
];

export default function MenuOverlay({ open, onClose, onNavigate, onOpenAdmin, profile, media, headings = {}, currentView }) {
  const [hovered, setHovered] = useState(null);
  const navItems = [
    { id: 'home', label: headings.menuHome || 'HOME' },
    { id: 'about', label: headings.menuAbout || 'ABOUT ME' },
    { id: 'works', label: headings.menuWorks || 'WORKS' },
    { id: 'insights', label: headings.menuInsight || 'INSIGHT' },
    { id: 'contact', label: headings.menuContact || 'CONTACT' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.9 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.9 }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-40 bg-[#050505] text-[#f4f4f0] flex flex-col justify-between px-5 sm:px-10 pt-20 sm:pt-24 pb-8 sm:pb-10 border-b border-[#d9460f]/40 overflow-y-auto overflow-x-hidden"
        >
          {/* Ambient bottom fiery glow */}
          <div className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[90vw] h-[180px] rounded-full bg-[#d9460f]/25 blur-[90px]" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
            {/* Left Navigation Links */}
            <nav className="lg:col-span-4 flex flex-col items-start gap-2 sm:gap-3">
              {navItems.map((item, i) => {
                const isActive = currentView === item.id;
                const isHovered = hovered === item.id;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ x: -32, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.45 }}
                    onMouseEnter={() => setHovered(item.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className={`group flex items-center gap-3 font-display font-extrabold text-3xl sm:text-5xl lg:text-[42px] tracking-tight uppercase transition-all duration-200 ${
                      isHovered || isActive ? 'text-[#d9460f] translate-x-2' : 'text-[#f4f4f0]'
                    }`}
                  >
                    <span className="transition-all duration-200">{item.label}</span>
                  </motion.button>
                );
              })}

              {/* LOGIN / ADMIN CMS OPTION RIGHT IN THE MENU */}
              <motion.button
                initial={{ x: -32, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.42, duration: 0.45 }}
                onClick={() => {
                  onClose();
                  onOpenAdmin?.();
                }}
                className="mt-4 inline-flex items-center gap-2.5 px-4 py-2.5 border border-[#d9460f]/60 bg-[#d9460f]/10 text-[#d9460f] hover:bg-[#d9460f] hover:text-white text-xs sm:text-sm font-display font-bold tracking-[0.14em] uppercase transition-all duration-200"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{headings.menuAdminBtn || 'LOGIN / ADMIN CMS'}</span>
              </motion.button>
            </nav>

            {/* Center Dramatic Portrait */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="relative w-full max-w-[230px] sm:max-w-[340px] lg:max-w-[400px] aspect-[3/4] overflow-hidden bg-[#120402] shadow-[0_30px_90px_rgba(217,70,15,0.28)]">
                <MediaDisplay
                  src={media?.menuPortrait || '/images/portrait-orange.jpg'}
                  fallback="/images/portrait-orange.jpg"
                  alt="Harsh Raj Creative Portrait"
                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            </motion.div>

            {/* Right Script Accent */}
            <div className="lg:col-span-3 hidden lg:flex flex-col justify-end self-end items-end text-right pb-4">
              <p className="text-xs font-display font-bold tracking-[0.2em] uppercase text-white/90 mb-2">
                {headings.menuHiWorld || 'HI, WORLD'}
              </p>
              <p className="font-script-accent text-4xl xl:text-5xl text-[#d9460f] leading-tight">
                {headings.menuScript || 'Creative Media, Design & Motion'}
              </p>
            </div>
          </div>

          {/* Bottom Bar: Socials & Location */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-6 border-t border-white/10">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-white/40 mb-2">
                {headings.menuFollowLabel || 'FOLLOW & CONNECT'}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-display font-bold tracking-[0.08em] uppercase">
                {(profile?.socials || []).map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target={s.url.startsWith('http') ? '_blank' : undefined}
                    rel={s.url.startsWith('http') ? 'noreferrer' : undefined}
                    className="hover:text-[#d9460f] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="text-right text-[11px] uppercase tracking-[0.12em] text-white/50">
              {profile?.location || 'Ranchi, Jharkhand – 835222'}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

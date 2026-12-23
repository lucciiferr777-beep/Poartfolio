import React from 'react';

export default function Navbar({ navLabel, headings = {}, menuOpen, onToggleMenu, onOpenIndex, onGoHome }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between mix-blend-difference text-white pointer-events-none">
      <button
        onClick={onGoHome}
        className="pointer-events-auto text-xs sm:text-[13px] font-display font-bold tracking-[0.08em] uppercase hover:opacity-70 transition-opacity"
      >
        {navLabel || "HI, I'M HARSH"}
      </button>

      <div className="pointer-events-auto flex items-center gap-5 sm:gap-7">
        <button
          onClick={onOpenIndex}
          className="text-xs sm:text-[13px] font-display font-bold tracking-[0.08em] uppercase hover:opacity-70 transition-opacity"
        >
          {headings.navIndex || 'INDEX'}
        </button>
        <button
          onClick={onToggleMenu}
          className="text-xs sm:text-[13px] font-display font-bold tracking-[0.08em] uppercase hover:text-[#d9460f] transition-colors"
        >
          {menuOpen ? headings.navClose || 'CLOSE' : headings.navMenu || 'MENU'}
        </button>
      </div>
    </header>
  );
}

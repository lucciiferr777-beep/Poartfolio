import React from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, FileText, Lock, ArrowUpRight } from 'lucide-react';
import MediaDisplay from './MediaDisplay.jsx';

export default function Footer({ profile, media, headings = {}, onOpenContact, onOpenResume, onOpenAdmin, onCopyEmail }) {
  const email = profile?.email || 'hraj70799@gmail.com';
  const phone = profile?.phone || '7079911522';
  const circleText = headings.footerCircleText || 'TAP ANYTHING TO CONTACT';

  return (
    <footer
      id="contact-footer"
      className="relative bg-[#050505] text-[#f4f4f0] pt-24 sm:pt-32 pb-8 px-5 sm:px-10 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle fiery glow behind center badge */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[340px] rounded-full bg-[#d9460f]/12 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Spinning Circular CTA Badge (exact video signature element!) */}
        <motion.button
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpenContact}
          className="group relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center mb-10 focus:outline-none"
          aria-label="Open contact form"
        >
          {/* Rotating circular SVG text */}
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full animate-spin-slow text-[#d9460f]"
          >
            <defs>
              <path
                id="circleTextPath"
                d="M 100, 100 m -76, 0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
              />
            </defs>
            <text
              fill="currentColor"
              fontSize="13.5"
              fontWeight="700"
              letterSpacing="3.8"
              className="uppercase font-display"
            >
              <textPath href="#circleTextPath" startOffset="0%">
                • {circleText} • {circleText}
              </textPath>
            </text>
          </svg>

          {/* Glowing red/orange silhouette circle in center */}
          <div className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden ring-2 ring-[#d9460f]/80 shadow-[0_0_40px_rgba(217,70,15,0.6)]">
            <MediaDisplay
              src={media?.menuPortrait || '/images/portrait-orange.jpg'}
              fallback="/images/portrait-orange.jpg"
              alt="Contact Harsh Raj"
              className="w-full h-full object-cover object-top scale-125 group-hover:scale-110 transition-transform duration-500"
            />
          </div>
        </motion.button>

        {/* Massive Email Headline (separated cleanly from copy hint so @ never overlaps!) */}
        <button
          onClick={() => onCopyEmail(email)}
          className="font-display-tight font-extrabold uppercase text-[clamp(1.15rem,6.5vw,5.8rem)] leading-[1.15] pb-2 sm:pb-3 tracking-[-0.03em] text-white hover:text-[#d9460f] transition-colors break-all max-w-full"
          title="Click to copy email"
        >
          {email.toUpperCase()}
        </button>

        {/* Clean gap below email */}
        <p className="mt-5 sm:mt-7 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-white/45 leading-relaxed">
          {headings.footerCopyHint || 'Click email to copy'} • {profile?.location || 'Ranchi, Jharkhand – 835222'}
        </p>

        {/* Quick Action Row */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-5 sm:gap-8 text-xs font-display font-bold tracking-[0.1em] uppercase">
          <a
            href={`tel:+91${phone.replace(/\D/g, '')}`}
            className="flex items-center gap-2 text-white/80 hover:text-[#d9460f] transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>+91 {phone}</span>
          </a>
          <button
            onClick={onOpenContact}
            className="flex items-center gap-2 text-white/80 hover:text-[#d9460f] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{headings.footerInquiryBtn || 'Send Inquiry'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenResume}
            className="flex items-center gap-2 text-white/80 hover:text-[#d9460f] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{headings.footerResumeBtn || 'Resume PDF'}</span>
          </button>
        </div>

        {/* Bottom Legal & Admin Bar */}
        <div className="w-full mt-20 sm:mt-24 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-white/45">
          <p>
            {headings.footerCopyright || 'ALL RIGHTS RESERVED © 2026'} {profile?.name?.toUpperCase() || 'HARSH RAJ'}
          </p>
          <div className="flex items-center gap-5 sm:gap-6">
            <button onClick={onOpenResume} className="hover:text-white transition-colors">
              {headings.footerResumeLink || 'RESUME'}
            </button>
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 text-[#d9460f] hover:text-white transition-colors font-semibold"
            >
              <Lock className="w-3 h-3" />
              <span>{headings.footerAdminLink || 'ADMIN CMS'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle2, Printer, Mail, Phone, MapPin } from 'lucide-react';
import { submitContact } from '../api.js';

export function ContactModal({ open, onClose, services, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    service: services?.[0]?.title || 'Poster & Print Design',
    message: '',
    website: '', // honeypot spam field
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await submitContact(form);
      setSent(true);
      onSuccess?.('Inquiry sent successfully!');
      setTimeout(() => {
        setSent(false);
        setForm({ name: '', email: '', service: services?.[0]?.title || 'General Inquiry', message: '', website: '' });
        onClose();
      }, 1600);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="relative z-10 w-full max-w-lg bg-[#0d0d0d] border border-white/15 p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="font-script-accent text-3xl text-[#d9460f] leading-none">
                  Let&apos;s collaborate
                </p>
                <h2 className="font-display font-black uppercase text-2xl sm:text-3xl text-white mt-1">
                  Send an Inquiry
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close contact form"
                className="p-2 rounded-full border border-white/15 hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sent ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#d9460f] mx-auto mb-3" />
                <p className="font-display font-bold uppercase text-xl">Message Received!</p>
                <p className="text-xs text-white/60 mt-1">Harsh will respond to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot anti-spam trap (hidden from real users) */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="hidden"
                />

                <div>
                  <label className="block text-[10px] font-display font-bold uppercase tracking-[0.16em] text-white/55 mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rohan Sharma"
                    className="w-full bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#d9460f] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-display font-bold uppercase tracking-[0.16em] text-white/55 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#d9460f] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-display font-bold uppercase tracking-[0.16em] text-white/55 mb-1.5">
                    Service Needed
                  </label>
                  <select
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="w-full bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#d9460f] focus:outline-none"
                  >
                    {(services || []).map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Full-Time Role">Full-Time Role / Opportunity</option>
                    <option value="Other">Other Creative Brief</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-display font-bold uppercase tracking-[0.16em] text-white/55 mb-1.5">
                    Project Details *
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell me about your poster, video edit, or project timeline..."
                    className="w-full bg-black border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#d9460f] focus:outline-none resize-none"
                  />
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full py-3 bg-[#d9460f] hover:bg-[#e0470b] disabled:opacity-50 text-white text-xs font-display font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors"
                >
                  {loading ? 'Sending...' : 'Send Message'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function WorkModal({ work, onClose, onInquire }) {
  return (
    <AnimatePresence>
      {work && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0b0b0b] border border-white/15 shadow-2xl"
          >
            <button
              onClick={onClose}
              aria-label="Close project"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 border border-white/20 hover:bg-[#d9460f] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/9] bg-black overflow-hidden">
              {work.video ? (
                <video
                  src={work.video}
                  poster={work.image}
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img src={work.image} alt={work.title} className="w-full h-full object-cover" />
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#d9460f] uppercase">
                <span>{work.category}</span>
                <span>{work.date}</span>
              </div>
              <h2 className="font-display font-black uppercase text-3xl sm:text-4xl text-white mt-2">
                {work.title}
              </h2>
              <p className="text-xs uppercase tracking-widest text-white/45 mt-1">
                Client / Context: {work.client}
              </p>

              <p className="mt-5 text-sm text-white/80 leading-relaxed">{work.summary}</p>

              {work.highlights?.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-[11px] font-display font-bold uppercase tracking-[0.16em] text-white/50 mb-2">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-white/75 list-disc list-inside">
                    {work.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-2">
                {(work.tools || []).map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-display font-bold uppercase tracking-wider px-3 py-1 bg-white/10 text-white"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
                <button
                  onClick={() => {
                    onClose();
                    onInquire();
                  }}
                  className="px-6 py-3 bg-[#d9460f] hover:bg-[#e0470b] text-white text-xs font-display font-bold uppercase tracking-[0.14em] transition-colors"
                >
                  Start a Similar Project →
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ArticleModal({ article, onClose }) {
  return (
    <AnimatePresence>
      {article && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#0c0c0c] border border-white/15"
          >
            <button
              onClick={onClose}
              aria-label="Close note"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 border border-white/20 hover:bg-[#d9460f] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-[16/9] overflow-hidden bg-black">
              {article.video ? (
                <video
                  src={article.video}
                  poster={article.image}
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#d9460f]">
                {article.date} • {article.readTime} READ
              </p>
              <h2 className="font-display font-black uppercase text-2xl sm:text-3xl text-white mt-2">
                {article.title}
              </h2>
              <p className="mt-4 text-sm text-white/80 leading-relaxed whitespace-pre-line">
                {article.content}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ResumeModal({ open, onClose, data }) {
  const { profile = {}, experience = [] } = data || {};
  const workExp = experience.filter((e) => e.type === 'work');
  const eduExp = experience.filter((e) => e.type === 'education');

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white text-[#111] p-6 sm:p-10 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-black/10 print:hidden">
              <p className="text-xs font-display font-bold uppercase tracking-widest text-[#d9460f]">
                Dynamic Resume View
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-[#111] text-white text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#d9460f] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={onClose}
                  className="p-2 border border-black/15 hover:bg-black/5"
                  aria-label="Close resume"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-center pb-5 border-b border-black/15">
              <h2 className="font-display font-black uppercase text-4xl tracking-tight text-[#111]">
                {profile.name || 'HARSH RAJ'}
              </h2>
              <p className="text-xs font-semibold uppercase tracking-widest text-black/70 mt-1">
                {profile.tagline}
              </p>
              <div className="mt-2.5 flex flex-wrap justify-center gap-4 text-[11px] text-black/65">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {profile.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3 h-3" /> {profile.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {profile.location}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#1f5660] border-b border-black/15 pb-1 mb-2">
                Professional Summary
              </h3>
              <p className="text-xs leading-relaxed text-black/80">
                {profile.aboutBio1} {profile.aboutBio2}
              </p>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#1f5660] border-b border-black/15 pb-1 mb-2">
                Professional Experience
              </h3>
              <div className="space-y-3">
                {workExp.map((w) => (
                  <div key={w.id}>
                    <p className="text-xs font-bold text-[#111]">
                      {w.title} <span className="font-normal text-black/60">— {w.year}</span>
                    </p>
                    <p className="text-[11px] text-black/70 mb-1">{w.role}</p>
                    <ul className="list-disc list-inside text-[11px] text-black/75 space-y-0.5">
                      {(w.bullets || []).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#1f5660] border-b border-black/15 pb-1 mb-2">
                Education
              </h3>
              <div className="space-y-1.5 text-xs">
                {eduExp.map((e) => (
                  <p key={e.id}>
                    <strong>{e.title}</strong> | {e.role}{' '}
                    <span className="text-black/55">({e.year})</span>
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#1f5660] border-b border-black/15 pb-1 mb-2">
                Technical Skills &amp; Languages
              </h3>
              <p className="text-[11px] leading-relaxed text-black/80">
                <strong>Graphic Design:</strong> Adobe Photoshop • Adobe Illustrator • Canva
                <br />
                <strong>Video Editing &amp; Post-Production:</strong> Adobe Premiere Pro • Adobe
                After Effects • CapCut
                <br />
                <strong>Creative Media:</strong> Photography • Videography • Visual Communication
                <br />
                <strong>Additional:</strong> MS Word • MS Excel • Internet &amp; Email Handling •
                Data Entry &amp; Documentation • Sales &amp; CRM
                <br />
                <strong>Languages:</strong> English — Fluent | Hindi — Fluent
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

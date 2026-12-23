import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight } from 'lucide-react';

export default function IndexDrawer({ open, onClose, works, services, onSelectWork, onNavigate }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#0a0a0a] border-l border-white/10 p-6 sm:p-8 overflow-y-auto flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#d9460f] font-semibold">
                    Quick Index
                  </p>
                  <h2 className="font-display font-bold text-2xl uppercase tracking-tight">
                    Portfolio Map
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close index"
                  className="p-2 rounded-full border border-white/15 hover:bg-[#d9460f] hover:border-[#d9460f] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Works index */}
              <div className="mt-7">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-3">
                  Featured Works ({works.length})
                </p>
                <div className="divide-y divide-white/10">
                  {works.map((w, idx) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        onClose();
                        onSelectWork(w);
                      }}
                      className="w-full py-3.5 flex items-center justify-between text-left group hover:text-[#d9460f] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-white/40">
                          0{idx + 1}
                        </span>
                        <div>
                          <p className="font-display font-bold uppercase text-sm tracking-wide">
                            {w.title}
                          </p>
                          <p className="text-[11px] text-white/45">{w.category}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Services index */}
              <div className="mt-8">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-3">
                  Capabilities ({services.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <span
                      key={s.id}
                      className="text-[11px] uppercase tracking-wider px-3 py-1.5 bg-white/5 border border-white/10 text-white/80"
                    >
                      {s.title}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom actions */}
            <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  onClose();
                  onNavigate('about');
                }}
                className="flex-1 py-3 border border-white/20 text-xs font-display font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
              >
                About Me
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('contact');
                }}
                className="flex-1 py-3 bg-[#d9460f] text-white text-xs font-display font-bold uppercase tracking-widest hover:bg-[#e0470b] transition-colors"
              >
                Hire Harsh
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

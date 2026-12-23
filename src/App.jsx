import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import MenuOverlay from './components/MenuOverlay.jsx';
import IndexDrawer from './components/IndexDrawer.jsx';
import HomeView from './components/HomeView.jsx';
import AboutView from './components/AboutView.jsx';
import Footer from './components/Footer.jsx';
import { ContactModal, WorkModal, ArticleModal, ResumeModal } from './components/Modals.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { fetchPortfolio } from './api.js';

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('home'); // 'home' | 'about'

  const [menuOpen, setMenuOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    fetchPortfolio()
      .then((res) => setData(res))
      .catch(() => notify('Could not reach API server', true))
      .finally(() => setLoading(false));
  }, [notify]);

  const handleNavigate = (target) => {
    if (target === 'home') {
      setView('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'about') {
      setView('about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'contact') {
      setContactOpen(true);
    } else {
      setView('home');
      setTimeout(() => {
        const el = document.getElementById(target);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  const handleCopyEmail = (email) => {
    navigator.clipboard?.writeText(email).then(
      () => notify(`Copied ${email}`),
      () => notify(`Email: ${email}`)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060606] text-white flex flex-col items-center justify-center gap-4">
        <motion.p
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="font-script-accent text-4xl text-[#d9460f]"
        >
          Hi, world
        </motion.p>
        <p className="font-display font-black uppercase text-xl tracking-[0.2em]">
          HARSH RAJ
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060606] text-[#f4f4f0] relative">
      {/* Subtle film grain overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      <Navbar
        navLabel={data?.profile?.navLabel}
        headings={data?.sectionHeadings}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onOpenIndex={() => setIndexOpen(true)}
        onGoHome={() => {
          setMenuOpen(false);
          handleNavigate('home');
        }}
      />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
        onOpenAdmin={() => setAdminOpen(true)}
        profile={data?.profile}
        media={data?.media}
        headings={data?.sectionHeadings}
        currentView={view}
      />

      <IndexDrawer
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        works={(data?.works || []).filter((x) => !x.hidden)}
        services={(data?.services || []).filter((x) => !x.hidden)}
        onSelectWork={setSelectedWork}
        onNavigate={handleNavigate}
      />

      <main>
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <HomeView
                data={data}
                onSelectWork={setSelectedWork}
                onSelectArticle={setSelectedArticle}
                onOpenContact={() => setContactOpen(true)}
                onGoAbout={() => handleNavigate('about')}
              />
            </motion.div>
          ) : (
            <motion.div
              key="about"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <AboutView data={data} onBackHome={() => handleNavigate('home')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer
        profile={data?.profile}
        media={data?.media}
        headings={data?.sectionHeadings}
        onOpenContact={() => setContactOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onCopyEmail={handleCopyEmail}
      />

      {/* Interactive Modals */}
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        services={data?.services || []}
        onSuccess={(msg) => notify(msg)}
      />

      <WorkModal
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onInquire={() => setContactOpen(true)}
      />

      <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} data={data} />

      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        data={data}
        onDataUpdated={setData}
        notify={notify}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider shadow-2xl border ${
              toast.isError
                ? 'bg-red-950 border-red-500/60 text-red-100'
                : 'bg-[#120804] border-[#d9460f] text-white'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

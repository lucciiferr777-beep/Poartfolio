import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Lock,
  LogOut,
  Save,
  Trash2,
  MailOpen,
  Mail,
  ShieldCheck,
  Plus,
  Eye,
  EyeOff,
  Upload,
  Image as ImageIcon,
  Film,
  Check,
  Ban,
  Reply,
  RefreshCw,
} from 'lucide-react';
import {
  adminLogin,
  adminVerify,
  adminSavePortfolio,
  adminGetMessages,
  adminUpdateMessage,
  adminDeleteMessage,
  adminChangePassword,
  adminUploadMedia,
} from '../api.js';
import MediaDisplay from './MediaDisplay.jsx';

const TOKEN_KEY = 'harsh_portfolio_admin_jwt';

const TABS = [
  { id: 'messages', label: 'Inbox' },
  { id: 'media', label: 'Media & Videos' },
  { id: 'headings', label: 'All Text & Hide' },
  { id: 'profile', label: 'Profile & Hero' },
  { id: 'works', label: 'Works & Projects' },
  { id: 'services', label: 'Services' },
  { id: 'series', label: 'Creative Series' },
  { id: 'insights', label: 'Insights / Stats' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'experience', label: 'Experience & Edu' },
  { id: 'disciplines', label: 'Disciplines' },
  { id: 'strengths', label: 'Core Strengths' },
  { id: 'passions', label: 'Things I Love' },
  { id: 'articles', label: 'Notes / Articles' },
  { id: 'marquee', label: 'Skills Marquee' },
  { id: 'security', label: 'Security' },
];

const SECTION_KEYS = [
  { key: 'services', label: 'My All Services (Orange Block)' },
  { key: 'series', label: 'Creative Series Cards' },
  { key: 'insights', label: 'Insights / Stats Carousel' },
  { key: 'works', label: 'Selected Works Grid' },
  { key: 'testimonials', label: 'Testimonials Slider' },
  { key: 'marquee', label: 'Skills Logo Marquee' },
  { key: 'cta', label: 'Design Thinking CTA' },
  { key: 'articles', label: 'Latest Notes / Articles' },
  { key: 'experience', label: 'About: Experience & Education' },
  { key: 'disciplines', label: 'About: Recent Disciplines' },
  { key: 'strengths', label: 'About: Core Strengths' },
  { key: 'passions', label: 'About: Things I Love To Do' },
];

const HEADING_FIELDS = [
  { key: 'navIndex', label: 'Navbar: INDEX Link' },
  { key: 'navMenu', label: 'Navbar: MENU Link' },
  { key: 'navClose', label: 'Navbar: CLOSE Link' },
  { key: 'menuHome', label: 'Menu: HOME Link' },
  { key: 'menuAbout', label: 'Menu: ABOUT ME Link' },
  { key: 'menuWorks', label: 'Menu: WORKS Link' },
  { key: 'menuInsight', label: 'Menu: INSIGHT Link' },
  { key: 'menuContact', label: 'Menu: CONTACT Link' },
  { key: 'menuAdminBtn', label: 'Menu: Login / Admin Button' },
  { key: 'menuHiWorld', label: 'Menu: HI, WORLD Label' },
  { key: 'menuScript', label: 'Menu: Orange Script Tagline' },
  { key: 'menuFollowLabel', label: 'Menu: Follow Label' },
  { key: 'heroScrollCue', label: 'Hero: Scroll Cue Text' },
  { key: 'servicesHeading1', label: 'Services Heading Line 1' },
  { key: 'servicesHeading2', label: 'Services Heading Line 2' },
  { key: 'servicesScript', label: 'Services Script Text' },
  { key: 'servicesHoverHint', label: 'Services Hover Pill Text' },
  { key: 'seriesTitle1', label: 'Series Watermark Line 1' },
  { key: 'seriesTitle2', label: 'Series Watermark Line 2' },
  { key: 'insightsScript', label: 'Insights Script Text' },
  { key: 'insightsTitle', label: 'Insights Big Heading' },
  { key: 'worksScript', label: 'Works Script Text' },
  { key: 'worksTitle', label: 'Works Big Heading' },
  { key: 'worksHint', label: 'Works Sub-hint' },
  { key: 'worksBtn', label: 'Works Hover Button' },
  { key: 'ctaLine1', label: 'CTA Statement Line 1' },
  { key: 'ctaLine2', label: 'CTA Statement Line 2' },
  { key: 'ctaLine3', label: 'CTA Statement Line 3' },
  { key: 'ctaButton', label: 'CTA Button Label' },
  { key: 'notesLabel', label: 'Latest Notes Label' },
  { key: 'aboutBack', label: 'About: Back Button' },
  { key: 'aboutMeBig', label: 'About: Big ME Text' },
  { key: 'aboutExpLabel', label: 'About Exp Sub-label' },
  { key: 'aboutExpTitle1', label: 'About Exp Heading 1' },
  { key: 'aboutExpTitle2', label: 'About Exp Heading 2' },
  { key: 'discLeft', label: 'Disciplines Left Label' },
  { key: 'discRight', label: 'Disciplines Right Label' },
  { key: 'strengthsTitle', label: 'Strengths Watermark Title' },
  { key: 'passionsTitle1', label: 'Passions Heading 1' },
  { key: 'passionsTitle2', label: 'Passions Heading 2' },
  { key: 'passionsScript', label: 'Passions Script Text' },
  { key: 'passionsBadge', label: 'Passions Card Badge' },
  { key: 'footerCircleText', label: 'Footer: Spinning Badge Text' },
  { key: 'footerCopyHint', label: 'Footer: Copy Email Hint' },
  { key: 'footerInquiryBtn', label: 'Footer: Send Inquiry Link' },
  { key: 'footerResumeBtn', label: 'Footer: Resume PDF Link' },
  { key: 'footerCopyright', label: 'Footer: Copyright Prefix' },
  { key: 'footerResumeLink', label: 'Footer: Bottom Resume Link' },
  { key: 'footerAdminLink', label: 'Footer: Bottom Admin Link' },
];

export default function AdminPanel({ open, onClose, data, onDataUpdated, notify }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('messages');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [saving, setSaving] = useState(false);

  const [draft, setDraft] = useState(data || {});
  const [messages, setMessages] = useState([]);
  const [msgFilter, setMsgFilter] = useState('all');
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [refreshingMsgs, setRefreshingMsgs] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (data) setDraft(JSON.parse(JSON.stringify(data)));
  }, [data, open]);

  useEffect(() => {
    if (!open || !token) return;
    adminVerify(token)
      .then((res) => {
        setUser(res.admin);
        return adminGetMessages(token);
      })
      .then((msgs) => setMessages(msgs))
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setUser(null);
      });
  }, [open, token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await adminLogin(loginEmail, loginPass);
      localStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      setUser(res.admin);
      setLoginPass('');
      notify('Logged into Full Dynamic Admin CMS');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
    notify('Logged out securely');
  };

  const saveSection = async (patch, successMsg = 'Saved live to website!') => {
    setSaving(true);
    try {
      const res = await adminSavePortfolio(token, patch);
      onDataUpdated(res.data);
      notify(successMsg);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file, onDone) => {
    if (!file) return;
    try {
      notify(`Uploading ${file.name}...`);
      const res = await adminUploadMedia(token, file);
      onDone(res.url);
      notify('Upload complete! Click Save to publish.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  const updateListItem = (key, idx, field, value) => {
    setDraft((prev) => {
      const next = [...(prev[key] || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, [key]: next };
    });
  };

  const toggleHideItem = (key, idx) => {
    setDraft((prev) => {
      const next = [...(prev[key] || [])];
      next[idx] = { ...next[idx], hidden: !next[idx].hidden };
      return { ...prev, [key]: next };
    });
  };

  const removeListItem = (key, idx) => {
    setDraft((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((_, i) => i !== idx),
    }));
  };

  const addListItem = (key, newItem) => {
    setDraft((prev) => ({
      ...prev,
      [key]: [newItem, ...(prev[key] || [])],
    }));
  };

  const refreshMessages = async () => {
    if (!token) return;
    setRefreshingMsgs(true);
    try {
      const msgs = await adminGetMessages(token);
      setMessages(msgs);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setRefreshingMsgs(false);
    }
  };

  const handleMessagePatch = async (id, patch, successMsg) => {
    try {
      const res = await adminUpdateMessage(token, id, patch);
      setMessages((prev) => prev.map((m) => (m.id === id ? res.message : m)));
      if (successMsg) notify(successMsg);
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleToggleRead = (msg) =>
    handleMessagePatch(msg.id, { read: !msg.read });

  const handleSetStatus = (msg, status) =>
    handleMessagePatch(
      msg.id,
      { status, read: true },
      status === 'accepted' ? 'Inquiry accepted!' : 'Inquiry rejected!'
    );

  const handleDeleteMsg = async (id) => {
    try {
      await adminDeleteMessage(token, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      notify('Inquiry deleted');
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      notify('Enter your current password', true);
      return;
    }
    if (newPassword.length < 10) {
      notify('New password must be at least 10 characters', true);
      return;
    }
    try {
      const res = await adminChangePassword(token, currentPassword, newPassword);
      if (res.token) {
        localStorage.setItem(TOKEN_KEY, res.token);
        setToken(res.token);
      }
      setCurrentPassword('');
      setNewPassword('');
      notify('Password updated & all other sessions signed out!');
    } catch (err) {
      notify(err.message, true);
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            className="relative z-10 w-full max-w-6xl h-[94vh] flex flex-col bg-[#0a0a0a] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#101010] shrink-0">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#d9460f]" />
                <span className="font-display font-bold uppercase text-sm tracking-wider">
                  Full Dynamic Admin CMS
                </span>
                {user && (
                  <span className="hidden sm:inline text-[10px] font-mono text-white/45">
                    • {user.email}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {user && (
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 text-[11px] font-display uppercase tracking-wider border border-white/15 hover:border-[#d9460f] hover:text-[#d9460f] flex items-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3 h-3" /> Logout
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 border border-white/15 hover:bg-[#d9460f] transition-colors"
                  aria-label="Close Admin CMS"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!user ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-md w-full">
                  <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-full bg-[#d9460f]/15 border border-[#d9460f]/40 flex items-center justify-center mx-auto mb-3">
                      <Lock className="w-5 h-5 text-[#d9460f]" />
                    </div>
                    <h2 className="font-display font-black uppercase text-2xl">Admin Login</h2>
                    <p className="text-xs text-white/50 mt-1">
                      Edit all images, videos, thumbnails, headings, projects &amp; visibility
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <input
                      required
                      type="email"
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Admin Email"
                      className={inputCls}
                    />
                    <input
                      required
                      type="password"
                      autoComplete="current-password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="Enter Password"
                      className={inputCls}
                    />
                    {authError && <p className="text-xs text-red-400">{authError}</p>}
                    <button
                      type="submit"
                      className="w-full py-3 bg-[#d9460f] hover:bg-[#e0470b] text-white text-xs font-display font-bold uppercase tracking-widest transition-colors"
                    >
                      Sign In To Dashboard
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col md:flex-row min-h-0">
                {/* Sidebar Navigation */}
                <aside className="md:w-56 border-b md:border-b-0 md:border-r border-white/10 bg-[#0d0d0d] flex md:flex-col overflow-x-auto md:overflow-y-auto shrink-0 p-2 gap-1 no-scrollbar">
                  {TABS.map((t) => {
                    const active = tab === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`px-3 py-2 text-left text-[11px] font-display font-bold uppercase tracking-wider whitespace-nowrap flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-[#d9460f] text-white'
                            : 'text-white/60 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span>{t.label}</span>
                        {t.id === 'messages' && unreadCount > 0 && (
                          <span className="ml-2 px-1.5 py-0.5 text-[9px] bg-white text-black rounded-sm">
                            {unreadCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </aside>

                {/* Main Content Editor */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
                  {/* 1. MEDIA & VIDEOS */}
                  {tab === 'media' && (
                    <div className="space-y-5">
                      <SectionHeader
                        title="Global Images & Videos"
                        subtitle="Upload JPG/PNG/WEBP/GIF or MP4/WEBM videos, or paste any URL."
                        saving={saving}
                        onSave={() => saveSection({ media: draft.media }, 'Global media updated live!')}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          { key: 'heroBg', label: 'Hero Background (Image / Video)' },
                          { key: 'directorPortrait', label: 'Center Portrait (Home & About)' },
                          { key: 'menuPortrait', label: 'Menu & Footer Badge Portrait' },
                          { key: 'ctaThumb', label: 'Design Thinking CTA Thumbnail' },
                        ].map((m) => (
                          <MediaFieldCard
                            key={m.key}
                            label={m.label}
                            value={draft.media?.[m.key] || ''}
                            onChange={(val) =>
                              setDraft((prev) => ({
                                ...prev,
                                media: { ...(prev.media || {}), [m.key]: val },
                              }))
                            }
                            onUpload={(file) =>
                              handleUpload(file, (url) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  media: { ...(prev.media || {}), [m.key]: url },
                                }))
                              )
                            }
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. HEADINGS & SECTION VISIBILITY */}
                  {tab === 'headings' && (
                    <div className="space-y-6">
                      <SectionHeader
                        title="Section Visibility & All Headings"
                        subtitle="Hide or show entire sections, or manually edit every heading across Home & About."
                        saving={saving}
                        onSave={() =>
                          saveSection(
                            {
                              sectionVisibility: draft.sectionVisibility,
                              sectionHeadings: draft.sectionHeadings,
                              strengthTags: draft.strengthTags,
                            },
                            'All website text & visibility updated live!'
                          )
                        }
                      />

                      <div className="p-4 bg-black border border-white/10">
                        <p className="text-[10px] font-display font-bold uppercase tracking-widest text-[#d9460f] mb-3">
                          Show / Hide Whole Sections
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {SECTION_KEYS.map((s) => {
                            const visible = draft.sectionVisibility?.[s.key] !== false;
                            return (
                              <button
                                key={s.key}
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    sectionVisibility: {
                                      ...(prev.sectionVisibility || {}),
                                      [s.key]: !visible,
                                    },
                                  }))
                                }
                                className={`px-3 py-2.5 border text-left text-xs flex items-center justify-between transition-colors ${
                                  visible
                                    ? 'border-[#d9460f]/50 bg-[#d9460f]/10 text-white'
                                    : 'border-white/10 bg-white/[0.02] text-white/40 line-through'
                                }`}
                              >
                                <span className="truncate pr-2">{s.label}</span>
                                {visible ? (
                                  <Eye className="w-3.5 h-3.5 text-[#d9460f] shrink-0" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {HEADING_FIELDS.map((f) => (
                          <Field key={f.key} label={f.label}>
                            <input
                              value={draft.sectionHeadings?.[f.key] || ''}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  sectionHeadings: {
                                    ...(prev.sectionHeadings || {}),
                                    [f.key]: e.target.value,
                                  },
                                }))
                              }
                              className={inputCls}
                            />
                          </Field>
                        ))}
                      </div>

                      <div className="p-4 bg-black border border-white/10">
                        <Field label="About: Strength & Language Tags (comma separated)">
                          <textarea
                            rows={2}
                            value={(draft.strengthTags || []).join(', ')}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                strengthTags: e.target.value
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean),
                              }))
                            }
                            className={inputCls}
                          />
                        </Field>
                      </div>
                    </div>
                  )}

                  {/* 3. PROFILE & HERO */}
                  {tab === 'profile' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title="Profile, Hero & Contact Info"
                        subtitle="All core identity text, hero headlines, bios, and contact details."
                        saving={saving}
                        onSave={() => saveSection({ profile: draft.profile }, 'Profile updated live!')}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          ['name', 'Full Name'],
                          ['firstName', 'First Name'],
                          ['navLabel', 'Navbar Label'],
                          ['tagline', 'Tagline'],
                          ['heroScriptTop', 'Hero Script Top'],
                          ['heroLine1', 'Hero Headline Line 1'],
                          ['heroLine2', 'Hero Headline Line 2'],
                          ['heroScriptBottom', 'Hero Script Bottom'],
                          ['directorTitle1', 'Director Title 1'],
                          ['directorTitle2', 'Director Title 2'],
                          ['directorScript', 'Director Script'],
                          ['sinceLabel', 'Since Label'],
                          ['email', 'Email'],
                          ['phone', 'Phone'],
                          ['location', 'Location'],
                        ].map(([k, lbl]) => (
                          <Field key={k} label={lbl}>
                            <input
                              value={draft.profile?.[k] || ''}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  profile: { ...(prev.profile || {}), [k]: e.target.value },
                                }))
                              }
                              className={inputCls}
                            />
                          </Field>
                        ))}
                      </div>
                      <Field label="Hero Summary">
                        <textarea
                          rows={2}
                          value={draft.profile?.heroSummary || ''}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...(prev.profile || {}), heroSummary: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Since Copy">
                        <textarea
                          rows={2}
                          value={draft.profile?.sinceCopy || ''}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...(prev.profile || {}), sinceCopy: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </Field>
                      <Field label="About Bio Paragraph 1">
                        <textarea
                          rows={3}
                          value={draft.profile?.aboutBio1 || ''}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...(prev.profile || {}), aboutBio1: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </Field>
                      <Field label="About Bio Paragraph 2">
                        <textarea
                          rows={3}
                          value={draft.profile?.aboutBio2 || ''}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              profile: { ...(prev.profile || {}), aboutBio2: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  )}

                  {/* 4. WORKS & PROJECTS */}
                  {tab === 'works' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Works & Projects (${(draft.works || []).length})`}
                        subtitle="Add, edit, hide/show, upload thumbnails & playable MP4/WEBM videos."
                        saving={saving}
                        onAdd={() =>
                          addListItem('works', {
                            id: `work-${Date.now()}`,
                            title: 'NEW PROJECT',
                            date: '2026',
                            category: 'Graphic Design',
                            client: 'Client Name',
                            image: '/images/service-flame.jpg',
                            video: '',
                            summary: 'Project summary here.',
                            tools: ['Photoshop'],
                            highlights: ['Key highlight here.'],
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ works: draft.works }, 'Works updated live!')}
                      />
                      {(draft.works || []).map((w, idx) => (
                        <ItemCard
                          key={w.id}
                          index={idx}
                          label={w.title}
                          hidden={w.hidden}
                          onToggleHide={() => toggleHideItem('works', idx)}
                          onRemove={() => removeListItem('works', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <Field label="Title">
                              <input value={w.title} onChange={(e) => updateListItem('works', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Category">
                              <input value={w.category} onChange={(e) => updateListItem('works', idx, 'category', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Client">
                              <input value={w.client} onChange={(e) => updateListItem('works', idx, 'client', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Date">
                              <input value={w.date} onChange={(e) => updateListItem('works', idx, 'date', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <MediaInput
                              label="Thumbnail Image"
                              value={w.image}
                              onChange={(v) => updateListItem('works', idx, 'image', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('works', idx, 'image', url))}
                            />
                            <MediaInput
                              label="Optional Project Video (MP4/WEBM)"
                              value={w.video || ''}
                              isVideo
                              onChange={(v) => updateListItem('works', idx, 'video', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('works', idx, 'video', url))}
                            />
                          </div>
                          <Field label="Summary">
                            <textarea rows={2} value={w.summary} onChange={(e) => updateListItem('works', idx, 'summary', e.target.value)} className={inputCls} />
                          </Field>
                          <Field label="Tools (comma separated)">
                            <input
                              value={(w.tools || []).join(', ')}
                              onChange={(e) =>
                                updateListItem(
                                  'works',
                                  idx,
                                  'tools',
                                  e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                                )
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Highlights (one per line)">
                            <textarea
                              rows={2}
                              value={(w.highlights || []).join('\n')}
                              onChange={(e) =>
                                updateListItem(
                                  'works',
                                  idx,
                                  'highlights',
                                  e.target.value.split('\n').filter((s) => s.trim())
                                )
                              }
                              className={inputCls}
                            />
                          </Field>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 5. SERVICES */}
                  {tab === 'services' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Services (${(draft.services || []).length})`}
                        subtitle="Orange block rows + floating hover thumbnail images/videos."
                        saving={saving}
                        onAdd={() =>
                          addListItem('services', {
                            id: `svc-${Date.now()}`,
                            title: 'NEW SERVICE',
                            meta: '2026',
                            metaPosition: 'right',
                            description: 'Service description.',
                            image: '/images/service-flame.jpg',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ services: draft.services }, 'Services updated live!')}
                      />
                      {(draft.services || []).map((s, idx) => (
                        <ItemCard
                          key={s.id}
                          index={idx}
                          label={s.title}
                          hidden={s.hidden}
                          onToggleHide={() => toggleHideItem('services', idx)}
                          onRemove={() => removeListItem('services', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <Field label="Service Title">
                              <input value={s.title} onChange={(e) => updateListItem('services', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Meta / Date Tag">
                              <input value={s.meta} onChange={(e) => updateListItem('services', idx, 'meta', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Tag Position">
                              <select
                                value={s.metaPosition}
                                onChange={(e) => updateListItem('services', idx, 'metaPosition', e.target.value)}
                                className={inputCls}
                              >
                                <option value="right">Right</option>
                                <option value="left">Left</option>
                              </select>
                            </Field>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <MediaInput
                              label="Hover Thumbnail Image"
                              value={s.image}
                              onChange={(v) => updateListItem('services', idx, 'image', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('services', idx, 'image', url))}
                            />
                            <MediaInput
                              label="Optional Service Video (MP4/WEBM)"
                              value={s.video || ''}
                              isVideo
                              onChange={(v) => updateListItem('services', idx, 'video', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('services', idx, 'video', url))}
                            />
                          </div>
                          <Field label="Description">
                            <textarea rows={2} value={s.description} onChange={(e) => updateListItem('services', idx, 'description', e.target.value)} className={inputCls} />
                          </Field>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 6. CREATIVE SERIES */}
                  {tab === 'series' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Creative Series (${(draft.series || []).length})`}
                        subtitle="Stacked editorial cards with white top header."
                        saving={saving}
                        onAdd={() =>
                          addListItem('series', {
                            id: `ser-${Date.now()}`,
                            title: 'NEW SERIES',
                            subtitle: 'Creative visual series',
                            image: '/images/article-smoke.jpg',
                            tools: ['Photoshop'],
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ series: draft.series }, 'Creative Series updated live!')}
                      />
                      {(draft.series || []).map((s, idx) => (
                        <ItemCard
                          key={s.id}
                          index={idx}
                          label={s.title}
                          hidden={s.hidden}
                          onToggleHide={() => toggleHideItem('series', idx)}
                          onRemove={() => removeListItem('series', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="Title">
                              <input value={s.title} onChange={(e) => updateListItem('series', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Subtitle">
                              <input value={s.subtitle} onChange={(e) => updateListItem('series', idx, 'subtitle', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <MediaInput
                              label="Card Thumbnail Image"
                              value={s.image}
                              onChange={(v) => updateListItem('series', idx, 'image', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('series', idx, 'image', url))}
                            />
                            <MediaInput
                              label="Optional Series Video (MP4/WEBM)"
                              value={s.video || ''}
                              isVideo
                              onChange={(v) => updateListItem('series', idx, 'video', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('series', idx, 'video', url))}
                            />
                          </div>
                          <Field label="Tools (comma separated)">
                            <input
                              value={(s.tools || []).join(', ')}
                              onChange={(e) =>
                                updateListItem('series', idx, 'tools', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))
                              }
                              className={inputCls}
                            />
                          </Field>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 7. INSIGHTS */}
                  {tab === 'insights' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Insights / Stats (${(draft.insights || []).length})`}
                        subtitle="Horizontal dark stats cards."
                        saving={saving}
                        onAdd={() =>
                          addListItem('insights', {
                            id: `ins-${Date.now()}`,
                            number: '10+',
                            unit: 'Clients',
                            title: 'NEW STAT HEADING',
                            description: 'Short description here.',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ insights: draft.insights }, 'Insights updated live!')}
                      />
                      {(draft.insights || []).map((ins, idx) => (
                        <ItemCard
                          key={ins.id}
                          index={idx}
                          label={`${ins.number} ${ins.unit}`}
                          hidden={ins.hidden}
                          onToggleHide={() => toggleHideItem('insights', idx)}
                          onRemove={() => removeListItem('insights', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <Field label="Big Number">
                              <input value={ins.number} onChange={(e) => updateListItem('insights', idx, 'number', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Unit Label">
                              <input value={ins.unit} onChange={(e) => updateListItem('insights', idx, 'unit', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Card Title">
                              <input value={ins.title} onChange={(e) => updateListItem('insights', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <Field label="Description">
                            <textarea rows={2} value={ins.description} onChange={(e) => updateListItem('insights', idx, 'description', e.target.value)} className={inputCls} />
                          </Field>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 8. TESTIMONIALS */}
                  {tab === 'testimonials' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Testimonials (${(draft.testimonials || []).length})`}
                        subtitle="Client / mentor endorsement slider."
                        saving={saving}
                        onAdd={() =>
                          addListItem('testimonials', {
                            id: `test-${Date.now()}`,
                            quote: 'Great creative work and fast turnaround.',
                            name: 'Client Name',
                            role: 'Company / Role',
                            avatar: '/images/menu-portrait.jpg',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ testimonials: draft.testimonials }, 'Testimonials updated live!')}
                      />
                      {(draft.testimonials || []).map((t, idx) => (
                        <ItemCard
                          key={t.id}
                          index={idx}
                          label={t.name}
                          hidden={t.hidden}
                          onToggleHide={() => toggleHideItem('testimonials', idx)}
                          onRemove={() => removeListItem('testimonials', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="Name">
                              <input value={t.name} onChange={(e) => updateListItem('testimonials', idx, 'name', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Role / Org">
                              <input value={t.role} onChange={(e) => updateListItem('testimonials', idx, 'role', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <Field label="Quote">
                            <textarea rows={2} value={t.quote} onChange={(e) => updateListItem('testimonials', idx, 'quote', e.target.value)} className={inputCls} />
                          </Field>
                          <MediaInput
                            label="Avatar Image"
                            value={t.avatar}
                            onChange={(v) => updateListItem('testimonials', idx, 'avatar', v)}
                            onUpload={(f) => handleUpload(f, (url) => updateListItem('testimonials', idx, 'avatar', url))}
                          />
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 9. EXPERIENCE & EDUCATION */}
                  {tab === 'experience' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Experience & Education (${(draft.experience || []).length})`}
                        subtitle="Shown in About Me & dynamic printable Resume."
                        saving={saving}
                        onAdd={() =>
                          addListItem('experience', {
                            id: `exp-${Date.now()}`,
                            title: 'NEW COMPANY / COLLEGE',
                            role: 'Role or Degree',
                            year: '2026',
                            type: 'work',
                            bullets: ['Achievement or responsibility.'],
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ experience: draft.experience }, 'Experience updated live!')}
                      />
                      {(draft.experience || []).map((ex, idx) => (
                        <ItemCard
                          key={ex.id}
                          index={idx}
                          label={ex.title}
                          hidden={ex.hidden}
                          onToggleHide={() => toggleHideItem('experience', idx)}
                          onRemove={() => removeListItem('experience', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <Field label="Title / Org">
                              <input value={ex.title} onChange={(e) => updateListItem('experience', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Year">
                              <input value={ex.year} onChange={(e) => updateListItem('experience', idx, 'year', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Type">
                              <select value={ex.type} onChange={(e) => updateListItem('experience', idx, 'type', e.target.value)} className={inputCls}>
                                <option value="work">Work</option>
                                <option value="education">Education</option>
                              </select>
                            </Field>
                          </div>
                          <Field label="Role / Degree">
                            <input value={ex.role} onChange={(e) => updateListItem('experience', idx, 'role', e.target.value)} className={inputCls} />
                          </Field>
                          <Field label="Bullet Points (one per line)">
                            <textarea
                              rows={3}
                              value={(ex.bullets || []).join('\n')}
                              onChange={(e) =>
                                updateListItem('experience', idx, 'bullets', e.target.value.split('\n').filter((b) => b.trim()))
                              }
                              className={inputCls}
                            />
                          </Field>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 10. DISCIPLINES */}
                  {tab === 'disciplines' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Recent Disciplines (${(draft.disciplines || []).length})`}
                        subtitle="Interactive stacked list with left & right preview images."
                        saving={saving}
                        onAdd={() =>
                          addListItem('disciplines', {
                            id: `disc-${Date.now()}`,
                            name: 'NEW SKILL',
                            count: '05',
                            previewLeft: '/images/article-smoke.jpg',
                            previewRight: '/images/work-cyan.jpg',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ disciplines: draft.disciplines }, 'Disciplines updated live!')}
                      />
                      {(draft.disciplines || []).map((d, idx) => (
                        <ItemCard
                          key={d.id}
                          index={idx}
                          label={d.name}
                          hidden={d.hidden}
                          onToggleHide={() => toggleHideItem('disciplines', idx)}
                          onRemove={() => removeListItem('disciplines', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="Name">
                              <input value={d.name} onChange={(e) => updateListItem('disciplines', idx, 'name', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Count">
                              <input value={d.count} onChange={(e) => updateListItem('disciplines', idx, 'count', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <MediaInput
                              label="Left Preview"
                              value={d.previewLeft}
                              onChange={(v) => updateListItem('disciplines', idx, 'previewLeft', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('disciplines', idx, 'previewLeft', url))}
                            />
                            <MediaInput
                              label="Right Preview"
                              value={d.previewRight}
                              onChange={(v) => updateListItem('disciplines', idx, 'previewRight', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('disciplines', idx, 'previewRight', url))}
                            />
                          </div>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 11. CORE STRENGTHS */}
                  {tab === 'strengths' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Core Strengths (${(draft.strengths || []).length})`}
                        subtitle="3-card duotone section in About Me."
                        saving={saving}
                        onAdd={() =>
                          addListItem('strengths', {
                            id: `str-${Date.now()}`,
                            title: 'NEW STRENGTH',
                            subtitle: 'Short subtitle',
                            image: '/images/menu-portrait.jpg',
                            accent: '#d9460f',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ strengths: draft.strengths }, 'Strengths updated live!')}
                      />
                      {(draft.strengths || []).map((st, idx) => (
                        <ItemCard
                          key={st.id}
                          index={idx}
                          label={st.title}
                          hidden={st.hidden}
                          onToggleHide={() => toggleHideItem('strengths', idx)}
                          onRemove={() => removeListItem('strengths', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <Field label="Title">
                              <input value={st.title} onChange={(e) => updateListItem('strengths', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Subtitle">
                              <input value={st.subtitle} onChange={(e) => updateListItem('strengths', idx, 'subtitle', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Accent Color">
                              <input value={st.accent} onChange={(e) => updateListItem('strengths', idx, 'accent', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <MediaInput
                            label="Portrait Image"
                            value={st.image}
                            onChange={(v) => updateListItem('strengths', idx, 'image', v)}
                            onUpload={(f) => handleUpload(f, (url) => updateListItem('strengths', idx, 'image', url))}
                          />
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 12. PASSIONS */}
                  {tab === 'passions' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Things I Love (${(draft.passions || []).length})`}
                        subtitle="Interactive passion cards in About Me."
                        saving={saving}
                        onAdd={() =>
                          addListItem('passions', {
                            id: `pas-${Date.now()}`,
                            title: 'NEW PASSION',
                            image: '/images/work-amber.jpg',
                            caption: 'Caption here.',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ passions: draft.passions }, 'Passions updated live!')}
                      />
                      {(draft.passions || []).map((p, idx) => (
                        <ItemCard
                          key={p.id}
                          index={idx}
                          label={p.title}
                          hidden={p.hidden}
                          onToggleHide={() => toggleHideItem('passions', idx)}
                          onRemove={() => removeListItem('passions', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="Title">
                              <input value={p.title} onChange={(e) => updateListItem('passions', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Caption">
                              <input value={p.caption} onChange={(e) => updateListItem('passions', idx, 'caption', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <MediaInput
                              label="Thumbnail Image"
                              value={p.image}
                              onChange={(v) => updateListItem('passions', idx, 'image', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('passions', idx, 'image', url))}
                            />
                            <MediaInput
                              label="Optional Video (MP4/WEBM)"
                              value={p.video || ''}
                              isVideo
                              onChange={(v) => updateListItem('passions', idx, 'video', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('passions', idx, 'video', url))}
                            />
                          </div>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 13. ARTICLES / NOTES */}
                  {tab === 'articles' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title={`Latest Notes / Articles (${(draft.articles || []).length})`}
                        subtitle="Manage thumbnails, titles, read time, and full reader content."
                        saving={saving}
                        onAdd={() =>
                          addListItem('articles', {
                            id: `art-${Date.now()}`,
                            title: 'NEW ARTICLE NOTE',
                            date: '2026',
                            readTime: '3 MIN',
                            image: '/images/article-smoke.jpg',
                            excerpt: 'Short excerpt.',
                            content: 'Write full article content here.',
                            hidden: false,
                          })
                        }
                        onSave={() => saveSection({ articles: draft.articles }, 'Articles updated live!')}
                      />
                      {(draft.articles || []).map((a, idx) => (
                        <ItemCard
                          key={a.id}
                          index={idx}
                          label={a.title}
                          hidden={a.hidden}
                          onToggleHide={() => toggleHideItem('articles', idx)}
                          onRemove={() => removeListItem('articles', idx)}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <Field label="Title">
                              <input value={a.title} onChange={(e) => updateListItem('articles', idx, 'title', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Date">
                              <input value={a.date} onChange={(e) => updateListItem('articles', idx, 'date', e.target.value)} className={inputCls} />
                            </Field>
                            <Field label="Read Time">
                              <input value={a.readTime} onChange={(e) => updateListItem('articles', idx, 'readTime', e.target.value)} className={inputCls} />
                            </Field>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <MediaInput
                              label="Thumbnail Image"
                              value={a.image}
                              onChange={(v) => updateListItem('articles', idx, 'image', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('articles', idx, 'image', url))}
                            />
                            <MediaInput
                              label="Optional Video (MP4/WEBM)"
                              value={a.video || ''}
                              isVideo
                              onChange={(v) => updateListItem('articles', idx, 'video', v)}
                              onUpload={(f) => handleUpload(f, (url) => updateListItem('articles', idx, 'video', url))}
                            />
                          </div>
                          <Field label="Full Content">
                            <textarea rows={3} value={a.content} onChange={(e) => updateListItem('articles', idx, 'content', e.target.value)} className={inputCls} />
                          </Field>
                        </ItemCard>
                      ))}
                    </div>
                  )}

                  {/* 14. SKILLS MARQUEE */}
                  {tab === 'marquee' && (
                    <div className="space-y-4">
                      <SectionHeader
                        title="Skills Marquee Strip"
                        subtitle="Add or remove scrolling software/skill tags."
                        saving={saving}
                        onSave={() => saveSection({ skillsMarquee: draft.skillsMarquee }, 'Skills marquee updated!')}
                      />
                      <div className="flex gap-2">
                        <input
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          placeholder="Add skill e.g. Blender"
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newSkill.trim()) return;
                            setDraft((prev) => ({
                              ...prev,
                              skillsMarquee: [...(prev.skillsMarquee || []), newSkill.trim()],
                            }));
                            setNewSkill('');
                          }}
                          className="px-4 py-2 bg-white/10 hover:bg-[#d9460f] text-xs font-display font-bold uppercase tracking-wider shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(draft.skillsMarquee || []).map((sk, idx) => (
                          <span
                            key={`${sk}-${idx}`}
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-black border border-white/15 text-xs uppercase font-display"
                          >
                            {sk}
                            <button
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  skillsMarquee: (prev.skillsMarquee || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="text-red-400 hover:text-red-300"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 15. INBOX */}
                  {tab === 'messages' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                        <div>
                          <h3 className="font-display font-black uppercase text-xl">
                            Inbox Inquiries ({messages.length})
                          </h3>
                          <p className="text-[11px] text-white/50">
                            Stored live in MongoDB Atlas • Accept, Reject, Reply or Delete
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={refreshMessages}
                          className="px-3 py-2 border border-white/20 hover:border-[#d9460f] text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${refreshingMsgs ? 'animate-spin' : ''}`} />
                          Refresh
                        </button>
                      </div>

                      {/* Filter pills */}
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'all', label: `All (${messages.length})` },
                          {
                            id: 'pending',
                            label: `Pending (${messages.filter((m) => (m.status || 'pending') === 'pending').length})`,
                          },
                          {
                            id: 'accepted',
                            label: `Accepted (${messages.filter((m) => m.status === 'accepted').length})`,
                          },
                          {
                            id: 'rejected',
                            label: `Rejected (${messages.filter((m) => m.status === 'rejected').length})`,
                          },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setMsgFilter(f.id)}
                            className={`px-3 py-1.5 text-[10px] font-display font-bold uppercase tracking-wider border transition-colors ${
                              msgFilter === f.id
                                ? 'bg-[#d9460f] border-[#d9460f] text-white'
                                : 'border-white/15 text-white/60 hover:text-white'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {messages.filter((m) =>
                        msgFilter === 'all' ? true : (m.status || 'pending') === msgFilter
                      ).length === 0 ? (
                        <p className="text-sm text-white/45 text-center py-10">
                          No inquiries in this view yet. Messages submitted from &ldquo;Send an Inquiry&rdquo; appear here automatically.
                        </p>
                      ) : (
                        messages
                          .filter((m) =>
                            msgFilter === 'all' ? true : (m.status || 'pending') === msgFilter
                          )
                          .map((m) => {
                            const status = m.status || 'pending';
                            const statusCls =
                              status === 'accepted'
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                : status === 'rejected'
                                ? 'bg-red-500/15 border-red-500/40 text-red-300'
                                : 'bg-amber-500/15 border-amber-500/40 text-amber-300';
                            const isReplying = replyOpenId === m.id;
                            const replySubject = `Re: ${m.service || 'Project Inquiry'}`;
                            const replyBody = replyDraft || `Hi ${m.name},\n\n`;
                            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                              m.email
                            )}&su=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(
                              replyBody
                            )}`;
                            const mailtoUrl = `mailto:${encodeURIComponent(
                              m.email
                            )}?subject=${encodeURIComponent(
                              replySubject
                            )}&body=${encodeURIComponent(replyBody)}`;

                            return (
                              <div
                                key={m.id}
                                className={`p-4 sm:p-5 border space-y-3 ${
                                  m.read
                                    ? 'bg-black/60 border-white/10'
                                    : 'bg-[#140a06] border-[#d9460f]/50'
                                }`}
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <p className="font-display font-bold uppercase text-sm text-white">
                                        {m.name}
                                      </p>
                                      <span
                                        className={`px-2 py-0.5 text-[9px] font-mono uppercase border ${statusCls}`}
                                      >
                                        {status}
                                      </span>
                                    </div>
                                    <p className="text-xs text-[#f4f4f0]/75 break-all mt-0.5">
                                      {m.email}
                                    </p>
                                    <p className="text-[10px] font-mono uppercase text-[#d9460f] mt-1">
                                      {m.service} • {new Date(m.createdAt).toLocaleString()}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      onClick={() => handleToggleRead(m)}
                                      className="p-1.5 border border-white/15 hover:border-[#d9460f]"
                                      title={m.read ? 'Mark unread' : 'Mark read'}
                                    >
                                      {m.read ? (
                                        <Mail className="w-3.5 h-3.5" />
                                      ) : (
                                        <MailOpen className="w-3.5 h-3.5 text-[#d9460f]" />
                                      )}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteMsg(m.id)}
                                      className="p-1.5 border border-white/15 hover:border-red-500 hover:text-red-400"
                                      title="Delete message"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed whitespace-pre-line break-words">
                                  {m.message}
                                </p>

                                {/* Action Buttons based on Status */}
                                <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-white/10">
                                  {status === 'pending' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleSetStatus(m, 'accepted')}
                                        className="flex-1 sm:flex-none justify-center px-3.5 py-2 text-[11px] font-display font-bold uppercase tracking-wider border border-emerald-500/50 text-emerald-300 hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 transition-colors"
                                      >
                                        <Check className="w-3.5 h-3.5" /> Accept
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSetStatus(m, 'rejected')}
                                        className="flex-1 sm:flex-none justify-center px-3.5 py-2 text-[11px] font-display font-bold uppercase tracking-wider border border-red-500/50 text-red-300 hover:bg-red-600 hover:text-white flex items-center gap-1.5 transition-colors"
                                      >
                                        <Ban className="w-3.5 h-3.5" /> Reject
                                      </button>
                                    </>
                                  )}

                                  {status === 'accepted' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (isReplying) {
                                          setReplyOpenId(null);
                                          setReplyDraft('');
                                        } else {
                                          setReplyOpenId(m.id);
                                          setReplyDraft('');
                                        }
                                      }}
                                      className="flex-1 sm:flex-none justify-center px-4 py-2 text-[11px] font-display font-bold uppercase tracking-wider bg-[#d9460f] hover:bg-[#e0470b] text-white flex items-center gap-1.5 transition-colors"
                                    >
                                      <Reply className="w-3.5 h-3.5" />
                                      {isReplying ? 'Close Reply' : 'Reply'}
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMsg(m.id)}
                                    className="px-3.5 py-2 text-[11px] font-display font-bold uppercase tracking-wider border border-white/15 text-white/60 hover:border-red-500 hover:text-red-400 flex items-center justify-center gap-1.5 transition-colors sm:ml-auto"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                  </button>
                                </div>

                                {/* Responsive Gmail Reply Box (shown only for accepted inquiries) */}
                                {status === 'accepted' && isReplying && (
                                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                                    <div className="px-3 py-2 bg-white/[0.04] border border-white/10 text-xs flex flex-wrap items-center gap-1.5">
                                      <span className="text-[10px] font-mono uppercase text-[#d9460f]">
                                        To:
                                      </span>
                                      <span className="text-white font-medium break-all">
                                        {m.email}
                                      </span>
                                    </div>
                                    <textarea
                                      rows={3}
                                      value={replyDraft}
                                      onChange={(e) => setReplyDraft(e.target.value)}
                                      placeholder={`Write your reply to ${m.name}...`}
                                      className={inputCls}
                                    />
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <a
                                        href={gmailUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-full sm:w-auto justify-center px-5 py-2.5 bg-[#d9460f] hover:bg-[#e0470b] text-white text-[11px] font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                                      >
                                        <Mail className="w-3.5 h-3.5" /> Open in Gmail
                                      </a>
                                      <a
                                        href={mailtoUrl}
                                        className="w-full sm:w-auto justify-center px-5 py-2.5 border border-white/20 hover:border-[#d9460f] text-white text-[11px] font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                                      >
                                        <Mail className="w-3.5 h-3.5" /> Open in Email App
                                      </a>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                      )}
                    </div>
                  )}

                  {/* 16. SECURITY */}
                  {tab === 'security' && (
                    <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
                      <h3 className="font-display font-black uppercase text-xl">
                        Admin Security
                      </h3>
                      <p className="text-xs text-white/60 leading-relaxed">
                        Updating your password requires your current password, hashes with{' '}
                        <strong>bcrypt (12 rounds)</strong>, and immediately logs out all other active sessions.
                      </p>
                      <Field label="Current Password">
                        <input
                          required
                          type="password"
                          autoComplete="current-password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className={inputCls}
                          placeholder="Enter current password"
                        />
                      </Field>
                      <Field label="New Admin Password (min 10 chars)">
                        <input
                          required
                          minLength={10}
                          type="password"
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className={inputCls}
                          placeholder="Enter strong new password"
                        />
                      </Field>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#d9460f] hover:bg-[#e0470b] text-white text-xs font-display font-bold uppercase tracking-widest"
                      >
                        Update Password
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const inputCls =
  'w-full bg-black border border-white/15 px-3 py-2 text-xs text-white focus:border-[#d9460f] focus:outline-none';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-display font-bold uppercase tracking-[0.14em] text-white/50 mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

function SectionHeader({ title, subtitle, onSave, onAdd, saving }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
      <div>
        <h3 className="font-display font-black uppercase text-lg sm:text-xl text-white">
          {title}
        </h3>
        {subtitle && <p className="text-[11px] text-white/50 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="px-3 py-2 border border-white/20 hover:border-[#d9460f] text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        )}
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="px-4 py-2 bg-[#d9460f] hover:bg-[#e0470b] disabled:opacity-50 text-white text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save Live'}
        </button>
      </div>
    </div>
  );
}

function ItemCard({ index, label, hidden, onToggleHide, onRemove, children }) {
  return (
    <div
      className={`p-4 border space-y-3 transition-opacity ${
        hidden ? 'bg-black/40 border-white/5 opacity-60' : 'bg-black border-white/10'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <span className="text-xs font-display font-bold uppercase text-[#d9460f]">
          0{index + 1} • {label || 'Untitled'}{' '}
          {hidden && <span className="ml-1 text-[10px] text-white/50">(HIDDEN)</span>}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleHide}
            className="px-2.5 py-1 border border-white/15 hover:border-[#d9460f] text-[10px] font-display uppercase tracking-wider flex items-center gap-1"
          >
            {hidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            {hidden ? 'Show' : 'Hide'}
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="px-2.5 py-1 border border-white/15 hover:border-red-500 text-red-400 text-[10px] font-display uppercase tracking-wider flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" /> Remove
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}

function MediaInput({ label, value, onChange, onUpload, isVideo = false }) {
  return (
    <div className="space-y-1.5">
      <span className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-[0.14em] text-white/50">
        {isVideo ? <Film className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
        {label}
      </span>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={isVideo ? '/uploads/video.mp4 or URL' : '/images/... or URL'}
          className={inputCls}
        />
        <label className="cursor-pointer px-3 py-2 bg-white/10 hover:bg-[#d9460f] text-white text-[10px] font-display font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 transition-colors">
          <Upload className="w-3 h-3" />
          Upload
          <input
            type="file"
            accept={isVideo ? 'video/mp4,video/webm' : 'image/*,video/mp4,video/webm'}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
              e.target.value = '';
            }}
          />
        </label>
      </div>
    </div>
  );
}

function MediaFieldCard({ label, value, onChange, onUpload }) {
  return (
    <div className="p-3 bg-black border border-white/10 space-y-3">
      <div className="aspect-[16/10] bg-[#111] overflow-hidden border border-white/10 flex items-center justify-center">
        {value ? (
          <MediaDisplay src={value} alt={label} className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs text-white/30">No media set</span>
        )}
      </div>
      <MediaInput label={label} value={value} onChange={onChange} onUpload={onUpload} />
    </div>
  );
}

'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Briefcase,
  FolderGit2,
  Gamepad2,
  Image as ImageIcon,
  Lock,
  LockOpen,
  Plus,
  Save,
  ShieldCheck,
} from 'lucide-react';
import {
  clearCmsState,
  DEFAULT_CMS_STATE,
  loadCmsState,
  saveCmsState,
  type PortfolioCmsState,
} from '@/lib/cms';
import { parsePptxFile } from '@/lib/pptxParser';
import { deleteDeckFile, saveDeckFile } from '@/lib/deckStorage';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [totpConfigured, setTotpConfigured] = useState(true);
  const [totpCode, setTotpCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [cms, setCms] = useState<PortfolioCmsState>(DEFAULT_CMS_STATE);
  const [saveLabel, setSaveLabel] = useState('Save Changes');

  // New Experience Form State
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newPeriod, setNewPeriod] = useState('');
  const [newDetails, setNewDetails] = useState('');

  // New Project Form State
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjGithub, setNewProjGithub] = useState('');

  useEffect(() => {
    fetch('/api/admin/auth')
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; configured?: boolean }) => {
        if (typeof data.configured === 'boolean') setTotpConfigured(data.configured);
        if (data.authenticated) {
          setCms(loadCmsState());
          setAuthenticated(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = totpCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleaned)) {
      setLoginError('Enter a valid 6-digit TOTP code.');
      return;
    }
    setAuthLoading(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleaned }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error ?? 'Verification failed.');
        return;
      }
      setTotpCode('');
      setCms(loadCmsState());
      setAuthenticated(true);
    } catch {
      setLoginError('Network error verifying TOTP code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLockAdmin = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {});
    setAuthenticated(false);
  };

  const handleSave = (silent = false, nextState?: PortfolioCmsState) => {
    const target = nextState ?? cms;
    saveCmsState(target);
    if (!silent) {
      setSaveLabel('Saved!');
      setTimeout(() => setSaveLabel('Save Changes'), 1600);
    }
  };

  const handleReset = () => {
    clearCmsState();
    const fresh = structuredClone(DEFAULT_CMS_STATE);
    setCms(fresh);
    setSaveLabel('Reset!');
    setTimeout(() => setSaveLabel('Save Changes'), 1400);
  };

  const handleAddExperience = (e: FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim() || !newDetails.trim()) return;
    const item = {
      id: `exp-${Date.now()}`,
      companyName: newCompany.trim(),
      roleTitle: newRole.trim(),
      period: newPeriod.trim() || 'EXPERIENCE',
      details: newDetails.trim(),
    };
    const next = { ...cms, experiences: [item, ...cms.experiences] };
    setCms(next);
    handleSave(true, next);
    setNewCompany('');
    setNewRole('');
    setNewPeriod('');
    setNewDetails('');
  };

  const handleRemoveExperience = (id: string) => {
    const next = { ...cms, experiences: cms.experiences.filter((x) => x.id !== id) };
    setCms(next);
    handleSave(true, next);
  };

  const handleAddProject = (e: FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim() || !newProjDesc.trim()) return;
    const item = {
      id: `proj-${Date.now()}`,
      projectName: newProjName.trim(),
      description: newProjDesc.trim(),
      githubUrl: newProjGithub.trim() || cms.githubUrl,
    };
    const next = { ...cms, projects: [item, ...cms.projects] };
    setCms(next);
    handleSave(true, next);
    setNewProjName('');
    setNewProjDesc('');
    setNewProjGithub('');
  };

  const handleRemoveProject = (id: string) => {
    const next = { ...cms, projects: cms.projects.filter((x) => x.id !== id) };
    setCms(next);
    handleSave(true, next);
  };

  const handleHeadshotUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...cms, headshotUrl: reader.result };
        setCms(next);
        handleSave(true, next);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleProjectImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...cms, projectImageUrl: reader.result, showProjectImage: true };
        setCms(next);
        handleSave(true, next);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddDecks = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const newDecks = [];
    for (let idx = 0; idx < files.length; idx++) {
      const f = files[idx];
      const id = `deck-${Date.now()}-${idx}`;
      const ext = f.name.includes('.') ? '.' + f.name.split('.').pop()!.toUpperCase() : '.PPTX';
      const cleanName = f.name.replace(/\.[^/.]+$/, '');

      await saveDeckFile(id, f);
      const slides = ext === '.PPTX' ? await parsePptxFile(f) : [];

      newDecks.push({
        id,
        track: 'CASE STUDY DECK',
        variant: ((cms.decks.length + idx) % 2 === 0 ? 'primary' : 'dark') as 'primary' | 'dark',
        title: cleanName,
        description: `Uploaded presentation deck (${f.name}).`,
        meta: slides.length > 0 ? `${slides.length} SLIDES · ${ext}` : `UPLOADED · ${ext}`,
        status: 'PUBLISHED',
        highlights: [`Source file: ${f.name}`, 'Added via Portfolio CMS.'],
        fileName: f.name,
        fileType: f.type,
        slides,
      });
    }

    const next = { ...cms, decks: [...cms.decks, ...newDecks] };
    setCms(next);
    handleSave(true, next);
    e.target.value = '';
  };

  const handleRemoveDeck = async (id: string) => {
    await deleteDeckFile(id);
    const next = { ...cms, decks: cms.decks.filter((d) => d.id !== id) };
    setCms(next);
    handleSave(true, next);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b-2 border-light-outline">
        <div className="max-w-6xl mx-auto px-page-margin-mobile md:px-page-margin py-3 md:py-3.5 flex items-center justify-between gap-3 md:gap-6">
          <div className="flex items-center gap-2 md:gap-3">
            <span className="px-2 py-0.5 bg-light-primary-container text-light-on-primary-container border border-light-outline font-label text-label-md uppercase">
              /ADMIN
            </span>
            <span className="font-title text-title-md text-light-primary uppercase truncate">
              G. SAI SIDDHARTH · CMS
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-md uppercase hover:underline"
            >
              <span>View Site</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            <span
              className={`px-2.5 py-1 border border-light-outline font-label text-label-md uppercase ${
                authenticated
                  ? 'bg-light-primary-container text-light-on-primary-container'
                  : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}
            >
              {authenticated ? 'AUTHENTICATED' : 'LOCKED'}
            </span>
            {authenticated && (
              <button
                type="button"
                onClick={handleLockAdmin}
                className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-md uppercase"
              >
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Lock Admin</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin-mobile md:px-page-margin py-section-mobile md:py-section flex flex-col justify-center">
        {!authenticated ? (
          <section className="max-w-md w-full mx-auto brutal-box bg-light-surface-container-lowest border-2 border-light-outline flex flex-col">
            <div className="p-5 md:p-6 bg-light-primary-container text-light-on-primary-container border-b-2 border-light-outline flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md uppercase">TOTP GATE // 2FA PROTECTED</span>
                <h1 className="font-headline text-headline-md uppercase">Authenticator Sign In</h1>
              </div>
              <ShieldCheck className="w-8 h-8 shrink-0" aria-hidden="true" />
            </div>

            <form onSubmit={handleLogin} className="p-5 md:p-6 flex flex-col gap-5">
              {!totpConfigured && (
                <div className="px-3 py-2.5 bg-light-error-container text-light-on-error-container border-2 border-light-outline font-label text-label-md">
                  Server missing <code className="underline">ADMIN_TOTP_SECRET</code> environment variable. Add it in <code className="underline">.env.local</code> or Vercel Env Vars.
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="admin-totp" className="font-label text-label-md text-light-on-surface uppercase">
                  6-Digit Authenticator Code
                </label>
                <input
                  id="admin-totp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-3.5 py-3 bg-light-surface-container-low border-2 border-light-outline font-label text-headline-md tracking-[0.35em] text-center tabular-nums text-light-on-surface focus:outline-none focus:bg-light-surface-container-lowest"
                />
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Enter the 6-digit TOTP code from Google Authenticator, Authy, or 1Password.
                </span>
              </div>

              {loginError && (
                <div className="px-3 py-2 bg-light-error-container text-light-on-error-container border-2 border-light-outline font-label text-label-md">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || !totpConfigured}
                className="brutal-btn w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-lg uppercase disabled:opacity-50"
              >
                <LockOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{authLoading ? 'Verifying...' : 'Verify TOTP & Unlock'}</span>
              </button>
            </form>
          </section>
        ) : (
          <section className="flex flex-col gap-gutter-md md:gap-gutter-lg">
            {/* Header + Save Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b-2 border-light-outline">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-primary-container uppercase">
                  AUTHENTICATED SESSION // LIVE CONTROLS
                </span>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface uppercase">
                  Portfolio Content &amp; Feature Controls
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="brutal-btn px-4 py-2 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-lg uppercase"
                >
                  Reset Defaults
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  className="brutal-btn inline-flex items-center gap-2 px-5 py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline font-label text-label-lg uppercase"
                >
                  <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{saveLabel}</span>
                </button>
              </div>
            </div>

            {/* Feature Flags Row: Experience, Projects, Release Triage Game */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {/* Experience Toggle */}
              <div className="brutal-box p-5 bg-light-secondary-container border-2 border-light-outline flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 bg-light-primary text-light-on-primary font-label text-label-md uppercase">
                      FEATURE FLAG
                    </span>
                    <span
                      className={`px-2 py-0.5 border border-light-outline font-label text-label-md uppercase ${
                        cms.experienceEnabled
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-surface-container-lowest text-light-primary'
                      }`}
                    >
                      {cms.experienceEnabled ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-secondary-container uppercase">
                    Experience Section
                  </h2>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={cms.experienceEnabled}
                  onClick={() => {
                    const next = { ...cms, experienceEnabled: !cms.experienceEnabled };
                    setCms(next);
                    handleSave(true, next);
                  }}
                  className={`brutal-btn w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-light-outline font-label text-label-md uppercase ${
                    cms.experienceEnabled
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-light-surface-container-lowest text-light-primary'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{cms.experienceEnabled ? 'Experience ON' : 'Experience OFF'}</span>
                </button>
              </div>

              {/* Projects Toggle */}
              <div className="brutal-box p-5 bg-light-secondary-container border-2 border-light-outline flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 bg-light-primary text-light-on-primary font-label text-label-md uppercase">
                      FEATURE FLAG
                    </span>
                    <span
                      className={`px-2 py-0.5 border border-light-outline font-label text-label-md uppercase ${
                        cms.projectsEnabled
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-surface-container-lowest text-light-primary'
                      }`}
                    >
                      {cms.projectsEnabled ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-secondary-container uppercase">
                    Projects Section
                  </h2>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={cms.projectsEnabled}
                  onClick={() => {
                    const next = { ...cms, projectsEnabled: !cms.projectsEnabled };
                    setCms(next);
                    handleSave(true, next);
                  }}
                  className={`brutal-btn w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-light-outline font-label text-label-md uppercase ${
                    cms.projectsEnabled
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-light-surface-container-lowest text-light-primary'
                  }`}
                >
                  <FolderGit2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{cms.projectsEnabled ? 'Projects ON' : 'Projects OFF'}</span>
                </button>
              </div>

              {/* Game Toggle */}
              <div className="brutal-box p-5 bg-light-secondary-container border-2 border-light-outline flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 bg-light-primary text-light-on-primary font-label text-label-md uppercase">
                      FEATURE FLAG
                    </span>
                    <span
                      className={`px-2 py-0.5 border border-light-outline font-label text-label-md uppercase ${
                        cms.gameEnabled
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-surface-container-lowest text-light-primary'
                      }`}
                    >
                      {cms.gameEnabled ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-secondary-container uppercase">
                    Ship or Block? Game
                  </h2>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={cms.gameEnabled}
                  onClick={() => {
                    const next = { ...cms, gameEnabled: !cms.gameEnabled };
                    setCms(next);
                    handleSave(true, next);
                  }}
                  className={`brutal-btn w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-light-outline font-label text-label-md uppercase ${
                    cms.gameEnabled
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-light-surface-container-lowest text-light-primary'
                  }`}
                >
                  <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{cms.gameEnabled ? 'Game ON' : 'Game OFF'}</span>
                </button>
              </div>
            </div>

            {/* Editors Grid */}
            <div className="grid grid-cols-12 gap-gutter-md md:gap-gutter-lg items-stretch">
              {/* Hero Masthead Editor */}
              <div className="col-span-12 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <span className="self-start px-2 py-0.5 bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md uppercase">
                  HERO MASTHEAD
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="edit-headline" className="font-label text-label-md uppercase">
                      Display Name / Headline
                    </label>
                    <input
                      id="edit-headline"
                      type="text"
                      value={cms.headline}
                      onChange={(e) => setCms({ ...cms, headline: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="edit-kicker" className="font-label text-label-md uppercase">
                      Hero Kicker
                    </label>
                    <input
                      id="edit-kicker"
                      type="text"
                      value={cms.kicker}
                      onChange={(e) => setCms({ ...cms, kicker: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="edit-hero-badge" className="font-label text-label-md uppercase">
                      Hero Role Badge
                    </label>
                    <input
                      id="edit-hero-badge"
                      type="text"
                      value={cms.heroBadge}
                      onChange={(e) => setCms({ ...cms, heroBadge: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-label text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="edit-location-badge" className="font-label text-label-md uppercase">
                      Location Badge (Header)
                    </label>
                    <input
                      id="edit-location-badge"
                      type="text"
                      value={cms.locationBadge}
                      onChange={(e) => setCms({ ...cms, locationBadge: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-label text-body-md"
                    />
                  </div>
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="edit-subhead" className="font-label text-label-md uppercase">
                      Role Split Tagline &amp; Bio
                    </label>
                    <textarea
                      id="edit-subhead"
                      rows={2}
                      value={cms.subhead}
                      onChange={(e) => setCms({ ...cms, subhead: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                </div>
              </div>

              {/* Hero Ticker Bar Editor */}
              <div className="col-span-12 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md uppercase">
                    HERO TICKER BAR
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...cms, tickerItems: [...cms.tickerItems, 'NEW HIGHLIGHT'] };
                      setCms(next);
                      handleSave(true, next);
                    }}
                    className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-md uppercase"
                  >
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Add Ticker Item</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {cms.tickerItems.map((item, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <label className="font-label text-label-md uppercase">Item #{idx + 1}</label>
                        {cms.tickerItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = cms.tickerItems.filter((_, i) => i !== idx);
                              const next = { ...cms, tickerItems: updated };
                              setCms(next);
                              handleSave(true, next);
                            }}
                            className="font-label text-label-md text-light-error hover:underline uppercase"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const updated = cms.tickerItems.map((t, i) =>
                            i === idx ? e.target.value : t
                          );
                          setCms({ ...cms, tickerItems: updated });
                        }}
                        className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-label text-body-md uppercase"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* EXPERIENCE MANAGER */}
              <div className="col-span-12 md:col-span-6 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-light-primary-container text-light-on-primary-container border border-light-outline font-label text-label-md uppercase">
                    EXPERIENCE
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {cms.experiences.length} ITEMS
                  </span>
                </div>

                <form onSubmit={handleAddExperience} className="p-3.5 bg-light-surface-container-low border-2 border-light-outline flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Company Name"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Role Title"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Period (optional, e.g. 2025–PRESENT)"
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(e.target.value)}
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Details (one bullet per line)"
                    value={newDetails}
                    onChange={(e) => setNewDetails(e.target.value)}
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                  />
                  <button
                    type="submit"
                    className="brutal-btn self-start inline-flex items-center gap-1.5 px-4 py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline font-label text-label-md uppercase"
                  >
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Add Experience</span>
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {cms.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-3 bg-light-surface-container-low border-2 border-light-outline flex items-start justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {exp.companyName}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface-variant truncate">
                          {exp.roleTitle}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExperience(exp.id)}
                        className="font-label text-label-md text-light-error hover:underline uppercase shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* PROJECTS MANAGER */}
              <div className="col-span-12 md:col-span-6 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-light-primary text-light-on-primary font-label text-label-md uppercase">
                    PROJECTS
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = { ...cms, showProjectImage: !cms.showProjectImage };
                        setCms(next);
                        handleSave(true, next);
                      }}
                      className={`brutal-btn px-2.5 py-1 border-2 border-light-outline font-label text-label-md uppercase ${
                        cms.showProjectImage
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-surface-container-lowest text-light-primary'
                      }`}
                    >
                      {cms.showProjectImage ? 'Image: ON' : 'Image: OFF'}
                    </button>
                    <label
                      htmlFor="admin-project-img-upload"
                      className="brutal-btn inline-flex items-center gap-1 px-2.5 py-1 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-md uppercase cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Upload</span>
                    </label>
                    <input
                      id="admin-project-img-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleProjectImageUpload}
                    />
                  </div>
                </div>

                <form onSubmit={handleAddProject} className="p-3.5 bg-light-surface-container-low border-2 border-light-outline flex flex-col gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Project Name"
                    value={newProjName}
                    onChange={(e) => setNewProjName(e.target.value)}
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Project Description"
                    value={newProjDesc}
                    onChange={(e) => setNewProjDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                  />
                  <input
                    type="url"
                    placeholder="GitHub URL (https://github.com/...)"
                    value={newProjGithub}
                    onChange={(e) => setNewProjGithub(e.target.value)}
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                  />
                  <button
                    type="submit"
                    className="brutal-btn self-start inline-flex items-center gap-1.5 px-4 py-2 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-md uppercase"
                  >
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Add Project</span>
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {cms.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-3 bg-light-surface-container-low border-2 border-light-outline flex items-start justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {proj.projectName}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface-variant truncate">
                          {proj.githubUrl}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveProject(proj.id)}
                        className="font-label text-label-md text-light-error hover:underline uppercase shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Headshot & Visual Identity Control */}
              <div className="col-span-12 md:col-span-6 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border border-light-outline font-label text-label-md uppercase">
                    HERO PORTRAIT
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...cms, showHeadshot: !cms.showHeadshot };
                      setCms(next);
                      handleSave(true, next);
                    }}
                    className={`brutal-btn px-3 py-1 border-2 border-light-outline font-label text-label-md uppercase ${
                      cms.showHeadshot
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container-lowest text-light-primary'
                    }`}
                  >
                    {cms.showHeadshot ? 'Headshot: ON' : 'Headshot: OFF'}
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <img
                    src={cms.headshotUrl}
                    alt="Current portfolio headshot"
                    className="w-20 h-20 object-cover object-center border-2 border-light-outline grayscale contrast-125 shrink-0"
                  />
                  <div className="flex flex-col gap-2">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Brutalist monochrome framing keeps your portrait sharp without softening the layout.
                    </p>
                    <label
                      htmlFor="admin-headshot-upload"
                      className="brutal-btn self-start px-3 py-1.5 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-md uppercase cursor-pointer"
                    >
                      Upload New Photo
                    </label>
                    <input
                      id="admin-headshot-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleHeadshotUpload}
                    />
                  </div>
                </div>
              </div>

              {/* PPT Case Studies Manager */}
              <div className="col-span-12 md:col-span-6 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-light-primary-container text-light-on-primary-container border border-light-outline font-label text-label-md uppercase">
                    PPT CASE STUDIES
                  </span>
                  <label
                    htmlFor="admin-ppt-upload"
                    className="brutal-btn px-3 py-1 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-md uppercase cursor-pointer"
                  >
                    + Add Deck
                  </label>
                  <input
                    id="admin-ppt-upload"
                    type="file"
                    accept=".ppt,.pptx,.pdf"
                    multiple
                    className="hidden"
                    onChange={handleAddDecks}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  {cms.decks.map((deck) => (
                    <div
                      key={deck.id}
                      className="p-2.5 bg-light-surface-container-low border-2 border-light-outline flex items-center justify-between gap-2"
                    >
                      <span className="font-body text-body-md text-light-on-surface truncate">
                        {deck.title} ({deck.meta})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDeck(deck.id)}
                        className="font-label text-label-md text-light-error hover:underline uppercase shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Credentials & Links Editor */}
              <div className="col-span-12 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <span className="self-start px-2 py-0.5 bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md uppercase">
                  CONTACT &amp; FOOTER LINKS
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-email" className="font-label text-label-md uppercase">
                      Contact Email
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      value={cms.email}
                      onChange={(e) => setCms({ ...cms, email: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-phone" className="font-label text-label-md uppercase">
                      Phone Number
                    </label>
                    <input
                      id="edit-phone"
                      type="text"
                      value={cms.phone}
                      onChange={(e) => setCms({ ...cms, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-label text-body-md tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-github" className="font-label text-label-md uppercase">
                      GitHub URL
                    </label>
                    <input
                      id="edit-github"
                      type="url"
                      value={cms.githubUrl}
                      onChange={(e) => setCms({ ...cms, githubUrl: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-linkedin" className="font-label text-label-md uppercase">
                      LinkedIn URL
                    </label>
                    <input
                      id="edit-linkedin"
                      type="url"
                      value={cms.linkedinUrl}
                      onChange={(e) => setCms({ ...cms, linkedinUrl: e.target.value })}
                      className="w-full px-3 py-2 bg-light-surface-container-low border-2 border-light-outline font-body text-body-md"
                    />
                  </div>
                </div>
              </div>

              {/* Stack & Education Cards Editor */}
              <div className="col-span-12 brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2 py-0.5 bg-light-primary-container text-light-on-primary-container border border-light-outline font-label text-label-md uppercase">
                      STACK, SYSTEMS &amp; EDUCATION CARDS
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Use &quot;Label: Details&quot; on each line for structured subtext
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = cms.stackCards.length + 1;
                      const prefix = String(nextIdx).padStart(2, '0');
                      const newCard = {
                        id: `stack-${Date.now()}`,
                        kicker: `${prefix} // NEW SECTION`,
                        title: 'New Credential',
                        items: ['Category: Add details here'],
                      };
                      const next = { ...cms, stackCards: [...cms.stackCards, newCard] };
                      setCms(next);
                      handleSave(true, next);
                    }}
                    className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-md uppercase"
                  >
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Add Card</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {cms.stackCards.map((card, cardIdx) => (
                    <div
                      key={card.id}
                      className="p-4 bg-light-surface-container-low border-2 border-light-outline flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                          CARD #{cardIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = cms.stackCards.filter((c) => c.id !== card.id);
                            const next = { ...cms, stackCards: updated };
                            setCms(next);
                            handleSave(true, next);
                          }}
                          className="font-label text-label-md text-light-error hover:underline uppercase"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-label text-label-md uppercase">Kicker</label>
                        <input
                          type="text"
                          value={card.kicker}
                          onChange={(e) => {
                            const updated = cms.stackCards.map((c, i) =>
                              i === cardIdx ? { ...c, kicker: e.target.value } : c
                            );
                            setCms({ ...cms, stackCards: updated });
                          }}
                          className="w-full px-3 py-1.5 bg-light-surface-container-lowest border-2 border-light-outline font-label text-label-md"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-label text-label-md uppercase">Card Title</label>
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) => {
                            const updated = cms.stackCards.map((c, i) =>
                              i === cardIdx ? { ...c, title: e.target.value } : c
                            );
                            setCms({ ...cms, stackCards: updated });
                          }}
                          className="w-full px-3 py-1.5 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-label text-label-md uppercase">
                          Items (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={card.items.join('\n')}
                          onChange={(e) => {
                            const items = e.target.value.split('\n');
                            const updated = cms.stackCards.map((c, i) =>
                              i === cardIdx ? { ...c, items } : c
                            );
                            setCms({ ...cms, stackCards: updated });
                          }}
                          className="w-full px-3 py-1.5 bg-light-surface-container-lowest border-2 border-light-outline font-body text-body-md"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

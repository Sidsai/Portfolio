'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Code2,
  Copy,
  FolderOpen,
} from 'lucide-react';
import {
  DEFAULT_CMS_STATE,
  loadCmsState,
  sanitizeHref,
  sanitizeImageSrc,
  type PortfolioCmsState,
  type PresentationDeck,
} from '@/lib/cms';
import TriageGame from '@/components/TriageGame';
import DeckModal from '@/components/DeckModal';

const TECH_TAGS = ['NEXT.JS', 'TYPESCRIPT', 'PRISMA', 'PLAYWRIGHT', 'REST ASSURED'];

export default function PortfolioView() {
  const [cms, setCms] = useState<PortfolioCmsState>(DEFAULT_CMS_STATE);
  const [copied, setCopied] = useState(false);
  const [activeDeck, setActiveDeck] = useState<PresentationDeck | null>(null);

  useEffect(() => {
    setCms(loadCmsState());
  }, []);

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(cms.email).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const showDualTrack = cms.experienceEnabled || cms.projectsEnabled;
  const bothTracksEnabled = cms.experienceEnabled && cms.projectsEnabled;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Brutalist Top Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b-2 border-light-outline">
        <div className="max-w-6xl mx-auto px-page-margin-mobile md:px-page-margin py-3 md:py-3.5 flex items-center justify-between gap-3 md:gap-6">
          <div className="flex items-center gap-2 md:gap-3">
            <span
              role="status"
              aria-label="Available for Management and AI Engineering roles"
              className="inline-block w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-light-primary-container border-2 border-light-outline shrink-0"
            />
            <span className="font-title text-title-md text-light-primary uppercase tracking-tight">
              G. SAI SIDDHARTH
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 bg-light-primary-container text-light-on-primary-container border border-light-outline font-label text-label-md">
              BLR / IN
            </span>
          </div>

          <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
            {showDualTrack && (
              <a href="#dual-track" className="font-label text-label-lg text-light-on-surface hover:underline uppercase">
                {bothTracksEnabled ? 'Exp + Projects' : cms.experienceEnabled ? 'Experience' : 'Projects'}
              </a>
            )}
            {cms.gameEnabled && (
              <a href="#triage-game" className="font-label text-label-lg text-light-on-surface hover:underline uppercase">
                Triage Game
              </a>
            )}
            <a href="#case-studies" className="font-label text-label-lg text-light-on-surface hover:underline uppercase">
              PPT Decks
            </a>
            <a href="#stack" className="font-label text-label-lg text-light-on-surface hover:underline uppercase">
              Stack
            </a>
          </nav>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="brutal-btn inline-flex items-center justify-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline font-label text-label-md md:text-label-lg uppercase shrink-0"
          >
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{copied ? 'COPIED' : 'Copy Email'}</span>
            <span className="sm:hidden">{copied ? 'COPIED' : 'Email'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin-mobile md:px-page-margin py-section-mobile md:py-section flex flex-col gap-section-mobile md:gap-section">
        {/* Raw Brutalist Hero Masthead */}
        <section className="brutal-box bg-light-surface-container-lowest border-2 border-light-outline flex flex-col">
          <div className="p-5 md:p-8 border-b-2 border-light-outline grid grid-cols-12 gap-5 md:gap-8 items-center">
            <div
              className={
                cms.showHeadshot
                  ? 'col-span-12 md:col-span-8 flex flex-col gap-4'
                  : 'col-span-12 flex flex-col gap-4'
              }
            >
              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-light-primary-container text-light-on-primary-container font-label text-label-md uppercase">
                  APM + AI SYSTEMS
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                  {cms.kicker}
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary uppercase text-balance">
                {cms.headline}
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                {cms.subhead}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 md:gap-4 pt-1">
                <a
                  href="#case-studies"
                  className="brutal-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline font-label text-label-lg uppercase"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>View Case Studies</span>
                </a>

                <a
                  href={cms.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brutal-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-lg uppercase"
                >
                  <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>

            {cms.showHeadshot && sanitizeImageSrc(cms.headshotUrl) && (
              <div className="col-span-12 md:col-span-4 brutal-box bg-light-surface-container-low border-2 border-light-outline flex flex-col">
                <img
                  src={sanitizeImageSrc(cms.headshotUrl)}
                  alt="Portrait of G. Sai Siddharth"
                  className="w-full h-64 object-contain bg-light-surface-container-lowest grayscale contrast-125"
                />
                <div className="px-3 py-2 bg-light-inverse-surface text-light-inverse-on-surface border-t-2 border-light-outline flex items-center justify-between">
                  <span className="font-label text-label-md uppercase">SIDDHARTH // BLR</span>
                  <span className="font-label text-label-md uppercase">IMG_01</span>
                </div>
              </div>
            )}
          </div>

          {/* Brutalist Ticker Bar */}
          <div className="bg-light-inverse-surface text-light-inverse-on-surface px-5 md:px-8 py-2.5 md:py-3 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
            <div className="flex items-center gap-2">
              <span className="font-label text-label-md tabular-nums">{cms.leetcodeCount} LEETCODE</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-label text-label-md">APPLE INC. CHORUS QA</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-label text-label-md">GEMINI + COPILOT CERTS</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-label text-label-md">8 NEUROLOG TRACKS</span>
            </div>
          </div>
        </section>

        {/* Experience & Projects Split */}
        {showDualTrack && (
          <section
            id="dual-track"
            className={`grid grid-cols-1 ${
              bothTracksEnabled ? 'md:grid-cols-2' : ''
            } gap-gutter-md md:gap-gutter-lg items-stretch`}
          >
            {/* EXPERIENCE */}
            {cms.experienceEnabled && (
              <article className="brutal-box h-full bg-light-surface-container-lowest border-2 border-light-outline flex flex-col justify-between">
                <div className="p-5 md:p-6 flex flex-col gap-4 md:gap-5">
                  <header className="flex items-center justify-between gap-3 pb-3 md:pb-4 border-b-2 border-light-outline">
                    <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-light-primary-container text-light-on-primary-container border border-light-outline font-label text-label-md uppercase">
                      EXPERIENCE
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant shrink-0">
                      {cms.experiences.length} {cms.experiences.length === 1 ? 'ROLE' : 'ROLES'}
                    </span>
                  </header>

                  <div className="flex flex-col gap-4">
                    {cms.experiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="p-4 bg-light-surface-container-low border-2 border-light-outline flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col gap-0.5">
                            <h2 className="font-headline text-title-lg text-light-on-surface uppercase">
                              {exp.companyName}
                            </h2>
                            <span className="font-title text-title-md text-light-primary-container">
                              {exp.roleTitle}
                            </span>
                          </div>
                          {exp.period && (
                            <span className="px-2 py-0.5 bg-light-surface-container-lowest border border-light-outline font-label text-label-md text-light-on-surface-variant shrink-0">
                              {exp.period}
                            </span>
                          )}
                        </div>
                        <ul className="flex flex-col gap-1.5 pt-1">
                          {exp.details
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean)
                            .map((line, idx) => (
                              <li key={idx} className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant">
                                <BadgeCheck className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                                <span>{line}</span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                <footer className="px-5 md:px-6 py-3.5 md:py-4 bg-light-surface-container-low border-t-2 border-light-outline flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface">APM · PM · DELIVERY LEAD</span>
                  <span className="font-label text-label-md text-light-primary">SIGN-OFF OWNER</span>
                </footer>
              </article>
            )}

            {/* PROJECTS */}
            {cms.projectsEnabled && (
              <article className="brutal-box h-full bg-light-surface-container-lowest border-2 border-light-outline flex flex-col justify-between">
                <div className="p-5 md:p-6 flex flex-col gap-4 md:gap-5">
                  <header className="flex items-center justify-between gap-3 pb-3 md:pb-4 border-b-2 border-light-outline">
                    <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-light-primary text-light-on-primary font-label text-label-md uppercase">
                      PROJECTS
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant shrink-0">
                      {cms.projects.length} {cms.projects.length === 1 ? 'PROJECT' : 'PROJECTS'}
                    </span>
                  </header>

                  <div className="flex flex-col gap-4">
                    {cms.projects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        className="p-4 bg-light-surface-container-low border-2 border-light-outline flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-headline text-title-lg text-light-on-surface uppercase">
                            {proj.projectName}
                          </h2>
                          {proj.githubUrl && (
                            <a
                              href={sanitizeHref(proj.githubUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-light-surface-container-lowest border border-light-outline font-label text-label-md text-light-primary hover:underline uppercase shrink-0"
                            >
                              <span>GitHub</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        {idx === 0 &&
                          cms.showProjectImage &&
                          sanitizeImageSrc(cms.projectImageUrl) && (
                            <img
                              src={sanitizeImageSrc(cms.projectImageUrl)}
                              alt={`${proj.projectName} preview`}
                              className="w-full h-40 object-cover border-2 border-light-outline"
                            />
                          )}

                        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                          {proj.description}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {TECH_TAGS.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-light-surface-container-low border border-light-outline font-label text-label-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <footer className="px-5 md:px-6 py-3.5 md:py-4 bg-light-surface-container-low border-t-2 border-light-outline flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant truncate">
                    {cms.githubUrl.replace(/^https?:\/\//, '')}
                  </span>
                  <a
                    href={cms.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline uppercase shrink-0"
                  >
                    <span>Inspect Repo</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </footer>
              </article>
            )}
          </section>
        )}

        {/* Brutalist Micro-Game: Release Triage */}
        {cms.gameEnabled && <TriageGame />}

        {/* Balanced PPT Case Studies Section */}
        <section id="case-studies" className="flex flex-col gap-gutter-md md:gap-gutter-lg">
          <div className="flex items-end justify-between gap-4 pb-3 border-b-2 border-light-outline">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                CASE STUDIES // PRESENTATION ARCHIVE
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface uppercase">
                Presentation Decks
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span
                role="status"
                className="inline-flex items-center justify-center px-3 py-1 bg-light-surface-container-lowest border-2 border-light-outline font-label text-label-md tabular-nums"
              >
                {cms.decks.length} {cms.decks.length === 1 ? 'DECK' : 'DECKS'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch">
            {cms.decks.map((deck) => (
              <article
                key={deck.id}
                tabIndex={0}
                role="button"
                aria-label={`Open ${deck.title} viewer`}
                onClick={() => setActiveDeck(deck)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveDeck(deck);
                  }
                }}
                className="brutal-box h-full flex flex-col justify-between gap-4 p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline cursor-pointer hover:bg-light-surface-container-low transition-colors"
              >
                <div className="flex flex-col gap-3">
                  <span
                    className={`self-start px-2 py-0.5 font-label text-label-md uppercase ${
                      deck.variant === 'primary'
                        ? 'bg-light-primary-container text-light-on-primary-container border border-light-outline'
                        : 'bg-light-primary text-light-on-primary'
                    }`}
                  >
                    {deck.track}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">{deck.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {deck.description}
                  </p>
                </div>
                <footer className="pt-3 border-t-2 border-light-outline flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                    {deck.meta}
                  </span>
                  <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary uppercase">
                    <span>OPEN VIEWER</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </span>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* Stack & Credentials */}
        <section
          id="stack"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch"
        >
          {cms.stackCards.map((card) => (
            <div
              key={card.id}
              className="brutal-box h-full p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col gap-3"
            >
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                {card.kicker}
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface">{card.title}</h3>
              <ul className="flex flex-col gap-2.5 pt-1">
                {card.items
                  .map((l) => l.trim())
                  .filter(Boolean)
                  .map((line, i) => {
                  const colonIdx = line.indexOf(':');
                  const hasLabel = colonIdx > 0 && colonIdx < 24;
                  const label = hasLabel ? line.slice(0, colonIdx).trim() : null;
                  const value = hasLabel ? line.slice(colonIdx + 1).trim() : line;
                  return (
                    <li
                      key={i}
                      className="p-2.5 bg-light-surface-container-low border border-light-outline flex flex-col gap-0.5"
                    >
                      {label && (
                        <span className="font-label text-label-md text-light-primary-container uppercase">
                          {label}
                        </span>
                      )}
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        {value}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      </main>

      {/* Brutalist Footer */}
      <footer className="border-t-2 border-light-outline bg-light-inverse-surface text-light-inverse-on-surface">
        <div className="max-w-6xl mx-auto px-page-margin-mobile md:px-page-margin py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="font-title text-title-md uppercase whitespace-nowrap shrink-0">
              G. SAI SIDDHARTH
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-label-md">
              <span className="whitespace-nowrap">{cms.email}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">+91 8874961990</span>
            </div>
          </div>
          <div className="flex items-center gap-6 shrink-0">
            <a
              href="https://linkedin.com/in/g-saisiddharth-aa771b240"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-lg hover:underline uppercase"
            >
              LinkedIn
            </a>
            <a
              href={sanitizeHref(cms.githubUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-lg hover:underline uppercase"
            >
              GitHub
            </a>
            <Link
              href="/admin"
              className="font-label text-label-lg hover:underline uppercase text-light-inverse-primary"
            >
              Admin
            </Link>
          </div>
        </div>
      </footer>

      <DeckModal deck={activeDeck} onClose={() => setActiveDeck(null)} />
    </div>
  );
}

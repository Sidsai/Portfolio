'use client';

import { useCallback, useEffect, useState } from 'react';
import { Ban, Rocket, RotateCcw } from 'lucide-react';

interface TriageTicket {
  tag: string;
  title: string;
  detail: string;
  answer: 'ship' | 'block';
  why: string;
}

const TRIAGE_TICKETS: TriageTicket[] = [
  {
    tag: 'AUTH · PR #412',
    title: 'JWT cookie missing HttpOnly flag on /api/session',
    detail: 'Unit tests pass, but client-side scripts can read the auth token via document.cookie.',
    answer: 'block',
    why: 'Blocked: Exposing JWTs to JS creates an XSS token-theft vector.',
  },
  {
    tag: 'E2E · NEUROLOG',
    title: 'Playwright suite green across all 8 habit tracks',
    detail: 'Isolated SQLite seed, bcrypt login, and Recharts 30-day trend verified in CI.',
    answer: 'ship',
    why: 'Shipped: Full-stack auth and isolated DB assertions passed cleanly.',
  },
  {
    tag: 'CHORUS · ACCESS',
    title: 'Revoked collaborator still sees cached doc diff',
    detail: 'Rest Assured check caught stale read access for 45s after permission removal.',
    answer: 'block',
    why: 'Blocked: Access-control revocation must invalidate reads immediately.',
  },
  {
    tag: 'AI PIPELINE · GEMINI',
    title: 'Structured JSON output validated at 180ms p95',
    detail: 'Schema guardrails + fallback retry verified against 200 synthetic edge prompts.',
    answer: 'ship',
    why: 'Shipped: Deterministic schema validation and latency budget both met.',
  },
  {
    tag: 'PRISMA · MIGRATION',
    title: 'Destructive column drop without backup step',
    detail: 'Schema diff drops legacy streak_count column directly in prod migration.',
    answer: 'block',
    why: 'Blocked: Requires two-step expand-and-contract migration to protect data.',
  },
  {
    tag: 'RELEASE · SIGN-OFF',
    title: 'Zero P1/P2 defects open; rollback script tested',
    detail: 'All API regression checks and stakeholder sign-off notes attached to release.',
    answer: 'ship',
    why: 'Shipped: Clean regression gate and verified rollback readiness.',
  },
];

export default function TriageGame() {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isDone = idx >= TRIAGE_TICKETS.length;
  const current = TRIAGE_TICKETS[idx];

  const handleAnswer = useCallback(
    (choice: 'ship' | 'block') => {
      if (locked || isDone) return;
      setLocked(true);
      const ticket = TRIAGE_TICKETS[idx];
      const correct = choice === ticket.answer;
      if (correct) setScore((s) => s + 1);
      setFeedback(`${correct ? 'CORRECT.' : 'MISSED.'} ${ticket.why}`);

      setTimeout(() => {
        setFeedback(null);
        setIdx((i) => i + 1);
        setLocked(false);
      }, 1050);
    },
    [idx, isDone, locked]
  );

  const handleReset = useCallback(() => {
    setIdx(0);
    setScore(0);
    setLocked(false);
    setFeedback(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 's' || e.key === 'S') handleAnswer('ship');
      if (e.key === 'b' || e.key === 'B') handleAnswer('block');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAnswer]);

  return (
    <section
      id="triage-game"
      className="brutal-box p-5 md:p-6 bg-light-primary-container border-2 border-light-outline grid grid-cols-12 gap-gutter-md md:gap-gutter-lg items-center"
    >
      <div className="col-span-12 md:col-span-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-light-primary text-light-on-primary font-label text-label-md uppercase">
            INTERACTIVE GAME
          </span>
          <span className="hidden md:inline font-label text-label-md text-light-on-primary-container uppercase">
            KEYS: S / B
          </span>
        </div>
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-primary-container uppercase">
          SHIP OR BLOCK?
        </h2>
        <p className="font-body text-body-md text-light-on-primary-container text-pretty">
          Where management judgment meets technical rigor. Triage 6 incoming PRs, auth checks, and AI pipeline gates.
        </p>
        <div className="flex items-center gap-4 md:gap-6 pt-1">
          <div className="px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col">
            <span className="font-label text-label-md text-light-on-surface-variant">SCORE</span>
            <span className="font-title text-title-lg text-light-primary tabular-nums">
              {score} / {TRIAGE_TICKETS.length}
            </span>
          </div>
          <div className="px-3 py-2 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col">
            <span className="font-label text-label-md text-light-on-surface-variant">TICKET</span>
            <span className="font-title text-title-lg text-light-primary tabular-nums">
              {isDone ? 'DONE' : `${idx + 1} of ${TRIAGE_TICKETS.length}`}
            </span>
          </div>
        </div>
      </div>

      <div className="col-span-12 md:col-span-7">
        <div
          key={isDone ? 'done' : idx}
          className="ticket-enter brutal-box p-5 md:p-6 bg-light-surface-container-lowest border-2 border-light-outline flex flex-col justify-between gap-4"
        >
          {isDone ? (
            <>
              <div className="flex flex-col gap-2">
                <span className="self-start px-2 py-0.5 bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md">
                  SPRINT SUMMARY
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  {score >= 5 ? `Principal Release Lead — ${score}/6` : `Release Reviewer — ${score}/6`}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {score >= 5
                    ? 'Sharp instincts. Caught the auth & schema traps while shipping clean builds.'
                    : 'Good run. Ready for another sprint?'}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-light-outline">
                <button
                  type="button"
                  onClick={handleReset}
                  className="brutal-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-lg uppercase"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Replay Sprint</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <span className="self-start px-2 py-0.5 bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md">
                  {current.tag}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">{current.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{current.detail}</p>
              </div>

              {feedback && (
                <div className="px-3.5 py-2.5 bg-light-surface-container-low border-2 border-light-outline">
                  <span className="font-body text-body-md text-light-on-surface font-medium">{feedback}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-light-outline">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => handleAnswer('block')}
                    className="brutal-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-light-surface-container-lowest text-light-error border-2 border-light-outline font-label text-label-lg uppercase hover:bg-light-error-container disabled:opacity-60"
                  >
                    <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Block (B)</span>
                  </button>
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => handleAnswer('ship')}
                    className="brutal-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-lg uppercase disabled:opacity-60"
                  >
                    <Rocket className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ship (S)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="font-label text-label-md text-light-on-surface hover:underline uppercase"
                >
                  Reset
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

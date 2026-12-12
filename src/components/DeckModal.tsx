'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import type { PresentationDeck } from '@/lib/cms';
import { getDeckFile } from '@/lib/deckStorage';

interface DeckModalProps {
  deck: PresentationDeck | null;
  onClose: () => void;
}

export default function DeckModal({ deck, onClose }: DeckModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string | null>(null);

  useEffect(() => {
    setSlideIdx(0);
    setFileUrl(null);
    setFileName(null);
    setFileType(null);

    if (!deck) return;

    let active = true;
    let objectUrl: string | null = null;

    getDeckFile(deck.id).then((stored) => {
      if (!active || !stored) return;
      objectUrl = URL.createObjectURL(stored.blob);
      setFileUrl(objectUrl);
      setFileName(stored.name);
      setFileType(stored.type);
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [deck]);

  const slides = deck?.slides ?? [];
  const totalSlides = slides.length;
  const currentSlide = slides[slideIdx] ?? null;

  useEffect(() => {
    if (!deck) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (totalSlides > 1) {
        if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(totalSlides - 1, i + 1));
        if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deck, onClose, totalSlides]);

  if (!deck) return null;

  const isPdf =
    Boolean(fileUrl) &&
    (fileType === 'application/pdf' || (fileName ?? deck.fileName ?? '').toLowerCase().endsWith('.pdf'));

  const handleDownload = () => {
    if (fileUrl) {
      const a = document.createElement('a');
      a.href = fileUrl;
      a.download = fileName ?? deck.fileName ?? `${deck.title}.pptx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    // Fallback for built-in sample decks without an uploaded binary
    const lines = [
      `# ${deck.title}`,
      `${deck.track} | ${deck.meta}`,
      '',
      deck.description,
      '',
      ...(slides.length > 0
        ? slides.flatMap((s) => [`## Slide ${s.slideNumber}: ${s.title}`, ...s.lines.map((l) => `- ${l}`), ''])
        : deck.highlights.map((h, i) => `${i + 1}. ${h}`)),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deck.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-deck-title"
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="brutal-box max-w-3xl w-full max-h-[92vh] bg-light-surface-container-lowest border-2 border-light-outline flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-5 py-3.5 bg-light-primary-container text-light-on-primary-container border-b-2 border-light-outline flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-label text-label-md uppercase truncate">{deck.track}</span>
            {deck.fileName && (
              <span className="hidden sm:inline font-label text-label-md opacity-85 truncate">
                // {deck.fileName}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deck preview"
            className="brutal-btn px-2.5 py-1 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-md uppercase shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 md:p-6 flex flex-col gap-4 overflow-y-auto">
          <div className="flex flex-col gap-1">
            <h3 id="modal-deck-title" className="font-headline text-headline-md text-light-on-surface uppercase">
              {deck.title}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">{deck.description}</p>
          </div>

          {/* PPTX / PDF View Window */}
          <div className="border-2 border-light-outline bg-light-surface-container-low flex flex-col">
            <div className="px-3.5 py-2 bg-light-inverse-surface text-light-inverse-on-surface border-b-2 border-light-outline flex items-center justify-between gap-2">
              <span className="font-label text-label-md uppercase">
                {isPdf ? 'PDF VIEW WINDOW' : 'PPTX SLIDE VIEW WINDOW'}
              </span>
              {!isPdf && totalSlides > 0 && (
                <span className="font-label text-label-md tabular-nums uppercase">
                  SLIDE {slideIdx + 1} / {totalSlides}
                </span>
              )}
            </div>

            {isPdf && fileUrl ? (
              <iframe
                src={fileUrl}
                title={deck.title}
                className="w-full h-[380px] md:h-[440px] bg-white"
              />
            ) : currentSlide ? (
              <div className="p-5 md:p-7 min-h-[260px] md:min-h-[300px] bg-light-surface-container-lowest flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-light-outline">
                    <span className="px-2 py-0.5 bg-light-primary-container text-light-on-primary-container font-label text-label-md uppercase">
                      SLIDE 0{currentSlide.slideNumber}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                      {deck.title}
                    </span>
                  </div>
                  <h4 className="font-headline text-headline-md text-light-primary">
                    {currentSlide.title}
                  </h4>
                  {currentSlide.lines.length > 0 ? (
                    <ul className="flex flex-col gap-2 pt-1">
                      {currentSlide.lines.map((line, i) => (
                        <li key={i} className="flex items-start gap-2.5 font-body text-body-md text-light-on-surface">
                          <span className="font-label text-label-md text-light-primary-container mt-0.5 shrink-0">
                            ▪
                          </span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-body text-body-md text-light-on-surface-variant italic">
                      Visual / title slide (no additional body text extracted).
                    </p>
                  )}
                </div>

                {totalSlides > 1 && (
                  <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-light-outline">
                    <button
                      type="button"
                      disabled={slideIdx === 0}
                      onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                      className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 bg-light-surface-container-lowest text-light-primary border-2 border-light-outline font-label text-label-md uppercase disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Prev</span>
                    </button>

                    <div className="flex items-center gap-1.5 overflow-x-auto max-w-[200px] sm:max-w-xs">
                      {slides.map((s, i) => (
                        <button
                          key={s.slideNumber}
                          type="button"
                          onClick={() => setSlideIdx(i)}
                          aria-label={`Go to slide ${i + 1}`}
                          className={`px-2 py-0.5 border border-light-outline font-label text-label-md tabular-nums ${
                            i === slideIdx
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container-low text-light-on-surface'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={slideIdx >= totalSlides - 1}
                      onClick={() => setSlideIdx((i) => Math.min(totalSlides - 1, i + 1))}
                      className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-md uppercase disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 min-h-[200px] bg-light-surface-container-lowest flex flex-col items-center justify-center gap-3 text-center">
                <FileText className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                  Slide preview is unavailable for this file format. Use the Download button below to open the original presentation locally.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer with Download + Close */}
        <div className="px-5 md:px-6 py-3.5 bg-light-surface-container-low border-t-2 border-light-outline flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="font-label text-label-md text-light-on-surface-variant uppercase">
            {deck.meta} · {deck.status}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="brutal-btn inline-flex items-center gap-2 px-4 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline font-label text-label-md uppercase"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{fileUrl ? 'Download File' : 'Download Summary'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="brutal-btn px-4 py-1.5 bg-light-primary text-light-on-primary border-2 border-light-outline font-label text-label-md uppercase"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

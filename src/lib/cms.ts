import type { ParsedSlide } from './pptxParser';

export const CMS_STORAGE_KEY = 'siddharth_portfolio_cms_v1';

export interface ExperienceItem {
  id: string;
  companyName: string;
  roleTitle: string;
  period: string;
  details: string;
}

export interface ProjectItem {
  id: string;
  projectName: string;
  description: string;
  githubUrl: string;
}

export interface StackCardItem {
  id: string;
  kicker: string;
  title: string;
  items: string[];
}

export interface PresentationDeck {
  id: string;
  track: string;
  variant: 'primary' | 'dark';
  title: string;
  description: string;
  meta: string;
  status: string;
  highlights: string[];
  fileName?: string;
  fileType?: string;
  slides?: ParsedSlide[];
}

export interface PortfolioCmsState {
  gameEnabled: boolean;
  experienceEnabled: boolean;
  projectsEnabled: boolean;
  showHeadshot: boolean;
  showProjectImage: boolean;
  headshotUrl: string;
  projectImageUrl: string;
  headline: string;
  heroBadge: string;
  locationBadge: string;
  kicker: string;
  subhead: string;
  tickerItems: string[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  stackCards: StackCardItem[];
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  decks: PresentationDeck[];
}

export const DEFAULT_CMS_STATE: PortfolioCmsState = {
  gameEnabled: true,
  experienceEnabled: true,
  projectsEnabled: true,
  showHeadshot: true,
  showProjectImage: false,
  headshotUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrASlrPZOairwDU2MiQxOo4CABLbmsTm8UTW0NdHG6CBOzQx8QEkt3h-hTVuOkOL8_uihyEC_sAXNeW1AIm-Zp4hYlyDYN4o3Y9W0jyAUT_ZtYSXgDKXCb0IA-WnxIqwF4QlW2q-j0Ixoga3s_HQb9tQO0ohVrRlWWzOpOsjZ9JOicK3NY3y6_iT721ElbRHjlvdAi3dpkFERP3gW1YX6AP4Y38iEbwvSGfemdzjtp9OlQNcN4INgEnh0HI',
  projectImageUrl: '',
  headline: 'G. SAI SIDDHARTH',
  heroBadge: 'APM + AI SYSTEMS',
  locationBadge: 'BLR / IN',
  kicker: 'SHIPPING CODE. LEADING RELEASES.',
  subhead:
    '50% Product & Delivery Management, 50% AI & Backend Engineering. Building full-stack TypeScript systems and automated API pipelines while owning defect triage, PR governance, and release sign-off for Apple Inc.’s Chorus platform at Wipro.',
  tickerItems: [
    '244 LEETCODE',
    'APPLE INC. CHORUS QA',
    'GEMINI + COPILOT CERTS',
    '8 NEUROLOG TRACKS',
  ],
  experiences: [
    {
      id: 'exp-wipro-apple',
      companyName: 'Wipro Limited · Client: Apple Inc.',
      roleTitle: 'QA Engineer & Release Sign-Off Owner',
      period: '2025–PRESENT',
      details:
        'Own pull-request validation, defect prioritization, fix verification, and final regression sign-off for Chorus.\nPartner with developers on document creation, real-time collaboration, and access-control workflows.\nTranslate ambiguous workflow failures into actionable root-cause specs for engineering sprints.',
    },
    {
      id: 'exp-saadruso',
      companyName: 'Saadruso',
      roleTitle: 'Golang Engineering Intern',
      period: 'INTERNSHIP',
      details:
        'Built backend services and API integrations in Go while collaborating on production sprint deliverables.',
    },
  ],
  projects: [
    {
      id: 'proj-neurolog',
      projectName: 'NeuroLog — Full-Stack Systems',
      description:
        'Independent TypeScript, Prisma, and SQLite app tracking 8 neuroplasticity categories. Engineered bcrypt password hashing, signed JWT cookie auth, automated Prisma migrations, isolated test DBs, Vitest + Playwright E2E suites, and Recharts 30-day effort analytics.',
      githubUrl: 'https://github.com/Sidsai/NeuroLog',
    },
  ],
  stackCards: [
    {
      id: 'stack-ai',
      kicker: '01 // AI & CERTS',
      title: 'AI Engineering',
      items: [
        'Tools: Codex, Claude Code, Antigravity',
        'Certs: GitHub Copilot, Gemini Enterprise, Build with Gemini',
      ],
    },
    {
      id: 'stack-systems',
      kicker: '02 // BACKEND & QA',
      title: 'Core Systems',
      items: [
        'Languages: Java, TypeScript, Python 3',
        'Frameworks & DB: Next.js, Prisma ORM, MySQL, SQLite',
        'Testing: Rest Assured, Playwright, Vitest, BDD Cucumber',
      ],
    },
    {
      id: 'stack-edu',
      kicker: '03 // EDUCATION',
      title: 'B.Tech CSE',
      items: [
        'Degree: Chandigarh Group of Colleges (2020–2024 · 7.65 GPA)',
        'Internship: Golang Intern at Saadruso',
        'Languages: English, Hindi, Telugu',
      ],
    },
  ],
  email: 'sid78002@gmail.com',
  phone: '+91 8874961990',
  githubUrl: 'https://github.com/Sidsai/NeuroLog',
  linkedinUrl: 'https://linkedin.com/in/g-saisiddharth-aa771b240',
  decks: [
    {
      id: 'deck-chorus',
      track: 'EXPERIENCE DECK',
      variant: 'primary',
      title: 'Chorus Access-Control & Release Triage',
      description: 'Product trade-offs, stakeholder handoff protocols, and regression sign-off metrics.',
      meta: '3 SLIDES · .PPTX',
      status: 'PUBLISHED',
      highlights: [
        'Release Sign-Off Gates: Zero P1/P2 defects open with verified rollback scripts.',
        'Access-Control Matrix: Real-time collaboration permission boundaries and revocation checks.',
        'Stakeholder Handoff: Translating ambiguous workflow failures into sprint-ready root-cause specs.',
      ],
      slides: [
        {
          slideNumber: 1,
          title: 'Chorus Access-Control & Release Triage',
          lines: [
            'Wipro Limited · Client: Apple Inc.',
            'Owning PR governance, defect triage, and regression sign-off for enterprise collaboration.',
          ],
        },
        {
          slideNumber: 2,
          title: 'Release Sign-Off Gates',
          lines: [
            'Zero P1/P2 defects open prior to release cut.',
            'Automated Rest Assured + API regression checks.',
            'Verified rollback scripts & stakeholder sign-off notes.',
          ],
        },
        {
          slideNumber: 3,
          title: 'Access-Control & Collaboration Boundaries',
          lines: [
            'Immediate read/write invalidation on permission revocation.',
            'Real-time document creation & multi-user conflict checks.',
            'Root-cause sprint specs for ambiguous workflow failures.',
          ],
        },
      ],
    },
    {
      id: 'deck-ai-qa',
      track: 'PROJECTS DECK',
      variant: 'dark',
      title: 'AI-Assisted Dev & Automated QA',
      description: 'Codex, Claude Code, and Gemini workflows paired with Playwright E2E test gates.',
      meta: '3 SLIDES · .PPTX',
      status: 'PUBLISHED',
      highlights: [
        'Deterministic AI Pipelines: Structured JSON outputs with schema guardrails and fallback retries.',
        'Isolated E2E Suites: Playwright + Vitest with isolated SQLite seed databases per test run.',
        'API Contract Verification: Rest Assured regression gates catching stale auth & cache states.',
      ],
      slides: [
        {
          slideNumber: 1,
          title: 'AI-Assisted Dev & Automated QA',
          lines: [
            'Codex, Claude Code, and Gemini workflows paired with deterministic test gates.',
            'Built for full-stack TypeScript & Next.js systems.',
          ],
        },
        {
          slideNumber: 2,
          title: 'NeuroLog Architecture & Auth',
          lines: [
            'Next.js + TypeScript + Prisma ORM + SQLite.',
            'bcrypt password hashing & HttpOnly signed JWT cookie sessions.',
            'Recharts 30-day effort analytics across 8 habit tracks.',
          ],
        },
        {
          slideNumber: 3,
          title: 'Isolated E2E & Contract Gates',
          lines: [
            'Vitest unit tests + Playwright E2E suites.',
            'Isolated SQLite test databases per CI run.',
            'Schema guardrails + fallback retries at 180ms p95.',
          ],
        },
      ],
    },
  ],
};

export function loadCmsState(): PortfolioCmsState {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_CMS_STATE);
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CMS_STATE);
    const parsed = JSON.parse(raw) as Partial<PortfolioCmsState>;
    return {
      ...structuredClone(DEFAULT_CMS_STATE),
      ...parsed,
      tickerItems: Array.isArray(parsed.tickerItems)
        ? parsed.tickerItems
        : structuredClone(DEFAULT_CMS_STATE.tickerItems),
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences
        : structuredClone(DEFAULT_CMS_STATE.experiences),
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : structuredClone(DEFAULT_CMS_STATE.projects),
      stackCards: Array.isArray(parsed.stackCards)
        ? parsed.stackCards
        : structuredClone(DEFAULT_CMS_STATE.stackCards),
      decks: Array.isArray(parsed.decks)
        ? parsed.decks
        : structuredClone(DEFAULT_CMS_STATE.decks),
    };
  } catch {
    return structuredClone(DEFAULT_CMS_STATE);
  }
}

export function saveCmsState(state: PortfolioCmsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function sanitizeHref(url: string | undefined, fallback = '#'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return fallback;
}

export function sanitizeImageSrc(src: string | undefined): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return '';
}

export function clearCmsState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CMS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

import type {
  Certification,
  CertificationTrack,
  EnquiryType,
  FilterKey,
  Profile,
  Settings,
  ShowcaseProject,
  TimelineKey,
} from '@/types';

/**
 * Demo content ships so the showcase reads as a real product on first paint.
 * Every row is flagged `isSample` and can be edited or removed from the UI.
 */
export const sampleProjects: ShowcaseProject[] = [
  {
    id: 'sample-pitacua',
    title: 'Pitacua Laundry',
    category: 'Webs',
    summary: 'On-demand pickup scheduling, live order tracking and subscription billing.',
    description:
      'End-to-end on-demand laundry pickup, live courier route tracking, and recurring subscription billing built for effortless mobile and desktop booking.',
    url: 'https://pitacua-laundry.example.app',
    thumbnail: '/images/pitacua-laundry.jpg',
    tags: ['Next.js', 'Tailwind CSS', 'Stripe', 'Figma'],
    isSample: true,
    userId: null,
    createdAt: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'sample-nero',
    title: 'Nero Interio',
    category: 'Webs',
    summary: 'Architectural interior studio portfolio with editorial spatial galleries.',
    description:
      'Bespoke architectural interior design studio showcase featuring spatial room galleries, material moodboards, and private consultation scheduling.',
    url: 'https://nero-interio.example.app',
    thumbnail: '/images/nero-interio.jpg',
    tags: ['React', 'GSAP', 'Headless CMS', 'Figma'],
    isSample: true,
    userId: null,
    createdAt: '2025-11-28T09:00:00.000Z',
  },
  {
    id: 'sample-app',
    title: 'Service Pro App',
    category: 'APP',
    summary: 'Cross-platform crew app for job scheduling, proof-of-service and payouts.',
    description:
      'Field-operations companion app with offline job queues, camera proof-of-service capture, and payout reconciliation for hourly and route-based crews.',
    url: 'https://service-pro-app.example.app',
    thumbnail: '/images/gsplay-app.jpg',
    tags: ['React Native', 'TypeScript', 'Expo', 'Motion'],
    isSample: true,
    userId: null,
    createdAt: '2025-10-06T09:00:00.000Z',
  },
  {
    id: 'sample-figma',
    title: 'GritCo Design System',
    category: 'Figma Prototypes',
    summary: 'Token-driven component library and interactive Figma prototype kit.',
    description:
      'Comprehensive multi-product design system in Figma and Tailwind with contrast-verified tokens, interactive states, and accessible component kits.',
    url: 'https://figma.com/design/gritco-design-system',
    thumbnail: '/images/figma-design-system.jpg',
    tags: ['Figma Variables', 'Tokens Studio', 'Tailwind CSS'],
    isSample: true,
    userId: null,
    createdAt: '2026-02-02T09:00:00.000Z',
  },
];

export const sampleCertifications: Certification[] = [
  {
    id: 'sample-cert-ux',
    title: 'Google UX Design Professional',
    issuer: 'Google / Coursera',
    credentialId: 'GUX-89412',
    track: 'UX & Research',
    issuedOn: '2025-10',
    verifyUrl: 'https://coursera.org/verify',
    summary:
      'End-to-end UX research, information architecture, wireframing, and interactive Figma prototyping.',
    attachment: null,
    isSample: true,
    createdAt: '2025-10-20T09:00:00.000Z',
  },
  {
    id: 'sample-cert-react',
    title: 'Meta Front-End Developer',
    issuer: 'Meta / Coursera',
    credentialId: 'MFE-44109',
    track: 'Frontend & React',
    issuedOn: '2025-06',
    verifyUrl: 'https://coursera.org/verify',
    summary:
      'Advanced React architecture, accessible semantic HTML, responsive CSS systems, and state management.',
    attachment: null,
    isSample: true,
    createdAt: '2025-06-18T09:00:00.000Z',
  },
  {
    id: 'sample-cert-figma',
    title: 'Figma Design Systems Specialist',
    issuer: 'Figma Academy',
    credentialId: 'FDS-20981',
    track: 'Design Systems',
    issuedOn: '2026-01',
    verifyUrl: 'https://figma.com',
    summary:
      'Multi-brand variable token pipelines, component kit governance, and automated design-to-code handoff.',
    attachment: null,
    isSample: true,
    createdAt: '2026-01-22T09:00:00.000Z',
  },
  {
    id: 'sample-cert-next',
    title: 'Next.js App Router & Performance',
    issuer: 'Vercel / Frontend Masters',
    credentialId: 'NXR-77315',
    track: 'Frontend & React',
    issuedOn: '2025-11',
    verifyUrl: 'https://nextjs.org/learn',
    summary:
      'Server components, streaming SSR, edge caching, and Core Web Vitals optimization for production apps.',
    attachment: null,
    isSample: true,
    createdAt: '2025-11-11T09:00:00.000Z',
  },
  {
    id: 'sample-cert-a11y',
    title: 'WCAG Accessibility & Inclusive UI',
    issuer: 'W3C / edX',
    credentialId: 'W3C-55820',
    track: 'Design Systems',
    issuedOn: '2025-08',
    verifyUrl: 'https://edx.org',
    summary:
      'Keyboard navigation patterns, ARIA semantics, contrast-compliant dark themes, and screen-reader audits.',
    attachment: null,
    isSample: true,
    createdAt: '2025-08-04T09:00:00.000Z',
  },
  {
    id: 'sample-cert-cloud',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    credentialId: 'AWS-31904',
    track: 'Cloud & Product',
    issuedOn: '2025-03',
    verifyUrl: 'https://aws.amazon.com/verification',
    summary:
      'Cloud deployment foundations, CDN asset delivery, serverless APIs, and production security practices.',
    attachment: null,
    isSample: true,
    createdAt: '2025-03-15T09:00:00.000Z',
  },
];

export const defaultProfile: Profile = {
  name: "G'splay",
  initials: "G'",
  role: 'Product Designer & Design Engineer',
  bio: "Crafting cinematic web applications, interactive Figma prototypes and scalable GritCo Blue design systems for ambitious product teams and founders. I work end-to-end: research and flows in Figma, production TypeScript on React, deployed on Vercel.",
  location: 'Remote · WAT',
  availability: 'Open for Q1 collaborations',
  links: [
    { id: 'link-github', label: 'GitHub', url: '' },
    { id: 'link-linkedin', label: 'LinkedIn', url: '' },
    { id: 'link-figma', label: 'Figma', url: '' },
    { id: 'link-email', label: 'Email', url: '' },
  ],
};

export const defaultSettings: Settings = {
  availabilityBadge: true,
  ambientGlow: true,
  featuredProjectId: 'sample-pitacua',
};

export const PROJECT_CATEGORIES: ShowcaseProject['category'][] = [
  'Webs',
  'APP',
  'Figma Prototypes',
];

export const CERT_TRACKS: CertificationTrack[] = [
  'Design Systems',
  'Frontend & React',
  'UX & Research',
  'Cloud & Product',
  'Other',
];

export const ENQUIRY_TYPES: EnquiryType[] = [
  'Job Enquiry',
  'Dev Collaboration',
  'UI/UX Design',
  'Figma Prototype',
];

export const TIMELINES: { value: TimelineKey; label: string }[] = [
  { value: 'Immediate', label: 'Immediate (1–2 weeks)' },
  { value: 'This month', label: 'This month (2–4 weeks)' },
  { value: 'Flexible', label: 'Flexible / ongoing' },
];

export const CATEGORY_TILES: { key: FilterKey; label: string; icon: string }[] = [
  { key: 'All', label: 'All', icon: 'grid' },
  { key: 'Services', label: 'Services', icon: 'services' },
  { key: 'Webs', label: 'Webs', icon: 'web' },
  { key: 'APP', label: 'APP', icon: 'app' },
  { key: 'Figma Prototypes', label: 'Figma Prototypes', icon: 'layers' },
  { key: 'Certifications', label: 'Certifications', icon: 'award' },
];

export const SERVICE_TRACKS = [
  {
    key: 'Dev Collaboration' as EnquiryType,
    title: 'Dev Collaboration',
    eyebrow: 'Design Engineering & UI Systems',
    icon: 'code',
    engagement: 'Sprint or retainer',
    blurb:
      'Embed with your product and engineering squad to craft Figma component kits, token pipelines and production React or Next.js interfaces.',
    bullets: [
      'Figma Variables synced to the Tailwind config',
      'Interactive prototypes with motion specs',
      'Accessible component kits (WCAG AA)',
    ],
  },
  {
    key: 'Job Enquiry' as EnquiryType,
    title: 'Job Enquiries',
    eyebrow: 'Full-Stack Web & Product Builds',
    icon: 'rocket',
    engagement: 'Fixed scope / MVP',
    blurb:
      'Turnkey delivery for founders and non-technical clients — from wireframes and brand UI to a live deployed web application.',
    bullets: [
      'Marketing, portfolio and booking sites',
      'SaaS dashboards and admin portals',
      'Stripe payments and CMS integration',
    ],
  },
  {
    key: 'UI/UX Design' as EnquiryType,
    title: 'Skills & Stack',
    eyebrow: 'Core Design & Engineering Toolkit',
    icon: 'terminal',
    engagement: 'Design + code',
    blurb:
      'One operator bridging visual craft and production engineering, tuned for speed, clarity and maintainability.',
    bullets: [
      'Figma flows, wireframes and hi-fi UI',
      'TypeScript, React, Next.js, Tailwind',
      'Node, Postgres/Supabase, Vercel',
    ],
  },
] as const;

export const SKILL_GROUPS = [
  { label: 'Design', items: ['Figma', 'Design Systems', 'Prototyping', 'Motion'] },
  { label: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
  { label: 'Backend', items: ['Node.js', 'Supabase', 'PostgreSQL', 'REST'] },
  { label: 'Delivery', items: ['Vercel', 'Stripe', 'CI/CD', 'Analytics'] },
] as const;

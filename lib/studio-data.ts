export interface CaseStudyMetric {
  label: string;
  value: string;
  detail?: string;
}

export interface CaseStudySection {
  heading: string;
  body: string;
}

/** The three-line summary shown under a case study's cover. */
export interface CaseStudyGlance {
  challenge: string;
  approach: string;
  outcome: string;
}

/**
 * A real screenshot of the work, in public/work/<slug>/. Width/height are the
 * file's pixel size. Captured from the live sites; see docs/captures.md.
 */
export interface CaseStudyMedia {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  category: string;
  /** Short discipline tags shown on work tiles, e.g. "Brand / Web". */
  tags: string[];
  year: string;
  client: string;
  role: string;
  timeline: string;
  summary: string;
  sections: CaseStudySection[];
  impactCaveat: string;
  metrics: CaseStudyMetric[];
  stack: string[];
  theme: {
    surface: "night" | "paper" | "almond" | "deep";
  };
  /** Project colour: case hero, work card and the colour flood between them. */
  accent: { bg: string; ink: string };
  links: {
    label: string;
    href: string;
  }[];
  visualHighlights: string[];
  glance: CaseStudyGlance;
  /** Real screenshot used wherever the project's artwork appears. Falls back to the drawn poster. */
  cover?: CaseStudyMedia;
  /** Image revealed by the split curtains after the first chapter. */
  plate?: CaseStudyMedia;
  /** Square-ish picture beside the summary in the dark intro band. Falls back to a screen, the plate or the cover. */
  intro?: CaseStudyMedia;
  /** Before/after pairs shown in a drag-to-compare slider (tabs when several). */
  compares?: { title: string; intro: string; items: CaseStudyCompare[] };
  /** Pages of the live product: full-length desktop capture, plus its phone view. */
  screens?: CaseStudyScreen[];
  /** Hands-on piece built from the project's own published numbers. */
  lab?: CaseStudyLab;
  /** Films about the project, in public/work/<slug>/. First is the launch film (after the intro), second the campaign film (after the story). */
  films?: CaseStudyFilm[];
  /** A process that runs on its own (e.g. a scheduled pipeline), shown as a step loop. */
  autopilot?: { title: string; intro: string; steps: { label: string; detail: string }[]; note: string };
}

export interface CaseStudyScreen {
  label: string;
  note: string;
  desk: CaseStudyMedia;
  phone?: CaseStudyMedia;
}

export interface CaseStudyCompare {
  label: string;
  beforeLabel: string;
  afterLabel: string;
  before: CaseStudyMedia;
  after: CaseStudyMedia;
}

export type CaseStudyLab = "tyre-wear" | "mark-explorer" | "tokens";

export interface CaseStudyFilm {
  src: string;
  poster: string;
  kicker: string;
  title: string;
  caption: string;
  /** Plain-language description of what happens in the film (shown to everyone, read by screen readers). */
  description: string;
  /** Tiny pre-blurred still for the ambient glow behind the campaign frame. */
  glow?: string;
  width: number;
  height: number;
}

export const STUDIO_INFO = {
  name: "Mantissa",
  /** The name (brand book): the digits after the decimal point, the part that carries a number's precision. */
  meaning: "The small thing that makes the whole thing exact",
  founder: "Devarsh Kotak",
  founderRole: "Founder & Design Lead",
  launchDate: "Launching January 2027",
  location: "India (IST)",
  tagline: "I design brand systems and the interfaces that carry them.",
  subTagline:
    "Led by Devarsh Kotak. One pair of hands from initial Figma architecture through brand systems, UI/UX, and production code.",
  email: "rcintelstudio@gmail.com",
  founderEmail: "kotakdevarsh0@gmail.com",
  github: "https://github.com/Devarsh-44",
  linkedin: "https://www.linkedin.com/in/devarsh-kotak",
  instagram: "https://www.instagram.com/mantissa.studio/",
  instagramHandle: "@mantissa.studio",
  portfolio: "https://www.devarshkotak.com",
};

export const DESK_NOTES = [
  {
    title: "Design it and build it",
    body: "Ideas get lost in the handoff. You brief one studio lead, and the same hands carry the system from Figma to production code.",
  },
  {
    title: "Clarity first",
    body: "Correct data that nobody can read is still wrong. Typography, contrast, and hierarchy do the heavy lifting before decoration.",
  },
  {
    title: "Quiet, then precise, then fast",
    body: "Calm surfaces reduce cognitive load so the signal stands out immediately—whether in a SaaS dashboard or a pit-wall telemetry view.",
  },
];

export const CAPABILITIES = [
  {
    title: "Global Rebranding & Identity",
    scope: "Brand Systems · Marks · Print & Digital",
    description:
      "Responsive logo families, colour token systems calibrated across dark and light grounds, typography pairing, and print-ready guidelines.",
    deliverables: ["Responsive SVG lockups", "WCAG-audited palettes", "Brand guidelines"],
  },
  {
    title: "UI/UX & Product Design",
    scope: "Web Apps · Audits · End-to-End Flows",
    description:
      "Information architecture audits, multi-language flows, and production-ready Next.js interfaces designed for real users and zero friction.",
    deliverables: ["IA & UX audits", "Interactive prototypes", "Next.js & TypeScript build"],
  },
  {
    title: "Design Systems & Tokens",
    scope: "Figma · CSS Variables · Component Kits",
    description:
      "Unified token architectures bridging Figma and code—ensuring spacing, motion curves, and contrast ratios stay consistent as products scale.",
    deliverables: ["Token architecture", "Component libraries", "Motion specifications"],
  },
  {
    title: "SaaS Dashboards & Motorsport Telemetry",
    scope: "HMI · Data Pipelines · High-Density UI",
    description:
      "High-density analytical interfaces, custom SVG charting, and automotive HMI clusters engineered for legibility at speed.",
    deliverables: ["Telemetry & race tools", "Custom SVG data viz", "Python & FastAPI pipelines"],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "ri360",
    title: "RI360 — Eight seasons of Formula 1, turned into a site you can question",
    shortTitle: "RI360 (RaceIntel360)",
    eyebrow: "RACEINTEL360 · 2026",
    category: "Data product, designed and built",
    tags: ["Product", "Data viz", "Web"],
    year: "2026",
    client: "Self-initiated product",
    role: "Data pipeline, design and front end",
    timeline: "2026 · Live, updated after every race",
    summary: "Turns 175,606 Formula 1 laps from 160 races into race traces, tyre-wear models, race stories and a strategy lab you can argue with, shipped as 4.6 MB of static files that rebuild themselves after every Grand Prix.",
    sections: [
      {
        heading: "The data was counting laps twice",
        body: "Before designing anything I profiled the lap table the first version of this project had exported. 27,986 rows were the same lap stored twice (23,038 in 2022 and 4,948 in 2023), and they had doubled the stint-age value the old Random Forest learned from. After removing them, rebuilding 612 missing tyre ages and setting aside 370 laps with an unknown tyre, 94,490 lap times were checked against the raw timing feed. Every one matches to the millisecond.",
      },
      {
        heading: "One equation instead of a black box",
        body: "Each race gets one fitted equation: lap time = driver + fuel × laps left + tyre compound + wear × tyre age. Its median error on held-out laps is 0.46 seconds across 154 races, and every fit carries a public grade. Pit stops are measured from the laps, not assumed: about 19.0 seconds at Monaco and 28.9 at Imola, which decides whether an extra stop can ever pay.",
      },
      {
        heading: "No server, and a new source when the archive closed",
        body: "The pipeline writes everything as 4.6 MB of static files, and the strategy lab runs the equation in the browser. When the live-timing archive behind FastF1 started needing an F1TV login, races from 2024 on moved to OpenF1. A GitHub Actions job adds each finished race the next morning.",
      },
      {
        heading: "Seven pages, two themes, one token set",
        body: "Overview, Races, Stories, Race, Strategy lab, Seasons and Method, each designed in Figma for desktop, a 390 px phone and the dark pit-wall theme. Stories tell every race in six tappable cards. Every chart is hand-built SVG, with d3 used only for scales and line shapes.",
      },
    ],
    impactCaveat: "The model knows nothing about traffic, dirty air, safety-car timing or tyre warm-up, and treats tyre wear as a straight line. 15 races from 2021 are missing: the archive needs an F1TV login and OpenF1 starts in 2023. Figures here are from the 10 Dec 2026 build, after the last race of 2026; the live site has added races since, because it updates itself. An Android app is planned for 2027.",
    metrics: [
      { label: "Laps analysed", value: "175,606", detail: "160 races, 2019 to 2026" },
      { label: "Median model error", value: "0.46s", detail: "Held-out laps, 154 race models" },
      { label: "Timing match", value: "100%", detail: "94,490 laps checked to the millisecond" },
      { label: "Static files", value: "4.6 MB", detail: "No server, no database at runtime" },
    ],
    stack: ["Python", "FastF1", "OpenF1", "FastAPI", "React", "TypeScript", "D3 (scales)", "GitHub Actions", "Figma"],
    theme: { surface: "deep" },
    accent: { bg: "var(--rc-case-ri360)", ink: "var(--rc-paper)" },
    links: [
      { label: "Live Site", href: "https://ri360.vercel.app/" },
      { label: "GitHub Repo", href: "https://github.com/Devarsh-44/R1360" },
      { label: "Original Case Study", href: "https://www.devarshkotak.com/case-studies/ri360" },
    ],
    visualHighlights: [
      "Race stories: every Grand Prix told in six tappable cards",
      "Paper and pit-wall themes from one set of design tokens",
      "Hand-built SVG charts, with d3 only for scales and line shapes",
    ],
    glance: {
      challenge: "The lap table behind the first version stored 27,986 laps twice, quietly corrupting the model behind every chart.",
      approach: "Cleaned and cross-checked eight seasons of timing data, replaced the black box with one readable equation per race, and designed seven pages in two themes.",
      outcome: "175,606 laps from 160 races, a 0.46 s median model error, and a site that rebuilds itself the morning after every Grand Prix.",
    },
    cover: { src: "/work/ri360/cover.webp", alt: "RI360 overview: 175,606 laps, one pit wall, beside a race trace from Le Castellet 2021", width: 1440, height: 900 },
    plate: { src: "/work/ri360/theme-pit.webp", alt: "The RI360 overview in the dark pit-wall theme", width: 1440, height: 900, caption: "The same overview in the pit-wall theme, built from the same tokens." },
    compares: {
      title: "Two themes, one design system",
      intro: "Paper is for reading an analysis. Pit wall is for watching numbers. Both come from the same tokens. Drag the handle to switch.",
      items: [
        {
          label: "Overview",
          beforeLabel: "Paper",
          afterLabel: "Pit wall",
          before: { src: "/work/ri360/theme-paper.webp", alt: "RI360 overview in the light paper theme", width: 1440, height: 900 },
          after: { src: "/work/ri360/theme-pit.webp", alt: "RI360 overview in the dark pit-wall theme", width: 1440, height: 900 },
        },
      ],
    },
    screens: [
      {
        label: "Overview",
        note: "Headline findings: what a stop costs at each circuit, how fast each tyre wears and who led each season.",
        desk: { src: "/work/ri360/screen-home.webp", alt: "RI360 overview page, full length", width: 1200, height: 2590 },
        phone: { src: "/work/ri360/phone-home.webp", alt: "RI360 overview on a phone", width: 780, height: 1688 },
      },
      {
        label: "Races",
        note: "Every Grand Prix since 2019 as a deck of cards by season, with search.",
        desk: { src: "/work/ri360/screen-races.webp", alt: "RI360 race archive for the 2026 season", width: 1200, height: 899 },
        phone: { src: "/work/ri360/phone-races.webp", alt: "RI360 race archive on a phone", width: 780, height: 1688 },
      },
      {
        label: "Stories",
        note: "Each race in six cards: the winner, the biggest climb, the strategy call, the fastest car and the conditions.",
        desk: { src: "/work/ri360/screen-stories.webp", alt: "RI360 stories page with a ring per race", width: 1200, height: 1920 },
        phone: { src: "/work/ri360/phone-story.webp", alt: "An RI360 race story card on a phone: Antonelli wins from P2", width: 780, height: 1688 },
      },
      {
        label: "Race",
        note: "Race trace, tyre strategy, sector times and the fitted pace model, with any two drivers compared.",
        desk: { src: "/work/ri360/screen-race.webp", alt: "RI360 race page for the 2021 French Grand Prix", width: 1200, height: 3634 },
        phone: { src: "/work/ri360/phone-race.webp", alt: "RI360 race page on a phone", width: 780, height: 1688 },
      },
      {
        label: "Strategy lab",
        note: "Build a plan stint by stint and see its predicted race time against the best one- and two-stop.",
        desk: { src: "/work/ri360/screen-lab.webp", alt: "RI360 strategy lab with a two-stint plan", width: 1200, height: 1777 },
        phone: { src: "/work/ri360/phone-lab.webp", alt: "RI360 strategy lab on a phone", width: 780, height: 1688 },
      },
      {
        label: "Seasons",
        note: "Every driver, every round: finishing positions and clean-air pace on one grid.",
        desk: { src: "/work/ri360/screen-seasons.webp", alt: "RI360 seasons grid for 2026", width: 1200, height: 1543 },
        phone: { src: "/work/ri360/phone-seasons.webp", alt: "RI360 seasons page on a phone", width: 780, height: 1688 },
      },
      {
        label: "Method",
        note: "How every number is made, including what the model does not know.",
        desk: { src: "/work/ri360/screen-method.webp", alt: "RI360 method page", width: 1200, height: 1518 },
        phone: { src: "/work/ri360/phone-method.webp", alt: "RI360 method page on a phone", width: 780, height: 1688 },
      },
    ],
    films: [
      {
        src: "/work/ri360/launch-film.mp4",
        poster: "/work/ri360/launch-film-poster.jpg",
        kicker: "Launch film",
        title: "RI360, in thirty seconds.",
        caption: "Designed and animated to launch the product, in its own type and colours.",
        description: "175,606 laps, one pit wall. The 2021 French Grand Prix replays lap by lap, the undercut and the chase, then the Strategy Lab, the chequered flag, the site updating the morning after a race, and RI360 on desktop and phone.",
        width: 1920,
        height: 1080,
      },
      {
        src: "/work/ri360/lights-to-flag.mp4",
        poster: "/work/ri360/lights-to-flag-poster.jpg",
        glow: "/work/ri360/lights-to-flag-glow.jpg",
        kicker: "Campaign film",
        title: "Lights to flag.",
        caption: "A data-art film about one race, from the start lights to the chequered flag.",
        description: "A lap time and a tyre gauge, the gap between two drivers drawn as a skyline at sunset, gaps of +4.17s and +1.28s as glowing lines, fireworks at the flag, and the line: every race since 2019, read like a pit wall.",
        width: 1280,
        height: 720,
      },
    ],
    autopilot: {
      title: "It updates itself after every race",
      intro: "Nobody runs the code by hand. The morning after a Grand Prix, the whole site rebuilds with the new race: data, models, charts and stories.",
      steps: [
        { label: "Race finishes", detail: "The chequered flag falls and the timing feed is published." },
        { label: "Next morning, it fetches", detail: "A scheduled GitHub Actions job pulls the finished race from OpenF1." },
        { label: "Rebuilds and checks", detail: "Laps are cleaned, the race model is fitted and the static files are rebuilt. If a finished race is still missing, the run fails and flags it." },
        { label: "The site redeploys", detail: "The new race appears in Races, Stories, Seasons and the Strategy Lab, with every total updated." },
      ],
      note: "That is why the screenshots on this page show slightly older totals than the live site: it has kept counting since they were taken.",
    },
    lab: "tyre-wear",
  },
  {
    slug: "tessra",
    title: "Tessra — From a screen nobody would pay for to the leads exhibitors already buy",
    shortTitle: "Tessra",
    eyebrow: "RCINTEL STUDIO · 2026",
    category: "Product concept: event badge and lead system",
    tags: ["Product", "Research", "Device UI"],
    year: "2026",
    client: "Self-initiated product concept",
    role: "Solo, end to end: research, brand, device UI, design system and website",
    timeline: "2026 · Concept stage, not a commercial product",
    summary:
      "Tessra began as a sketch of a programmable event badge. Research turned it into a consent-first lead system for trade shows, and a design review fixed 9 of 10 hardware issues before anything was built.",
    sections: [
      {
        heading: "A stall that ends in a pile of cards",
        body: "A 9 m² stall at an Indian trade show costs roughly ₹2–2.6 lakh before travel, staff and print. That is my estimate from two published ranges for space and stall build. What exhibitors take home is a pile of business cards: names forgotten by Monday, and no record of who agreed to be contacted.",
      },
      {
        heading: "The research said the money isn’t in the screen",
        body: "Before designing the badge I checked what people already pay. Organisers spend ₹10–40 on a printed badge. Exhibitors already pay an estimated ₹4,000–12,000 per show to capture leads. So Tessra became a lead and consent system first. It works with ordinary printed badges, and the colour badge is an optional premium.",
      },
      {
        heading: "Freeze the outside, fix the inside",
        body: "I froze the look of the concept sketch and reviewed it like an engineer, in blue pencil, on the sketch itself. The review found ten issues: an NFC tag that would be detuned between the board and the battery, a 500 mAh battery short of a show day, a glossy front that kills QR scans, buttons on the side where a chest presses them. Nine were fixed inside without changing how the badge looks. The single lanyard lug stays open for Rev B.",
      },
      {
        heading: "Designed for 240 × 320, read from two metres",
        body: "A small screen, three buttons and bad light is the same problem as a race-car steering-wheel display: one glance, one job per screen. Names are sized from the panel’s real pixel size so they never cut off, the QR gets its own full screen, and the palette is flat because a 16-bit panel bands gradients. Text sits at 7 : 1 contrast or more.",
      },
      {
        heading: "Consent as a piece of interface",
        body: "A Tessra lead only exists if the attendee agreed to share. Every lead carries a consent stamp: what was shared, with whom and when. The badge screens, the exhibitor dashboard and the website all read from one token file: three colours, one type family, one spacing scale.",
      },
    ],
    impactCaveat:
      "Tessra is a self-initiated concept, not a commercial product, and nothing has been manufactured or tested on hardware. Market figures are from public sources as of December 2026, with estimates labelled. Battery capacity and dimensions are provisional. People and companies in the drawings are fictional.",
    metrics: [
      { label: "Hardware issues fixed", value: "9 of 10", detail: "Found in a design review, fixed before any board was made" },
      { label: "Badge screen", value: "240 × 320", detail: "Pixels, designed to be read from about two metres" },
      { label: "Text contrast", value: "7 : 1", detail: "Or more, on a 16-bit colour panel" },
      { label: "Design system", value: "1 file", detail: "One token file shared by the badge, the dashboard and the website" },
    ],
    stack: ["Next.js", "TypeScript", "SVG drawings", "Design tokens", "Figma"],
    theme: { surface: "paper" },
    accent: { bg: "var(--rc-case-tessra)", ink: "var(--rc-paper)" },
    links: [
      { label: "Live Site", href: "https://tessra-badge.vercel.app/" },
      { label: "Original Case Study", href: "https://tessra-badge.vercel.app/case-study" },
    ],
    visualHighlights: [
      "Pencil drawings that draw themselves as you scroll, in place of a 3D render",
      "Badge screens drawn at the panel’s real pixel size and colour depth",
      "A consent stamp on every lead: what was shared, with whom and when",
      "Every market figure sourced, and every estimate labelled as one",
    ],
    glance: {
      challenge: "An exhibitor spends lakhs on a trade-show stall and leaves with a pile of business cards and no record of who agreed to a follow-up.",
      approach: "Researched what people already pay before designing, moved the product from a colour badge to consented lead capture, then reviewed the hardware sketch like an engineer.",
      outcome: "A consent-first lead system with an optional badge, 9 of 10 hardware issues fixed on paper, and one design system across device, dashboard and website.",
    },
    cover: { src: "/work/tessra/cover.webp", alt: "Tessra home page: the wordmark drawn in pencil with a badge as the letter T, and the line Every handshake counts", width: 1440, height: 900 },
    plate: { src: "/work/tessra/plate.webp", alt: "Exploded pencil drawing of the Tessra badge, front to back: bezel, display, board, battery, ferrite sheet, NFC tag and back cover", width: 1440, height: 900, caption: "The badge front to back after the review: the NFC tag moved onto the back cover, behind a ferrite sheet." },
    screens: [
      {
        label: "The story",
        note: "The opening: the wordmark with the badge as its T, and the Roman tessera the name comes from.",
        desk: { src: "/work/tessra/screen-hero.webp", alt: "Tessra home page hero with the pencil-drawn wordmark", width: 1200, height: 750 },
        phone: { src: "/work/tessra/phone-hero.webp", alt: "Tessra home page hero on a phone", width: 780, height: 1688 },
      },
      {
        label: "Inside",
        note: "The badge opened up front to back, with the fixes from the review marked on each layer.",
        desk: { src: "/work/tessra/screen-inside.webp", alt: "Exploded drawing of the badge with seven numbered layers", width: 1200, height: 750 },
        phone: { src: "/work/tessra/phone-inside.webp", alt: "The exploded badge drawing on a phone", width: 780, height: 1688 },
      },
      {
        label: "The screen",
        note: "Two badge screens at the panel’s real 240 × 320 size: the name, then a QR with a screen to itself.",
        desk: { src: "/work/tessra/screen-screen.webp", alt: "Two badge screens: an attendee name screen and a full-screen QR code", width: 1200, height: 750 },
        phone: { src: "/work/tessra/phone-screen.webp", alt: "The badge screens section on a phone", width: 780, height: 1688 },
      },
      {
        label: "Design review",
        note: "The corrected badge drawn over the original concept sketch, with the ten issues listed underneath.",
        desk: { src: "/work/tessra/screen-review.webp", alt: "The Rev A badge drawn over the faded concept sketch, marked fixed 9 of 10", width: 1200, height: 750 },
      },
      {
        label: "Leads",
        note: "What each side pays, drawn to scale, beside a sample lead list where every entry carries a consent time.",
        desk: { src: "/work/tessra/screen-turn.webp", alt: "A bar comparing badge and lead-capture prices beside a sample lead list with consent stamps", width: 1200, height: 750 },
      },
      {
        label: "Tap, agree, follow up",
        note: "The exchange in four steps: tap, profile opens, lead with consent, sponsor report.",
        desk: { src: "/work/tessra/screen-bond.webp", alt: "A badge and a phone exchanging a contact, with a four-step flow underneath", width: 1200, height: 750 },
      },
      {
        label: "Case study",
        note: "The full write-up on the Tessra site, with sources for every market figure.",
        desk: { src: "/work/tessra/screen-case.webp", alt: "The Tessra case study page with a thirty-second summary", width: 1200, height: 750 },
        phone: { src: "/work/tessra/phone-case.webp", alt: "The Tessra case study page on a phone", width: 780, height: 1688 },
      },
    ],
  },
  {
    slug: "rcintel-brand-system",
    title: "RCintel — A studio identity that is calm, exact and quietly alive",
    shortTitle: "RCintel Brand System",
    eyebrow: "RCINTEL STUDIO · 2026",
    category: "Brand identity",
    tags: ["Brand", "Identity", "Systems"],
    year: "2026",
    client: "Self-initiated studio brand",
    role: "Founder and design lead: brief, marks, palette and type",
    timeline: "October 2026 · Brand kit v2.0",
    summary: "A family of six marks, an eight-colour palette in fixed proportions and an eight-light motif, built to hold from a 16 px favicon to a foil-printed card.",
    sections: [
      {
        heading: "No client, so I wrote the brief myself",
        body: "Four requirements came first: look the way the work should feel, precise and quiet with one small sign of life; work at every size, from a 16 px favicon to a foil-printed card; survive one ink; and sound like a race engineer, short, specific and confident.",
      },
      {
        heading: "A logo with fine script can't shrink",
        body: "The script \"intel\" is the first thing to break when the logo gets small, so the Signature has a family around it: Badge, Horizontal lockup, Monogram, Studio Stack and Seal, each with one job. Below 100 px wide the Monogram takes over, and below 64 px the flat Badge.",
      },
      {
        heading: "Personality without a cartoon",
        body: "A capsule, the shape of an HMI indicator or a status pill, with two slate eyes and a catch-light, always watching the data. The one racing reference is a row of eight shift lights, four foil, two blue-gray and two off, which doubles as a progress bar, a loading state and a divider.",
      },
      {
        heading: "Colour and type with rules attached",
        body: "Eight colours in fixed proportions, cool instrument blues against warm leather tones, with Champagne Foil kept for special moments. Blue-Gray on Off-White measures 2.8 : 1, so it is for shapes only, and that pairing stays in the contrast table. Sora for display, Inter for text, Sacramento for the signature only.",
      },
    ],
    impactCaveat: "Made with Figma and Claude, starting from a reference alphabet found online for the R and C. Confirming the licence on that reference and running physical foil and CMYK proofs remain open before launch.",
    metrics: [
      { label: "Marks in the family", value: "6", detail: "Signature, Badge, Horizontal, Monogram, Stack, Seal" },
      { label: "Peak contrast", value: "12.6 : 1", detail: "Warm Off-White on Night Slate" },
      { label: "Colours", value: "8", detail: "In fixed 40/25/15/12/6/2% proportions" },
      { label: "Shift-light motif", value: "8 LEDs", detail: "4 foil, 2 blue-gray, 2 off" },
    ],
    stack: ["Figma", "SVG", "Design tokens", "Contrast audit", "Claude"],
    theme: { surface: "almond" },
    accent: { bg: "var(--rc-case-brand)", ink: "var(--rc-night)" },
    links: [
      { label: "Original Case Study", href: "https://www.devarshkotak.com/case-studies/rcintel" },
    ],
    visualHighlights: [
      "Size rules: the Monogram below 100 px, the flat Badge below 64 px",
      "Capsule mascot with slate eyes and a catch-light",
      "Eight shift lights that double as progress bar, loading state and divider",
    ],
    glance: {
      challenge: "A studio mark that has to hold as a 16 px favicon, on a dashboard screen and in one-ink foil, with no client to brief it.",
      approach: "Wrote the brief first, then built six marks with size rules, an eight-colour palette in fixed proportions and an eight-light motif.",
      outcome: "Brand Kit v2.0, now running this site, with every mark, colour and rule written down so it stays consistent.",
    },
    cover: { src: "/work/rcintel-brand-system/cover.webp", alt: "RCintel brand case study: a studio identity that is calm, exact and quietly alive", width: 1440, height: 900 },
    plate: { src: "/work/rcintel-brand-system/screen-studio.webp", alt: "RCintel studio holding page with the capsule mascot and the signature", width: 1200, height: 750, caption: "The identity in use on the studio holding page." },
    screens: [
      {
        label: "Brand case study",
        note: "The full write-up: the brief, five decisions, the mark family, colour and the kit.",
        desk: { src: "/work/rcintel-brand-system/screen-case.webp", alt: "The RCintel brand case study page, full length", width: 1200, height: 4000 },
        phone: { src: "/work/rcintel-brand-system/phone-case.webp", alt: "The RCintel brand case study on a phone", width: 780, height: 1688 },
      },
      {
        label: "Studio page",
        note: "The identity in use on the studio holding page.",
        desk: { src: "/work/rcintel-brand-system/screen-studio.webp", alt: "The RCintel studio holding page", width: 1200, height: 750 },
        phone: { src: "/work/rcintel-brand-system/phone-studio.webp", alt: "The RCintel studio page on a phone", width: 780, height: 1688 },
      },
    ],
    lab: "mark-explorer",
  },
  {
    slug: "safal-vidyalaya",
    title: "Safal Vidyalaya — A school website rebuilt around the first question a parent asks",
    shortTitle: "Safal Vidyalaya",
    eyebrow: "SAFAL VIDYALAYA · 2026",
    category: "Client website redesign",
    tags: ["UX audit", "Web", "Localisation"],
    year: "2026",
    client: "Safal Vidyalaya, Gandhinagar",
    role: "UX audit, design and Next.js front end",
    timeline: "2026 · Demo, not handed over yet",
    summary: "Replaced 18 pages hidden in 5 drop-down menus with 7 direct links, a first screen that answers a parent’s questions, a notebook visual language and an English, Gujarati and Hindi switch.",
    sections: [
      {
        heading: "What a parent met on the old site",
        body: "A pop-up asking Gandhinagar or Ahmedabad covered the page before it loaded. The newest news post was from December 2022. Eighteen pages sat inside five drop-down menus, and two of the three hero slides explained teaching theory instead of which standards the school teaches, in which language and where. These are my own observations from using the site as a parent would, not user research.",
      },
      {
        heading: "Answer the first question on the first screen",
        body: "One headline, one line that says English and Gujarati medium, Std 1 to 12, Sector 22, and one action: book a campus visit. No pop-up. The school is organised by the child’s stage, Std 1–5, 6–8, 9–10 and 11–12, each with its own Enquire link and a medium switch.",
      },
      {
        heading: "Make it look like a school",
        body: "Ruled paper, a red margin line, handwritten notes in the margin and a teacher’s star, in place of a blue and orange template that could belong to any institution. Facts become a ticked list and four numbers.",
      },
      {
        heading: "Seven pages, each with a job",
        body: "Academics, Admissions, Campus, Life at Safal, About, Contact and Careers, with Apply always in reach. Admissions is four steps from the first call to the first day, Campus is a six-stop walking tour, and Life at Safal is a scrapbook of photos you can drag around. On a phone, a bar fixed to the bottom keeps Call, WhatsApp and Apply a thumb away.",
      },
    ],
    impactCaveat: "This is a demo that has not been handed over to the school, so there are no results to report. Before handover: connecting the backend so the call-back form and staff login work, real parent quotes in place of labelled placeholders, and the Ahmedabad campus address.",
    metrics: [
      { label: "Pages to links", value: "18 → 7", detail: "18 pages in 5 menus became 7 flat links" },
      { label: "Languages", value: "3", detail: "English, Gujarati and Hindi" },
      { label: "Stage cards", value: "4", detail: "Std 1–5, 6–8, 9–10, 11–12" },
      { label: "Pages built", value: "7", detail: "Each with one job" },
    ],
    stack: ["Next.js", "React", "UX audit", "Trilingual content"],
    theme: { surface: "paper" },
    accent: { bg: "var(--rc-case-safal)", ink: "var(--rc-paper)" },
    links: [
      { label: "Live Demo", href: "https://safal-six.vercel.app/" },
      { label: "Original Case Study", href: "https://www.devarshkotak.com/case-studies/safal-vidyalaya" },
    ],
    visualHighlights: [
      "Notebook language: ruled paper, a red margin line and handwritten notes",
      "A fixed phone bar with Call, WhatsApp and Apply",
      "A six-stop campus walk and a scrapbook of photos you can drag",
    ],
    glance: {
      challenge: "Parents had to get past a pop-up, 2022 news and 18 pages in 5 drop-downs to learn which standards the school teaches.",
      approach: "Rebuilt the site around a parent’s questions: answers on the first screen, a card per stage, seven flat links and three languages.",
      outcome: "A working seven-page Next.js site with a phone bar for Call, WhatsApp and Apply. Handover is pending.",
    },
    cover: { src: "/work/safal-vidyalaya/cover.webp", alt: "Safal Vidyalaya home page: Where bright minds learn to bloom, over a photo of the school", width: 1440, height: 900 },
    plate: { src: "/work/safal-vidyalaya/before-popup.webp", alt: "The old Safal Vidyalaya home page covered by a pop-up asking Gandhinagar or Ahmedabad", width: 1440, height: 900, caption: "The old site: a pop-up covers the page before a parent sees anything." },
    compares: {
      title: "The same school, two first impressions",
      intro: "Left is the school’s current site, right is the redesign. Drag the handle across.",
      items: [
        {
          label: "Home page",
          beforeLabel: "Before",
          afterLabel: "After",
          before: { src: "/work/safal-vidyalaya/before-home.webp", alt: "The old home page: a blue and orange header over a slideshow", width: 1440, height: 900 },
          after: { src: "/work/safal-vidyalaya/after-home.webp", alt: "The redesigned home page with the headline Where bright minds learn to bloom", width: 1440, height: 900 },
        },
        {
          label: "On a phone",
          beforeLabel: "Before",
          afterLabel: "After",
          before: { src: "/work/safal-vidyalaya/before-mobile.webp", alt: "The old site on a phone: contact bar, logo, an Admission Open banner and a theory slide", width: 780, height: 1688 },
          after: { src: "/work/safal-vidyalaya/after-mobile.webp", alt: "The redesign on a phone with a bottom bar for Call, WhatsApp and Apply", width: 780, height: 1688 },
        },
      ],
    },
    screens: [
      {
        label: "Home",
        note: "The first screen answers medium, standards and location, with one action: book a visit.",
        desk: { src: "/work/safal-vidyalaya/screen-home.webp", alt: "Safal Vidyalaya home page, full length", width: 1200, height: 4000 },
        phone: { src: "/work/safal-vidyalaya/phone-home.webp", alt: "Safal Vidyalaya home page on a phone", width: 780, height: 1688 },
      },
      {
        label: "Academics",
        note: "Four stages and one way of teaching. Find your child’s stage.",
        desk: { src: "/work/safal-vidyalaya/screen-academics.webp", alt: "Safal Vidyalaya academics page", width: 1200, height: 4000 },
        phone: { src: "/work/safal-vidyalaya/phone-academics.webp", alt: "Academics page on a phone", width: 780, height: 1688 },
      },
      {
        label: "Admissions",
        note: "Four steps from the first call to the first day.",
        desk: { src: "/work/safal-vidyalaya/screen-admissions.webp", alt: "Safal Vidyalaya admissions page", width: 1200, height: 4000 },
        phone: { src: "/work/safal-vidyalaya/phone-admissions.webp", alt: "Admissions page on a phone", width: 780, height: 1688 },
      },
      {
        label: "Campus",
        note: "A six-stop walk through the campus, one morning at Safal.",
        desk: { src: "/work/safal-vidyalaya/screen-campus.webp", alt: "Safal Vidyalaya campus tour page", width: 1200, height: 4000 },
        phone: { src: "/work/safal-vidyalaya/phone-campus.webp", alt: "Campus tour on a phone", width: 780, height: 1688 },
      },
      {
        label: "Life at Safal",
        note: "Festivals, sports and clubs, pinned up as a scrapbook you can drag around.",
        desk: { src: "/work/safal-vidyalaya/screen-life.webp", alt: "Safal Vidyalaya life at Safal page", width: 1200, height: 3919 },
        phone: { src: "/work/safal-vidyalaya/phone-life.webp", alt: "Life at Safal on a phone", width: 780, height: 1688 },
      },
      {
        label: "About",
        note: "The school’s story and a letter from the principal.",
        desk: { src: "/work/safal-vidyalaya/screen-about.webp", alt: "Safal Vidyalaya about page", width: 1200, height: 4000 },
        phone: { src: "/work/safal-vidyalaya/phone-about.webp", alt: "About page on a phone", width: 780, height: 1688 },
      },
      {
        label: "Contact",
        note: "Write a note, call the desk or message on WhatsApp.",
        desk: { src: "/work/safal-vidyalaya/screen-contact.webp", alt: "Safal Vidyalaya contact page", width: 1200, height: 2629 },
        phone: { src: "/work/safal-vidyalaya/phone-contact.webp", alt: "Contact page on a phone", width: 780, height: 1688 },
      },
    ],
  },
  {
    slug: "portfolio-v2",
    title: "Portfolio v2 — From a server dashboard to a drawing desk",
    shortTitle: "Portfolio v2",
    eyebrow: "DEVARSH KOTAK · 2026",
    category: "Portfolio redesign, designed and built",
    tags: ["Web", "Design system", "Motion"],
    year: "2026",
    client: "Devarsh Kotak, personal portfolio",
    role: "Design and front end, both sites",
    timeline: "2026 · Old site captured 17 Nov 2026",
    summary: "My old portfolio sold me as a backend and IT engineer looking for a job in Canada. I moved into design and started a studio, so I rebuilt it from scratch: my name drawn big with me sitting on it, paper and ink instead of a control room, and only claims I can back up.",
    sections: [
      {
        heading: "The old site said the wrong thing",
        body: "It was titled Backend Engineer & IT Specialist and aimed at support and infrastructure jobs in Canada. Black, racing red and white capitals made every section look like the same dashboard, with seven system readouts, such as \"System stability 100%\", that measured nothing real. The new title is Product Engineer & Designer.",
      },
      {
        heading: "A big name, with me sitting on it",
        body: "DEVARSH is set huge across the first screen in Dela Gothic One, with an ink outline and a stepped terracotta shadow like a print. Four small drawings of me sit on the letters, cut from an RCintel poster and recoloured, with swirled cartoon clouds around them. Under it: \"I design and build\" with a rotating word, one sentence, a Start a project button and my local time in India.",
      },
      {
        heading: "Paper and ink instead of a control room",
        body: "A dark desk with a fine grain and no grid lines, cream paper for anything you read, terracotta for anything you can act on. Halfway down, the whole page turns to paper. Every colour has to work on both, so text uses a colour that changes with the page and the contrast was checked on each.",
      },
      {
        heading: "Four typefaces, four jobs",
        body: "Dela Gothic One for the name and big moments, Unbounded for headings in sentence case, Archivo for reading and Space Mono for small labels in plain words, where the old site wrote labels like code. Four families cost more to load, so they come through next/font, and there will not be a fifth.",
      },
      {
        heading: "Only claims I can back up",
        body: "Facts on the new site come from my resume or my studio's brand kit, and where there is no number the page says so. The home page grew from five sections to eight: case studies, a separate door to RCintel and a lab of small motion studies, plus a side rail that tracks where you are, a terracotta pen line that draws down the page as you scroll and a pen cursor that leaves a fading ink line.",
      },
    ],
    impactCaveat: "Old values were read from the old site’s computed styles before it was replaced. New values come from the new site’s design tokens.",
    metrics: [
      { label: "Home page sections", value: "5 → 8", detail: "Case studies, studio door and lab added" },
      { label: "Typefaces", value: "2 → 4", detail: "Each one with a single job" },
      { label: "Decorative readouts", value: "7 → 0", detail: "Every unsourced number removed" },
      { label: "Drawings on the name", value: "0 → 4", detail: "Me at work, sitting on the letters" },
    ],
    stack: ["Next.js 16", "TypeScript", "Motion", "Tailwind CSS", "next/font", "Figma"],
    theme: { surface: "night" },
    accent: { bg: "var(--rc-case-portfolio)", ink: "var(--rc-paper)" },
    links: [
      { label: "Live Site", href: "https://www.devarshkotak.com/" },
      { label: "Original Case Study", href: "https://www.devarshkotak.com/case-studies/portfolio" },
    ],
    visualHighlights: [
      "The name drawn big, with four drawings of me on the letters and cartoon clouds around it",
      "A dark desk that turns to cream paper halfway down the page",
      "A terracotta pen line that draws down the page as you scroll",
    ],
    glance: {
      challenge: "The old site sold me as a backend engineer job-hunting in Canada, dressed as a server dashboard full of readouts that meant nothing.",
      approach: "Rebuilt it as a drawing desk: my name big with me sitting on it, paper and ink, four typefaces with one job each, and only claims I can back up.",
      outcome: "Eight sections where there were five, zero fake readouts, and a site that says designer and builder from the first screen.",
    },
    cover: { src: "/work/portfolio-v2/cover.webp", alt: "Portfolio v2 hero: DEVARSH in huge cream letters with a terracotta print shadow, small drawings of Devarsh on the letters and cartoon clouds", width: 1920, height: 1200 },
    intro: { src: "/work/portfolio-v2/intro.webp", alt: "The new portfolio on a phone: DEVARSH in big cream letters with small drawings of Devarsh on them and two cartoon clouds above", width: 970, height: 970 },
    plate: { src: "/work/portfolio-v2/studio-door.webp", alt: "The RCintel studio door on the portfolio home page: the RCintel logo, Launching January 2027 and a Step into the studio button", width: 2528, height: 1580, caption: "A separate door to RCintel, so the studio never competes with my own work." },
    compares: {
      title: "Side by side, section by section",
      intro: "Both sites captured at 1280 × 800 from the top of each section. Drag the handle, then switch sections.",
      items: [
        {
          label: "Hero",
          beforeLabel: "Old site",
          afterLabel: "New site",
          before: { src: "/work/portfolio-v2/old-hero.webp", alt: "Old hero: name in huge white and red capitals with a status badge and a telemetry panel", width: 1280, height: 800 },
          after: { src: "/work/portfolio-v2/new-hero.webp", alt: "New hero: DEVARSH in huge cream letters with drawings of Devarsh on them, cartoon clouds, I design and build and a Start a project button", width: 2528, height: 1580 },
        },
        {
          label: "About",
          beforeLabel: "Old site",
          afterLabel: "New site",
          before: { src: "/work/portfolio-v2/old-about.webp", alt: "Old About: Engineering core heading, red stats and a server diagnostics panel", width: 1280, height: 800 },
          after: { src: "/work/portfolio-v2/new-about.webp", alt: "New About: a polaroid photo, the heading Design first. Then I build it. and grouped skills", width: 2528, height: 1580 },
        },
        {
          label: "Work",
          beforeLabel: "Old site",
          afterLabel: "New site",
          before: { src: "/work/portfolio-v2/old-work-full.webp", alt: "Old Deployment logs section: three equal dark project cards", width: 1280, height: 872 },
          after: { src: "/work/portfolio-v2/new-work.webp", alt: "New Selected work section: RI360 with a slider between its paper and pit wall themes", width: 2528, height: 1580 },
        },
        {
          label: "Skills → Beliefs",
          beforeLabel: "Old site",
          afterLabel: "New site",
          before: { src: "/work/portfolio-v2/old-skills.webp", alt: "Old Technical arsenal section listing nineteen skills", width: 1280, height: 802 },
          after: { src: "/work/portfolio-v2/new-beliefs.webp", alt: "New Beliefs section: three paper notes on the paper half of the page", width: 2528, height: 1580 },
        },
        {
          label: "Contact",
          beforeLabel: "Old site",
          afterLabel: "New site",
          before: { src: "/work/portfolio-v2/old-contact.webp", alt: "Old System connection section with email and phone cards", width: 1280, height: 800 },
          after: { src: "/work/portfolio-v2/new-contact.webp", alt: "New What I look for checklist, with a drawing that grows as you tick items", width: 2528, height: 1580 },
        },
      ],
    },
    screens: [
      {
        label: "Home",
        note: "The first screen on a laptop and on a phone, where a bottom bar takes the place of the side rail.",
        desk: { src: "/work/portfolio-v2/new-hero.webp", alt: "Portfolio v2 home page first screen", width: 2528, height: 1580 },
        phone: { src: "/work/portfolio-v2/phone-home.webp", alt: "Portfolio v2 home page on a phone", width: 970, height: 1984 },
      },
      {
        label: "Portfolio case study",
        note: "The write-up for this redesign, with before-and-after sliders and three small labs.",
        desk: { src: "/work/portfolio-v2/screen-case.webp", alt: "The portfolio case study: From a server dashboard to a drawing desk", width: 2528, height: 1580 },
        phone: { src: "/work/portfolio-v2/phone-case.webp", alt: "The portfolio case study on a phone", width: 970, height: 1984 },
      },
    ],
    lab: "tokens",
  },
  {
    slug: "wedding-rsvp",
    title: "Wedding RSVP — Editorial invitation with serverless Sheets sync",
    shortTitle: "Wedding RSVP & Guest Portal",
    eyebrow: "FREELANCE CLIENT · 2024",
    category: "Product Engineering & Editorial Web",
    tags: ["Editorial", "Web", "Product"],
    year: "2024",
    client: "Freelance wedding commission",
    role: "Full-stack engineer and designer (requirements to launch)",
    timeline: "2024 · End-to-end delivery on Netlify Edge",
    summary:
      "A bespoke digital invitation and multi-event RSVP portal that validates guest counts and syncs responses directly into Google Sheets with zero server maintenance.",
    sections: [
      {
        heading: "Zero-maintenance guest management for non-technical hosts",
        body: "The hosts needed to collect multi-event attendance, guest counts, and dietary preferences in a format their family could view and filter immediately—without paying for or maintaining a custom database.",
      },
      {
        heading: "Editorial invitation meets serverless Apps Script bridge",
        body: "Designed a warm editorial invitation interface with clear 'Will Attend / With pleasure' and 'Decline / In spirit' controls, backed by a serverless Google Apps Script endpoint that validates inputs and appends structured rows directly to Google Sheets.",
      },
    ],
    impactCaveat:
      "Built for a private event with lightweight static hosting on Netlify Edge; no third-party analytics trackers were installed to respect guest privacy.",
    metrics: [
      { label: "Responses Synced", value: "142+", detail: "Confirmed multi-event guest entries" },
      { label: "Maintenance", value: "Zero", detail: "Serverless Google Apps Script + Sheets" },
      { label: "Deployment", value: "Netlify Edge", detail: "Instant static delivery" },
    ],
    stack: ["HTML/CSS", "JavaScript", "Google Apps Script", "Google Sheets", "Netlify"],
    theme: { surface: "paper" },
    accent: { bg: "var(--rc-case-wedding)", ink: "var(--rc-night)" },
    links: [
      { label: "GitHub Profile", href: "https://github.com/Devarsh-44" },
      { label: "Portfolio Archive", href: "https://www.devarshkotak.com/case-studies" },
    ],
    visualHighlights: [
      "Editorial serif invitation typography paired with crisp confirmation pills",
      "Real-time collaborative spreadsheet sync with zero hosting overhead",
    ],
    glance: {
      challenge: "Non-technical hosts needed multi-event RSVPs their family could read and filter, without paying for a database.",
      approach: "An editorial invitation backed by a serverless Apps Script endpoint that validates answers and writes straight to Google Sheets.",
      outcome: "142+ guest responses synced with zero maintenance and no tracking.",
    },
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}

/* ------------------------------------------------------------------ */
/* About — founder story. Facts confirmed by Devarsh on 2026-12-03.    */
/* Do not add personal claims here without asking him first.           */
/* ------------------------------------------------------------------ */

export const ABOUT = {
  statement:
    "I studied Computer Science because I loved data, AI and machine learning. Somewhere along the way I fell harder for design. So after my degree, I chose to do what I really like.",
  whyStudio:
    "Most projects lose something between the designer and the developer. Here there is no gap: I design it, I build it, and I stay with it after launch. You talk to one person who knows every decision, from the first sketch to the last line of code.",
  why: "Mantissa is my studio. It started as RCintel, and the new name says what I care about. In maths the mantissa is the digits after the decimal point, the part that carries a number's precision. I still take freelance work on the side, but this is the thing I can point to and say: that's mine.",
  facts: [
    { label: "Based", value: "India, working with clients worldwide" },
    { label: "Team", value: "A solo founder, for now" },
    { label: "Off the clock", value: "A lifelong Formula 1 fan" },
  ],
  timeline: [
    { when: "Degree", what: "Bachelor's in Computer Science, with a soft spot for data and AI/ML." },
    { when: "2024", what: "First freelance commission: a wedding invitation and RSVP portal." },
    { when: "2026", what: "RI360, the Safal Vidyalaya redesign, Portfolio v2 and the RCintel brand system." },
    { when: "Dec 2026", what: "RCintel becomes Mantissa." },
    { when: "Jan 2027", what: "Mantissa opens." },
  ],
};

/** Onboarding (/start) project types. */
export const PROJECT_TYPES = [
  {
    id: "brand",
    title: "Brand identity",
    line: "A new mark, or a rebrand that finally fits.",
    includes: ["Logo family", "Colour and type system", "Guidelines"],
  },
  {
    id: "product",
    title: "Product UI/UX",
    line: "A web app or dashboard people understand on first use.",
    includes: ["UX audit", "Flows and prototypes", "Production UI"],
  },
  {
    id: "website",
    title: "Website",
    line: "A site designed and built in Next.js, ready to ship.",
    includes: ["Structure and copy", "Design", "Build and launch"],
  },
  {
    id: "system",
    title: "Design system",
    line: "Tokens and components so the product stays consistent.",
    includes: ["Token architecture", "Component kit", "Motion spec"],
  },
  {
    id: "data",
    title: "Data and telemetry UI",
    line: "Dense data, made readable, from sports to SaaS.",
    includes: ["Custom charts", "Data pipelines", "HMI screens"],
  },
  {
    id: "unsure",
    title: "Not sure yet",
    line: "Tell me the problem and we'll shape the project together.",
    includes: ["A short call", "A written proposal"],
  },
] as const;

/**
 * Services. `line`/`deliverables` are the short forms (home page cards);
 * `goodFor`, `includes` and `outcome` are the full detail on /services.
 * `work` links only to real case studies.
 */
export const SERVICES = [
  {
    id: "brand",
    title: "Brand identity",
    line: "Marks, colour and type that hold up from a 16 px favicon to hot-foil print.",
    deliverables: ["Logo family and lockups", "Colour and type system", "Brand guidelines"],
    work: ["rcintel-brand-system"],
    goodFor: ["New studios and products that need to look like something from day one", "Brands that have outgrown a logo made in a hurry", "Teams that need one identity across web, print and product"],
    includes: [
      { title: "Discovery and brief", detail: "What the brand has to say, to whom, and the few rules every later choice must answer to." },
      { title: "Logo family", detail: "A primary mark plus the smaller versions it needs, such as a monogram, badge and horizontal lockup, with size rules so it never breaks." },
      { title: "Colour and type", detail: "A palette in fixed proportions with every text pairing contrast-checked, and typefaces that each have one job." },
      { title: "Brand assets", detail: "Favicons, social images and stationery, with every file exported in the formats you will need." },
      { title: "Guidelines", detail: "A written guide with the rules and the reasons behind them, so anyone can use the brand correctly." },
    ],
    outcome: "A brand that holds from a browser tab to a printed card, and a guide that keeps it consistent.",
  },
  {
    id: "product",
    title: "Product UI/UX",
    line: "Audits, flows and production interfaces that people understand on first use.",
    deliverables: ["UX and IA audit", "Flows and prototypes", "Production-ready UI"],
    work: ["safal-vidyalaya", "ri360", "tessra"],
    goodFor: ["Web apps and dashboards that people find confusing", "New products going from an idea to a first version", "Teams that want a designer who can also build the front end"],
    includes: [
      { title: "UX audit", detail: "A walk through the current product as your users see it: what blocks them, and why." },
      { title: "Information architecture", detail: "Navigation and content organised around what people actually come to do." },
      { title: "Flows and wireframes", detail: "The key journeys mapped in low fidelity and agreed before anything is polished." },
      { title: "Prototypes", detail: "Clickable Figma prototypes to review together and test with real users." },
      { title: "Production UI", detail: "Final screens for every state, including empty, loading and error, on desktop and mobile, ready to build or built." },
    ],
    outcome: "An interface people understand on first use, designed right down to the edge cases.",
  },
  {
    id: "web",
    title: "Websites and motion",
    line: "Sites designed and built in Next.js, with motion that explains instead of decorates.",
    deliverables: ["Structure and copy", "Design and build", "Motion and launch"],
    work: ["portfolio-v2", "wedding-rsvp"],
    goodFor: ["Studios, schools, products and personal brands that need a site that works", "Sites that are slow, dated or hard to update", "Launches that need to look and feel premium"],
    includes: [
      { title: "Structure and copy", detail: "A page plan, the messaging and the words, written for the people you want to reach." },
      { title: "Design", detail: "Every page designed in Figma for desktop and phone, in your brand." },
      { title: "Build", detail: "Built in Next.js and set up so the content you need to change is easy to change." },
      { title: "Motion", detail: "Transitions and interactions that explain things, with a calm version for people who prefer reduced motion." },
      { title: "Launch", detail: "Search basics, share images, analytics, speed and accessibility checks, then deployment." },
    ],
    outcome: "A fast, accessible site that is live, measured and easy to keep up to date.",
  },
  {
    id: "systems",
    title: "Design systems",
    line: "Tokens and components shared by Figma and code, so products stay consistent as they grow.",
    deliverables: ["Token architecture", "Component kit", "Motion specification"],
    work: ["portfolio-v2", "rcintel-brand-system"],
    goodFor: ["Products where every screen looks slightly different", "Teams growing past one designer", "Brands moving from a style guide to a working system"],
    includes: [
      { title: "Audit", detail: "An inventory of the colours, type and components already in use, and where they disagree." },
      { title: "Tokens", detail: "Colour, type, spacing and motion as named tokens, shared by Figma and code." },
      { title: "Component kit", detail: "Buttons, forms, cards, navigation and more, with their states and variants, in Figma and in code." },
      { title: "Motion specification", detail: "Named easings and durations, so animation feels the same everywhere." },
      { title: "Documentation", detail: "How and when to use each piece, so the system survives the handover." },
    ],
    outcome: "One source of truth that keeps the product consistent as it grows.",
  },
  {
    id: "data",
    title: "Data and telemetry UI",
    line: "Dense, live data made readable, from race strategy to SaaS dashboards.",
    deliverables: ["Custom SVG charts", "Data pipelines", "HMI and dashboard screens"],
    work: ["ri360"],
    goodFor: ["Dashboards with too many numbers and too little meaning", "Sports, operations and analytics products", "Teams with good data and no clear way to show it"],
    includes: [
      { title: "Data audit", detail: "Checking the data before designing on it: duplicates, gaps, and what can be trusted." },
      { title: "Pipelines", detail: "Python scripts that collect, clean and model the data, scheduled to update on their own." },
      { title: "Custom charts", detail: "Hand-built SVG charts styled to your system rather than a chart library's defaults." },
      { title: "Dashboards and HMI screens", detail: "Screens designed to be read at speed, from analysis views to live displays." },
      { title: "Method page", detail: "Plain explanations of how each number is made and what it cannot tell you." },
    ],
    outcome: "Data people can read at a glance and trust, kept current without anyone running it by hand.",
  },
] as const;

import { CASE_STUDIES, type CaseStudyFilm } from "@/lib/studio-data";

/**
 * Everything on the Media page lives here.
 *
 * To add a poster: put the image in /public/media/ and add one entry to
 * POSTERS with its size in pixels. A .webp keeps the page fast. Posters
 * all show at the same height, so a row lines up whatever their shape.
 *
 * To add a carousel: put the whole strip (all slides side by side, as one
 * image) in /public/media/ and add one entry to CAROUSELS with its size and
 * how many slides it holds. On a phone it swipes one slide at a time.
 *
 * To add a reel: put the vertical .mp4 (540 wide is plenty) and a still
 * (.jpg) in /public/media/ and add one entry to REELS. Reels play muted
 * when they come into view, with a button to turn the sound on.
 *
 * To add a film: put the .mp4 and a still (.jpg) in /public/media/ and add
 * one entry to FILMS. The first film opens wide as you scroll; the rest
 * play in a widescreen frame.
 */

export interface MediaPoster {
  src: string;
  alt: string;
  title: string;
  /** Short line under the title: what it was for. */
  caption: string;
  year: string;
  width: number;
  height: number;
}

export interface MediaCarousel {
  /** All slides side by side in one image. */
  src: string;
  alt: string;
  title: string;
  caption: string;
  year: string;
  width: number;
  height: number;
  slides: number;
}

export interface MediaReel {
  src: string;
  poster: string;
  title: string;
  caption: string;
  /** What happens in the reel, for screen readers and anyone with motion off. */
  description: string;
  /** Length, as shown, e.g. "0:09". */
  length: string;
  width: number;
  height: number;
}

export const REELS: MediaReel[] = [
  {
    src: "/media/reel-torch.mp4",
    poster: "/media/reel-torch.jpg",
    title: "Lights on",
    caption: "A spotlight finds each thing the studio makes",
    description:
      "A small capsule character swings a spotlight across a dark stage. Each beam reveals one service: brand identity, product UI/UX, and motion and film. The light opens onto the RCintel mark: a design studio of one, opening January 2027.",
    length: "0:09",
    width: 540,
    height: 960,
  },
  {
    src: "/media/reel-grid.mp4",
    poster: "/media/reel-grid.jpg",
    title: "This is my work",
    caption: "The studio's projects, then its Instagram grid",
    description:
      "This is my work: the screens of Tessra, Safal Vidyalaya and RI360 flip past in turn. Then the rc.intel Instagram profile fills in post by post, and the page closes on the round RCintel badge.",
    length: "0:10",
    width: 540,
    height: 960,
  },
  {
    src: "/media/reel-mark.mp4",
    poster: "/media/reel-mark.jpg",
    title: "Building the mark",
    caption: "How the RCintel mark is drawn and where it lives",
    description:
      "Start with a capsule: the RCintel mark is drawn on a grid, a capsule with two eyes inside a selection frame. It becomes an app icon on a home screen, then shows it works in one colour on any surface, and ends on the full RCintel logo on navy.",
    length: "0:21",
    width: 540,
    height: 960,
  },
];

const ri360Films = CASE_STUDIES.find((s) => s.slug === "ri360")?.films ?? [];

export const FILMS: CaseStudyFilm[] = [...ri360Films];

export const POSTERS: MediaPoster[] = [
  {
    src: "/media/poster-founder.webp",
    alt: "Black and white poster of Devarsh in a hoodie, with DEVARSH KOTAK set huge in black over a cream ground and a blue arc behind him",
    title: "Founder poster",
    caption: "Personal poster for the RCintel launch",
    year: "2026",
    width: 1000,
    height: 1333,
  },
  {
    src: "/media/poster-clarity.webp",
    alt: "Navy poster: good design isn't decoration, it's clarity, set large in almond beside a grid of cartoon eyes, dotted circles and hand-drawn stars",
    title: "Good design is clarity",
    caption: "Launch poster for the RCintel Instagram",
    year: "2026",
    width: 1080,
    height: 1350,
  },
  {
    src: "/media/poster-noted.webp",
    alt: "Cream poster: NOTED in big blue letters behind a sleepy-eyed badge face, with the line I read the brief. I read it again. I have one question.",
    title: "Noted",
    caption: "A studio-life poster about reading the brief",
    year: "2026",
    width: 1080,
    height: 1350,
  },
];

export const CAROUSELS: MediaCarousel[] = [
  {
    src: "/media/carousel-ri360.webp",
    alt: "Three-slide RI360 carousel. Slide 1, black: A race you can re-run, under five red start lights. Slide 2, cream: Change the tyres, with a phone showing the Strategy lab and a hand-written swap one. Slide 3, red: Watch every lap change, with a chequered flag and a lap-gap chart.",
    title: "RI360 launch carousel",
    caption: "Lights out, pit stop, flag: the app in three swipes",
    year: "2026",
    width: 3240,
    height: 1350,
    slides: 3,
  },
  {
    src: "/media/carousel-launch.webp",
    alt: "Three-slide RCintel launch carousel. Slide 1: the good design is clarity poster. Slide 2: the person behind it, a magazine-style cover of Devarsh, Founder and Designer. Slide 3: the Noted poster.",
    title: "RCintel launch carousel",
    caption: "What the studio believes, who runs it, and how a brief is read",
    year: "2026",
    width: 1620,
    height: 675,
    slides: 3,
  },
];

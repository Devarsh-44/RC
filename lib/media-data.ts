import { CASE_STUDIES, type CaseStudyFilm } from "@/lib/studio-data";

/**
 * Everything on the Media page lives here.
 *
 * To add a poster: put the image in /public/media/ and add one entry to
 * POSTERS with its size in pixels (the page never shows it bigger than that,
 * so it stays sharp).
 *
 * To add a carousel: put the whole strip (all slides side by side, as one
 * image) in /public/media/ and add one entry to CAROUSELS with its size and
 * how many slides it holds. On a phone it swipes one slide at a time.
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

const ri360Films = CASE_STUDIES.find((s) => s.slug === "ri360")?.films ?? [];

export const FILMS: CaseStudyFilm[] = [...ri360Films];

export const POSTERS: MediaPoster[] = [
  {
    src: "/about/poster-devarsh.jpg",
    alt: "Black and white poster of Devarsh in a hoodie, with DEVARSH KOTAK set huge in black over a cream ground and a blue arc behind him",
    title: "Founder poster",
    caption: "Personal poster for the RCintel launch",
    year: "2026",
    width: 1000,
    height: 1333,
  },
  {
    src: "/media/poster-clarity.png",
    alt: "Navy poster: good design isn't decoration, it's clarity, set large in almond beside a grid of cartoon eyes, dotted circles and hand-drawn stars",
    title: "Good design is clarity",
    caption: "Launch poster for the RCintel Instagram",
    year: "2026",
    width: 1080,
    height: 1350,
  },
  {
    src: "/media/poster-noted.png",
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
    src: "/media/carousel-ri360.png",
    alt: "Three-slide RI360 carousel. Slide 1, black: A race you can re-run, under five red start lights. Slide 2, cream: Change the tyres, with a phone showing the Strategy lab and a hand-written swap one. Slide 3, red: Watch every lap change, with a chequered flag and a lap-gap chart.",
    title: "RI360 launch carousel",
    caption: "Lights out, pit stop, flag: the app in three swipes",
    year: "2026",
    width: 3240,
    height: 1350,
    slides: 3,
  },
  {
    src: "/media/carousel-launch.png",
    alt: "Three-slide RCintel launch carousel. Slide 1: the good design is clarity poster. Slide 2: the person behind it, a magazine-style cover of Devarsh, Founder and Designer. Slide 3: the Noted poster.",
    title: "RCintel launch carousel",
    caption: "What the studio believes, who runs it, and how a brief is read",
    year: "2026",
    width: 1620,
    height: 675,
    slides: 3,
  },
];

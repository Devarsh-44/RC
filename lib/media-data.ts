import { CASE_STUDIES, type CaseStudyFilm } from "@/lib/studio-data";

/**
 * Everything on the Media page lives here.
 *
 * To add a poster: put the image in /public/media/ and add one entry to
 * POSTERS with its size in pixels (the page never shows it bigger than that,
 * so it stays sharp).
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
    src: "/about/plate-01.png",
    alt: "Plate 01: a dotted grid on dark navy with a single almond racing line winding through it, titled Racing + Intelligence",
    title: "Plate 01",
    caption: "Signal, into form. A study for the RCintel brand",
    year: "2026",
    width: 1600,
    height: 2000,
  },
];

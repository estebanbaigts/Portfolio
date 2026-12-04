import type { Localized } from '../i18n';
import { EXPERIMENTS, PRODUCTS, type ProjectMedia } from './projects';

/* ------------------------------------------------------------------------ */
/* About                                                                     */
/* ------------------------------------------------------------------------ */

export const ABOUT = {
  lead: {
    fr: 'Creative developer, je conçois des expériences numériques, des applications, des interfaces et des expériences interactives.',
    en: 'A creative developer, I design digital experiences, applications, interfaces and interactive experiences.',
  } satisfies Localized,
  body: {
    fr: 'J’écris le code et je dessine ce qu’il affiche : des scènes WebGL pilotées par le scroll, des shaders écrits à la main, et des produits qui tiennent debout — une app macOS native, une extension Chrome, des outils. Chaque projet ci-dessous est public, avec son code.',
    en: 'I write the code and design what it shows: scroll-driven WebGL scenes, hand-written shaders, and products that stand on their own — a native macOS app, a Chrome extension, tools. Every project below is public, with its code.',
  } satisfies Localized,
  domains: [
    { name: 'Creative Development', note: { fr: 'Le code comme matière', en: 'Code as a material' } },
    { name: 'Three.js & WebGL', note: { fr: 'Scènes temps réel, GLSL', en: 'Real-time scenes, GLSL' } },
    { name: 'GSAP & animations', note: { fr: 'Timelines liées au scroll', en: 'Scroll-bound timelines' } },
    { name: 'Frontend Development', note: { fr: 'React, TypeScript, Vite', en: 'React, TypeScript, Vite' } },
    { name: 'AI & Agent Engineering', note: { fr: 'Agents qui demandent avant d’agir', en: 'Agents that ask before acting' } },
    { name: 'Digital Product Development', note: { fr: 'De l’idée à la release', en: 'From idea to release' } },
    { name: 'UI/UX Design', note: { fr: 'Interfaces lisibles et honnêtes', en: 'Clear, honest interfaces' } },
    { name: 'Webdesign', note: { fr: 'Mise en page, typographie, rythme', en: 'Layout, type, rhythm' } },
  ] as { name: string; note: Localized }[],
};

/* ------------------------------------------------------------------------ */
/* Web design — Ilan Varo                                                    */
/* ------------------------------------------------------------------------ */

const plate = (src: string, fr: string, en: string, ratio: number): ProjectMedia => ({
  src: `media/ilan/${src}.webp`,
  alt: { fr, en },
  ratio,
});

export const WEBDESIGN = {
  name: 'Ilan Varo',
  role: { fr: 'Photographe — site fictif', en: 'Photographer — fictional site' } satisfies Localized,
  summary: {
    fr: 'Le site d’un photographe imaginaire, pensé comme une exposition : un anneau de tirages, un couloir, une planche contact, une visionneuse. Les douze photographies n’en sont pas : ce sont des compositions générées dans un canvas, sans aucune image.',
    en: 'The site of an imaginary photographer, built as an exhibition: a ring of prints, a corridor, a contact sheet, a viewer. The twelve photographs are not photographs: they are compositions generated in a canvas, without a single image.',
  } satisfies Localized,
  live: 'https://estebanbaigts.github.io/Ilan-Varo-Photographe/',
  repo: 'https://github.com/estebanbaigts/Ilan-Varo-Photographe',
  tech: ['JavaScript', 'Three.js', 'GLSL', 'Canvas 2D'],
  /** The exhibition, in the order of the visit. */
  plates: [
    { media: plate('hero', 'L’anneau de tirages en ouverture', 'The ring of prints opening the site', 1.6), caption: { fr: 'L’anneau', en: 'The ring' }, size: 'wide' },
    { media: plate('series-03', 'Série, tirage 03', 'Series, print 03', 1.6), caption: { fr: 'Tirage 03', en: 'Print 03' }, size: 'tall' },
    { media: plate('series-07', 'Série, tirage 07', 'Series, print 07', 1.6), caption: { fr: 'Tirage 07', en: 'Print 07' }, size: 'small' },
    { media: plate('contact-sheet', 'La planche contact et sa vague au survol', 'The contact sheet and its hover wave', 1.6), caption: { fr: 'Planche contact', en: 'Contact sheet' }, size: 'wide' },
    { media: plate('viewer', 'La visionneuse et sa transition en tuiles', 'The viewer and its tile transition', 1.6), caption: { fr: 'Visionneuse', en: 'Viewer' }, size: 'medium' },
    { media: plate('series-11', 'Série, tirage 11', 'Series, print 11', 1.6), caption: { fr: 'Tirage 11', en: 'Print 11' }, size: 'small' },
    { media: plate('mobile', 'La version mobile', 'The mobile version', 900 / 1532), caption: { fr: 'Mobile', en: 'Mobile' }, size: 'portrait' },
    { media: plate('contact', 'La page contact', 'The contact page', 1.6), caption: { fr: 'Contact', en: 'Contact' }, size: 'medium' },
  ] as { media: ProjectMedia; caption: Localized; size: 'wide' | 'tall' | 'small' | 'medium' | 'portrait' }[],
  /** The design decisions, read from the code. */
  notes: [
    {
      title: { fr: 'Parcours', en: 'Journey' },
      text: { fr: 'Anneau, couloir, planche contact, visionneuse, contact : la visite d’une galerie, dans l’ordre.', en: 'Ring, corridor, contact sheet, viewer, contact: a gallery visit, in order.' },
    },
    {
      title: { fr: 'Matière', en: 'Texture' },
      text: { fr: 'Grain, distorsion liée à la vitesse du scroll et aberration chromatique, dosés pour rester photographiques.', en: 'Grain, scroll-velocity distortion and chromatic aberration, dosed to stay photographic.' },
    },
    {
      title: { fr: 'Typographie', en: 'Type' },
      text: { fr: 'Big Shoulders Display pour les titres, IBM Plex Mono pour les légendes, Inter Tight pour le texte.', en: 'Big Shoulders Display for titles, IBM Plex Mono for captions, Inter Tight for text.' },
    },
    {
      title: { fr: 'Palette', en: 'Palette' },
      text: { fr: 'Encre #0b0c0e, papier #ecebe6, un seul ton chaud #d6c2a0.', en: 'Ink #0b0c0e, paper #ecebe6, a single warm tone #d6c2a0.' },
      swatches: ['#0b0c0e', '#ecebe6', '#d6c2a0'],
    },
    {
      title: { fr: 'Interaction', en: 'Interaction' },
      text: { fr: 'Curseur sur mesure, vague au survol de la planche, transition en tuiles vers la visionneuse.', en: 'Custom cursor, a wave over the contact sheet, a tile transition into the viewer.' },
    },
  ] as { title: Localized; text: Localized; swatches?: string[] }[],
};

/* ------------------------------------------------------------------------ */
/* Expertise — only what the repositories confirm                            */
/* ------------------------------------------------------------------------ */

export interface ExpertiseGroup {
  title: Localized;
  text: Localized;
  /** Technology → the projects whose code uses it. */
  items: { name: string; projects: string[] }[];
}

const ALL = [...EXPERIMENTS, ...PRODUCTS, { name: WEBDESIGN.name, tech: WEBDESIGN.tech }];

/** Projects whose stack lists one of the given names, read from the content above. */
const usedBy = (...names: string[]) => ALL.filter((p) => p.tech.some((t) => names.includes(t))).map((p) => p.name);

const item = (name: string, ...aliases: string[]) => ({ name, projects: usedBy(name, ...aliases) });

export const EXPERTISE: ExpertiseGroup[] = [
  {
    title: { fr: 'Temps réel & 3D', en: 'Real time & 3D' },
    text: { fr: 'Scènes WebGL, shaders écrits à la main, géométrie générée par le code.', en: 'WebGL scenes, hand-written shaders, geometry generated in code.' },
    items: [item('Three.js'), item('React Three Fiber'), item('GLSL'), item('Canvas 2D')],
  },
  {
    title: { fr: 'Mouvement', en: 'Motion' },
    text: { fr: 'Une timeline maîtresse par expérience, le scroll comme tête de lecture.', en: 'One master timeline per experience, the scroll as the playhead.' },
    items: [item('GSAP'), item('ScrollTrigger'), item('Lenis'), item('Remotion')],
  },
  {
    title: { fr: 'Frontend', en: 'Frontend' },
    text: { fr: 'Des applications typées, rapides à charger, avec un état minimal.', en: 'Typed applications, quick to load, with minimal state.' },
    items: [item('TypeScript'), item('JavaScript'), item('React'), item('Zustand'), item('Vite'), item('Node.js', 'esbuild')],
  },
  {
    title: { fr: 'Produits & natif', en: 'Products & native' },
    text: { fr: 'Une app macOS sans dépendance tierce, une extension Chrome, un outil de mesure.', en: 'A macOS app with no third-party dependency, a Chrome extension, a measuring tool.' },
    items: [item('Swift 6'), item('SwiftUI', 'AppKit'), item('Chrome Extension MV3'), item('Python'), item('OpenCV')],
  },
  {
    title: { fr: 'IA & agents', en: 'AI & agents' },
    text: {
      fr: 'Des agents qui planifient, demandent la permission, exécutent puis vérifient. Intégrations : Claude Code, Anthropic, OpenAI, Gemini, Ollama, et les API GitHub, Notion, Gmail, Open-Meteo.',
      en: 'Agents that plan, ask for permission, run, then verify. Integrations: Claude Code, Anthropic, OpenAI, Gemini, Ollama, and the GitHub, Notion, Gmail and Open-Meteo APIs.',
    },
    items: [
      { name: 'AI agents', projects: ['Yumi'] },
      { name: 'APIs', projects: ['Summit', 'Yumi'] },
    ],
  },
  {
    title: { fr: 'Qualité & livraison', en: 'Quality & delivery' },
    text: { fr: 'Tests unitaires et de bout en bout, builds et releases automatisés.', en: 'Unit and end-to-end tests, automated builds and releases.' },
    items: [item('Vitest'), item('Playwright'), item('Swift Testing'), item('GitHub Actions')],
  },
];

/* ------------------------------------------------------------------------ */
/* Contact                                                                   */
/* ------------------------------------------------------------------------ */

/**
 * Only real, public links. LinkedIn and e-mail stay empty until they are
 * provided: an empty value hides the link instead of showing a made-up one.
 */
export const CONTACT = {
  github: 'https://github.com/estebanbaigts',
  linkedin: '',
  email: '',
};

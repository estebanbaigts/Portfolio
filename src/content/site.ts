import type { Localized } from '../i18n';
import { EXPERIMENTS, PRODUCTS, type ProjectMedia } from './projects';

/* ------------------------------------------------------------------------ */
/* About                                                                     */
/* ------------------------------------------------------------------------ */

export const ABOUT = {
  lead: {
    fr: 'Ingénieur IA, je conçois des agents et des automatisations reliés aux outils métier, et les applications web qui les portent. À côté, je fais du web design.',
    en: 'An AI engineer, I build agents and automations wired into business tools, and the web applications that carry them. On the side, I do web design.',
  } satisfies Localized,
  body: {
    fr: 'Fondateur d’Elixyre, une agence d’automatisation et d’agents IA pour PME. Je travaille avec les API Claude et OpenAI, Make, n8n et UiPath, et je développe en Python, TypeScript et React. Les scènes WebGL, les shaders et les sites de ce portfolio sont l’autre moitié du travail. Chaque projet ci-dessous est public, avec son code.',
    en: 'Founder of Elixyre, an automation and AI agent agency for small businesses. I work with the Claude and OpenAI APIs, Make, n8n and UiPath, and I build in Python, TypeScript and React. The WebGL scenes, shaders and sites in this portfolio are the other half of the work. Every project below is public, with its code.',
  } satisfies Localized,
  domains: [
    { name: { fr: 'IA & agents', en: 'AI & Agent Engineering' }, note: { fr: 'Agents reliés à l’API Claude', en: 'Agents on the Claude API' } },
    { name: { fr: 'Automatisation', en: 'Automation' }, note: { fr: 'Make, n8n, UiPath certifié', en: 'Make, n8n, UiPath certified' } },
    { name: { fr: 'Développement front-end', en: 'Frontend Development' }, note: { fr: 'React, TypeScript, Vite', en: 'React, TypeScript, Vite' } },
    { name: { fr: 'Produits numériques', en: 'Digital Product Development' }, note: { fr: 'De l’idée à la release', en: 'From idea to release' } },
    { name: { fr: 'Développement créatif', en: 'Creative Development' }, note: { fr: 'Le code comme matière', en: 'Code as a material' } },
    { name: { fr: 'Three.js & WebGL', en: 'Three.js & WebGL' }, note: { fr: 'Scènes temps réel, GLSL', en: 'Real-time scenes, GLSL' } },
    { name: { fr: 'GSAP & animations', en: 'GSAP & animations' }, note: { fr: 'Timelines liées au scroll', en: 'Scroll-bound timelines' } },
    { name: { fr: 'UI/UX & web design', en: 'UI/UX & Web design' }, note: { fr: 'Mise en page, typographie, rythme', en: 'Layout, type, rhythm' } },
  ] as { name: Localized; note: Localized }[],
  /** From the CV. */
  experience: [
    {
      role: { fr: 'Fondateur', en: 'Founder' },
      place: 'Elixyre',
      when: { fr: '2025 à aujourd’hui', en: '2025 to now' },
      text: {
        fr: 'Agents IA sur l’API Claude et pipelines Make et n8n pour PME. Un audit automatisé de prospects : analyse du site, qualification, rapport PDF envoyé par email, en 1 h au lieu de 4.',
        en: 'AI agents on the Claude API and Make and n8n pipelines for small businesses. An automated prospect audit: site analysis, qualification, a PDF report sent by email, in 1 hour instead of 4.',
      },
    },
    {
      role: { fr: 'Développeur automatisation, freelance', en: 'Automation developer, freelance' },
      place: 'Morning',
      when: { fr: '3 mois, 2026', en: '3 months, 2026' },
      text: {
        fr: 'Calcul des commissions des brokers et demandes d’achat automatisés de bout en bout, par API entre Attio, Spendesk, Pivot et la data platform. Plus de 1 000 commissions traitées.',
        en: 'Broker commissions and purchase requests automated end to end, through APIs between Attio, Spendesk, Pivot and the data platform. Over 1,000 commissions processed.',
      },
    },
    {
      role: { fr: 'Ingénieur développement', en: 'Development engineer' },
      place: 'Groupe SOS',
      when: { fr: '2025 à 2026', en: '2025 to 2026' },
      text: {
        fr: 'Chatbots sur modèles de langage pour 450 utilisateurs, workflows d’automatisation, intégration d’API IA, en équipe Agile.',
        en: 'Language-model chatbots for 450 users, automation workflows, AI API integration, in an Agile team.',
      },
    },
    {
      role: { fr: 'Développeur logiciel, freelance', en: 'Software developer, freelance' },
      place: 'Omind Neurotechnologies',
      when: { fr: '5 mois, 2024', en: '5 months, 2024' },
      text: {
        fr: 'Outils temps réel pour un prototype d’eye tracking, dont le luxmètre en Python et OpenCV.',
        en: 'Real-time tools for an eye-tracking prototype, including the Python and OpenCV light meter.',
      },
    },
    {
      role: { fr: 'Développeur full stack, freelance', en: 'Full stack developer, freelance' },
      place: 'Masae Analytics',
      when: { fr: '3 mois, 2024', en: '3 months, 2024' },
      text: {
        fr: 'Composants pour une plateforme d’analyse de données, en Python, React et Node.js.',
        en: 'Components for a data analysis platform, in Python, React and Node.js.',
      },
    },
  ] as { role: Localized; place: string; when: Localized; text: Localized }[],
  education: { fr: 'MSc Fintech et stratégies financières, Epitech, 2020 à 2025 · Certification UiPath RPA, 2026', en: 'MSc Fintech and financial strategy, Epitech, 2020 to 2025 · UiPath RPA certification, 2026' } satisfies Localized,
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
  role: { fr: 'Photographe, site fictif', en: 'Photographer, fictional site' } satisfies Localized,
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
  /** Tool → where it was used: projects (read from their stack) or work from the CV. */
  items: { name: string; projects: string[] }[];
}

const ALL = [...EXPERIMENTS, ...PRODUCTS, { name: WEBDESIGN.name, tech: WEBDESIGN.tech }];

/** Projects whose stack lists one of the given names, read from the content above. */
const usedBy = (...names: string[]) => ALL.filter((p) => p.tech.some((t) => names.includes(t))).map((p) => p.name);

/** A tool, proven by the projects that use it and by the work listed in the CV. */
const item = (name: string, work: string[] = [], ...aliases: string[]) => ({ name, projects: [...usedBy(name, ...aliases), ...work] });

export const EXPERTISE: ExpertiseGroup[] = [
  {
    title: { fr: 'IA & agents', en: 'AI & agents' },
    text: {
      fr: 'Des agents qui planifient, demandent la permission, exécutent puis vérifient, et des chatbots sur modèles de langage en production.',
      en: 'Agents that plan, ask for permission, run, then verify, and language-model chatbots in production.',
    },
    items: [
      item('API Claude', ['Yumi', 'Elixyre']),
      item('API OpenAI', ['Yumi']),
      item('LLM & chatbots', ['Groupe SOS']),
      item('Prompt engineering', ['Elixyre', 'Groupe SOS']),
      item('Ollama, Gemini', ['Yumi']),
    ],
  },
  {
    title: { fr: 'Automatisation', en: 'Automation' },
    text: { fr: 'Des workflows reliés aux outils métier, de la collecte des données à l’envoi des résultats.', en: 'Workflows wired into business tools, from collecting the data to sending the results.' },
    items: [
      item('Make', ['Elixyre', 'Groupe SOS']),
      item('n8n', ['Elixyre']),
      item('UiPath', ['Certification 2026']),
      item('Airtable', ['Elixyre']),
      item('Zapier, Power Automate', ['CV']),
    ],
  },
  {
    title: { fr: 'Intégrations API', en: 'API integrations' },
    text: { fr: 'Des systèmes qui se parlent : CRM, achats, données, documents, emails.', en: 'Systems that talk to each other: CRM, procurement, data, documents, e-mail.' },
    items: [
      item('Attio, Spendesk, Pivot', ['Morning']),
      item('Firecrawl, Carbone.io, Resend', ['Elixyre']),
      item('Notion, GitHub', ['Yumi']),
      item('Open-Meteo', ['Summit']),
    ],
  },
  {
    title: { fr: 'Développement', en: 'Development' },
    text: { fr: 'Des applications typées, du back-end au natif.', en: 'Typed applications, from the back end to native.' },
    items: [
      item('Python (FastAPI, Django)', ['Groupe SOS', 'Masae'], 'Python'),
      item('TypeScript'),
      item('JavaScript'),
      item('React', ['Masae']),
      item('Node.js', ['Masae'], 'esbuild'),
      item('Swift, SwiftUI', [], 'Swift 6', 'SwiftUI'),
      item('OpenCV', ['Omind']),
      item('Rust, SQL, C', ['CV']),
    ],
  },
  {
    title: { fr: 'Temps réel & 3D', en: 'Real time & 3D' },
    text: { fr: 'Scènes WebGL, shaders écrits à la main, une timeline maîtresse par expérience.', en: 'WebGL scenes, hand-written shaders, one master timeline per experience.' },
    items: [item('Three.js'), item('React Three Fiber'), item('GLSL'), item('GSAP & ScrollTrigger', [], 'GSAP'), item('Canvas 2D')],
  },
  {
    title: { fr: 'Infrastructure & qualité', en: 'Infrastructure & quality' },
    text: { fr: 'Déployer, tester, automatiser les releases.', en: 'Deploying, testing, automating releases.' },
    items: [
      item('Cloudflare Workers, R2', ['Elixyre']),
      item('AWS, Docker', ['CV']),
      item('GitHub Actions', []),
      item('Vitest, Playwright', [], 'Vitest', 'Playwright'),
    ],
  },
];

/* ------------------------------------------------------------------------ */
/* Contact                                                                   */
/* ------------------------------------------------------------------------ */

/**
 * Only real links, given by Esteban (CV). An empty value hides its link
 * instead of showing a made-up one.
 */
export const CONTACT = {
  github: 'https://github.com/estebanbaigts',
  linkedin: 'https://www.linkedin.com/in/esteban-baigts-elixyre',
  email: 'esteban12baigts@gmail.com',
};

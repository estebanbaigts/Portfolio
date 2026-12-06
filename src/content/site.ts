import type { Localized } from '../i18n';
import { EXPERIMENTS, PRODUCTS, type ProjectMedia } from './projects';

/* ------------------------------------------------------------------------ */
/* About                                                                     */
/* ------------------------------------------------------------------------ */

export const ABOUT = {
  lead: {
    fr: 'Je travaille à la rencontre du développement créatif, de l’ingénierie logicielle et de l’intelligence artificielle.',
    en: 'I work where creative development, software engineering and artificial intelligence meet.',
  } satisfies Localized,
  body: {
    fr: 'Je conçois des expériences web immersives et interactives, je développe des applications et des produits logiciels, et je construis des agents IA et des automatisations reliés aux outils métier. Fondateur d’Elixyre, j’accompagne aussi les entreprises dans la conception et le développement de solutions numériques sur mesure. Chaque projet est une occasion d’explorer une idée, de résoudre un problème ou de repousser ce que le web sait faire.',
    en: 'I design immersive, interactive web experiences, build applications and software products, and make AI agents and automations wired into business tools. As the founder of Elixyre, I also help companies design and build tailor-made digital solutions. Every project is a chance to explore an idea, solve a problem or push what the web can do.',
  } satisfies Localized,
  /** The three practices, each with the work that proves it. */
  domains: [
    {
      name: { fr: 'Développement créatif', en: 'Creative Development' },
      note: { fr: 'Expériences immersives, 3D temps réel, shaders, animation', en: 'Immersive experiences, real-time 3D, shaders, motion' },
      proof: 'OCEAN · Summit · Void · Automata · Ilan Varo',
    },
    {
      name: { fr: 'IA & ingénierie logicielle', en: 'AI & Software Engineering' },
      note: { fr: 'Agents IA, applications web et natives, architecture', en: 'AI agents, web and native apps, architecture' },
      proof: 'Yumi · Poterne · Elixyre · Groupe SOS',
    },
    {
      name: { fr: 'Création de produits numériques', en: 'Digital Product Creation' },
      note: { fr: 'Produits, interfaces et sites sur mesure', en: 'Products, interfaces and tailor-made websites' },
      proof: 'Yumi · Poterne · Luxmeter · Elixyre',
    },
  ] as { name: Localized; note: Localized; proof: string }[],
  /** From the CV. */
  experience: [
    {
      role: { fr: 'Fondateur', en: 'Founder' },
      place: 'Elixyre',
      when: { fr: '2025 à aujourd’hui', en: '2025 to now' },
      text: {
        fr: 'Agents IA sur l’API Claude, automatisations Make et n8n, solutions et sites internet sur mesure pour les PME. Un audit automatisé de prospects : analyse du site, qualification, rapport PDF envoyé par email. Une heure au lieu de quatre, 20 entreprises auditées.',
        en: 'AI agents on the Claude API, Make and n8n automations, tailor-made solutions and websites for small businesses. An automated prospect audit: site analysis, qualification, a PDF report sent by email. One hour instead of four, 20 companies audited.',
      },
    },
    {
      role: { fr: 'Développeur automatisation, freelance', en: 'Automation developer, freelance' },
      place: 'Morning',
      when: { fr: '3 mois, 2026', en: '3 months, 2026' },
      text: {
        fr: 'Calcul des commissions des brokers automatisé de bout en bout et demandes d’achat générées automatiquement, par API entre Attio, Spendesk, Pivot et la plateforme de données interne. Plus de 1 000 commissions traitées, et 5 h gagnées par semaine sur les emails personnalisés envoyés aux brokers.',
        en: 'Broker commission calculation automated end to end and purchase requests generated automatically, through APIs between Attio, Spendesk, Pivot and the internal data platform. Over 1,000 commissions processed, and 5 hours saved each week on the personalised emails sent to brokers.',
      },
    },
    {
      role: { fr: 'Ingénieur développement, CDD', en: 'Development engineer, fixed-term contract' },
      place: 'Groupe SOS',
      when: { fr: '2025 à 2026', en: '2025 to 2026' },
      text: {
        fr: 'Chatbots sur modèles de langage pour 450 utilisateurs, workflows métier et orchestration de processus, intégration d’API IA et de services tiers, en équipe Agile.',
        en: 'Language-model chatbots for 450 users, business workflows and process orchestration, AI and third-party API integration, in an Agile team.',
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
  education: { fr: 'Certification UiPath RPA, juin 2026 · MSc Fintech et stratégies financières, Epitech, 2020 à 2025', en: 'UiPath RPA certification, June 2026 · MSc Fintech and financial strategy, Epitech, 2020 to 2025' } satisfies Localized,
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
    title: { fr: 'Développement créatif', en: 'Creative Development' },
    text: {
      fr: 'Des scènes WebGL et des shaders écrits à la main, une timeline maîtresse par expérience, la résolution ajustée au fps mesuré.',
      en: 'WebGL scenes and hand-written shaders, one master timeline per experience, resolution tuned to the measured fps.',
    },
    items: [item('Three.js'), item('React Three Fiber'), item('WebGL & GLSL', [], 'GLSL'), item('GSAP & ScrollTrigger', [], 'GSAP'), item('Canvas 2D')],
  },
  {
    title: { fr: 'IA & systèmes intelligents', en: 'AI & Intelligent Systems' },
    text: {
      fr: 'Des agents qui planifient, demandent la permission, exécutent puis vérifient, et des chatbots sur modèles de langage en production.',
      en: 'Agents that plan, ask for permission, run, then verify, and language-model chatbots in production.',
    },
    items: [
      item('API Claude', ['Yumi', 'Elixyre']),
      item('API OpenAI', ['Yumi']),
      item('LLM & chatbots', ['Groupe SOS']),
      item('Agents & orchestration', ['Yumi', 'Elixyre']),
      item('Ollama, Gemini', ['Yumi']),
      item('Prompt engineering', ['Elixyre', 'Groupe SOS']),
    ],
  },
  {
    title: { fr: 'Ingénierie logicielle', en: 'Software Engineering' },
    text: { fr: 'Des applications typées, du navigateur au natif, et des architectures qui disent ce qu’elles font.', en: 'Typed applications, from the browser to native, and architectures that say what they do.' },
    items: [
      item('TypeScript'),
      item('JavaScript'),
      item('Python', ['Groupe SOS', 'Masae']),
      item('React', ['Masae']),
      item('Node.js', ['Masae'], 'esbuild'),
      item('Swift 6, SwiftUI', [], 'Swift 6', 'SwiftUI'),
      item('Extensions Chrome', [], 'Chrome Extension MV3'),
      item('OpenCV', ['Omind']),
    ],
  },
  {
    title: { fr: 'Automatisation & infrastructure', en: 'Automation & Infrastructure' },
    text: { fr: 'Des workflows reliés aux outils métier, des déploiements et des tests automatisés.', en: 'Workflows wired into business tools, automated deployments and tests.' },
    items: [
      item('Make', ['Elixyre', 'Groupe SOS']),
      item('n8n', ['Elixyre']),
      item('UiPath', ['Certification 2026']),
      item('API : Attio, Spendesk, Pivot', ['Morning']),
      item('Airtable, Firecrawl, Carbone.io', ['Elixyre']),
      item('Cloudflare Workers, R2', ['Elixyre']),
      item('AWS, Docker', ['CV']),
      item('GitHub Actions'),
      item('Vitest, Playwright, Swift Testing', [], 'Vitest', 'Playwright', 'Swift Testing'),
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

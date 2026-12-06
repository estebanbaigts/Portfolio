import type { Localized } from '../i18n';

/**
 * Every fact below comes from the project's own repository (README, code,
 * docs) as audited in docs/AUDIT.md. Nothing is invented: no users, no
 * figures, no features the code does not have.
 */

export type ProjectStatus = 'complete' | 'in-progress' | 'alpha' | 'beta' | 'prototype' | 'utility';

export const STATUS_LABEL: Record<ProjectStatus, Localized> = {
  complete: { fr: 'Expérimentation aboutie', en: 'Completed experiment' },
  'in-progress': { fr: 'En développement', en: 'In development' },
  alpha: { fr: 'Alpha publique', en: 'Public alpha' },
  beta: { fr: 'Bêta publique', en: 'Public beta' },
  prototype: { fr: 'Prototype', en: 'Prototype' },
  utility: { fr: 'Outil', en: 'Utility' },
};

export interface ProjectMedia {
  src: string;
  alt: Localized;
  /** Width / height, to reserve the space before the image loads. */
  ratio: number;
}

export interface ProjectLink {
  label: Localized;
  href: string;
}

export interface Project {
  id: string;
  name: string;
  /** Short line under the name. */
  kicker: Localized;
  status: ProjectStatus;
  statusNote?: Localized;
  summary: Localized;
  highlights: Localized<string[]>;
  tech: string[];
  media: ProjectMedia[];
  live?: string;
  repo: string;
  /** Atmosphere name in lib/atmosphere.ts. */
  mood: string;
}

const GH = 'https://github.com/estebanbaigts';
const media = (src: string, fr: string, en: string, ratio = 1.6): ProjectMedia => ({ src: `media/${src}.webp`, alt: { fr, en }, ratio });

export const EXPERIMENTS: Project[] = [
  {
    id: 'summit',
    name: 'Summit',
    kicker: { fr: 'The World Above : douze sommets en relief réel', en: 'The World Above: twelve summits in real relief' },
    status: 'in-progress',
    statusNote: { fr: 'Phase 1 : l’Everest est complet, les onze autres sommets sont en aperçu', en: 'Phase 1: Everest is complete, the other eleven summits are previews' },
    summary: {
      fr: 'Une expérience WebGL d’exploration des grands sommets, construite sur de vraies données d’élévation. Un globe 3D mène à douze montagnes ; sur l’Everest, on suit la voie du col Sud en onze étapes, avec un mode ascension et une météo simulée ou en direct.',
      en: 'A WebGL journey across the great summits, built on real elevation data. A 3D globe leads to twelve mountains; on Everest you follow the South Col route in eleven stages, with an ascent mode and simulated or live weather.',
    },
    highlights: {
      fr: [
        'Relief reconstruit depuis les AWS Terrain Tiles, à l’échelle verticale réelle',
        'Itinéraire tracé par A* sur le terrain entre des points documentés',
        'Météo en direct via Open-Meteo, toujours étiquetée comme telle',
        'Résolution de rendu ajustée en continu selon le fps mesuré',
      ],
      en: [
        'Relief rebuilt from AWS Terrain Tiles at true vertical scale',
        'Route traced by A* over the terrain between documented points',
        'Live weather from Open-Meteo, always labelled as such',
        'Render resolution adjusted continuously from the measured fps',
      ],
    },
    tech: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GLSL', 'GSAP', 'Lenis', 'Zustand', 'Vite'],
    media: [
      media('summit/globe', 'Le globe de Summit et ses douze sommets', 'The Summit globe and its twelve summits'),
      media('summit/everest', 'L’Everest en relief, avec l’itinéraire et la météo', 'Everest in relief, with the route and the weather'),
    ],
    live: 'https://estebanbaigts.github.io/Summit/',
    repo: `${GH}/Summit`,
    mood: 'summit',
  },
  {
    id: 'automata',
    name: 'Automata',
    kicker: { fr: 'Une machine imaginaire, pièce par pièce', en: 'An imaginary machine, part by part' },
    status: 'complete',
    summary: {
      fr: 'Le site d’une machine futuriste qu’on regarde démarrer, qu’on fait tourner et qu’on démonte au scroll : 34 pièces en vue éclatée, huit sous-ensembles à inspecter et un flux d’énergie en particules. Tout est modélisé par le code, sans aucun fichier 3D.',
      en: 'The site of a futuristic machine you watch boot up, spin and take apart as you scroll: 34 parts in an exploded view, eight sub-assemblies to inspect and an energy flow of particles. Everything is modelled in code, without a single 3D file.',
    },
    highlights: {
      fr: [
        'Couronne de 36 dents et satellites de 18 dents calés pour s’engrener réellement',
        'Bloom sélectif : seuls les éléments émissifs brillent, le métal reste net',
        'Aucune étape de build : modules ES chargés par une import map',
      ],
      en: [
        'A 36-tooth ring gear and 18-tooth planets phased to really mesh',
        'Selective bloom: only emissive parts glow, the metal stays crisp',
        'No build step: ES modules loaded through an import map',
      ],
    },
    tech: ['JavaScript', 'Three.js', 'GSAP', 'ScrollTrigger', 'Canvas 2D'],
    media: [
      media('automata/start', 'Le démarrage de la machine Automata', 'The Automata machine booting up'),
      media('automata/exploded', 'La vue éclatée et ses étiquettes', 'The exploded view and its labels'),
      media('automata/system', 'Le carter transparent et le flux d’énergie', 'The see-through casing and the energy flow'),
    ],
    live: 'https://estebanbaigts.github.io/Automata/',
    repo: `${GH}/Automata`,
    mood: 'automata',
  },
  {
    id: 'void',
    name: 'Void',
    kicker: { fr: 'Chrome liquide et shaders écrits à la main', en: 'Liquid chrome and hand-written shaders' },
    status: 'complete',
    summary: {
      fr: 'L’expérience d’un studio de creative coding fictif : une sphère de chrome liquide, des shaders GLSL écrits à la main et une narration entièrement pilotée par le scroll, avec cinq études : distorsion liquide, sphère chromée, champ de particules, relief de bruit et géométrie qui se transforme.',
      en: 'The experience of a fictional creative coding studio: a liquid chrome sphere, hand-written GLSL shaders and a story driven entirely by the scroll, with five studies: liquid distortion, chrome sphere, particle field, noise relief and morphing geometry.',
    },
    highlights: {
      fr: [
        'Reflets d’un studio photo 100 % procédural, sans image HDR',
        'Normales recalculées par différences finies après déformation',
        'Une seule timeline GSAP maîtresse : une unité, une hauteur d’écran',
      ],
      en: [
        'Reflections of a fully procedural photo studio, no HDR image',
        'Normals recomputed by finite differences after displacement',
        'One master GSAP timeline: one unit, one screen height',
      ],
    },
    tech: ['React', 'TypeScript', 'Three.js', 'GLSL', 'GSAP', 'ScrollTrigger', 'Lenis', 'Vite'],
    media: [
      media('void/entry', 'L’entrée de Void, la sphère de chrome', 'The Void entry and its chrome sphere'),
      media('void/form', 'La forme suit la main', 'Form follows the hand'),
      media('void/noise', 'L’étude de relief de bruit', 'The noise displacement study'),
    ],
    live: 'https://estebanbaigts.github.io/Void/',
    repo: `${GH}/Void`,
    mood: 'void',
  },
  {
    id: 'ocean',
    name: 'OCEAN: The Deep',
    kicker: { fr: 'Un documentaire interactif, rendu en temps réel', en: 'An interactive documentary, rendered in real time' },
    status: 'complete',
    statusNote: { fr: 'Quatre zones construites : Le Grand Bleu, Les Géants, Les Abysses, Les Orques', en: 'Four zones built: the Great Blue, the Giants, the Abyss, the Orcas' },
    summary: {
      fr: 'On descend sous la houle et l’on nage auprès de baleines bleues, de baleines à bosse, d’un grand cachalot et d’orques, en français et en anglais. Un film d’ouverture, quatre modes de caméra, une fiche espèce avec ses sources scientifiques.',
      en: 'You dive under the swell and swim alongside blue whales, humpbacks, a great sperm whale and orcas, in French and English. An opening film, four camera modes, a species sheet with its scientific sources.',
    },
    highlights: {
      fr: [
        'Océan simulé sur le GPU : spectre de vagues et transformée de Fourier, écume, caustiques, rayons de lumière',
        'Vues mi-dessus mi-dessous à la ligne d’eau, souffles, sondages et éclaboussures',
        'Abysses de 180 à 700 m : faune bioluminescente générée par le code',
        'Chaque zone n’est téléchargée qu’à sa première visite',
      ],
      en: [
        'Ocean simulated on the GPU: wave spectrum and Fourier transform, foam, caustics, light shafts',
        'Half-above, half-below views at the waterline, blows, dives and splashes',
        'The Abyss from 180 to 700 m: bioluminescent life generated in code',
        'Each zone is only downloaded on its first visit',
      ],
    },
    tech: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Drei', 'GLSL', 'GSAP', 'Zustand', 'Vite', 'Vitest'],
    media: [
      media('ocean/pod', 'Le groupe de baleines bleues', 'The pod of blue whales'),
      media('ocean/surface', 'La baleine vue à travers la surface', 'The whale seen through the surface'),
      media('ocean/blow', 'Une baleine souffle en surface', 'A whale blowing at the surface'),
      media('ocean/beneath', 'Sous le ventre de la baleine', 'Beneath the whale'),
    ],
    live: 'https://estebanbaigts.github.io/OCEAN-THE-DEEP/',
    repo: `${GH}/OCEAN-THE-DEEP`,
    mood: 'ocean',
  },
];

export interface Product extends Omit<Project, 'highlights'> {
  problem: Localized;
  concept: Localized;
  features: Localized<string[]>;
  architecture: Localized;
  choices: Localized<string[]>;
  /** Shown when the project states its own limits. */
  limits?: Localized<string[]>;
  extraLinks?: ProjectLink[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'yumi',
    name: 'Yumi',
    kicker: { fr: 'La petite IA de l’encoche, qui demande avant d’agir', en: 'The little AI in your notch that asks before it acts' },
    status: 'beta',
    statusNote: {
      fr: '0.1.0-beta.1, « Une nouvelle île » · macOS 15 et plus · signée et notarisée par Apple · gratuite et open source',
      en: '0.1.0-beta.1, “A new island” · macOS 15 or later · signed and notarized by Apple · free and open source',
    },
    summary: {
      fr: 'Un compagnon qui vit dans l’encoche du Mac et fait de petites actions réelles à votre place, en montrant exactement ce qui va changer.',
      en: 'A companion living in the Mac notch that does small, real things for you, showing exactly what will change.',
    },
    problem: {
      fr: 'Les assistants IA répondent, mais les laisser agir sur sa machine demande de la confiance. Il fallait un assistant qui agit vraiment, sans jamais agir dans le dos de la personne.',
      en: 'AI assistants answer, but letting them act on your machine takes trust. The goal: an assistant that really acts, and never behind your back.',
    },
    concept: {
      fr: 'On demande en langage courant, dans l’encoche. Yumi propose un plan, affiche le rappel, l’événement ou le fichier exact, attend un clic, puis vérifie que le résultat existe vraiment. La bêta repense toute l’île : Yumi au centre, les modules en cercle autour de lui, une page claire par module.',
      en: 'You ask in plain words, in the notch. Yumi proposes a plan, shows the exact reminder, event or file, waits for a click, then checks the result really exists. The beta redesigns the whole island: Yumi in the middle, the modules in a circle around him, one clear page per module.',
    },
    features: {
      fr: [
        'Un premier lancement qui demande ce que vous faites surtout sur votre Mac, et ne montre que les modules utiles',
        'Chaque demande d’un agent de code expliquée en clair : ce qu’elle change et si elle se défait, la commande en dessous',
        'Page Agents : qui travaille où, sur quoi et avec quel modèle (Claude Code, Codex, Gemini CLI, Antigravity, Kiro)',
        'Demande à voix haute : Yumi regarde l’écran, montre du doigt, cherche sur le web si besoin et répond avec sa voix',
        'Rappels, événements, notes, fichiers texte et tâches Notion, avec approbation puis vérification',
        'Modules : météo, agenda, musique, GitHub presque en direct, Focus, notes, mail, temps d’écran',
      ],
      en: [
        'A first launch that asks what you mostly do on your Mac, and only shows the modules you need',
        'Every coding agent request explained in plain words: what it changes and whether it can be undone, the command below',
        'Agents page: who works where, on what and with which model (Claude Code, Codex, Gemini CLI, Antigravity, Kiro)',
        'Ask out loud: Yumi looks at the screen, points, searches the web if needed and answers in his own voice',
        'Reminders, events, notes, text files and Notion tasks, approved first then verified',
        'Modules: weather, calendar, music, GitHub almost live, Focus, notes, mail, screen time',
      ],
    },
    architecture: {
      fr: 'Une app native en Swift 6, SwiftUI et AppKit, sans dépendance tierce. Chaque demande suit le même chemin : planificateur, gestionnaire de permissions unique, exécution, vérification. Le modèle ne fait que proposer ; le code de Yumi valide le plan (outils connus, arguments valides) avant que quoi que ce soit ne tourne.',
      en: 'A native app in Swift 6, SwiftUI and AppKit, with no third-party dependency. Every request takes the same path: planner, single permission manager, execution, verification. The model only proposes; Yumi’s code validates the plan (known tools, valid arguments) before anything runs.',
    },
    choices: {
      fr: [
        'Rien ne change sans clic. Seule exception, désactivée par défaut : ce qui ne change rien (lire, regarder git, lancer les tests)',
        'Supprimer, pousser, installer, aller sur Internet ou sudo attendent toujours un clic',
        'Traitement local d’abord ; aucun compte, aucune télémétrie',
        'Le personnage est dessiné en code',
      ],
      en: [
        'Nothing changes without a click. The one exception, off by default: what changes nothing (reading, looking at git, running tests)',
        'Deleting, pushing, installing, reaching the Internet or sudo always wait for a click',
        'Local processing first; no account, no telemetry',
        'The character is drawn in code',
      ],
    },
    limits: {
      fr: [
        '« Toujours autoriser » n’a été vérifié qu’avec Claude Code',
        'Gemini CLI n’a pas de hook d’accord : les accords restent dans le terminal',
        'Avec Ghostty, Warp, kitty, WezTerm et tmux, le bouton ouvre l’application mais pas encore le bon onglet',
        'L’app iPhone n’est pas encore sortie : elle arrive en TestFlight',
      ],
      en: [
        '“Always allow” has only been checked with Claude Code',
        'Gemini CLI has no permission hook: approvals stay in the terminal',
        'With Ghostty, Warp, kitty, WezTerm and tmux, the button opens the app but not the right tab yet',
        'The iPhone app is not out yet: it is coming on TestFlight',
      ],
    },
    tech: ['Swift 6', 'SwiftUI', 'AppKit', 'Swift Testing', 'XcodeGen', 'GitHub Actions', 'Remotion'],
    media: [
      media('yumi/island', 'L’île ouverte sous l’encoche : Yumi au centre, ses modules autour', 'The island open under the notch: Yumi in the middle, his modules around him', 1500 / 770),
      media('yumi/permission', 'Yumi demande avant de laisser Claude Code lancer une commande', 'Yumi asks before letting Claude Code run a command', 960 / 266),
      media('yumi/iphone', 'L’app iPhone en préparation : accueil, anecdote du jour, jeux et widgets', 'The iPhone app in the works: home, fact of the day, games and widgets', 1600 / 661),
      media('yumi/agents', 'La page Agents et les sessions Claude Code', 'The Agents page and the Claude Code sessions', 630 / 280),
    ],
    live: 'https://estebanbaigts.github.io/Yumi/',
    repo: `${GH}/Yumi`,
    extraLinks: [{ label: { fr: 'Télécharger la bêta', en: 'Download the beta' }, href: `${GH}/Yumi/releases` }],
    mood: 'yumi',
  },
  {
    id: 'luxmeter',
    name: 'Luxmeter',
    kicker: { fr: 'La webcam devient un luxmètre', en: 'The webcam becomes a light meter' },
    status: 'utility',
    statusNote: { fr: 'Script Python · 2024', en: 'Python script · 2024' },
    summary: {
      fr: 'Un outil qui mesure en temps réel la lumière et la qualité de l’image d’une webcam.',
      en: 'A tool that measures the light and the image quality of a webcam in real time.',
    },
    problem: {
      fr: 'Pendant mon stage chez OMIND neurotechnologie, sur un projet d’eye tracking, la luminosité et la qualité de la caméra conditionnaient tout. Il fallait un moyen simple de les mesurer.',
      en: 'During my internship at OMIND neurotechnology, on an eye-tracking project, brightness and camera quality conditioned everything. I needed a simple way to measure them.',
    },
    concept: {
      fr: 'Un script Python qui analyse chaque image de la webcam et affiche ses mesures en surimpression, directement dans la fenêtre vidéo.',
      en: 'A Python script that analyses every webcam frame and overlays its measurements right on the video window.',
    },
    features: {
      fr: [
        'Luminosité moyenne de l’image, calculée en niveaux de gris',
        'Qualité de la caméra en pourcentage, rapportée au 1080p',
        'Détection de visage et estimation de sa distance à la caméra',
        'Images par seconde affichées en direct',
      ],
      en: [
        'Mean brightness of the frame, computed in greyscale',
        'Camera quality as a percentage of 1080p',
        'Face detection and an estimate of its distance to the camera',
        'Frames per second shown live',
      ],
    },
    architecture: {
      fr: 'Un seul script OpenCV : capture, conversion en niveaux de gris, cascade de Haar pour le visage, distance estimée à partir d’une largeur de visage et d’une focale calibrées sur la première détection.',
      en: 'A single OpenCV script: capture, greyscale conversion, a Haar cascade for the face, distance estimated from a face width and a focal length calibrated on the first detection.',
    },
    choices: {
      fr: ['Aucune dépendance au-delà d’OpenCV', 'Mesures lisibles directement sur l’image, sans interface à part'],
      en: ['No dependency beyond OpenCV', 'Measurements read right on the image, no separate interface'],
    },
    tech: ['Python', 'OpenCV'],
    media: [],
    repo: `${GH}/luxmeter`,
    mood: 'luxmeter',
  },
  {
    id: 'poterne',
    name: 'Poterne',
    kicker: { fr: 'La petite porte dans la muraille', en: 'The small gate in the wall' },
    status: 'prototype',
    statusNote: { fr: 'Pas encore publiée sur le Chrome Web Store', en: 'Not yet published on the Chrome Web Store' },
    summary: {
      fr: 'Une extension Chrome open source qui remplace sur l’appareil les données sensibles qu’elle reconnaît avant l’envoi à un assistant IA, puis les remet en clair dans la réponse.',
      en: 'An open-source Chrome extension that replaces, on the device, the sensitive data it recognises before a message reaches an AI assistant, then restores it in the answer.',
    },
    problem: {
      fr: 'Coller la fiche d’un client dans un assistant IA envoie ses nom, téléphone, adresse ou IBAN aux serveurs d’un service tiers.',
      en: 'Pasting a client’s record into an AI assistant sends their name, phone, address or IBAN to a third-party service’s servers.',
    },
    concept: {
      fr: 'Avant l’envoi, les données repérées deviennent des étiquettes ([NOM_1], [IBAN_1]…). Seules les étiquettes partent ; la table de correspondance reste sur l’ordinateur. La réponse revient avec les étiquettes, l’extension remet les vraies valeurs à l’affichage.',
      en: 'Before sending, the data it spots becomes labels ([NOM_1], [IBAN_1]…). Only the labels leave; the mapping table stays on the computer. The answer comes back with the labels, and the extension puts the real values back on screen.',
    },
    features: {
      fr: [
        'Repère noms, e-mails, téléphones, adresses postales, IBAN et numéros de sécurité sociale',
        'Une même donnée garde la même étiquette, même écrite autrement',
        'Envoi retenu avec un bandeau de relecture, puis vérification du message parti',
        'Remise en clair surlignée grâce à l’API CSS Highlights',
        'Aucun appel réseau ; autorisations limitées à storage et activeTab',
      ],
      en: [
        'Spots names, e-mails, phone numbers, postal addresses, IBANs and French social security numbers',
        'The same data keeps the same label, even written differently',
        'Sending is held with a review banner, then the sent message is checked',
        'Restored values highlighted with the CSS Highlights API',
        'No network call; permissions limited to storage and activeTab',
      ],
    },
    architecture: {
      fr: 'Un monorepo en workspaces npm : un moteur en TypeScript pur, sans réseau ni DOM ; l’extension Manifest V3, où seul le service worker écrit la table ; un site vitrine Three.js en deux versions. Tests Vitest, et Playwright avec l’extension chargée dans Chromium.',
      en: 'An npm workspaces monorepo: an engine in plain TypeScript, with no network and no DOM; the Manifest V3 extension, where only the service worker writes the table; a Three.js showcase site in two versions. Vitest tests, and Playwright with the extension loaded in Chromium.',
    },
    choices: {
      fr: ['Toujours montrer les limites, ne jamais promettre plus que ce que fait le code', 'Le moteur ne dépend ni du navigateur ni du réseau'],
      en: ['Always show the limits, never promise more than the code does', 'The engine depends on neither the browser nor the network'],
    },
    limits: {
      fr: [
        'Elle peut rater une donnée : il faut relire avant d’envoyer',
        'C’est de la pseudonymisation : le reste du texte part tel quel',
        'Les PDF et les images ne sont pas masqués',
        'ChatGPT d’abord ; Claude, Gemini et Le Chat sont prévus. Chrome sur ordinateur seulement',
      ],
      en: [
        'It can miss a piece of data: read before sending',
        'It is pseudonymisation: the rest of the text leaves as is',
        'PDFs and images are not masked',
        'ChatGPT first; Claude, Gemini and Le Chat are planned. Desktop Chrome only',
      ],
    },
    tech: ['TypeScript', 'Chrome Extension MV3', 'esbuild', 'Vitest', 'Playwright', 'Three.js', 'Vite', 'Node.js'],
    media: [
      media('poterne/before-send', 'Avant l’envoi : les données remplacées par des étiquettes', 'Before sending: the data replaced by labels', 1600 / 931),
      media('poterne/answer', 'La réponse remise en clair', 'The answer restored in clear', 1600 / 931),
      media('poterne/story', 'Le site vitrine, version deux : l’histoire de Thomas', 'The showcase site, version two: Thomas’s story'),
      media('poterne/wall', 'Le site vitrine, version un : la muraille et la poterne', 'The showcase site, version one: the wall and the gate'),
    ],
    repo: `${GH}/Poterne`,
    mood: 'poterne',
  },
];

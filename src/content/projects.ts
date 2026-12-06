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
  /** The idea behind it. */
  concept: Localized;
  /** What the visitor lives through. */
  experience: Localized;
  challenges: Localized<string[]>;
  choices: Localized<string[]>;
  /** The reference piece of its chapter: given more room. */
  featured?: boolean;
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
    id: 'ocean',
    name: 'OCEAN: The Deep',
    kicker: { fr: 'Un documentaire interactif, rendu en temps réel', en: 'An interactive documentary, rendered in real time' },
    status: 'complete',
    featured: true,
    statusNote: { fr: 'Quatre zones construites : Le Grand Bleu, Les Géants, Les Abysses, Les Orques', en: 'Four zones built: the Great Blue, the Giants, the Abyss, the Orcas' },
    summary: {
      fr: 'Un film documentaire interactif, rendu en temps réel dans le navigateur : on descend sous la houle et l’on nage auprès de baleines bleues, de baleines à bosse, d’un grand cachalot et d’orques, en français et en anglais.',
      en: 'An interactive documentary film, rendered in real time in the browser: you dive under the swell and swim alongside blue whales, humpbacks, a great sperm whale and orcas, in French and English.',
    },
    concept: {
      fr: 'Filmer l’océan comme un documentaire animalier, mais en temps réel : la caméra observe, elle ne démontre pas. Quatre zones, chacune avec son intention : l’immensité du Grand Bleu, la proximité des Géants, le mystère des Abysses, la coordination des Orques.',
      en: 'Filming the ocean like a wildlife documentary, but in real time: the camera observes, it does not explain. Four zones, each with its intent: the vastness of the Great Blue, the closeness of the Giants, the mystery of the Abyss, the coordination of the Orcas.',
    },
    experience: {
      fr: 'Un film d’ouverture de 27 secondes, puis quatre modes de caméra : cinéma, suivi, observation, exploration à la nage. Une météo au choix, une fiche espèce avec ses sources scientifiques, et un son tiré d’enregistrements réels, jamais lancé sans action du visiteur.',
      en: 'A 27-second opening film, then four camera modes: cinema, follow, observe, swim. Weather of your choice, a species sheet with its scientific sources, and sound from real recordings, never started without the visitor’s action.',
    },
    challenges: {
      fr: [
        'Océan simulé sur le GPU : spectre de vagues, transformée de Fourier inverse, écume persistante, caustiques et rayons de lumière',
        'Ligne d’eau calculée pour chaque pixel : vues mi-dessus mi-dessous, fenêtre de Snell, surface transparente',
        'Nage des baleines calculée par sommet dans le shader ; souffles, sondages et éclaboussures déclenchés par des sondes sur la peau',
        'Abysses de 180 à 700 m : faune bioluminescente générée par le code',
        'Résolution réduite sous 53 images par seconde, et chaque zone téléchargée seulement à sa première visite',
      ],
      en: [
        'Ocean simulated on the GPU: wave spectrum, inverse Fourier transform, persistent foam, caustics and light shafts',
        'Waterline computed for every pixel: half-above, half-below views, Snell’s window, a see-through surface',
        'Whale swimming computed per vertex in the shader; blows, dives and splashes triggered by probes on the skin',
        'The Abyss from 180 to 700 m: bioluminescent life generated in code',
        'Resolution lowered under 53 frames per second, and each zone only downloaded on its first visit',
      ],
    },
    choices: {
      fr: [
        'Une seule horloge : les poses des animaux sont des fonctions pures du temps, que la caméra anticipe et que les tests vérifient',
        'Un seul milieu optique, partagé par tout ce qui est dessiné : couleur de l’eau, absorption, caustiques',
        'Une scène n’est ouverte que lorsque la précédente est validée visuellement',
        'Modèles de baleines sous licence Creative Commons, retravaillés pour le projet ; les limites sont écrites dans le dépôt',
      ],
      en: [
        'A single clock: the animals’ poses are pure functions of time, which the camera anticipates and the tests check',
        'A single optical medium, shared by everything drawn: water colour, absorption, caustics',
        'A scene only opens once the previous one is visually approved',
        'Whale models under Creative Commons licences, reworked for the project; the limits are written in the repository',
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
    concept: {
      fr: 'Explorer douze grands sommets à partir de leur vrai relief : un globe pour choisir, puis la montagne elle-même, reconstruite depuis des données d’élévation à l’échelle verticale réelle.',
      en: 'Exploring twelve great summits from their real relief: a globe to choose, then the mountain itself, rebuilt from elevation data at true vertical scale.',
    },
    experience: {
      fr: 'Un globe 3D, ses douze marqueurs et une plongée cinématique ; un catalogue filtrable ; puis l’Everest au complet : la voie du col Sud en onze étapes, un mode ascension, un curseur d’altitude et une météo simulée ou en direct.',
      en: 'A 3D globe, its twelve markers and a cinematic dive; a filterable catalogue; then Everest in full: the South Col route in eleven stages, an ascent mode, an altitude slider and simulated or live weather.',
    },
    challenges: {
      fr: [
        'Relief reconstruit depuis les AWS Terrain Tiles, en 64 blocs à quatre niveaux de détail',
        'Itinéraire tracé par A* sur le terrain entre des points aux coordonnées documentées, altitudes calibrées',
        'Lumière, ciel, brouillard, vent et neige recalculés à chaque image selon l’altitude, la météo et le soleil',
        'Résolution de rendu ajustée en continu selon le fps mesuré',
      ],
      en: [
        'Relief rebuilt from AWS Terrain Tiles, in 64 blocks with four levels of detail',
        'Route traced by A* over the terrain between points with documented coordinates, altitudes calibrated',
        'Light, sky, fog, wind and snow recomputed every frame from altitude, weather and sun',
        'Render resolution adjusted continuously from the measured fps',
      ],
    },
    choices: {
      fr: [
        'Chaque donnée porte sa provenance : documentée, approximative, calculée, simulée ou en direct',
        'La météo en direct, via Open-Meteo, est toujours étiquetée comme telle',
        'Les limites sont affichées : sommets lissés par le modèle de terrain, onze sommets encore sans itinéraire',
      ],
      en: [
        'Every piece of data carries its source: documented, approximate, computed, simulated or live',
        'Live weather, from Open-Meteo, is always labelled as such',
        'The limits are shown: peaks smoothed by the terrain model, eleven summits without a route yet',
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
    id: 'void',
    name: 'Void',
    kicker: { fr: 'Chrome liquide et shaders écrits à la main', en: 'Liquid chrome and hand-written shaders' },
    status: 'complete',
    summary: {
      fr: 'L’expérience d’un studio de creative coding fictif : une sphère de chrome liquide, des shaders GLSL écrits à la main et une narration entièrement pilotée par le scroll, avec cinq études : distorsion liquide, sphère chromée, champ de particules, relief de bruit et géométrie qui se transforme.',
      en: 'The experience of a fictional creative coding studio: a liquid chrome sphere, hand-written GLSL shaders and a story driven entirely by the scroll, with five studies: liquid distortion, chrome sphere, particle field, noise relief and morphing geometry.',
    },
    concept: {
      fr: 'L’expérience d’un studio de creative coding fictif : une sphère de chrome liquide, et une narration entièrement pilotée par le scroll, de l’entrée jusqu’au contact.',
      en: 'The experience of a fictional creative coding studio: a liquid chrome sphere, and a story driven entirely by the scroll, from the entry to the contact.',
    },
    experience: {
      fr: 'L’objet suit la main et passe de la sphère au cube puis à l’octaèdre. Cinq études de shaders se succèdent, une par écran : distorsion liquide, sphère chromée, champ de particules, relief de bruit, géométrie qui se transforme. Chacune répond au curseur et au clic.',
      en: 'The object follows the hand and moves from sphere to cube to octahedron. Five shader studies follow one another, one per screen: liquid distortion, chrome sphere, particle field, noise relief, morphing geometry. Each one answers the cursor and the click.',
    },
    challenges: {
      fr: [
        'Morphing entre quatre formes analytiques, bruit avec domain warping, ondes de clic propagées sur la sphère',
        'Normales recalculées par différences finies après déformation',
        'Reflets d’un studio photo 100 % procédural, sans image HDR',
        'Des dizaines de milliers de particules portées par un champ de bruit',
      ],
      en: [
        'Morphing between four analytic shapes, domain-warped noise, click ripples travelling over the sphere',
        'Normals recomputed by finite differences after displacement',
        'Reflections of a fully procedural photo studio, no HDR image',
        'Tens of thousands of particles carried by a noise field',
      ],
    },
    choices: {
      fr: [
        'Une seule timeline GSAP maîtresse : une unité, une hauteur d’écran, reconstruite sans dérive au redimensionnement',
        'GSAP anime des nombres, jamais Three.js directement ; React ne se re-rend jamais à chaque image',
        'Avec « réduire les animations » : pas d’intro chorégraphiée, pas de scroll fluide',
      ],
      en: [
        'One master GSAP timeline: one unit, one screen height, rebuilt without drift on resize',
        'GSAP animates numbers, never Three.js directly; React never re-renders every frame',
        'With “reduce motion”: no choreographed intro, no smooth scroll',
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
    id: 'automata',
    name: 'Automata',
    kicker: { fr: 'Une machine imaginaire, pièce par pièce', en: 'An imaginary machine, part by part' },
    status: 'complete',
    summary: {
      fr: 'Le site d’une machine futuriste qu’on regarde démarrer, qu’on fait tourner et qu’on démonte au scroll : 34 pièces en vue éclatée, huit sous-ensembles à inspecter et un flux d’énergie en particules. Tout est modélisé par le code, sans aucun fichier 3D.',
      en: 'The site of a futuristic machine you watch boot up, spin and take apart as you scroll: 34 parts in an exploded view, eight sub-assemblies to inspect and an energy flow of particles. Everything is modelled in code, without a single 3D file.',
    },
    concept: {
      fr: 'Le site vitrine d’une machine imaginaire, raconté en cinq chapitres : on la regarde démarrer, on la fait tourner, on la démonte, on inspecte ses composants, on suit l’énergie qui la traverse.',
      en: 'The showcase site of an imaginary machine, told in five chapters: you watch it boot up, spin it, take it apart, inspect its components and follow the energy running through it.',
    },
    experience: {
      fr: 'Au scroll, 34 pièces s’écartent chacune sur sa propre trajectoire, avec des étiquettes qui ne se chevauchent pas. Huit sous-ensembles se sélectionnent d’un clic : la caméra vole vers la pièce et sa fiche technique s’affiche. Le carter devient enfin transparent sur le flux d’énergie.',
      en: 'As you scroll, 34 parts move apart, each on its own path, with labels that never overlap. Eight sub-assemblies can be picked with a click: the camera flies to the part and its spec sheet appears. Finally the casing turns transparent over the energy flow.',
    },
    challenges: {
      fr: [
        'Tout est modélisé par le code, sans aucun fichier 3D',
        'Couronne de 36 dents et satellites de 18 dents calés pour s’engrener réellement',
        'Bloom sélectif : seuls les éléments émissifs brillent, le métal reste net',
        'Résolution adaptative sous 52 images par seconde, particules sur trajets précalculés',
      ],
      en: [
        'Everything is modelled in code, without a single 3D file',
        'A 36-tooth ring gear and 18-tooth planets phased to really mesh',
        'Selective bloom: only emissive parts glow, the metal stays crisp',
        'Adaptive resolution under 52 frames per second, particles on precomputed paths',
      ],
    },
    choices: {
      fr: [
        'GSAP anime un état simple que la boucle de rendu lit : une transition interrompue ne casse rien',
        'Aucune étape de build : modules ES chargés par une import map',
        'Avec « réduire les animations », la séquence de démarrage est sautée',
      ],
      en: [
        'GSAP animates a plain state that the render loop reads: an interrupted transition breaks nothing',
        'No build step: ES modules loaded through an import map',
        'With “reduce motion”, the boot sequence is skipped',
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
];

export interface Product extends Omit<Project, 'concept' | 'experience' | 'challenges' | 'choices'> {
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

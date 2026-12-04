# Esteban Baigts — A World Above

[Français](#français) · [English](#english)

---

## Français

Portfolio d'Esteban Baigts, creative developer. Une expérience 3D pilotée par
le scroll, sans barre de navigation : le nom en lettres bulles dans le ciel,
puis un monde suspendu par projet, jusqu'à une mer de nuages.

### Chapitres

1. **Le nom** — ESTEBAN BAIGTS en lettres 3D gonflées ; la caméra passe entre les deux lignes.
2. **À propos** — profil et domaines, dans une architecture flottante.
3. **Expérimentations** — Summit, Automata, Void, Orbital, Nexus.
4. **Produits** — Yumi, Luxmeter, Poterne : problème, concept, fonctionnalités, architecture.
5. **Web design** — Ilan Varo, présenté comme une exposition.
6. **Expertise** — uniquement les technologies que le code des projets utilise.
7. **Contact** — au-dessus d'une mer de nuages.

Tout le contenu vient des dépôts eux-mêmes ; voir [docs/AUDIT.md](docs/AUDIT.md).
L'architecture est décrite dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Stack

React 18, TypeScript, Vite, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger,
Lenis, Zustand, GLSL. Tests avec Vitest.

### Démarrer

```bash
npm install
npm run dev        # serveur de développement
npm test           # tests
npm run build      # build de production dans dist/
npm run preview    # sert le build
```

Paramètres d'URL utiles : `?lang=fr|en`, `?q=high|medium|low` (qualité),
`?nowebgl` (version sans 3D), `?reduced` (mouvement réduit).

### La police du titre

Le nom est dessiné avec **Human Rarity — Cloud Bubbles** (police payante, non
incluse dans ce dépôt). Sans elle, le site utilise Modak. Pour l'activer, placez
le fichier dans `public/fonts/` sous l'un de ces noms :

```
public/fonts/human-rarity.woff2   (ou .woff, .otf, .ttf)
```

Le titre 3D est régénéré automatiquement avec la vraie police au chargement.

### Coordonnées

Les liens de contact sont dans `src/content/site.ts` (`CONTACT`). Seul GitHub
est renseigné ; LinkedIn et l'e-mail restent vides tant qu'ils ne sont pas
fournis, et un champ vide masque le lien.

### Déploiement

Chaque push sur `main` lance les tests, le build et le déploiement sur GitHub
Pages (`.github/workflows/deploy.yml`). Dans les réglages du dépôt, la source
de Pages doit être « GitHub Actions ».

---

## English

Portfolio of Esteban Baigts, creative developer. A scroll-driven 3D experience
with no navigation bar: the name in bubble letters in the sky, then one world
hanging in the air per project, down to a sea of clouds.

### Chapters

1. **The name** — ESTEBAN BAIGTS in inflated 3D letters; the camera flies between the two lines.
2. **About** — profile and fields, in a floating architecture.
3. **Experiments** — Summit, Automata, Void, Orbital, Nexus.
4. **Products** — Yumi, Luxmeter, Poterne: problem, concept, features, architecture.
5. **Web design** — Ilan Varo, presented as an exhibition.
6. **Expertise** — only the technologies the projects' code actually uses.
7. **Contact** — above a sea of clouds.

All content comes from the repositories themselves; see [docs/AUDIT.md](docs/AUDIT.md).
The architecture is described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Stack

React 18, TypeScript, Vite, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger,
Lenis, Zustand, GLSL. Tested with Vitest.

### Getting started

```bash
npm install
npm run dev        # development server
npm test           # tests
npm run build      # production build in dist/
npm run preview    # serve the build
```

Useful URL parameters: `?lang=fr|en`, `?q=high|medium|low` (quality),
`?nowebgl` (no 3D), `?reduced` (reduced motion).

### The title typeface

The name is drawn with **Human Rarity — Cloud Bubbles** (a paid typeface, not
included in this repository). Without it the site falls back to Modak. To use
it, put the file in `public/fonts/` under one of these names:

```
public/fonts/human-rarity.woff2   (or .woff, .otf, .ttf)
```

The 3D title is regenerated with the real typeface on load.

### Contact details

Contact links live in `src/content/site.ts` (`CONTACT`). Only GitHub is set;
LinkedIn and e-mail stay empty until provided, and an empty field hides its link.

### Deployment

Every push to `main` runs the tests, the build and the GitHub Pages deployment
(`.github/workflows/deploy.yml`). In the repository settings, the Pages source
must be "GitHub Actions".

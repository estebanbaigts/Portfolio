# A World Above — direction & architecture

## Direction artistique / Art direction

Un ciel, de la nuit à l'heure dorée. Le nom en lettres bulles gonflées,
douces, sans texture de nuage ; puis des mondes suspendus, un par projet, avec
leur propre lumière. Typographie éditoriale : Instrument Serif pour la voix,
Inter Tight pour le texte, JetBrains Mono pour les repères.

A sky, from night to golden hour. The name in soft, inflated bubble letters;
then worlds hanging in the air, one per project, each with its own light.

## Storyboard

| # | Chapitre | Caméra | Ciel |
| --- | --- | --- | --- |
| 01 | Le nom | Approche, les deux lignes s'écartent, la caméra passe entre elles | night → sky → calm |
| 02 | À propos | Architecture flottante, deux cadrages | calm |
| 03 | Expérimentations | Un monde par projet le long de −Z | ocean, summit, void, automata |
| 04 | Produits | Idem, cadrages plus longs pour les textes | yumi, luxmeter, poterne |
| 05 | Web design | Anneau de tirages, puis exposition en DOM | gallery |
| 06 | Expertise | Constellation des outils et des projets dans la stratosphère | stratosphere |
| 07 | Contact | Au-dessus d'une mer de nuages | golden |

## Architecture

```
src/
  config/     world.ts (places et stations), moods.ts, clouds.ts
  content/    projects.ts, site.ts — tout le texte, en {fr, en}
  scroll/     ScrollSceneManager, travel.ts, timelines/ — une timeline par chapitre
  state/      rig.ts (cibles mutables écrites par GSAP), store.ts (zustand)
  three/      Experience, CameraController, AtmosphereSystem, LightingSystem,
              CloudTypography, CloudEnvironment, SeaOfClouds, ProjectShowcase,
              InteractionManager, objects/, shaders/
  ui/         sections/, parts/, ProgressRail, Loader, Chrome
```

- **Une timeline maîtresse** : 1 unité = 1 % de la hauteur d'écran. Chaque
  chapitre ajoute sa timeline à l'offset mesuré de sa section ; la position de
  scroll est la tête de lecture. Reconstruite si la largeur ou la hauteur de
  page change.
- **Le rig** : GSAP écrit des cibles, la boucle de rendu les amortit. Aucun
  rendu React pendant le scroll.
- **Stations** : chaque bloc de texte porte `data-station` ; la caméra y arrive
  avant que le bloc atteigne le milieu de l'écran et y reste le temps de lire.
- **Chargement progressif** : la 3D est un chunk chargé à part ; chaque scène
  n'est construite (géométrie, textures, relief) qu'à l'approche de la caméra,
  et n'est dessinée qu'à portée.
- **Nuages** : volumes raymarchés (Perlin-Worley 3D généré dans un worker,
  Beer-Lambert, phase Henyey-Greenstein double, diffusion multiple approchée).
- **Titre** : champ de distance signé de la vraie police, extrudé et arrondi,
  tracé par sphere tracing.
- **Qualité** : paliers high / medium / low (`?q=`), DPR adaptatif, repli sans
  WebGL (`?nowebgl`), mouvement réduit (`?reduced`).

/**
 * The title typeface. Human Rarity (a commercial "cloud bubbles" display
 * font) is used when its file is present in public/fonts/; until then the
 * name falls back to Modak, a free bubbly display face.
 */

export const BUBBLE_FAMILY = 'Human Rarity';
export const BUBBLE_FALLBACK = 'Modak';

const CANDIDATES = ['human-rarity.woff2', 'human-rarity.woff', 'human-rarity.otf', 'human-rarity.ttf'];

let pending: Promise<string> | null = null;

async function findFontFile() {
  for (const name of CANDIDATES) {
    const url = `${import.meta.env.BASE_URL}fonts/${name}`;
    try {
      const response = await fetch(url, { method: 'HEAD' });
      // The dev server answers unknown paths with index.html: skip those.
      if (response.ok && !response.headers.get('content-type')?.includes('text/html')) return url;
    } catch {
      /* try the next one */
    }
  }
  return null;
}

/** Resolves to the CSS family to draw the title with, once it is loaded. */
export function loadBubbleFont() {
  pending ??= (async () => {
    const url = await findFontFile();
    if (url) {
      try {
        const face = new FontFace(BUBBLE_FAMILY, `url(${url})`);
        await face.load();
        document.fonts.add(face);
        document.documentElement.classList.add('has-bubble-font');
        return `"${BUBBLE_FAMILY}"`;
      } catch {
        /* fall back below */
      }
    }
    await document.fonts.load(`400 100px "${BUBBLE_FALLBACK}"`);
    return `"${BUBBLE_FALLBACK}"`;
  })();
  return pending;
}

/**
 * DOM elements pinned to points of the 3D title. The DOM side registers them;
 * the 3D side projects their anchor every frame and writes the transform
 * directly, without going through React.
 */
export type TitleAnchorKey = 'role' | 'artist' | 'statement' | 'scroll';

export const titleAnchors = new Map<TitleAnchorKey, HTMLElement>();

export const registerAnchor = (key: TitleAnchorKey) => (el: HTMLElement | null) => {
  if (el) titleAnchors.set(key, el);
  else titleAnchors.delete(key);
};

import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Euler, Vector3 } from 'three';
import { titleAnchors, type TitleAnchorKey } from '../state/anchors';
import { rig } from '../state/rig';
import type { LineBounds } from './assets';
import { TITLE_CENTER, titlePose } from './CloudTypography';

interface AnchorSpec {
  key: TitleAnchorKey;
  /** Which line it belongs to, so it follows that line when they split. */
  line: 0 | 1;
  point: (lines: [LineBounds, LineBounds]) => [number, number];
}

/** Where each annotation hangs, relative to the measured lines of the name. */
const SPECS: AnchorSpec[] = [
  { key: 'role', line: 0, point: ([a]) => [a.left + 0.15, a.top + 0.55] },
  { key: 'artist', line: 0, point: ([a]) => [a.right - 0.15, a.top + 0.55] },
  { key: 'statement', line: 1, point: ([, b]) => [b.left - 0.7, (b.top + b.bottom) / 2] },
  { key: 'scroll', line: 1, point: ([, b]) => [b.right - 1.6, b.bottom - 0.9] },
];

/** On a narrow screen the name fills the width: the statement goes under it. */
const NARROW: Partial<Record<TitleAnchorKey, AnchorSpec['point']>> = {
  statement: ([, b]) => [b.left + 0.2, b.bottom - 0.5],
  // Lower, beside the end of the statement rather than across it.
  scroll: ([, b]) => [b.right - 1.3, b.bottom - 2.4],
};
const NARROW_WIDTH = 720;

/**
 * Projects the annotation anchors of the title to the screen and moves the
 * DOM labels there, so the words sit in the same space as the letters.
 */
export function TitleAnchors({ lines, depth }: { lines: [LineBounds, LineBounds]; depth: number }) {
  const size = useThree((s) => s.size);
  const tmp = useMemo(() => ({ v: new Vector3(), euler: new Euler() }), []);

  useFrame(({ camera }) => {
    tmp.euler.set(titlePose.pitch, titlePose.yaw, 0);
    for (const spec of SPECS) {
      const el = titleAnchors.get(spec.key);
      if (!el) continue;
      const narrow = size.width <= NARROW_WIDTH;
      const [x, y] = ((narrow && NARROW[spec.key]) || spec.point)(lines);
      const sign = spec.line === 0 ? 1 : -1;
      tmp.v
        .set(x - sign * rig.title.spreadX, y + sign * rig.title.spreadY, depth)
        .applyEuler(tmp.euler)
        .add(TITLE_CENTER)
        .project(camera);
      const visible = tmp.v.z < 1;
      const px = (tmp.v.x * 0.5 + 0.5) * size.width;
      const py = (-tmp.v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      el.style.visibility = visible ? 'visible' : 'hidden';
    }
  });

  return null;
}

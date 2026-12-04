import { useT, type Localized } from '../../i18n';

/** The small "(03) — Selected experiments" line that opens a chapter. */
export function ChapterMark({ index, label }: { index: string; label: Localized }) {
  const t = useT();
  return (
    <p className="chapter-mark" data-reveal>
      <span className="chapter-mark__index">({index})</span>
      <span className="chapter-mark__rule" aria-hidden />
      <span>{t(label)}</span>
    </p>
  );
}

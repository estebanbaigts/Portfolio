import { useT, type Localized } from '../../i18n';

/** The small line that names a chapter as it opens. */
export function ChapterMark({ label }: { index?: string; label: Localized }) {
  const t = useT();
  return (
    <p className="chapter-mark" data-reveal>
      <span>{t(label)}</span>
    </p>
  );
}

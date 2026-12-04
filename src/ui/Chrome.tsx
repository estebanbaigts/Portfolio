import { useT } from '../i18n';
import { useApp } from '../state/store';

/** The only fixed control: the language switch. No navigation bar, by design. */
export function Chrome() {
  const t = useT();
  const locale = useApp((s) => s.locale);
  const setLocale = useApp((s) => s.setLocale);

  return (
    <div className="chrome" data-opening="chrome">
      <div className="chrome__lang" role="group" aria-label={t({ fr: 'Langue', en: 'Language' })}>
        <button type="button" aria-pressed={locale === 'fr'} onClick={() => setLocale('fr')} lang="fr">
          FR
        </button>
        <span aria-hidden>/</span>
        <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')} lang="en">
          EN
        </button>
      </div>
    </div>
  );
}

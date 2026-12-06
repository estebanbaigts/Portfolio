import { useT } from '../i18n';
import { useApp } from '../state/store';
import { switchLocale } from './langWave';

/** The only fixed control: the language switch. No navigation bar, by design. */
export function Chrome() {
  const t = useT();
  const locale = useApp((s) => s.locale);

  return (
    <div className="chrome" data-opening="chrome">
      <div className="chrome__lang" role="group" aria-label={t({ fr: 'Langue', en: 'Language' })}>
        <button type="button" aria-pressed={locale === 'fr'} onClick={(e) => switchLocale('fr', e.currentTarget)} lang="fr">
          FR
        </button>
        <span aria-hidden>/</span>
        <button type="button" aria-pressed={locale === 'en'} onClick={(e) => switchLocale('en', e.currentTarget)} lang="en">
          EN
        </button>
      </div>
    </div>
  );
}

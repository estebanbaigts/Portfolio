import { useApp, type Locale } from '../state/store';

/** A value written in both languages, side by side so they never drift apart. */
export type Localized<T = string> = Record<Locale, T>;

export const useLocale = () => useApp((s) => s.locale);

/** Returns a picker for the current language: t({ fr, en }). */
export function useT() {
  const locale = useLocale();
  return <T,>(value: Localized<T>) => value[locale];
}

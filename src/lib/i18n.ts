import type { Config } from '../config';
import en from '../locales/en.json';

const locales: Record<Config['locale']['default'], Record<string, string>> = { en };

export function loadLocale(locale: Config['locale']['default']): Record<string, string> {
  return locales[locale];
}

export function t(
  strings: Record<string, string>,
  key: string,
  values?: Record<string, string | number>,
): string {
  const text = strings[key] ?? key;
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) =>
    name in values ? String(values[name]) : m,
  );
}

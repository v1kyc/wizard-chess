import type { Config } from '../config'
import en from '../locales/en.json'

const locales: Record<Config['locale']['default'], Record<string, string>> = { en }

export function loadLocale(locale: Config['locale']['default']): Record<string, string> {
  return locales[locale]
}

export function t(strings: Record<string, string>, key: string): string {
  return strings[key] ?? key
}

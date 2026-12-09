import type { Config } from '../config'

const localeCache = new Map<string, Record<string, string>>()

export async function loadLocale(locale: Config['locale']['default']): Promise<Record<string, string>> {
  if (localeCache.has(locale)) {
    return localeCache.get(locale)!
  }
  const response = await fetch(`/locales/${locale}.json`)
  if (!response.ok) {
    throw new Error(`Failed to load locale: ${locale}`)
  }
  const strings = await response.json()
  localeCache.set(locale, strings)
  return strings
}

export function t(strings: Record<string, string>, key: string): string {
  return strings[key] ?? key
}
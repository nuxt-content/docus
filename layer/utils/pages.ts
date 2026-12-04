import { existsSync, readdirSync } from 'node:fs'
import { joinURL } from 'ufo'
import { getLocaleKey, normalizeLocale } from './locale'

export function landingPageExists(rootDir: string): boolean {
  return existsSync(joinURL(rootDir, 'app', 'pages', 'index.vue'))
}

export interface ContentSourceOptions {
  name: string
  dir: string
  prefix: string
  exclude: string[]
}

export function getContentSources(rootDir: string, locales?: string[]): ContentSourceOptions[] {
  const contentDir = joinURL(rootDir, 'content')
  const hasLandingPage = landingPageExists(rootDir)

  const excludeIn = (dir: string) => {
    const exclude: string[] = []
    if (hasLandingPage && existsSync(joinURL(contentDir, dir, 'index.md'))) {
      exclude.push('index.md')
    }
    if (existsSync(joinURL(contentDir, dir, 'docs'))) {
      exclude.push(...readdirSync(joinURL(contentDir, dir), { withFileTypes: true })
        .filter(entry => entry.name !== 'docs' && entry.name !== 'index.md')
        .map(entry => entry.isDirectory() ? `${entry.name}/**` : entry.name))
    }
    return exclude
  }

  if (!locales) return [{ name: 'docs', dir: '', prefix: '', exclude: excludeIn('') }]

  return locales.flatMap((locale) => {
    const code = normalizeLocale(locale)
    const dir = findLocaleFolder(rootDir, code)
    return dir ? [{ name: `docs_${getLocaleKey(code)}`, dir, prefix: `/${code}`, exclude: excludeIn(dir) }] : []
  })
}

// Match locale folder case-insensitively and return its on-disk name (e.g. `content/zh-TW/`).
export function findLocaleFolder(rootDir: string, locale: string): string | undefined {
  const contentDir = joinURL(rootDir, 'content')
  if (!existsSync(contentDir)) return undefined

  return readdirSync(contentDir).find(dir => normalizeLocale(dir) === normalizeLocale(locale))
}

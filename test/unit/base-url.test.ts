import { afterEach, describe, expect, it, vi } from 'vitest'
import configModule from '../../layer/modules/config'
import { useSeo } from '../../layer/app/composables/useSeo'

// `defineNuxtModule` hands back the definition, so `setup` can run against a bare `nuxt` object
vi.mock('../../layer/node_modules/@nuxt/kit', () => ({
  addTemplate: vi.fn(),
  addTypeTemplate: vi.fn(),
  createResolver: vi.fn(),
  defineNuxtModule: (definition: unknown) => definition,
  logger: { withTag: () => ({ info: vi.fn(), warn: vi.fn() }) },
}))

async function llmsDomain(siteURL: string, baseURL: string) {
  const nuxt = {
    options: {
      rootDir: import.meta.dirname,
      site: { url: siteURL },
      app: { baseURL },
      llms: {} as { domain?: string },
      appConfig: {},
      runtimeConfig: { public: {} },
    },
  }
  await (configModule as unknown as { setup: (options: object, nuxt: object) => Promise<void> }).setup({}, nuxt)

  return nuxt.options.llms.domain
}

// Just enough of Vue's `computed` and `toValue` for one synchronous read
const computed = <T>(get: () => T) => Object.defineProperty({}, 'value', { get }) as { readonly value: T }
const toValue = (source: unknown): unknown => typeof source === 'function'
  ? source()
  : typeof source === 'object' && source && 'value' in source ? source.value : source

/** Runs `useSeo` for one page and returns what it sets as `og:url` and `hreflang` links */
function seoURLs(siteURL: string, baseURL: string) {
  let ogUrl: string | undefined
  const hrefs: string[] = []

  const globals = {
    computed,
    toValue,
    useRoute: () => ({ path: '/en/guide' }),
    useSiteConfig: () => ({ url: siteURL }),
    useAppConfig: () => ({}),
    useRuntimeConfig: () => ({ app: { baseURL }, public: {} }),
    useDocusI18n: () => ({
      isEnabled: computed(() => true),
      locale: computed(() => 'en'),
      locales: [{ code: 'en' }],
      switchLocalePath: () => '/en/guide',
    }),
    useSeoMeta: (meta: { ogUrl?: unknown }) => {
      ogUrl ??= toValue(meta.ogUrl) as string | undefined
    },
    useHead: (head: { link: { value: Array<{ href: string }> } }) => {
      hrefs.push(...head.link.value.map(link => link.href))
    },
    useCanonical: vi.fn(),
    useSchemaOrg: vi.fn(),
    defineArticle: vi.fn(),
    defineBreadcrumb: vi.fn(),
  }
  for (const [name, value] of Object.entries(globals)) vi.stubGlobal(name, value)

  useSeo({ title: 'Guide', description: 'A guide' })

  return { ogUrl, hrefs }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe.each([
  ['https://example.com', '/', 'https://example.com'],
  ['https://example.com', '/docs/', 'https://example.com/docs'],
  ['https://example.com/', '/docs', 'https://example.com/docs'],
  // Already carries the base path: not added twice
  ['https://example.com/docs', '/docs/', 'https://example.com/docs'],
  ['https://example.com', './', 'https://example.com'],
])('site.url %s with app.baseURL %s', (siteURL, baseURL, root) => {
  it('builds `og:url` and `hreflang` links under the site root', () => {
    expect(seoURLs(siteURL, baseURL)).toEqual({
      ogUrl: `${root}/en/guide`,
      hrefs: [`${root}/en/guide`, `${root}/en/guide`],
    })
  })

  it('sets `llms.domain` to the site root', async () => {
    // `nuxt-llms` strips the trailing slash itself
    expect((await llmsDomain(siteURL, baseURL))?.replace(/\/$/, '')).toBe(root)
  })
})

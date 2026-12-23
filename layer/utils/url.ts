import { joinURL, parseURL, withoutTrailingSlash } from 'ufo'

/**
 * The public root of the site: `site.url` followed by `app.baseURL`.
 * A `site.url` that already carries a path is kept as it is.
 */
export function withAppBaseURL(siteURL: string, baseURL: string) {
  const { pathname } = parseURL(siteURL)
  const hasPath = pathname !== '' && pathname !== '/'
  // A relative base (`./`) says nothing about where the site is served
  if (hasPath || baseURL.startsWith('.')) return withoutTrailingSlash(siteURL)

  return withoutTrailingSlash(joinURL(siteURL, baseURL))
}

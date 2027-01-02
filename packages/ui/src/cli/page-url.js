export const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]']

const ALLOW_HOSTS_ENV = 'AZION_UI_PAGE_HOSTS'

export function allowedHosts(extra = [], env = process.env) {
  const listed = String(env[ALLOW_HOSTS_ENV] ?? '')
    .split(',')
    .concat(extra)
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean)
  return [...new Set([...LOCAL_HOSTS, ...listed])]
}

export function checkPageUrl(input, hosts = allowedHosts()) {
  let url
  try {
    url = new URL(String(input))
  } catch {
    throw new Error(`"${input}" is not a URL; pass a full http:// or https:// address.`)
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(
      `${url.protocol} URLs are not opened; the page check opens only http:// and https:// pages.`
    )
  }
  const host = url.hostname.toLowerCase()
  if (!hosts.includes(host)) {
    throw new Error(
      `${host} is not a local host; the page check opens localhost, 127.0.0.1 and [::1], ` +
        `plus the hosts listed in --allow-host or ${ALLOW_HOSTS_ENV}.`
    )
  }
  return url
}

export function sameOrigin(target, start) {
  try {
    return new URL(target).origin === new URL(start).origin
  } catch {
    return false
  }
}

const originOf = (at) => (at.startsWith('http') ? new URL(at).origin : `${at.split(':')[0]}:`)

export async function guardOrigin(page, start) {
  let left = ''
  await page.route('**/*', (route) => {
    const request = route.request()
    if (!request.isNavigationRequest() || sameOrigin(request.url(), start.href)) {
      return route.continue()
    }
    if (request.frame() === page.mainFrame()) left ||= originOf(request.url())
    return route.abort('blockedbyclient')
  })
  page.on('framenavigated', (frame) => {
    const at = frame.url()
    if (frame !== page.mainFrame() || at === 'about:blank' || sameOrigin(at, start.href)) return
    left ||= originOf(at)
  })
  return () => left && `the page left ${start.origin} for ${left}; the page check stays on it`
}

const FIRST_PAINT = 'link[rel="stylesheet"][href="/first-paint.css"]'

export function loadFullSheet(doc: Document = document): Promise<void> {
  const first = doc.querySelector<HTMLLinkElement>(FIRST_PAINT)
  if (!first) return Promise.resolve()
  return new Promise((done) => {
    const full = doc.createElement('link')
    full.rel = 'stylesheet'
    full.crossOrigin = first.crossOrigin
    full.href = '/docs.css'
    full.addEventListener('load', () => {
      first.remove()
      done()
    })
    full.addEventListener('error', () => done())
    first.after(full)
  })
}

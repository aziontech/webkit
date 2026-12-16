import '@aziontech/theme'
import '@aziontech/theme/fonts.css'
import '../../../assets/fonts/proto-mono/proto-mono-woff2.css'
import './styles/main.css'
import '@aziontech/icons'
import '@aziontech/ui/styles/country-flags'
import './styles/utilities.css'

let started = false

function start() {
  if (started) return
  started = true
  void import('./main')
}

function afterFirstPaint() {
  if (location.pathname.startsWith('/frame/')) return start()
  if (performance.getEntriesByName('first-contentful-paint').length) return start()
  try {
    const observer = new PerformanceObserver(() => {
      observer.disconnect()
      start()
    })
    observer.observe({ type: 'paint', buffered: true })
  } catch {
    return start()
  }
  setTimeout(start, 3000)
}

afterFirstPaint()

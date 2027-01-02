;(function () {
  try {
    var params = new URLSearchParams(location.search)
    var stored = params.get('theme') || localStorage.getItem('azion-ui-docs:theme') || 'system'
    var dark =
      stored === 'dark' ||
      (stored === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
    var root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
  } catch {}
})()

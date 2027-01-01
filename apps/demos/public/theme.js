;(function () {
  var root = document.documentElement
  var mode
  try {
    mode =
      new URLSearchParams(location.search).get('theme') ||
      localStorage.getItem('azion-ui-color-mode')
  } catch (e) {}
  root.setAttribute('data-theme', mode === 'light' || mode === 'dark' ? mode : 'system')
})()

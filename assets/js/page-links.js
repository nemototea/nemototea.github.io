// Explicit filenames work from disk, even without JS. Keep directory URLs on the web.
function preparePageLink(link) {
  if (link.getAttribute('href').startsWith('#')) return
  if (link.origin !== location.origin) return
  if (location.protocol !== 'file:' && link.pathname.endsWith('/index.html')) {
    link.pathname = link.pathname.slice(0, -'index.html'.length)
  }
  // A local file in the room's reader cannot be accessed from its parent document.
  if (window.top !== window && !link.target) link.target = '_top'
}

document.querySelectorAll('a[href]').forEach(preparePageLink)

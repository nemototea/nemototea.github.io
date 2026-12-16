// Explicit filenames work from disk, even without JS. Keep directory URLs on the web.
function preparePageLink(link) {
  if (link.getAttribute('href').startsWith('#')) return
  if (link.origin !== location.origin) return
  if (location.protocol !== 'file:' && link.pathname.endsWith('/index.html')) {
    link.pathname = link.pathname.slice(0, -'index.html'.length)
  }
}

document.querySelectorAll('a[href]').forEach(preparePageLink)

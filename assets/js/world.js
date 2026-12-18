// Only deliberate, shared changes travel between pages. Journal effects live in the room.
const siteWorld = (() => {
  const root = new URL('../../', document.currentScript.src)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const html = document.documentElement
  const key = 'nemotea:room:1'
  const defaults = {
    night: false,
    lost: false,
    visitor: false,
    bonus: false,
    weather: 'clear',
    since: 0,
    garden: false,
    photo: '',
    view: '',
    sign: false,
    boards: false,
    drawers: [],
    channel: 0,
    lastWork: '',
    key: false,
    paper: '',
    rug: false,
    treasure: false,
    paperName: '',
  }
  const data = { ...defaults }
  const trail = []
  function read() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(key) || '{}')
      // In older sessions even the lighting and weather could have come from the journal.
      const legacy = Object.hasOwn(stored, 'dream')
      if (legacy) {
        for (const field of ['night', 'weather', 'since', 'garden']) delete stored[field]
      }
      for (const field in defaults) data[field] = stored[field] ?? defaults[field]
      if (!Array.isArray(data.drawers)) data.drawers = []
      if (!Number.isInteger(data.channel) || data.channel < 0 || data.channel > 4) data.channel = 0
      if (legacy) sessionStorage.setItem(key, JSON.stringify(data))
    } catch {}
    paint()
  }
  function paint() {
    html.dataset.channel = data.channel
    for (const item of document.querySelectorAll('header [data-drawer]')) {
      const name = item.dataset.drawer
      const open = data.drawers.includes(name)
      item.classList.toggle('pulled', open)
      document.getElementById('drawer-' + name)?.setAttribute('aria-pressed', String(open))
    }
    for (const flag of ['night', 'lost', 'sign', 'boards', 'bonus'])
      html.classList.toggle('world-' + flag, !!data[flag])
    const lamp = document.getElementById('desk-light')
    if (lamp) {
      lamp.setAttribute('aria-pressed', String(data.night))
      lamp.title = data.night ? 'ライトモードに切り替える' : 'ダークモードに切り替える'
    }
    const bird = document.getElementById('visitor')
    if (bird) bird.hidden = !data.visitor
  }
  function set(patch) {
    Object.assign(data, patch)
    try {
      sessionStorage.setItem(key, JSON.stringify(data))
    } catch {}
    paint()
  }
  function weather(source = data) {
    const elapsed = Date.now() - source.since
    if (source.weather === 'rain' && elapsed > 30000) return elapsed < 85000 ? 'rainbow' : 'clear'
    return source.weather
  }
  function url(path = '') {
    const result = new URL(path || './', root)
    if (result.protocol === 'file:' && result.pathname.endsWith('/')) result.pathname += 'index.html'
    return result.href
  }
  read()
  function rememberWork(name) {
    if (name && name !== data.lastWork) set({ lastWork: name })
  }
  rememberWork(document.body.dataset.workPage)
  document.querySelectorAll('.platforms a').forEach((link, channel) => {
    link.addEventListener('click', () => set({ channel }))
  })
  const home = document.getElementById('enter')
  const site = document.querySelector('.site')
  const label =
    document.querySelector('h1')?.textContent.trim().replace(/\s+/g, ' ').replace(/\.$/, '') || 'nemotea'
  function note(text) {
    const msg = document.getElementById('world-note')
    msg.textContent = text
    msg.hidden = false
    clearTimeout(note.timer)
    note.timer = setTimeout(() => (msg.hidden = true), 3500)
  }
  const status = document.createElement('div')
  status.id = 'world-note'
  status.setAttribute('role', 'status')
  status.hidden = true
  document.body.append(status)
  // The movement on the reverse of the wooden sign only uses a few points from this page.
  if (home) {
    site.addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth,
        y = e.clientY / innerHeight
      const last = trail.at(-1)
      if (last && Math.hypot(last[0] - x, last[1] - y) < 0.022) return
      trail.push([x, y])
      if (trail.length > 44) trail.shift()
    })
    const lamp = document.getElementById('desk-light')
    if (lamp) lamp.onclick = () => set({ night: !data.night })
    const dot = document.getElementById('period')
    dot.onclick = () => {
      if (data.lost) return
      const a = dot.getBoundingClientRect(),
        b = home.getBoundingClientRect()
      const bead = document.createElement('i')
      bead.className = 'runaway'
      const r = parseFloat(getComputedStyle(dot).fontSize) * 0.115
      const x = a.left + a.width / 2 - r / 2,
        y = a.top + a.height * 0.76 - r / 2
      const destX = b.left + b.width * 0.54 - x,
        destY = b.top + b.height * 0.71 - y
      bead.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + r + 'px;height:' + r + 'px'
      document.body.append(bead)
      set({ lost: true })
      const floor = Math.max(destY, a.height * 0.5)
      const path = [
        [0, 0, 1],
        [0.1, floor, 1],
        [0.23, floor * 0.57, 0.91],
        [0.35, floor, 1],
        [0.46, floor * 0.81, 0.94],
        [0.56, floor, 1],
        [0.8, floor, 1],
        [1, destY, 0],
      ]
      if (reduced.matches) bead.remove()
      else
        bead.animate(
          path.map(([p, h, k]) => ({
            transform: 'translate(' + destX * p + 'px,' + h + 'px) scale(' + k + ')',
          })),
          { duration: 1210, fill: 'forwards' },
        ).onfinish = () => bead.remove()
      note('ころころ……机の下に落ちたみたい。')
    }
    const vapour = document.getElementById('cloud')
    let travel = 0,
      last = 0
    function rain() {
      travel = 0
      if (vapour.classList.contains('gathered')) return
      vapour.classList.add('gathered')
      set({ weather: 'rain', since: Date.now(), garden: true })
      note('雲がひとつ、窓の向こうへ。')
      setTimeout(() => vapour.classList.remove('gathered'), 2200)
    }
    vapour.onpointermove = (e) => {
      if (e.timeStamp - last > 650) travel = 0
      last = e.timeStamp
      travel += Math.min(16, Math.hypot(e.movementX, e.movementY))
      if (travel > 105) rain()
    }
    vapour.onclick = rain
  }
  // A folded corner the visitor can pull with a finger, a pointer or the keyboard.
  if (site && !document.body.hasAttribute('data-vault')) {
    if (home && location.hash === '#room/paper') html.classList.add('unfolding')
    const corner = document.createElement('button')
    corner.id = 'page-corner'
    corner.setAttribute('aria-label', 'ページの端をめくる')
    document.body.append(corner)
    let start
    corner.onpointerdown = (e) => {
      start = [e.clientX, e.clientY]
      corner.setPointerCapture(e.pointerId)
    }
    corner.onpointermove = (e) => {
      if (!start) return
      const d = Math.min(160, Math.hypot(e.clientX - start[0], e.clientY - start[1]))
      corner.style.setProperty('--pull', d + 'px')
    }
    corner.onpointercancel = () => {
      start = null
      corner.style.removeProperty('--pull')
    }
    corner.onpointerup = corner.onpointercancel
    corner.onclick = () => {
      if (html.classList.contains('peeling')) return
      const canonical = new URL(document.querySelector('[rel=canonical]').href)
      set({ photo: '', paper: canonical.pathname, paperName: label.slice(0, 32) })
      html.classList.add('peeling')
      if (home) {
        history.pushState({ fromStudio: true, homeDepth: 1 }, '', '#room/paper')
        window.dispatchEvent(new Event('roomrequest'))
      } else setTimeout(() => location.assign(url('#room/paper')), reduced.matches ? 0 : 470)
      setTimeout(() => html.classList.remove('peeling'), 1700)
    }
  }
  // Keep the original project link usable over the entire picture except the lifted corner.
  const frames = document.querySelectorAll('.collection [data-print]')
  if (frames.length) {
    // Only a deliberate visit, tap or keyboard selection reorders the box.
    for (const work of document.querySelectorAll('[data-work]')) {
      const remember = () => rememberWork(work.dataset.work)
      work.addEventListener('click', remember)
      work.addEventListener('auxclick', remember)
    }
    function rememberTarget() {
      const target = document.getElementById(location.hash.slice(1))
      rememberWork(target?.dataset.work)
    }
    // Old links to the tea collection should still lead to Chaskey.
    function openTeaLink() {
      if (location.hash !== '#tea') return
      history.replaceState(history.state, '', '#chaskey')
      document.getElementById('chaskey')?.scrollIntoView({ behavior: 'instant' })
    }
    window.addEventListener('hashchange', openTeaLink)
    window.addEventListener('hashchange', rememberTarget)
    openTeaLink()
    rememberTarget()
    const carry = document.createElement('aside')
    carry.id = 'carry'
    carry.hidden = true
    carry.innerHTML = '<img alt=""><a>部屋へ持ち帰る</a><button aria-label="写真を戻す">×</button>'
    const back = carry.querySelector('a')
    back.href = url('#room')
    document.body.append(carry)
    frames.forEach((frame) => {
      const art = frame.querySelector('.work-art') || frame.querySelector('div')
      const name = frame.querySelector('h3').textContent
      const btn = document.createElement('button')
      btn.className = 'print-tab'
      btn.setAttribute('aria-label', name + 'の写真をはがす')
      const position = () => {
        const r = art.getBoundingClientRect()
        btn.style.left =
          'min(' + Math.max(0, Math.round(r.right + scrollX) - btn.offsetWidth) + 'px, calc(100% - 47px))'
        btn.style.top = r.top + scrollY + 'px'
      }
      document.body.append(btn)
      if (window.ResizeObserver) new ResizeObserver(position).observe(site)
      window.addEventListener('resize', position)
      window.addEventListener('load', position)
      position()
      btn.onclick = () => {
        const src = frame.querySelector('img')?.src || url('assets/studio/lab.webp')
        const img = carry.querySelector('img')
        img.src = src
        img.alt = name
        carry.hidden = false
        const a = art.getBoundingClientRect(),
          b = img.getBoundingClientRect()
        if (!reduced.matches)
          img.animate(
            [
              {
                transform:
                  'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) rotate(-15deg) scale(2)',
              },
              { transform: 'none' },
            ],
            { duration: 540, easing: 'ease-out' },
          )
        set({ photo: frame.dataset.print, lastWork: frame.dataset.work })
        back.focus({ preventScroll: true })
      }
    })
    carry.querySelector('button').onclick = () => {
      carry.hidden = true
      set({ photo: '' })
    }
  }
  // Cross-document view transitions keep native URLs, history and page-specific scripts.
  if (!('onpageswap' in window) || location.protocol === 'file:') {
    html.classList.add('plain-navigation')
    document.addEventListener('click', (e) => {
      if (
        e.defaultPrevented ||
        reduced.matches ||
        e.button ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.shiftKey
      )
        return
      const a = e.target.closest('a[href]')
      if (
        !a ||
        (a.target && !['_self', '_top'].includes(a.target)) ||
        a.hasAttribute('download') ||
        a.origin !== location.origin ||
        a.pathname === location.pathname ||
        (!a.pathname.endsWith('/') && !a.pathname.endsWith('/index.html'))
      )
        return
      e.preventDefault()
      html.classList.add('departing')
      setTimeout(() => location.assign(a.href), 215)
    })
  }
  addEventListener('pageshow', (e) => {
    html.classList.remove('peeling', 'departing')
    if (e.persisted) {
      read()
      const carry = document.getElementById('carry')
      if (carry && !data.photo) carry.hidden = true
    }
  })
  return { data, set, weather, trail, url, note, rememberWork }
})()

// Origin, extent and frame count for the part that moves, in the still's native pixels.
// Also used by scripts/render-foyer.cjs to export the same crop offline.
function foyerStrip(name) {
  return {
    hero: [506, 438, 362, 250, 13],
    lamp: [6, 114, 300, 260, 5],
    about: [410, 0, 720, 766, 8],
    contact: [252, 136, 1100, 536, 4],
    podcast: [704, 528, 424, 300, 12],
    works: [254, 110, 842, 678, 7],
  }[name]
}

// No live renderer on the page. Use the still while waiting for a small strip of poses.
;(() => {
  const home = document.getElementById('enter')
  const object = document.querySelector('.page-intro.illustrated .reveal-object')
  if (!home && !object) return
  const base = new URL('gestures/', document.currentScript.src)
  const html = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dialog = document.querySelector('.object-world')
  const channel = () => Number(html.dataset.channel || 0) * 3
  const clips = {
    hero: {
      idle: [3, 5, 7, 9, 11, 13, 13, 11, 10, 9, 9, 9, 9, 9, 8, 7, 6, 5, 4, 3],
      near: [1, 2],
      rest: [1],
      ms: 65,
    },
    lamp: { near: [1, 2, 3, 4, 5], rest: [4, 3, 2, 1], ms: 42 },
    about: {
      idle: [1, 2, 3, 5, 6, 7, 8, 8, 8, 8, 8, 8, 7, 6, 5, 4, 3, 2, 1],
      near: [2, 4, 6, 7, 8],
      rest: [7, 5, 3, 2, 1],
      ms: 55,
    },
    contact: {
      idle: [1, 3, 1, 0, 3, 4, 0, 0, 0, 0, 1, 4, 1, 0, 3, 1],
      near: [2, 4, 1, 0, 3, 4, 2],
      rest: [1],
      ms: 56,
    },
    works: {
      idle: [1, 2, 3, 4, 5, 5, 5, 6, 7, 7, 7, 7, 7, 4, 1, 0, 2, 1],
      near: [1, 3, 5, 6, 7],
      rest: [6, 5, 3, 1],
      ms: 62,
    },
    podcast: { idle: [1, 2, 3, 4, 5, 6, 6, 6, 6, 5, 3, 2, 1], near: [1, 2, 3, 4, 4, 3, 2, 1, 0], ms: 61 },
  }
  function attach(button, name) {
    const clip = clips[name]
    if (!clip) return
    const [x, y, w, h] = foyerStrip(name)
    const still = button.querySelector('img')
    const night = button.querySelector('img + img:not(.scribble)')
    const sheet = new Image()
    sheet.fetchPriority = 'low'
    const layer = document.createElement('canvas')
    layer.className = 'foyer-pose'
    layer.setAttribute('aria-hidden', 'true')
    layer.hidden = true
    const ctx = layer.getContext('2d')
    if (!ctx) return
    let ready = false,
      visible = false,
      over = false,
      focused = false,
      timer,
      previous = -1
    const radio = name === 'podcast'
    const near = () => over || focused
    const paused = () => !visible || document.hidden || html.classList.contains('exploring') || dialog?.open
    function paint(step = 0) {
      const frame = radio ? channel() + (channel() > 6 ? -step : step) : step
      if (frame === previous) return
      const first = previous < 1
      previous = frame
      button.classList.toggle('foyer-active', frame > 0)
      layer.hidden = !frame
      if (!frame) return
      const dark = night && html.classList.contains('world-night')
      if (first) {
        ctx.clearRect(0, 0, still.naturalWidth, still.naturalHeight)
        ctx.drawImage(dark ? night : still, 0, 0)
      }
      ctx.clearRect(x, y, w, h)
      // The phosphor screen keeps the same colours at night. Only the shade needs two rows.
      const row = dark && name === 'lamp' ? h / 2 : 0
      ctx.drawImage(sheet, ((frame - 1) * w) / 2, row, w / 2, h / 2, x, y, w, h)
    }
    function idle(first = false) {
      if (!clip.idle) return
      timer = setTimeout(() => play(clip.idle, true), first ? 2400 : 12000 + Math.random() * 6000)
    }
    function play(steps = [], repeat = false) {
      clearTimeout(timer)
      let i = 0
      function tick() {
        if (i < steps.length) {
          paint(steps[i++])
          timer = setTimeout(tick, clip.ms)
        } else if (repeat) {
          paint()
          idle()
        }
      }
      tick()
    }
    function sync() {
      clearTimeout(timer)
      if (paused() || (reduced.matches && !radio)) {
        if (ready) paint()
        return
      }
      if (!sheet.src) {
        sheet.src = new URL(name + '.webp', base)
        Promise.all([sheet, still, night].filter(Boolean).map((img) => img.decode()))
          .then(() => {
            const scale = still.width * devicePixelRatio <= still.naturalWidth / 2 ? 0.5 : 1
            layer.width = still.naturalWidth * scale
            layer.height = still.naturalHeight * scale
            ctx.scale(scale, scale)
            button.insertBefore(layer, button.querySelector('.steam, .scribble'))
            button.classList.add('foyer-ready')
            ready = true
            sync()
          })
          .catch(() => {}) // Keep the original image and hover effect if offline.
      }
      if (!ready) return
      previous = -1
      paint()
      if (reduced.matches) return
      if (near()) play(clip.near)
      else idle(true)
    }
    function point(isFocus, on) {
      const was = near()
      if (isFocus) focused = on
      else over = on
      if (!ready || paused() || reduced.matches || was === near()) return
      if (near()) play(clip.near)
      else play(clip.rest, true)
    }
    if (name === 'lamp') {
      // The other stills include a transparent margin. The lamp has a tight hit area
      // so it can lean toward the pointer without stealing a click from the computer.
      const desk = button.parentElement
      desk.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch' || reduced.matches) return
        const box = button.getBoundingClientRect()
        const x = (event.clientX - box.left) / box.width - 0.26
        const y = (event.clientY - box.top) / box.height - 0.26
        point(false, button.contains(event.target) || Math.hypot(x, y * 1.62) < 0.36)
      })
      desk.addEventListener('pointerleave', () => point(false, false))
    } else {
      button.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && point(false, true))
      button.addEventListener('pointerleave', () => point(false, false))
    }
    button.addEventListener('focus', () => point(true, button.matches(':focus-visible')))
    button.addEventListener('blur', () => point(true, false))
    const changes = new MutationObserver(sync)
    if (dialog) changes.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    if (home || radio)
      changes.observe(html, { attributes: true, attributeFilter: home ? ['class'] : ['data-channel'] })
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }).observe(button)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
  }
  if (home) {
    const touch = matchMedia('(pointer: coarse)')
    const letters = home.querySelector('.note g path')
    const click = letters.getAttribute('d')
    const tap =
      'M20 12 Q27 4 52 5 M37 6 Q31 15 26 35 M52 21 C53 10 38 20 38 30 C38 38 49 26 53 16 L48 31 Q47 35 55 27 M62 16 L51 43 M60 23 C77 3 77 28 63 31 Q58 31 59 28 M82 23 L91 5 M79 32 L80 30'
    const label = () => letters.setAttribute('d', touch.matches ? tap : click)
    label()
    touch.addEventListener('change', label)
    attach(home, 'hero')
    attach(document.getElementById('desk-light'), 'lamp')
  } else attach(object, object.querySelector('img').src.split('/').pop().split('.')[0])
})()

// Keep the outer computer still. The same WebGL scene can now run inside its CRT.
function createInnerScreen({
  studio,
  reader,
  canvas,
  back,
  deeper,
  explore,
  terminal,
  cameraForImage,
  display,
}) {
  const monitor = reader.querySelector('#monitor')
  const bezel = document.createElement('canvas')
  bezel.className = 'outer-computer'
  bezel.setAttribute('aria-hidden', 'true')
  const clamp = (x) => Math.min(1, Math.max(0, x))
  const smooth = (x) => x * x * (3 - 2 * x)
  const messages = [
    '',
    'もう一台ある。',
    '時計が逆回り。',
    '窓の外が逆さま。',
    '重力が足りない。',
    '先客がいる。',
  ]
  let button,
    page,
    picture,
    footer,
    caption,
    target = 0,
    trip,
    geometry
  const throughGlass = 590,
    intoDesk = 1020
  let entry, full, lastDraw
  // Keep the next screen in reach while framing a different clue at each desk.
  const desks = [
    null,
    { x: -0.73, y: 2.68, z: -0.53, angle: 0.25, pitch: 0.19, size: 2.91 },
    { x: -0.99, y: 2.71, z: -0.53, angle: -0.14, pitch: 0.12, size: 3.04 },
    { x: -0.83, y: 2.79, z: -0.53, angle: 0.31, pitch: 0.22, size: 3.22 },
    { x: -1.04, y: 2.65, z: -0.53, angle: 0.07, pitch: 0.1, size: 2.96 },
    { x: -1.18, y: 2.76, z: -0.53, angle: 0.52, pitch: 0.17, size: 3.24 },
  ]
  function release() {
    canvas.style.removeProperty('background-color')
    studio.classList.remove('inside-screen')
    reader.classList.remove('inside-screen')
    if (bezel.isConnected) {
      bezel.remove()
      bezel.width = bezel.height = 1
    }
    geometry = null
  }
  function close() {
    release()
    button = page = picture = footer = caption = trip = null
    target = 0
  }
  function turn(from, to, flat) {
    target = to
    trip = null
    lastDraw = 0
    if (!flat && from !== to) {
      const outer = Math.min(from, to),
        inner = Math.max(from, to)
      const push = outer === 0 ? 0 : throughGlass
      const duration = push + (inner === 6 ? 0 : intoDesk)
      trip = { outer, inner, push, duration, reverse: from > to }
    }
    footer.hidden = !target || !!trip
    reader.classList.toggle('inside-screen', !!(target || trip))
    if (!target && !trip) home()
  }
  function home() {
    release()
    page.removeAttribute('style')
    button.classList.remove('passing')
  }
  // A single page appears both at full size and projected onto the next computer.
  function show(level, flat) {
    const first = !button
    const launching = first && !level && !!monitor.querySelector('.nest-icon')
    if (first) {
      monitor.innerHTML = `
        <button class="mini-home">
          <span class="screen-type" aria-hidden="true"><span>nemotea<b>.</b><small>Tea-Driven Development</small></span></span>
          <span class="screen-page"><span>nemotea<b>.</b><small>Tea-Driven Development</small></span><img alt="" draggable="false" src="assets/studio/hero.webp" width="1560" height="1200"></span>
        </button>
        <div class="screen-bar" hidden>
          <button type="button" class="screen-back" aria-label="ひとつ前の画面へ"><svg aria-hidden="true"><use href="#arrow"/></svg></button>
          <span role="status"></span>
          <button type="button" class="screen-explore">この部屋へ</button>
        </div>`
      button = monitor.querySelector('.mini-home')
      if (launching && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        button.animate(
          [{ clipPath: 'inset(18% 6% 56% 72% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }],
          { duration: 350, easing: 'cubic-bezier(.18,.8,.25,1)' },
        )
      }
      page = button.querySelector('.screen-page')
      picture = page.querySelector('img')
      footer = monitor.querySelector('.screen-bar')
      caption = footer.querySelector('span')
      footer.querySelector('.screen-back').onclick = back
      footer.querySelector('.screen-explore').onclick = () => explore(target)
      button.onclick = () => {
        if (trip) return
        button.getAnimations().forEach((animation) => animation.finish())
        if (target === 5 && !flat) turn(target, 6, false)
        else deeper(target)
      }
    } else if (level === target) return
    // A direct link is already at its destination.
    turn(first || trip ? level : target, level, flat)
    button.setAttribute('aria-label', level ? 'もう一つ奥のパソコンに入る' : '画面の中のパソコンに入る')
    caption.textContent = flat ? '画面の奥、' + level + '台目。' : messages[level]
    if (!first) button.focus({ preventScroll: true })
  }
  // Read pixels only once per viewport, immediately after the outer frame is drawn.
  function capture() {
    bezel.width = canvas.width
    bezel.height = canvas.height
    bezel.getContext('2d').drawImage(canvas, 0, 0)
    if (!bezel.isConnected) studio.prepend(bezel)
    studio.classList.add('inside-screen')
    const w = monitor.clientWidth,
      h = monitor.clientHeight
    const width = picture.offsetWidth,
      height = picture.offsetHeight
    entry = cameraForImage(w, h, { x: picture.offsetLeft, y: picture.offsetTop, width, height })
    full = {
      ...display.center,
      angle: 0,
      pitch: display.pitch,
      size: display.height * Math.cos(display.pitch),
    }
    geometry = { w, h }
    lastDraw = 0
  }
  function interpolate(a, b, f) {
    const pos = {}
    for (const k in a) pos[k] = a[k] + (b[k] - a[k]) * f
    return pos
  }
  // An orthographic projection maps the three corners exactly to a CSS matrix.
  function projectPage(model, w, h) {
    const {
      center: { x, y, z },
      width,
      height,
    } = display
    const topLeft = model.project(x - width / 2, y + height / 2, z)
    const right = model.project(x + width / 2, y + height / 2, z)
    const bottom = model.project(x - width / 2, y - height / 2, z)
    const matrix = [
      (right.x - topLeft.x) / 2,
      ((topLeft.y - right.y) * h) / (2 * w),
      ((bottom.x - topLeft.x) * w) / (2 * h),
      (topLeft.y - bottom.y) / 2,
      ((1 + topLeft.x) * w) / 2,
      ((1 - topLeft.y) * h) / 2,
    ]
    page.style.transform = 'matrix(' + matrix.join(',') + ')'
  }
  function draw(model, now, dpr, scene) {
    if (!geometry) return
    const { w, h } = geometry
    if (!trip && lastDraw && (!scene.motion || now - lastDraw < 64)) return
    const dt = lastDraw ? Math.min(0.1, (now - lastDraw) / 1000) : 0
    lastDraw = now
    // The exact same two camera moves run in reverse when stepping back.
    let depth = target,
      crossing = false,
      f = 1,
      finished = false
    if (trip) {
      trip.start ??= now
      const { outer, inner, push, duration, reverse } = trip
      const t = scene.motion ? clamp((now - trip.start) / (reverse ? duration * 0.7 : duration)) : 1
      const playhead = (reverse ? 1 - t : t) * duration
      crossing = push > 0 && (playhead < push || inner === 6)
      depth = crossing ? outer : inner
      f = smooth(clamp(crossing ? playhead / push : (playhead - push) / intoDesk))
      finished = t === 1
    }
    const desk = desks[depth]
    const pos = crossing ? interpolate(desk, full, f) : interpolate(entry, desk, f)
    const reveal = crossing ? 1 : smooth(clamp((f - 0.11) / 0.77))
    // The site illustration becomes the live desk in place. Its surroundings appear behind it.
    canvas.style.backgroundColor = scene.dark && reveal > 0.5 ? '#27354b' : '#faf9f3'
    model.update({
      ...scene,
      dt,
      reveal,
      states: { ...scene.states, depth, near: 1, focus: 'computer', inScreen: true },
    })
    model.render(Math.round(w * dpr), Math.round(h * dpr), pos)
    projectPage(model, w, h)
    page.style.opacity = crossing ? 1 : clamp((f - 0.1) * 3)
    if (!crossing && f < 0.46) {
      button.classList.add('passing')
      button.style.setProperty('--type-opacity', String(1 - clamp(f / 0.36)))
      button.style.setProperty('--type-offset', -f * 105 + '%')
    } else button.classList.remove('passing')
    if (finished) {
      trip = null
      if (target === 6) {
        terminal()
        return
      }
      if (!target) {
        home()
        return
      }
      footer.hidden = false
    }
  }
  return {
    show,
    close,
    capture,
    draw,
    get active() {
      return target > 0 || !!trip
    },
  }
}

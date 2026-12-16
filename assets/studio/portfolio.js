;(() => {
  const assetBase = new URL('.', document.currentScript.src)
  const $ = (id) => document.getElementById(id)
  const studio = $('studio'),
    canvas = $('scene'),
    reader = $('reader'),
    enter = $('enter')
  const points = [...$('points').children]
  const states = {}
  const pcApps = ['harbor', 'oneline', 'musicalc', 'lab']
  const objectPages = ['tea', 'podcast', 'effects']
  const pages = new Set(['computer', ...pcApps, ...objectPages])
  const roomPage = () => {
    const id = location.hash.slice('#room/'.length)
    return location.hash.startsWith('#room/') && pages.has(id) ? id : ''
  }
  const subject = () => (pcApps.includes(roomPage()) ? 'computer' : roomPage())
  let views,
    closeup = '',
    frameKey = ''
  const exam = {}
  let inspecting = false,
    hover = '',
    lastChange = 0
  function highlight(id = '') {
    if (hover === id) return
    hover = id
    lastChange = performance.now()
    canvas.style.cursor = id ? 'pointer' : ''
  }
  for (const el of points) {
    el.onfocus = () => highlight(el.id)
    el.onblur = () => highlight()
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
  let model,
    pending,
    active = false,
    ready = false,
    lite = false,
    frame,
    last,
    start
  let night = false,
    found = false,
    egg = 0,
    elapsed = 0,
    rect,
    timer
  let approach = 0
  let lastFrame
  const initial = { angle: 0.53, pitch: 0.47, zoom: 1, x: 0, z: 0, y: 2.34 }
  const goal = { ...initial },
    eye = { ...initial }
  const pointers = new Map()
  const inRoom = () =>
    !!roomPage() || ['#room', '#room/night', '#room/harbor', '#room/woodline'].includes(location.hash)

  function hint(text, duration = 4800) {
    clearTimeout(timer)
    $('hint').classList.remove('faded')
    $('hint').textContent = text
    timer = setTimeout(() => $('hint').classList.add('faded'), duration)
  }
  function load(path) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = new URL(path, assetBase).href
      script.onload = resolve
      script.onerror = reject
      document.head.append(script)
    })
  }
  async function prepare() {
    await Promise.all([load('reader.js'), load('objects/communication.js?v=4')])
    views = createRoomReader({ reader, states, go, back, desktop, load })
    await prepareScene().catch(fallback)
  }
  async function prepareScene() {
    if (!window.WebGL2RenderingContext || !canvas.getContext('webgl2', { alpha: true, antialias: true })) {
      throw Error('WebGL2 unavailable')
    }
    await Promise.all([
      load('vendor/three.js'),
      load('stage.js'),
      load('woodline.js'),
      load('props.js'),
      load('model.js?v=4'),
    ])
    model = makeStudio(THREE, canvas)
    model.update({ reveal: 0, egg: 0, time: 0, dark: false })
    model.render(160, 120)
  }
  function fallback(error) {
    console.warn('Using illustrated room', error)
    lite = true
    const img = new Image()
    img.src = new URL('room.webp?v=4', assetBase).href
    img.alt = '作業部屋の全景'
    img.id = 'still'
    studio.prepend(img)
    studio.classList.add('lite')
    for (const [id, title] of Object.entries({
      computer: 'パソコン',
      tea: '茶箱',
      radio: 'ラジオ',
      pedal: '自作ペダル',
    })) {
      $(id).hidden = false
      $(id).textContent = title
    }
    canvas.hidden = true
    img.onload = layoutStill
    night = false
    studio.classList.remove('dark')
  }
  function pin(button, x, y) {
    button.style.left = x + 'px'
    button.style.top = y + 'px'
  }
  function layoutStill() {
    const r = $('still').getBoundingClientRect()
    pin($('computer'), r.x + r.width * 0.51, r.y + r.height * 0.4)
    pin($('tea'), r.x + r.width * 0.6, r.y + r.height * 0.72)
    pin($('radio'), r.x + r.width * 0.73, r.y + r.height * 0.28)
    pin($('pedal'), r.x + r.width * 0.351, r.y + r.height * 0.78)
  }
  function finishReveal() {
    studio.classList.add('ready')
    ready = true
    hint(
      lite
        ? '静止画モード'
        : inspecting
          ? 'ドラッグで回転 · 拡大して細部を見る'
          : matchMedia('(hover:hover)').matches
            ? 'ドラッグで回転 · 気になるものにカーソルを合わせる'
            : 'ドラッグで回転 · 気になるものに触れる',
    )
    if (!reader.open) $('leave').focus({ preventScroll: true })
  }
  async function openRoom() {
    active = true
    enter.classList.add('busy')
    enter.setAttribute('aria-busy', 'true')
    $('loading').textContent = 'Loading…'
    try {
      pending ||= prepare()
      await pending
    } catch (error) {
      console.warn('Could not load room controls', error)
      pending = null
      active = false
      enter.classList.remove('busy')
      enter.removeAttribute('aria-busy')
      $('loading').textContent = '読み込めませんでした。もう一度お試しください。'
      return
    }
    enter.classList.remove('busy')
    enter.removeAttribute('aria-busy')
    $('loading').textContent = ''
    if (!active || !inRoom() || !studio.hidden) return
    if (!lite && location.hash === '#room/night') setNight(true)
    rect = $('enter').getBoundingClientRect()
    setInspection()
    studio.hidden = false
    $('site').inert = true
    document.documentElement.classList.add('exploring')
    studio.classList.add('open')
    lastChange = performance.now() + 1
    if (lite) {
      layoutStill()
      finishReveal()
    } else {
      start = last = performance.now()
      // Enter from the miniature room without replaying the desktop cover animation.
      if (location.hash === '#room/night') start -= 1450
      tick(last)
    }
    if (lite && roomPage()) showStillDetails()
  }
  function bringVisitorHome() {
    const bird = $('visitor')
    const from = $('tea').getBoundingClientRect()
    bird.hidden = !found
    if (!found || reduced.matches || !from.width) return
    const to = bird.getBoundingClientRect()
    const dx = from.left - to.left,
      dy = from.top - to.top
    bird.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.5)' },
        { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 95) + 'px) rotate(-18deg)', offset: 0.5 },
        { transform: 'scale(1.2,.8)', offset: 0.9 },
        { transform: 'none' },
      ],
      { duration: 850, easing: 'cubic-bezier(.3,0,.5,1)' },
    )
  }
  function closeRoom() {
    highlight()
    bringVisitorHome()
    active = ready = false
    approach = 0
    closeup = ''
    studio.classList.remove('approaching')
    pointers.clear()
    $('hint').classList.add('faded')
    cancelAnimationFrame(frame)
    studio.classList.remove('open', 'ready')
    studio.hidden = true
    $('site').inert = false
    document.documentElement.classList.remove('exploring')
    enter.focus({ preventScroll: true })
  }
  function showStillDetails() {
    framing(subject(), studio.clientWidth, studio.clientHeight)
    views.show(roomPage(), true)
  }
  // Keep the actual screen plane under the interactive desktop, even on rotation.
  function framing(name, w, h) {
    if (lastFrame?.name === name && lastFrame.w === w && lastFrame.h === h) return lastFrame.position
    const pc = name === 'computer'
    const stacked = (w < 740 && h > w) || h > w * 1.05
    const props = {
      tea: [2.67, 1.51, 1.49, 0.33, 0.39, 3.35, 3.94],
      podcast: [2.34, 4.27, -2.91, 0.24, 0.21, 1.6, 1.36],
      effects: [-2.04, 0.22, 1.97, 0.46, 1.12, 1.46, 1.57],
      computer: [-0.66, 2.7276, -0.5048, 0, 0.164, 1.957 * 0.68, 1.447 * 0.68],
    }
    const [x, y, z, angle, pitch, width, height] = props[name]
    const paperH = Math.min(h * 0.44, 355)
    const space = stacked ? h - paperH - 76 : h - 74
    const units = pc
      ? Math.min(0.755 * w, 0.94 * h, 900) / width
      : Math.min((w * (stacked ? 0.95 : 0.49)) / width, (space * 0.93) / height)
    const cx = w * (pc || stacked ? 0.5 : 0.285)
    const cy = pc ? h * (h < 450 ? 0.5 : 0.465) : stacked ? (h - paperH + 35) / 2 : h * 0.525
    const dx = (w / 2 - cx) / units,
      dy = (cy - h / 2) / units
    const cos = Math.cos(angle),
      sin = Math.sin(angle)
    for (const [key, value] of Object.entries({
      cx,
      cy,
      viewW: width * units,
      viewH: height * units * (pc ? Math.cos(pitch) : 1),
      paperH,
    })) {
      reader.style.setProperty('--' + key, value + 'px')
    }
    reader.classList.toggle('stacked', stacked)
    const position = {
      x: x + dx * cos - dy * sin * Math.sin(pitch),
      y: y + dy * Math.cos(pitch),
      z: z - dx * sin - dy * cos * Math.sin(pitch),
      angle,
      pitch,
      size: h / units,
    }
    lastFrame = { name, w, h, position }
    return position
  }
  function setInspection() {
    const next = location.hash === '#room/woodline' && !lite
    if (next === inspecting) return
    inspecting = next
    highlight()
    studio.classList.toggle('inspecting', next)
    studio.classList.toggle('dark', !next && night)
    $('points').hidden = next
    $('instrument').hidden = !next
    $('leave').querySelector('span').textContent = next ? '部屋に戻る' : 'サイトに戻る'
    if (next) {
      resetExam()
      lastChange = performance.now()
      hint('ドラッグで回転 · 拡大して細部を見る')
      $('leave').focus({ preventScroll: true })
    } else {
      $('hint').classList.add('faded')
    }
  }
  function resetExam() {
    Object.assign(exam, { angle: -0.08, pitch: 0.07, x: 0, y: 0, zoom: 1 })
  }
  function sync() {
    const next = subject()
    if (reader.open) {
      if (next && (lite || closeup === next)) views.show(roomPage(), lite)
      else views.close()
    }
    states.radio = next === 'podcast'
    states.pedal = next === 'effects'
    if (active) setInspection()
    if (active && !lite && location.hash === '#room/night') setNight(true)
    if (!inRoom()) {
      if (active) closeRoom()
    } else if (!active) openRoom()
    else if (lite && next) showStillDetails()
    if (!next && lite) $('leave').focus({ preventScroll: true })
  }
  function go(url) {
    highlight()
    const fromDesktop = roomPage() === 'computer'
    const roomDepth = fromDesktop ? (history.state?.roomDepth ? 2 : 0) : 1
    history.pushState({ fromStudio: true, fromDesktop, roomDepth }, '', url)
    sync()
  }
  function replace(url) {
    history.replaceState(null, '', url)
    sync()
  }
  function desktop() {
    if (history.state?.fromDesktop) history.back()
    else replace('#room/computer')
  }
  function back() {
    if (history.state?.fromStudio) history.back()
    else if (pcApps.includes(roomPage())) desktop()
    else if (roomPage() || location.hash === '#room/woodline') replace('#room')
    else replace(location.pathname + location.search)
  }
  enter.onclick = () => {
    if (!active) go('#room')
  }
  $('leave').onclick = back
  $('resume').onclick = () => {
    if (history.state?.roomDepth) history.go(-history.state.roomDepth)
    else replace('#room')
  }
  window.addEventListener('popstate', sync)
  window.addEventListener('hashchange', sync)

  // Offset the orthographic camera to land exactly on the 2D cover, even after scrolling.
  function coverView(w, h) {
    const v = model.closeup,
      unit = v.size / rect.height
    const dx = (w / 2 - rect.x - rect.width / 2) * unit,
      dy = (rect.y + rect.height / 2 - h / 2) * unit
    const c = Math.cos(v.angle),
      s = Math.sin(v.angle),
      t = Math.sin(v.pitch)
    return {
      ...v,
      size: h * unit,
      x: v.x + dx * c - dy * s * t,
      y: v.y + dy * Math.cos(v.pitch),
      z: v.z - dx * s - dy * c * t,
    }
  }
  function placeKeyboardTarget(el, x, y, z) {
    const v = model.project(x, y, z)
    el.hidden = Math.abs(v.x) > 1 || Math.abs(v.y) > 1
    pin(el, ((v.x + 1) * canvas.clientWidth) / 2, ((1 - v.y) * canvas.clientHeight) / 2)
  }
  function tick(now) {
    if (!active || lite) return
    frame = requestAnimationFrame(tick)
    if (document.hidden) {
      last = now
      return
    }
    const dt = clamp((now - last) / 1000, 0, 0.12)
    // Keep full frame rate during camera motion, throttle the small idle animation.
    const reading = subject()
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2500000 / (w * h)))
    const viewKey = [w, h, reading].join('/')
    const redraw = frameKey !== viewKey || !reader.open
    if (reader.open && !redraw) {
      if (reading === 'computer') {
        last = now
        return
      }
      if (dt < 0.034) return
    }
    if (inspecting) {
      if (!ready) {
        // A direct link to the bass skips the room's opening camera move.
        start = now - 1450
        finishReveal()
      }
      if (lastChange <= last && canvas.width === Math.round(w * dpr) && canvas.height === Math.round(h * dpr))
        return
      last = now
      const portrait = w < h
      model.update({ inspect: { ...exam, portrait } })
      const size = examSize()
      model.render(Math.round(w * dpr), Math.round(h * dpr), {
        x: exam.x,
        y: exam.y,
        z: 0,
        pitch: 0,
        angle: 0,
        size,
      })
      return
    }
    if (
      now - lastChange > 520 &&
      (!states.disc || reduced.matches) &&
      !reading &&
      !approach &&
      ready &&
      !pointers.size &&
      Math.abs(egg - Number(found)) < 0.001 &&
      still() &&
      dt < (found ? 0.041 : 0.075)
    )
      return
    last = now
    const instant = reduced.matches
    const ease = instant ? 1 : 1 - Math.exp(-dt * 10)
    const progress = instant ? 1 : clamp((now - start) / 1450, 0, 1)
    const t = progress * progress * (3 - 2 * progress)

    const size = Math.max(10.6, (11.5 * h) / w)
    for (const k in eye) eye[k] += (goal[k] - eye[k]) * ease
    const end = { ...eye, size: size / eye.zoom }
    const pos = progress === 1 ? end : coverView(w, h)
    if (progress < 1) for (const k in pos) pos[k] += (end[k] - pos[k]) * t
    // Each object has its own close-up. Leave the visitor's orbit and zoom untouched.
    if (progress === 1) {
      if (!ready) finishReveal()
      if (!approach) closeup = reading
      const movingIn = !!reading && closeup === reading
      const wasNear = approach > 0
      approach = instant ? Number(movingIn) : clamp(approach + ((movingIn ? 1 : -1) * dt) / 0.76, 0, 1)
      studio.classList.toggle('approaching', approach > 0)
      if (approach) {
        const focus = framing(closeup, w, h)
        const f = approach * approach * (3 - 2 * approach)
        for (const k in focus) pos[k] += (focus[k] - pos[k]) * f
      } else if (wasNear) {
        const target = $({ podcast: 'radio', effects: 'pedal' }[closeup] || closeup)
        if (!reading && !target?.hidden) target?.focus({ preventScroll: true })
        closeup = ''
      }
    }
    if (!instant) elapsed += dt
    egg += (Number(found) - egg) * ease
    model.update({
      reveal: clamp((t - 0.14) / 0.86, 0, 1),
      egg,
      time: elapsed,
      dark: night,
      hover: approach ? null : hover,
      states,
      dt,
      motion: !instant,
    })

    model.render(Math.round(w * dpr), Math.round(h * dpr), pos)
    if (approach === 1 && reading && redraw) {
      views.show(roomPage(), false)
      if (reading === 'podcast' || reading === 'effects') views.align(model.controls(reading), w, h)
      frameKey = viewKey
    }
    if (progress < 1 || approach > 0) return
    for (const el of points) {
      const pos = model.targets[el.id]
      placeKeyboardTarget(el, pos.x, pos.y + (el.id === 'tea' ? egg : 0), pos.z)
    }
  }
  function still() {
    return Object.keys(eye).every((k) => Math.abs(goal[k] - eye[k]) < 0.0001)
  }
  function examSize() {
    const aspect = canvas.clientWidth / canvas.clientHeight
    return (aspect < 1 ? Math.max(4.95, 1.55 / aspect) : Math.max(2.4, 4.17 / aspect)) / exam.zoom
  }
  function zoom(factor, origin) {
    if (inspecting) {
      const before = examSize()
      exam.zoom = clamp(exam.zoom * factor, 1, 3.3)
      if (origin) {
        const delta = (before - examSize()) / canvas.clientHeight
        exam.x = clamp(exam.x + (origin.clientX - canvas.clientWidth / 2) * delta, -1.6, 1.6)
        exam.y = clamp(exam.y - (origin.clientY - canvas.clientHeight / 2) * delta, -1.6, 1.6)
      }
      if (exam.zoom === 1) exam.x = exam.y = 0
      lastChange = performance.now()
      return
    }
    goal.zoom = clamp(goal.zoom * factor, 0.85, 2.65)
    if (goal.zoom <= 1) Object.assign(goal, { x: 0, y: initial.y, z: 0 })
  }
  function orbit(dx, dy) {
    if (inspecting) {
      exam.angle -= dx * 2.5
      exam.pitch += dy * 2.5
      lastChange = performance.now()
      return
    }
    goal.angle = clamp(goal.angle + dx, 0.025, 1.32)
    goal.pitch = clamp(goal.pitch + dy, 0.19, 1.05)
  }
  function pan(dx, dy) {
    if (inspecting) {
      exam.x = clamp(exam.x - dx, -1.6, 1.6)
      exam.y = clamp(exam.y + dy, -1.6, 1.6)
      lastChange = performance.now()
      return
    }
    const c = Math.cos(goal.angle),
      s = Math.sin(goal.angle)
    goal.x = clamp(goal.x - dx * c, -3.5, 3.5)
    goal.z = clamp(goal.z + dx * s, -2.7, 2.7)
    goal.y = clamp(goal.y + dy, 0.4, 4.4)
  }
  $('less').onclick = () => zoom(0.8)
  $('more').onclick = () => zoom(1.25)
  $('home').onclick = () => {
    if (inspecting) {
      resetExam()
      lastChange = performance.now()
    } else Object.assign(goal, initial)
  }
  $('bass').onclick = () => go('#room/woodline')
  for (const id of ['disc', 'drawer', 'seat', 'plant', 'foliage', 'succulent', 'mug', 'clock', 'art']) {
    $(id).onclick = () => {
      lastChange = performance.now()
      states[id] = id === 'art' ? ((states.art || 0) + 1) % 3 : !states[id]
      if ($(id).hasAttribute('aria-pressed')) $(id).setAttribute('aria-pressed', String(states[id]))
      if (id === 'clock')
        hint(
          new Intl.DateTimeFormat('ja-JP', {
            timeZone: 'Asia/Tokyo',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date()) + '　日本時間',
          2400,
        )
    }
  }
  $('computer').onclick = () => go('#room/computer')
  $('radio').onclick = () => go('#room/podcast')
  $('pedal').onclick = () => go('#room/effects')
  function setNight(on) {
    night = on
    studio.classList.toggle('dark', night)
    $('light').setAttribute('aria-pressed', String(night))
  }
  $('light').onclick = () => setNight(!night)
  $('tea').onclick = () => {
    found = !found
    $('tea').setAttribute('aria-pressed', String(found))
    hint(found ? 'アヒルが湯のみから飛び出した！' : 'お茶のおかわりを待っています。', 3300)
    if (lite) studio.classList.toggle('duck-out', found)
    go('#room/tea')
  }

  function pick(x, y, touch = false) {
    if (!ready || lite || approach || inspecting) return
    const id = model.pick(x, y, touch ? 9 : 5)
    return id ? $(id) : null
  }
  let click, distance
  function pinch() {
    const [a, b] = pointers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.onpointerleave = () => highlight()
  canvas.onpointerdown = (e) => {
    if (!ready || approach || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    const pt = { x: e.clientX, y: e.clientY }
    highlight(pick(pt.x, pt.y, e.pointerType === 'touch')?.id)
    pointers.set(e.pointerId, pt)
    click = pointers.size === 1 ? pt : null
    if (pointers.size > 1) distance = pinch()
  }
  canvas.onpointermove = (e) => {
    const x = e.clientX,
      y = e.clientY
    const prev = pointers.get(e.pointerId)
    if (!prev) {
      const hit = pick(x, y)
      highlight(hit?.id)
      return
    }
    if (click && Math.hypot(x - click.x, y - click.y) < 5) return
    click = null
    pointers.set(e.pointerId, { x, y })
    highlight()
    canvas.style.cursor = 'grabbing'
    const dx = x - prev.x,
      dy = y - prev.y
    if (pointers.size >= 2) {
      const next = pinch()
      zoom(next / distance)
      distance = next
    }
    if (
      pointers.size >= 2 ||
      e.shiftKey ||
      ((inspecting ? exam.zoom : eye.zoom) > 1.35 && e.pointerType === 'touch')
    ) {
      const unit = Math.max(10.6 / canvas.clientHeight, 11.5 / canvas.clientWidth) / eye.zoom / pointers.size
      const scale = inspecting ? examSize() / canvas.clientHeight / pointers.size : unit
      pan(dx * scale, dy * scale)
    } else orbit(-dx * 0.005, dy * 0.004)
    $('hint').classList.add('faded')
  }
  canvas.onpointerup = (e) => {
    if (click && pointers.has(e.pointerId)) pick(e.clientX, e.clientY, e.pointerType === 'touch')?.click()
    pointers.delete(e.pointerId)
    if (e.pointerType === 'touch' || inspecting || !click) highlight()
    click = null
    canvas.style.cursor = hover ? 'pointer' : ''
  }
  canvas.onpointercancel = (e) => {
    highlight()
    pointers.delete(e.pointerId)
    click = null
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (approach || !ready) return
      zoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.0027), e)
      if ((inspecting ? exam.zoom : goal.zoom) > 1.3) hint('Shift ＋ ドラッグで移動', 1800)
    },
    { passive: false },
  )
  window.addEventListener('keydown', (e) => {
    if (!active || reader.open || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') return back()
    if (!ready || lite || approach) return
    const keys = {
      ArrowLeft: () => orbit(-0.12, 0),
      ArrowRight: () => orbit(0.12, 0),
      ArrowUp: () => orbit(0, 0.09),
      ArrowDown: () => orbit(0, -0.09),
      '+': () => zoom(1.18),
      '=': () => zoom(1.18),
      '-': () => zoom(0.84),
      0: () => $('home').click(),
      a: () => pan(0.28, 0),
      d: () => pan(-0.28, 0),
      w: () => pan(0, 0.28),
      s: () => pan(0, -0.28),
    }
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault()
      keys[e.key]()
    }
  })
  window.addEventListener('resize', () => {
    lastChange = performance.now()
    if (lite) {
      layoutStill()
      if (reader.open) showStillDetails()
    }
  })
  canvas.addEventListener('webglcontextlost', () => {
    if (!lite) {
      studio.classList.remove('approaching')
      fallback('WebGL context lost')
      if (active) {
        finishReveal()
        sync()
      }
    }
  })
  sync()
})()

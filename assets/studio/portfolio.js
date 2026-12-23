;(() => {
  const assetBase = new URL('.', document.currentScript.src)
  const $ = (id) => document.getElementById(id)
  const studio = $('studio'),
    canvas = $('scene'),
    reader = $('reader'),
    enter = $('enter')
  const points = [...$('points').children]
  const world = siteWorld.data
  const states = {
    world,
    trail: siteWorld.trail,
    entry: {},
    mug: false,
    rug: world.rug,
    treasure: world.treasure,
    sign: world.sign,
    boards: world.boards,
    channel: world.channel,
    pedalPage: null,
    depth: 0,
    kick: 0,
  }
  const html = document.documentElement
  let calling = 0,
    returning = 0,
    lastView,
    returnView,
    passage = 0,
    area = '',
    fromPaper = false
  const secret = () =>
    location.hash === '#room/basement' ? 'basement' : location.hash === '#room/backstage' ? 'backstage' : ''
  const smooth = (t) => t * t * (3 - 2 * t)
  const normalSize = (w, h) => Math.max(14.7, (26.65 * h) / w)
  const locations = [...$('rooms').querySelectorAll('[data-place]')]
  const placeFromHash = () =>
    locations.find((el) => '#room/' + el.dataset.place === location.hash)?.dataset.place
  let place = '',
    closeView = '',
    following = false,
    routeStarted = false
  const areaEye = { zoom: 1, angle: 0, pitch: 0, x: 0, y: 0, z: 0 }
  const resetArea = () => Object.assign(areaEye, { zoom: 1, angle: 0, pitch: 0, x: 0, y: 0, z: 0 })
  const pcApps = ['chaskey', 'harbor', 'oneline', 'musicalc', 'lab']
  const objectPages = ['tea', 'podcast', 'effects']
  const pages = new Set(['computer', 'browser', 'terminal', ...pcApps, ...objectPages])
  const roomPage = () => {
    if (screenLevel()) return 'browser'
    const id = location.hash.slice('#room/'.length)
    return location.hash.startsWith('#room/') && pages.has(id) ? id : ''
  }
  const subject = () =>
    pcApps.includes(roomPage()) || ['browser', 'terminal'].includes(roomPage()) ? 'computer' : roomPage()
  const screenLevel = () => Number(/^#room\/browser\/([1-5])$/.exec(location.hash)?.[1] || 0)
  const display = {
    center: { x: -0.66, y: 2.7276, z: -0.5048 },
    width: 1.957 * 0.68,
    height: 1.447 * 0.68,
    pitch: 0.164,
  }
  let screens,
    views,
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
  let night = world.night,
    found = world.visitor,
    egg = 0,
    elapsed = 0,
    rect,
    timer
  let approach = 0
  let lastFrame,
    gliding = false
  const lens = {}
  // Moving between things in the same close-up glides. A new close-up or a resize starts there.
  function glide(focus, name, w, h, ease) {
    const key = [name, w, h].join('/')
    const snap = lens.key !== key
    lens.key = key
    gliding = false
    lens.pos ||= {}
    for (const k in focus) {
      const delta = focus[k] - lens.pos[k]
      if (snap || Math.abs(delta) < 0.0005) lens.pos[k] = focus[k]
      else {
        lens.pos[k] += delta * ease
        gliding = true
      }
    }
    return lens.pos
  }
  const initial = { angle: 0.32, pitch: 0.48, zoom: 1, x: 7.025, z: 2.18, y: 2.24 }
  const goal = { ...initial },
    eye = { ...initial }
  const pointers = new Map()
  const inRoom = () =>
    !!placeFromHash() ||
    !!roomPage() ||
    !!secret() ||
    ['#room', '#room/paper', '#room/night', '#room/harbor', '#room/woodline'].includes(location.hash)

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
    await Promise.all([load('pedals.js'), load('reader.js?v=10'), load('screen.js?v=2'), load('objects/communication.js?v=5')])
    screens = createInnerScreen({
      studio,
      reader,
      canvas,
      back,
      deeper,
      explore: enterInnerRoom,
      terminal: showTerminal,
      cameraForImage,
      display,
    })
    views = createRoomReader({
      reader,
      states,
      go,
      back,
      desktop,
      load,
      screens,
      screenLevel,
      finishDream,
      onEntry,
    })
    await prepareScene().catch(fallback)
  }
  async function prepareScene() {
    if (!window.WebGL2RenderingContext || !canvas.getContext('webgl2', { alpha: true, antialias: true })) {
      throw Error('WebGL2 unavailable')
    }
    await Promise.all([
      load('vendor/three.js'),
      load('stage.js?v=10'),
      load('woodline.js'),
      load('props.js?v=3'),
      load('model.js?v=12'),
      load('window.js'),
      load('family.js?v=9'),
      load('house.js?v=3'),
      load('fiat.js'),
      load('atelier.js?v=2'),
      load('magic.js?v=10'),
      load('secrets.js?v=3'),
    ])
    model = makeStudio(THREE, canvas)
    model.update({ reveal: 0, egg: 0, time: 0, dark: false })
    model.render(160, 120)
  }
  function fallback(error) {
    console.warn('Using illustrated room', error)
    lite = true
    screens?.close()
    const img = new Image()
    img.src = new URL('room.webp?v=10', assetBase).href
    img.alt = '書斎、居間、アトリエのある家の全景'
    img.id = 'still'
    studio.prepend(img)
    studio.classList.add('lite')
    for (const [id, title] of Object.entries({
      computer: 'パソコン',
      phone: '赤い電話',
      tea: '茶箱',
      radio: 'ラジオ',
      pedal: 'エフェクター',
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
    const compact = r.width < 620
    pin($('computer'), r.x + r.width * 0.264, r.y + r.height * 0.36)
    pin($('tea'), r.x + r.width * (compact ? 0.41 : 0.35), r.y + r.height * 0.53)
    pin($('radio'), r.x + r.width * (compact ? 0.49 : 0.4), r.y + r.height * 0.275)
    pin($('pedal'), r.x + r.width * (compact ? 0.15 : 0.177), r.y + r.height * 0.53)
    pin($('phone'), r.x + r.width * 0.271, r.y + r.height * 0.67)
  }
  function labelExit() {
    $('leave').querySelector('span').textContent =
      inspecting || secret() ? '部屋に戻る' : states.depth ? '元の部屋へ' : 'サイトに戻る'
    studio.classList.toggle('void', roomPage() === 'terminal')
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
            : '左右にスワイプ · 気になるものに触れる',
    )
    labelExit()
    if (lite) return $('leave').focus({ preventScroll: true })
    if (secret() === 'basement')
      hint(states.treasure ? '封筒が一通。宛名は、ここを見つけた人へ。' : '木箱の間に、古い宝箱。')
    else if (secret() === 'backstage') hint('ここは、ページの裏側。')
    else if (world.photo) hint('居間の小さな机に写真が届いた。窓に重ねてみよう。')
    else if (fromPaper) hint('今いたページが、居間の小さな机の上に。')
    else if (world.garden && !world.key) hint('雨が降ったあと、床の鉢植えで何かが光った。')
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
      html.classList.remove('unfolding', 'peeling')
      enter.classList.remove('busy')
      enter.removeAttribute('aria-busy')
      $('loading').textContent = '読み込めませんでした。もう一度お試しください。'
      return
    }
    enter.classList.remove('busy')
    enter.removeAttribute('aria-busy')
    $('loading').textContent = ''
    if (!active || !inRoom() || !studio.hidden) return
    if (states.treasure) $('treasure').textContent = '封筒を開ける'
    if (!lite) setNight(location.hash === '#room/night' || world.night)
    fromPaper = location.hash === '#room/paper'
    html.classList.remove('unfolding')
    studio.classList.toggle('falling', fromPaper)
    const compact = innerWidth < innerHeight
    const atDesk = world.lost || world.garden || location.hash === '#room/night' || roomPage()
    selectPlace(
      placeFromHash() ||
        (fromPaper || world.photo ? 'living' : compact ? (atDesk ? 'study' : 'living') : 'all'),
    )
    if (!placeFromHash() && (fromPaper || world.photo)) goal.x = 6.18
    Object.assign(eye, goal)
    $('rooms').hidden = !!secret() || location.hash === '#room/woodline' || lite
    if (secret()) {
      area = secret()
      passage = 1
      if (area === 'basement') states.rug = true
    }
    $('tea').setAttribute('aria-pressed', String(found))
    $('mug').setAttribute('aria-pressed', String(!!states.mug))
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
      if (location.hash === '#room/night' || secret()) start -= 1450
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
  function beginExit() {
    if (returning) return
    clearEntry()
    if (lite || !ready || !lastView || reduced.matches || document.hidden) {
      closeRoom()
      return
    }
    highlight()
    returning = performance.now()
    returnView = { ...lastView }
    rect = enter.getBoundingClientRect()
    studio.classList.add('returning')
    $('leave').focus({ preventScroll: true })
    pointers.clear()
  }
  function closeRoom() {
    highlight()
    if (ready) bringVisitorHome()
    siteWorld.set({ visitor: found, lost: world.lost && !states.caught })
    states.caught = false
    states.kick = 0
    if (!inRoom()) html.classList.remove('unfolding', 'peeling')
    states.depth = 0
    passage = returning = 0
    area = ''
    lastView = null
    Object.assign(goal, initial)
    Object.assign(eye, initial)
    studio.classList.remove('returning', 'underground', 'behind', 'void', 'travelling')
    studio.style.removeProperty('--room-alpha')
    html.style.removeProperty('--site-alpha')
    active = ready = false
    approach = 0
    closeup = ''
    studio.classList.remove('approaching')
    pointers.clear()
    $('hint').classList.add('faded')
    cancelAnimationFrame(frame)
    studio.classList.remove('open', 'ready')
    studio.hidden = true
    states.place = ''
    window.familyTraces?.leave()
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
    const page = name === 'effects' ? states.pedalPage : null
    if (lastFrame?.name === name && lastFrame.page === page && lastFrame.w === w && lastFrame.h === h) return lastFrame.position
    const pc = name === 'computer'
    const stacked = (w < 740 && h > w) || h > w * 1.05
    const spot = name === 'effects' && model?.spot(page)
    const props = {
      tea: [2.67, 1.51, 1.49, 0.33, 0.39, 3.35, 3.94],
      podcast: [2.34, 4.27, -2.91, 0.24, 0.21, 1.6, 1.36],
      effects: spot ? [spot.x, spot.y, spot.z, 0.22, 1.04, spot.width, spot.height] : [0, 0, 0, 0, 1, 1, 1],
      computer: [
        display.center.x,
        display.center.y,
        display.center.z,
        0,
        display.pitch,
        display.width,
        display.height,
      ],
    }
    const [x, y, z, angle, pitch, width, height] = props[name]
    const paperH = Math.min(h * 0.44, name === 'tea' ? 164 : 355)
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
      if (pc) studio.style.setProperty('--' + key, value + 'px')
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
    lastFrame = { name, page, w, h, position }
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
    labelExit()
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
    endCall()
    const next = subject()
    if (reader.open) {
      if (next && (lite || closeup === next)) views.show(roomPage(), lite)
      else views.close()
    }
    states.radio = next === 'podcast'
    states.pedal = next === 'effects'
    if (inRoom() && returning) {
      start = performance.now() - 1450 * (1 - clamp((performance.now() - returning) / 1080, 0, 1))
      for (const key in initial) eye[key] = returnView[key] ?? initial[key]
      returning = 0
      studio.classList.remove('returning')
    }
    if (active && placeFromHash() && !roomPage() && !reader.open && !approach && placeFromHash() !== place)
      selectPlace(placeFromHash())
    if (active) setInspection()
    if (secret() === 'basement') states.rug = true
    $('rug').setAttribute('aria-pressed', String(!!states.rug))
    labelExit()
    $('rooms').hidden = !!secret() || inspecting || lite

    if (!inRoom()) {
      html.classList.remove('unfolding')
      if (active) beginExit()
    } else if (!active) openRoom()
    else if (lite && next) showStillDetails()
    if (!next && lite) $('leave').focus({ preventScroll: true })
  }
  function go(url) {
    highlight()
    const fromDesktop = roomPage() === 'computer'
    const withinComputer = subject() === 'computer'
    const roomDepth = withinComputer ? (history.state?.roomDepth ? history.state.roomDepth + 1 : 0) : 1
    const homeDepth = !inRoom() ? 1 : history.state?.homeDepth ? history.state.homeDepth + 1 : 0
    history.pushState({ fromStudio: true, fromDesktop, roomDepth, homeDepth }, '', url)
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
    if (roomPage() === 'terminal') {
      finishDream()
      return
    }
    if (!roomPage() && !secret() && !inspecting && states.depth) {
      states.depth = 0
      labelExit()
      hint('おかえりなさい。')
      return
    }
    if (history.state?.fromStudio) history.back()
    else if (screenLevel())
      replace(screenLevel() > 1 ? '#room/browser/' + (screenLevel() - 1) : '#room/browser')
    else if (pcApps.includes(roomPage()) || roomPage() === 'browser') desktop()
    else if (roomPage() || secret() || location.hash === '#room/woodline') replace('#room')
    else replace(location.pathname + location.search)
  }
  enter.onclick = () => {
    if (!active) go('#room/study')
  }
  $('leave').onclick = back
  $('resume').onclick = () => {
    if (roomPage() === 'terminal') {
      finishDream()
      return
    }
    if (history.state?.roomDepth) history.go(-history.state.roomDepth)
    else replace('#room')
  }
  function deeper(level) {
    const next = (level || states.depth) + 1
    if (next >= 6) showTerminal()
    else go('#room/browser/' + next)
  }
  function enterInnerRoom(level) {
    states.depth = level
    labelExit()
    $('resume').click()
  }
  function showTerminal() {
    frameKey = ''
    history.replaceState(history.state, '', '#room/terminal')
    sync()
  }
  function finishDream() {
    found = true
    siteWorld.set({ visitor: true, bonus: true })
    if (history.state?.homeDepth) {
      history.go(-history.state.homeDepth)
      return
    }
    replace(location.pathname + location.search)
  }
  // No journal input or effects are written to sessionStorage. A new visit starts clean.
  function clearEntry() {
    if (states.entry.tea) states.mug = false
    if (states.entry.garden && !world.garden) states.keyShown = false
    states.entry = {}
    $('mug').setAttribute('aria-pressed', String(states.mug))
    if (active) setNight(world.night)
    frameKey = ''
  }
  function onEntry(text) {
    const patch = {}
    if (/雨|rain/i.test(text)) Object.assign(patch, { weather: 'rain', since: Date.now(), garden: true })
    else if (/雪|snow/i.test(text)) patch.weather = 'snow'
    else if (/晴|sunny/i.test(text)) patch.weather = 'clear'
    if (/夜|星|night/i.test(text)) patch.night = true
    else if (/朝|昼|morning/i.test(text)) patch.night = false
    if (/旅|旅行|trip/i.test(text)) patch.trip = true
    if (/あひる|アヒル|duck/i.test(text)) patch.ducks = ((states.entry.ducks || 0) % 4) + 1
    if (/夢|dream/i.test(text)) patch.dream = true
    if (/起き|目覚/.test(text)) patch.dream = false
    if (/花|flower/i.test(text)) patch.garden = true
    if (/お茶|緑茶|tea/i.test(text) && !states.mug) patch.tea = true
    if (!Object.keys(patch).length) return
    Object.assign(states.entry, patch)
    if ('night' in patch) setNight(patch.night, false)
    if (patch.tea) {
      states.mug = true
      $('mug').setAttribute('aria-pressed', 'true')
    }
    return '部屋に変化が…'
  }
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return
    found = world.visitor
    states.sign = world.sign
    states.boards = world.boards
    states.channel = world.channel
    if (reader.open && reader.dataset.view === 'podcast')
      reader.querySelector('[data-page="' + world.channel + '"]')?.click()
    states.rug = world.rug
    states.treasure = world.treasure
    states.owner = false
    clearEntry()
    sync()
  })
  window.addEventListener('roomrequest', sync)
  window.addEventListener('popstate', sync)
  window.addEventListener('hashchange', sync)

  // Offset the orthographic camera to land exactly on the 2D cover, even after scrolling.
  function cameraForImage(w, h, rect) {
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
    const w = studio.clientWidth,
      h = studio.clientHeight
    if (!w || !h) return
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2500000 / (w * h)))
    const viewKey = [w, h, reading, screens.active].join('/')
    let redraw = frameKey !== viewKey || !reader.open
    if (!returning && reader.open && !redraw) {
      if (reading === 'computer') {
        last = now
        if (!screens.active) return
        const time = reduced.matches ? elapsed : elapsed + dt
        screens.draw(model, now, dpr, { egg, time, dark: night, states, motion: !reduced.matches })
        if (screens.active) {
          elapsed = time
          return
        }
        // Restore the outer WebGL frame before the browser paints the unmasked canvas.
        redraw = true
      } else if (dt < 0.034 && !gliding) return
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
      !returning &&
      !calling &&
      (!states.driving || states.drivePaused || reduced.matches) &&
      passage === Number(!!secret()) &&
      now - lastChange > 520 &&
      (!states.disc || reduced.matches) &&
      !reading &&
      !approach &&
      ready &&
      !pointers.size &&
      Math.abs(egg - Number(found)) < 0.001 &&
      still() &&
      dt < (reduced.matches || area ? 0.075 : 0.039)
    )
      return
    last = now
    const instant = reduced.matches
    const ease = instant ? 1 : 1 - Math.exp(-dt * (following ? 7 : 6.5))
    const progress = returning
      ? instant
        ? 0
        : clamp(1 - (now - returning) / 1080, 0, 1)
      : instant
        ? 1
        : clamp((now - start) / 1450, 0, 1)
    if (returning && !progress) {
      closeRoom()
      return
    }
    const t = progress * progress * (3 - 2 * progress)

    const paperEntry = fromPaper && !returning
    studio.style.setProperty('--room-alpha', String(paperEntry ? 1 : t))
    html.style.setProperty('--site-alpha', String(paperEntry ? 0 : 1 - smooth(Math.min(1, t * 2.4))))
    const size = normalSize(w, h)
    if (following && !approach && !area && !reading && !returning) followCar()
    // Settle subpixel motion so thin edges stop changing coverage after a drag.
    for (const k in eye) {
      const delta = goal[k] - eye[k]
      eye[k] = Math.abs(delta) < 0.00001 ? goal[k] : eye[k] + delta * ease
    }
    const end = returning ? returnView : { ...eye, size: size / eye.zoom }
    const pos =
      progress === 1
        ? { ...end }
        : fromPaper && !returning
          ? { x: 4.98, y: 1.09, z: 1.5, angle: 0, pitch: 1.41, size: Math.max(2.8, (3.4 * h) / w) }
          : cameraForImage(w, h, rect)
    if (progress < 1) for (const k in pos) pos[k] += (end[k] - pos[k]) * t
    // Each object has its own close-up. Leave the visitor's orbit and zoom untouched.
    const destination = secret()
    if (!passage && destination) {
      area = destination
      resetArea()
      highlight()
    }
    const next = destination && area === destination ? 1 : 0
    const prev = passage
    passage = instant ? next : clamp(passage + ((next ? 1 : -1) * dt) / 0.98, 0, 1)
    const f = smooth(passage)
    if (!passage) area = ''
    studio.classList.toggle('travelling', passage !== next)
    studio.classList.toggle('underground', area === 'basement' && next === 1)
    studio.classList.toggle('behind', area === 'backstage' && next === 1)
    if (passage && !returning) {
      const basement = area === 'basement'
      const focus = {
        x: areaEye.x,
        y: 2.2 + areaEye.y,
        z: areaEye.z,
        angle: (basement ? 0.45 : 0.28) + areaEye.angle,
        pitch: (basement ? 0.42 : 0.3) + areaEye.pitch,
        size: (basement ? Math.max(9.2, (11.8 * h) / w) : Math.max(8.45, (10.8 * h) / w)) / areaEye.zoom,
      }
      for (const k in focus) pos[k] += (focus[k] - pos[k]) * f
      if (basement) pos.pitch += 0.29 * Math.sin(Math.PI * f)
      if (passage === 1 && prev < 1) hint(basement ? '木箱の間に、古い宝箱。' : 'ここは、ページの裏側。')
    }
    states.passage = f
    states.area = area
    if (progress === 1 && !returning) {
      if (!ready) finishReveal()
      if (!approach) closeup = reading
      const movingIn = !!reading && closeup === reading
      const wasNear = approach > 0
      approach = instant ? Number(movingIn) : clamp(approach + ((movingIn ? 1 : -1) * dt) / 0.76, 0, 1)
      studio.classList.toggle('approaching', approach > 0)
      if (approach) {
        const focus = glide(framing(closeup, w, h), closeup, w, h, ease)
        const f = approach * approach * (3 - 2 * approach)
        for (const k in focus) pos[k] += (focus[k] - pos[k]) * f
      } else if (wasNear) {
        const target = $({ podcast: 'radio', effects: 'pedal' }[closeup] || closeup)
        if (!reading && !target?.hidden) target?.focus({ preventScroll: true })
        closeup = lens.key = ''
      }
    }
    // Approach the handset without overwriting the view restored by Back.
    if (calling) {
      const f = smooth(clamp((now - calling) / 720, 0, 1))
      const target = model.targets.phone
      const close = {
        x: target.x,
        y: target.y + 0.08,
        z: target.z,
        angle: 0.52,
        pitch: 0.4,
        size: Math.max(2.46, (3.1 * h) / w),
      }
      for (const key in close) pos[key] += (close[key] - pos[key]) * f
      states.call = Math.min(1, f * 1.8)
    }
    if (!instant) elapsed += dt
    egg += (Number(found) - egg) * ease
    states.weather = siteWorld.weather(states.entry.weather ? states.entry : world)
    states.paperEntry = paperEntry ? progress : null
    states.focus = closeup
    states.near = approach
    lastView = pos
    model.update({
      reveal: paperEntry ? 1 : clamp((t - 0.14) / 0.86, 0, 1),
      egg,
      time: elapsed,
      dark: night,
      hover: approach ? null : hover,
      states: roomPage() === 'terminal' ? { ...states, depth: 6 } : states,
      dt,
      motion: !instant,
    })

    model.render(Math.round(w * dpr), Math.round(h * dpr), pos)
    if (approach === 1 && reading && redraw) {
      views.show(roomPage(), false)
      if (screens.active) {
        screens.capture()
        screens.draw(model, now, dpr, { egg, time: elapsed, dark: night, states, motion: !instant })
      }
      if (reading === 'podcast') views.align(model.controls(reading), w, h)
      frameKey = [w, h, reading, screens.active].join('/')
    }
    // The pedals' touch targets follow the camera from one to the next.
    if (approach === 1 && reading === 'effects') views.align(model.controls(reading, states.pedalPage), w, h)
    if (progress < 1 || approach > 0 || passage !== next || returning) return
    const rideLabel =
      reduced.matches && states.driving
        ? states.lap > 0.99
          ? '車を降りる'
          : '次のカーブへ'
        : states.drivePaused
          ? 'ドライブを再開'
          : following && states.driving
            ? 'ドライブを一時停止'
            : states.driving
              ? 'フィアットを追いかける'
              : 'フィアットでドライブ'
    if ($('ride').title !== rideLabel) {
      $('ride').title = rideLabel
      $('ride').setAttribute('aria-label', rideLabel)
      $('fiat').textContent = rideLabel
    }
    $('ride').setAttribute('aria-pressed', String(following && !states.drivePaused))
    for (const el of points) {
      const pos = model.targets[el.id]
      if (!pos || !model.enabled(el.id)) {
        el.hidden = true
        continue
      }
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
  function markPlace(name) {
    place = name
    states.place = name
    for (const el of locations) el.setAttribute('aria-pressed', String(el.dataset.place === place))
  }
  function focusOn(x, y, z, angle, pitch, height, width) {
    const w = studio.clientWidth || innerWidth,
      h = studio.clientHeight || innerHeight
    const size = Math.max(height, (width * h) / w)
    Object.assign(goal, { x, y, z, angle, pitch, zoom: normalSize(w, h) / size })
  }
  function releaseView() {
    following = false
    closeView = ''
    markPlace('')
  }
  function selectPlace(name) {
    releaseView()
    markPlace(name)
    if (name === 'all') Object.assign(goal, initial)
    else {
      const wide = innerWidth > innerHeight * 1.36
      const x = name === 'study' ? (wide ? 0.73 : 0.05) : name === 'atelier' ? (wide ? 13.75 : 14.73) : 7.96
      focusOn(x, 2.04, 1.71, name === 'study' ? 0.35 : 0.22, 0.53, 10.9, name === 'study' ? 11.35 : 10.45)
    }
  }
  function navigateHouse(next) {
    if (!inRoom() || area || returning) return
    highlight()
    selectPlace(next)
    history.replaceState(history.state, '', '#room/' + next)
    $('hint').classList.add('faded')
  }
  for (const el of locations) el.onclick = () => navigateHouse(el.dataset.place)
  const details = {
    sketch: [13.76, 1.51, -0.37, 0.94, 0.55, 3.87, 4.95],
    books: [16.51, 1.96, -1.44, -0.25, 0.31, 5.84, 4.86],
    cake: [15.91, 1.23, 0.78, 0.13, 0.48, 4.22, 4.73],
    story: [9.23, 0.94, 1.9, 0.19, 0.6, 4.38, 5.4],
    television: [8.08, 2.53, -2.63, 0.075, 0.14, 4.58, 5.78],
    garage: [10.18, 0.71, 5.05, 0.24, 0.53, 4.52, 6.38],
  }
  function lookAt(id) {
    following = false
    closeView = id
    markPlace(['books', 'cake', 'sketch'].includes(id) ? 'atelier' : 'living')
    focusOn(...details[id])
    lastChange = performance.now()
  }
  for (const id of ['sketch', 'cake', 'books', 'story', 'garage', 'television', 'fruit']) {
    $(id).onclick = () => {
      const near = closeView === id
      if (id === 'television') {
        states.tv = ((states.tv ?? (states.activity === 'story' ? 1 : 0)) + 1) % 3
        hint(['あひるとドライブ', 'アトリエから届いた絵本', '星空のゲーム'][states.tv], 2200)
      } else if (id === 'sketch') {
        states.sketch = ((states.sketch || 0) + 1) % 3
        states.tv = 1
        hint(['丘の道', '雨の橋', '星の町'][states.sketch] + '　居間の絵本とテレビにも。', 3100)
      } else states[id] = !states[id]
      if (['sketch', 'cake', 'books', 'story'].includes(id)) {
        resetGesture('wife')
        model.visit(id)
      }
      if (id === 'fruit') {
        selectPlace('living')
        return
      }
      if (near && !['television', 'sketch'].includes(id)) selectPlace(place)
      else lookAt(id)
    }
  }
  function followCar() {
    if (routeStarted && !states.driving && !reduced.matches) {
      navigateHouse('living')
      return
    }
    if (states.driving) routeStarted = true
    const car = model.targets.fiat
    const boarding = !states.riding && !reduced.matches
    focusOn(
      car.x,
      boarding ? 1.21 : 0.89,
      boarding ? 4.54 : car.z,
      0.36,
      boarding ? 0.62 : 0.36,
      boarding ? 7.05 : 4.2,
      boarding ? 7.6 : 5.95,
    )
  }
  function takeRide() {
    if (!model || !active || area) return
    const start = !following
    if (start) releaseView()
    const action =
      following || !states.driving || states.drivePaused || reduced.matches ? model.drive() : 'follow'
    following = action !== 'stop'
    routeStarted = false
    if (!following) navigateHouse('living')
    const message =
      action === 'pause'
        ? 'もう一度タップで出発'
        : action === 'stop'
          ? 'ただいま！'
          : reduced.matches
            ? states.lap > 0.74
              ? 'タップで車を降りる'
              : 'タップで次のカーブへ'
            : '水色のチンクで、おうちを一周。'
    hint(message, 2450)
    lastChange = performance.now()
  }
  $('ride').onclick = takeRide
  $('fiat').onclick = takeRide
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
    if (area) {
      areaEye.zoom = clamp(areaEye.zoom * factor, 0.88, 2.55)
      return
    }
    releaseView()
    const before = goal.zoom
    goal.zoom = clamp(goal.zoom * factor, 0.85, 6.5)
    if (origin) {
      const change =
        (normalSize(canvas.clientWidth, canvas.clientHeight) * (1 / before - 1 / goal.zoom)) /
        canvas.clientHeight
      pan(
        (canvas.clientWidth * 0.5 - origin.clientX) * change,
        (canvas.clientHeight * 0.5 - origin.clientY) * change,
      )
    }
    if (goal.zoom <= 1) Object.assign(goal, { x: initial.x, y: initial.y, z: initial.z })
  }
  function orbit(dx, dy) {
    if (inspecting) {
      exam.angle -= dx * 2.5
      exam.pitch += dy * 2.5
      lastChange = performance.now()
      return
    }
    if (area) {
      areaEye.angle = clamp(areaEye.angle + dx, -0.84, 0.73)
      areaEye.pitch = clamp(areaEye.pitch + dy, -0.21, 0.59)
      return
    }
    releaseView()
    if (world.key && goal.angle + dx > 1.49) {
      goal.angle = 1.22
      go('#room/backstage')
      return
    }
    goal.angle = clamp(goal.angle + dx, 0.025, world.key ? 1.49 : 1.32)
    goal.pitch = clamp(goal.pitch + dy, 0.19, 1.05)
  }
  function pan(dx, dy) {
    if (inspecting) {
      exam.x = clamp(exam.x - dx, -1.6, 1.6)
      exam.y = clamp(exam.y + dy, -1.6, 1.6)
      lastChange = performance.now()
      return
    }
    if (area) {
      areaEye.x = clamp(areaEye.x - dx, -3.3, 3.3)
      areaEye.y = clamp(areaEye.y + dy, -1.7, 2)
      return
    }
    releaseView()
    const c = Math.cos(goal.angle),
      s = Math.sin(goal.angle)
    goal.x = clamp(goal.x - dx * c, -3.5, 18)
    goal.z = clamp(goal.z + dx * s, -3.1, 7.25)
    goal.y = clamp(goal.y + dy, 0.4, 4.4)
  }
  $('less').onclick = () => zoom(0.8)
  $('more').onclick = () => zoom(1.25)
  $('home').onclick = () => {
    if (inspecting) {
      resetExam()
      lastChange = performance.now()
    } else if (area) resetArea()
    else navigateHouse('all')
  }
  $('bass').onclick = () => go('#room/woodline')
  for (const id of ['disc', 'drawer', 'seat', 'plant', 'foliage', 'succulent', 'mug', 'clock', 'art']) {
    $(id).onclick = () => {
      lastChange = performance.now()
      if (id === 'plant' && world.key) {
        go('#room/backstage')
        return
      }
      if (id === 'mug') delete states.entry.tea
      if (id === 'plant' && (world.garden || states.entry.garden)) {
        states.keyShown = true
        hint('葉っぱの下から、真鍮の鍵。')
      }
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
  const gestures = {}
  function resetGesture(id) {
    clearTimeout(gestures[id])
    states[id] = false
    $(id).setAttribute('aria-pressed', 'false')
  }
  for (const id of ['wife', 'toddler', 'baby'])
    $(id).onclick = () => {
      lastChange = performance.now()
      if (id === 'toddler' && states.driving) return takeRide()
      if (states[id]) return resetGesture(id)
      states[id] = true
      $(id).setAttribute('aria-pressed', 'true')
      if (!reduced.matches) gestures[id] = setTimeout(() => resetGesture(id), 3200)
    }
  $('owner').onclick = () => {
    if (states.owner) return
    states.owner = true
    lastChange = performance.now()
    const here = location.href
    setTimeout(
      () => {
        if (location.href === here && !returning) location.assign(siteWorld.url('profile/'))
        states.owner = false
      },
      reduced.matches ? 0 : 680,
    )
  }
  $('rug').onclick = () => {
    lastChange = performance.now()
    states.rug = !states.rug
    siteWorld.set({ rug: states.rug })
    $('rug').setAttribute('aria-pressed', String(states.rug))
    hint(states.rug ? '床板の下に、はしごが続いている。' : 'じゅうたんを元に戻した。')
  }
  $('hatch').onclick = () => go('#room/basement')
  for (const item of document.querySelectorAll('header [data-drawer]')) {
    const name = item.dataset.drawer
    $('drawer-' + name).onclick = () => {
      const open = new Set(world.drawers)
      const closing = open.delete(name)
      if (!closing) open.add(name)
      siteWorld.set({ drawers: [...open] })
      lastChange = performance.now()
      hint(
        item.textContent + (closing ? ' の文字が元の位置に戻った。' : ' の文字が、ページの上で少し浮いた。'),
      )
    }
  }
  $('treasure').onclick = () => {
    if (states.treasure) {
      location.assign(siteWorld.url('underfloor/'))
      return
    }
    lastChange = performance.now()
    states.treasure = true
    siteWorld.set({ treasure: true, rug: true })
    $('treasure').textContent = '封筒を開ける'
    hint('封筒が一通。宛名は、ここを見つけた人へ。')
  }
  $('key').onclick = () => {
    siteWorld.set({ key: true })
    go('#room/backstage')
  }
  for (const id of ['sign', 'boards', 'worker'])
    $(id).onclick = () => {
      states[id] = !states[id]
      lastChange = performance.now()
      if (id !== 'worker') {
        siteWorld.set({ [id]: states[id] })
        hint('表の看板も動いたみたい。')
      } else hint('図面の赤い線は、さっきページをなぞった跡。')
    }
  $('ball').onclick = () => {
    if (found && states.kick) {
      states.caught = true
      hint('あひるが拾ってくれた。いっしょに帰ろう。')
    } else {
      states.kick++
      hint(found ? 'あひるが、こっちを見ている。' : 'お茶の中から、視線を感じる。')
    }
    lastChange = performance.now()
  }
  $('paper').onclick = () => {
    const path = world.paper
    if (!/^\/(?:[\w-]+\/)*$/.test(path)) return
    siteWorld.set({ paper: '', paperName: '' })
    if (path === '/') back()
    else location.assign(siteWorld.url(path.slice(1)))
  }
  function viewWindow() {
    releaseView()
    markPlace('study')
    focusOn(-1.67, 3.65, -3.1, 0.075, 0.12, 4.72, 5.26)
  }
  $('postcard').onclick = () => {
    if (states.flying || !world.photo) return
    states.flying = true
    lastChange = performance.now()
    setTimeout(
      () => {
        siteWorld.set({ view: world.photo, photo: '' })
        states.flying = false
        if (active && !returning && !subject() && !area) {
          viewWindow()
          hint('窓をもう一度押すと、元の景色に。')
        }
      },
      reduced.matches ? 0 : 810,
    )
  }
  $('pane').onclick = () => {
    if (world.photo) {
      $('postcard').click()
      return
    }
    if (goal.zoom > 2 && goal.z === -3.1) {
      if (world.view) siteWorld.set({ view: '' })
      selectPlace('study')
    } else viewWindow()
  }
  $('computer').onclick = () => go(states.depth ? '#room/browser' : '#room/computer')
  let contactTimer
  function endCall() {
    if (!calling) return
    clearTimeout(contactTimer)
    calling = states.call = 0
    studio.classList.remove('calling')
  }
  $('phone').onclick = () => {
    if (!ready || returning || calling || approach || area) return
    const url = siteWorld.url('contact/')
    if (lite || reduced.matches) return location.assign(url)
    calling = performance.now()
    studio.classList.add('calling')
    highlight()
    contactTimer = setTimeout(() => location.assign(url), 760)
  }
  $('radio').onclick = () => go('#room/podcast')
  $('pedal').onclick = () => go('#room/effects')
  function setNight(on, remember = true) {
    night = on
    if (remember && world.night !== night) siteWorld.set({ night })
    studio.classList.toggle('dark', night)
    $('light').setAttribute('aria-pressed', String(night))
  }
  $('light').onclick = () => setNight(!night)
  $('tea').onclick = () => {
    found = !found
    siteWorld.set({ visitor: found })
    $('tea').setAttribute('aria-pressed', String(found))
    hint(found ? 'アヒルが湯のみから飛び出した！' : 'お茶のおかわりを待っています。', 3300)
    if (lite) studio.classList.toggle('duck-out', found)
    go('#room/tea')
  }

  function pick(x, y, touch = false) {
    if (!ready || lite || approach || calling || inspecting || returning || (passage > 0 && passage < 1))
      return
    const id = model.pick(x, y, touch ? 9 : 5)
    return id ? $(id) : null
  }
  let click, distance, pulling, pressed
  function pinch() {
    const [a, b] = pointers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.onpointerleave = () => highlight()
  canvas.onpointerdown = (e) => {
    if (!ready || returning || approach || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    const pt = { x: e.clientX, y: e.clientY }
    highlight(pick(pt.x, pt.y, e.pointerType === 'touch')?.id)
    pointers.set(e.pointerId, pt)
    click = pointers.size === 1 ? pt : null
    pressed = click ? hover : ''
    pulling = click && ['rug', 'postcard'].includes(hover) ? hover : ''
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
    if (pulling) {
      if (click && Math.hypot(x - click.x, y - click.y) > 17) {
        $(pulling).click()
        click = null
      }
      return
    }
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
      !inspecting &&
      !area &&
      pointers.size === 1 &&
      e.pointerType === 'touch' &&
      canvas.clientHeight > canvas.clientWidth &&
      eye.zoom <= 3.1
    ) {
      const unit = normalSize(canvas.clientWidth, canvas.clientHeight) / canvas.clientHeight / eye.zoom
      releaseView()
      goal.x = clamp(goal.x - dx * unit, -0.74, 15.4)
      goal.pitch = clamp(goal.pitch + dy * 0.003, 0.19, 1.05)
      $('hint').classList.add('faded')
      return
    }
    if (
      pointers.size >= 2 ||
      e.shiftKey ||
      ((inspecting ? exam.zoom : area ? areaEye.zoom : eye.zoom) > 1.35 && e.pointerType === 'touch')
    ) {
      const unit =
        normalSize(canvas.clientWidth, canvas.clientHeight) / canvas.clientHeight / eye.zoom / pointers.size
      const scale = inspecting ? examSize() / canvas.clientHeight / pointers.size : unit
      pan(dx * scale, dy * scale)
    } else orbit(-dx * 0.005, dy * 0.004)
    $('hint').classList.add('faded')
  }
  canvas.onpointerup = (e) => {
    if (click && pointers.has(e.pointerId))
      (pressed ? $(pressed) : pick(e.clientX, e.clientY, e.pointerType === 'touch'))?.click()
    pulling = ''
    pointers.delete(e.pointerId)
    if (e.pointerType === 'touch' || inspecting || !click) highlight()
    click = null
    canvas.style.cursor = hover ? 'pointer' : ''
  }
  canvas.onpointercancel = (e) => {
    pulling = ''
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
    if (active && !lite && !following && !area) {
      if (closeView) lookAt(closeView)
      else if (place) selectPlace(place)
    }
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

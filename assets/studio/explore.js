// The still and the live scene have identical lighting, lens and starting pose.
;(() => {
  const image = document.querySelector('.page-intro.illustrated > img')
  if (!image) return
  const base = new URL('.', document.currentScript.src)
  const name = image.src.split('/').pop().split('.')[0]
  const catalog = {
    works: ['works', '作品を探す', 'カード', 'harbor', '整理箱の中の港', 'works/apps/harbor/', 'Harbor'],
    harbor: [
      'works',
      '灯台のある港を探索する',
      '寄港地',
      'oneline',
      '船に積んだ航海日誌',
      'works/apps/oneline/',
      'OneLine',
    ],
    oneline: ['works', '日記をめくる', 'ページ', 'contact', '誰かに伝えたい一行', 'contact/', 'Contact'],
    contact: [
      'communication',
      '赤い電話の受話器を取る',
      '連絡先',
      'podcast',
      '受話器から、ラジオへ',
      'podcast/',
      'Podcast',
    ],
    podcast: [
      'communication',
      'ラジオの選局をする',
      '放送局',
      'nbc',
      '放送の合間にお茶を一杯',
      'profile/nbc-2026/',
      'NBC2026',
    ],
    nbc: ['tea', '急須でお茶を淹れる', '手順', 'about', '湯のみの先客', 'profile/', 'About'],
    about: [
      'tea',
      '湯のみをのぞく',
      '出来事',
      'lab',
      '音の仕事場をのぞく',
      'music-lab/',
      'Sound & Theory Lab',
    ],
    lab: ['lab', '波形を切り替える', '実験', 'works', '実験のあとは、作品の棚へ', 'works/', 'Works'],
  }
  if (!catalog[name]) return
  const [file, label, unit, peer, secret, path, title] = catalog[name]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const button = document.createElement('button')
  button.className = 'reveal-object'
  button.setAttribute('aria-label', label)
  button.setAttribute('aria-haspopup', 'dialog')
  image.replaceWith(button)
  button.append(image)
  const scribble = document.createElement('img')
  scribble.src = new URL('touch.svg', base)
  scribble.alt = ''
  scribble.className = 'scribble'
  button.append(scribble)
  const dialog = document.createElement('dialog')
  dialog.className = 'object-world ' + name
  dialog.setAttribute('aria-label', label)
  dialog.innerHTML = `
    <canvas aria-label="ドラッグで回転、クリックで次へ" tabindex="0"></canvas>
    <button type="button" class="exit">${name === 'contact' ? '受話器を置く' : 'ページに戻る'}</button>
    <button type="button" class="flip" hidden>ひっくり返す</button>
    <button type="button" class="moon" aria-label="三日月に触れる" aria-pressed="false" hidden></button>
    <div class="story">
      <div class="chapter" aria-live="polite" aria-atomic="true">
        <h2></h2><p></p><a class="text-link"></a>
      </div>
      <div class="turn">
        <button type="button" class="prev">前へ</button>
        <span></span>
        <button type="button" class="next">次へ</button>
      </div>
    </div>`
  document.body.append(dialog)
  const find = (s) => dialog.querySelector(s)
  const canvas = find('canvas')
  const link = find('a')
  const flip = find('.flip')
  const moon = find('.moon')
  let roomReady,
    showRoom = false
  find('.prev').setAttribute('aria-label', '前の' + unit)
  find('.next').setAttribute('aria-label', '次の' + unit)
  let ready,
    stage,
    front,
    object,
    frame,
    origin,
    start,
    last,
    step,
    flat = false
  let tilt,
    angle,
    yaw,
    pitch,
    zoom,
    scale,
    touch,
    ray,
    hover = -1
  let deck,
    reverse = false,
    progress = 0,
    closing = 0,
    refiled = false,
    dirty = true
  const builder = (key) => window['build' + key[0].toUpperCase() + key.slice(1)]
  function load(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = new URL(src, base)
      script.onload = resolve
      script.onerror = reject
      document.head.append(script)
    })
  }
  function useStill() {
    flat = true
    reverse = false
    flip.hidden = true
    canvas.hidden = true
    dialog.style.setProperty('--open', '1')
    dialog.classList.remove('opening', 'night')
    if (!find('img')) {
      const still = image.cloneNode()
      still.addEventListener('click', () => turn(1))
      dialog.prepend(still)
    }
    if (dialog.open) chapter()
  }
  function loadObject(file) {
    return load('objects/' + file + '.js?v=7')
  }
  async function prepare() {
    await Promise.all([load('vendor/three.js'), load('stage.js?v=8'), loadObject(file)])
    stage = makeStage(THREE, canvas, false, true)
    front = stage.group(stage.scene)
    object = builder(name)({ ...stage, root: front })
    if (!stage.renderer) {
      useStill()
      return
    }
    ray = new THREE.Raycaster()
    // An unavailable neighbour should never prevent opening the main object.
    const scripts = [load('underside.js?v=8')]
    if (!builder(peer)) scripts.push(loadObject(catalog[peer][0]))
    Promise.all(scripts)
      .then(() => {
        if (flat) return
        deck = makeUnderside(stage, builder(peer))
        deck.top.add(front)
        deck.update({ motion: false, time: 0 }, 0)
        flip.hidden = false
        dirty = true
      })
      .catch((e) => console.warn('Could not load the reverse side', e))
  }
  async function toggleMoon() {
    if (!reverse || moon.hasAttribute('aria-busy')) return
    moon.setAttribute('aria-busy', 'true')
    try {
      roomReady ||= Promise.all([
        load('model.js?v=12'),
        load('window.js'),
        load('family.js?v=9'),
        load('house.js?v=2'),
        load('fiat.js'),
        load('atelier.js?v=2'),
        load('magic.js?v=10'),
        load('woodline.js'),
        load('pedals.js'),
        load('props.js?v=3'),
        ...(window.buildPodcast ? [] : [loadObject('communication')]),
      ]).then(() => deck.installRoom())
      await roomReady
      if (!reverse || !dialog.open) return
      showRoom = !showRoom
      resetView()
      chapter()
    } catch (e) {
      roomReady = null
      console.warn('Could not load the miniature room', e)
    } finally {
      moon.removeAttribute('aria-busy')
    }
  }
  moon.onclick = toggleMoon
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur'])
    moon.addEventListener(event, () => {
      dirty = true
    })
  function chapter() {
    if (!reverse) {
      showRoom = false
      moon.hidden = true
    }
    moon.setAttribute('aria-pressed', String(showRoom))
    const item = showRoom
      ? {
          title: '月明かりの作業部屋',
          body: '',
          href: new URL('../../index.html#room/night', base).href,
          link: '部屋に入る',
        }
      : reverse
        ? {
            title: secret,
            body: '',
            href: new URL('../../' + path + 'index.html#explore-1', base).href,
            link: title + ' をのぞく',
          }
        : object.items[step]
    if (!reverse && name === 'podcast' && siteWorld.data.channel !== step) siteWorld.set({ channel: step })
    if (item.work && item.work !== siteWorld.data.lastWork) siteWorld.set({ lastWork: item.work })
    find('h2').textContent = item.title
    find('p').textContent = item.body
    if (reverse && find('.turn').contains(document.activeElement)) flip.focus({ preventScroll: true })
    find('.turn').hidden = reverse
    find('.turn span').textContent =
      String(step + 1).padStart(2, '0') + ' / ' + String(object.items.length).padStart(2, '0')
    if (!item.href && document.activeElement === link) find('.next').focus({ preventScroll: true })
    link.hidden = !item.href
    link.textContent = item.link || ''
    if (item.href) {
      link.href = item.href
      preparePageLink(link)
      link.target = link.origin === location.origin ? '_top' : '_blank'
      link.rel = 'noopener noreferrer'
    }
    dialog.classList.toggle('night', reverse)
    canvas.style.cursor = ''
    flip.textContent = reverse ? '表に戻す' : 'ひっくり返す'
    canvas.setAttribute(
      'aria-label',
      reverse
        ? 'ドラッグで回転、クリックで別のページへ'
        : object.beginDial
          ? `ダイヤルを回すか、1から${object.items.length}の数字キーで連絡先を選択。受話器を押すと戻ります。`
          : 'ドラッグで回転、クリックで次へ',
    )
    dirty = true
    if (!flat) stage.renderer.shadowMap.needsUpdate = true
  }
  function resetView() {
    angle = 0.44
    tilt = 0.34
    scale = 1
    hover = -1
    dirty = true
  }
  function invert() {
    if (flat || !deck || closing) return
    reverse = !reverse
    resetView()
    chapter()
  }
  function turn(dir) {
    if (reverse || closing) return
    step = (step + (dir % object.items.length) + object.items.length) % object.items.length
    history.replaceState(history.state, '', '#explore-' + (step + 1))
    chapter()
  }
  // The cover always starts with the pink Chaskey file. When a different
  // illustration is on top, blend it in before the camera begins to turn.
  function coverBlend(t) {
    button.style.visibility = t < 1 ? 'visible' : ''
    canvas.style.opacity = t < 1 ? t : ''
  }
  function draw(now) {
    if (!dialog.open || flat) return
    // The first rAF timestamp can precede showModal() within the same frame.
    now = Math.max(now, last, closing)
    frame = requestAnimationFrame(draw)
    if (document.hidden) return
    const motion = !reduced.matches
    if (!motion && !dirty) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const t = closing
      ? Math.max(0, 1 - (now - closing) / 580)
      : motion
        ? Math.min(1, Math.max(0, (now - start) / 920))
        : 1
    if (refiled && (t < 0.125 || canvas.style.opacity)) coverBlend(8 * t)
    const travel = refiled ? Math.max(0, (8 * t - 1) / 7) : t
    const open = travel * travel * (3 - 2 * travel)
    const delta = Math.min(0.1, (now - last) / 1000)
    if (t === 1 && !dirty && !touch && delta < 0.032) return
    if (t === 1) dialog.classList.remove('opening')
    if (closing && !t) {
      close()
      return
    }
    last = now
    dirty = false
    const a = motion ? 1 - Math.exp(-13 * delta) : 1
    yaw += (angle - yaw) * a
    pitch += (tilt - pitch) * a
    zoom += (scale - zoom) * a
    const remaining = Number(reverse) - progress
    if (Math.abs(remaining) > 0.0001) {
      const change = motion ? Math.min(Math.abs(remaining), delta * 1.12) : Math.abs(remaining)
      progress += Math.sign(remaining) * change
      stage.renderer.shadowMap.needsUpdate = true
    }
    const flipAmount = progress * progress * (3 - 2 * progress)
    const swing = Math.sin(flipAmount * Math.PI)
    const heading = 0.44 + (yaw - 0.44) * open + Math.sin(open * Math.PI) * 0.35
    const slope = 0.34 + (pitch - 0.34) * open + Math.sin(open * Math.PI) * 0.2
    // Move the camera from the still's exact rectangle to the free area above the caption.
    const endY = (h - find('.story').offsetHeight + 40) / 2
    const cx = origin.x + origin.width / 2,
      cy = origin.y + origin.height / 2
    const targetHeight = Math.max(1, h - find('.story').offsetHeight - 94)
    const endSize =
      (Math.max((3.58 * h) / targetHeight, (4.65 * h) / w) * (1 + swing * 0.32 + flipAmount * 0.087)) / zoom
    const size = ((3.45 * h) / Math.max(origin.height, 1)) * (1 - open) + endSize * open
    const dx = ((w / 2 - cx) * (1 - open) * size) / h,
      dy = ((cy * (1 - open) + endY * open - h / 2) * size) / h
    const sin = Math.sin(heading),
      cos = Math.cos(heading)
    if (open < 1 || dialog.style.getPropertyValue('--open') !== '1') {
      dialog.style.setProperty('--open', String(Math.min(1, open * 1.7)))
    }
    const state = { time: motion ? (now - start) / 1000 : 0, open, step, motion }
    if (flipAmount < 0.67) object.update({ ...state, hover: motion ? hover : -1 })
    deck?.update({ ...state, delta, showRoom, moonHover: moon.matches(':hover,:focus-visible') }, flipAmount)
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2200000 / (w * h)))
    if (t < 1 || now - start < 1050) stage.renderer.shadowMap.needsUpdate = true
    stage.render(Math.round(w * ratio), Math.round(h * ratio), {
      x: dx * cos - dy * sin * Math.sin(slope),
      y: 1.24 - 0.11 * flipAmount + dy * Math.cos(slope),
      z: -dx * sin - dy * cos * Math.sin(slope),
      angle: heading,
      pitch: slope,
      size,
    })
    if (reverse && progress >= 0.99) {
      const pos = deck.moon.getWorldPosition(new THREE.Vector3()).project(stage.camera)
      moon.hidden =
        Math.abs(pos.x) > 1 ||
        Math.abs(pos.y) > 1 ||
        ((1 - pos.y) * h) / 2 < 65 ||
        ((1 - pos.y) * h) / 2 > h - find('.story').offsetHeight - 32
      moon.style.left = ((pos.x + 1) * w) / 2 + 'px'
      moon.style.top = ((1 - pos.y) * h) / 2 + 'px'
      moon.style.width = moon.style.height = Math.max(44, (h * 0.65) / size) + 'px'
    }
  }
  function exit() {
    if (history.state?.exploring) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      sync()
    }
  }
  function close() {
    if (!dialog.open) return
    cancelAnimationFrame(frame)
    closing = 0
    reverse = false
    if (refiled) coverBlend(1)
    moon.hidden = true
    dialog.close()
    cancelTouch()
    button.focus({ preventScroll: true })
  }
  function retract() {
    if (!dialog.open || closing) return
    origin = button.getBoundingClientRect()
    if (
      flat ||
      reduced.matches ||
      document.hidden ||
      dialog.classList.contains('opening') ||
      reverse ||
      progress > 0.01 ||
      origin.bottom < 0 ||
      origin.top > innerHeight
    ) {
      close()
      return
    }
    resetView()
    closing = performance.now()
    dialog.classList.add('opening')
  }
  async function sync(resume = false) {
    const match = location.hash.match(/^#explore-(\d+)$/)
    if (!match) {
      retract()
      return
    }
    button.setAttribute('aria-busy', 'true')
    try {
      ready ||= prepare()
      await ready
    } catch (error) {
      console.warn('Could not load 3D', error)
      ready = null
      if (location.hash === match[0]) exit()
      button.title = '読み込めませんでした。再度お試しください。'
      return
    } finally {
      button.removeAttribute('aria-busy')
    }
    if (location.hash !== match[0]) return
    if (closing) close()
    step = (Number(match[1]) - 1 + object.items.length) % object.items.length || 0
    if (name === 'works') {
      // Only resume a previous selection when the cover itself was pressed.
      // Deep links, Back and Forward always name the exact tab to display.
      if (resume === true) {
        step = object.recent(siteWorld.data.lastWork)
        history.replaceState(history.state, '', '#explore-' + (step + 1))
      }
      if (!dialog.open) {
        object.file(step, siteWorld.data.lastWork)
        refiled = object.items[step].work !== 'chaskey'
      }
    }
    resetView()
    reverse = false
    progress = 0
    chapter()
    if (dialog.open) return
    origin = button.getBoundingClientRect()
    yaw = angle
    pitch = tilt
    zoom = scale
    dialog.classList.toggle('opening', !flat && !reduced.matches)
    dialog.style.setProperty('--open', '1')
    dialog.showModal()
    find('.exit').focus({ preventScroll: true })
    start = last = performance.now()
    draw(start)
  }
  button.onclick = () => {
    if (button.hasAttribute('aria-busy')) return
    const channel = name === 'podcast' ? siteWorld.data.channel : 0
    history.pushState({ exploring: true }, '', '#explore-' + (channel + 1))
    sync(true)
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    if (!closing) exit()
  }
  find('.exit').onclick = () => {
    if (!closing) exit()
  }
  flip.onclick = invert
  find('.prev').onclick = () => turn(-1)
  find('.next').onclick = () => turn(1)
  link.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !link.getAttribute('href').startsWith('#')) return
    e.preventDefault()
    close()
    history.replaceState(null, '', link.hash)
    const destination = document.getElementById(link.hash.slice(1))
    if (destination) {
      destination.setAttribute('tabindex', '-1')
      destination.focus({ preventScroll: true })
      destination.scrollIntoView()
    }
  }
  dialog.onkeydown = (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.isComposing) return
    if (object.beginDial && /^[1-9]$/.test(e.key) && Number(e.key) <= object.items.length) {
      turn(Number(e.key) - 1 - step)
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      turn(e.key === 'ArrowRight' ? 1 : -1)
    }
    if (e.target === canvas && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      reverse ? link.click() : turn(1)
    }
  }
  function aim(event) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      {
        x: (2 * (event.clientX - rect.x)) / rect.width - 1,
        y: 1 - (2 * (event.clientY - rect.y)) / rect.height,
      },
      stage.camera,
    )
    return ray.ray
  }
  function pick(event) {
    aim(event)
    const hit = ray.intersectObject(reverse ? deck.reverse : front, true).find((h) => {
      if (h.object.material === stage.soft) return false
      for (let node = h.object; node; node = node.parent) if (!node.visible) return false
      return true
    })
    if (!hit) return -2
    if (reverse) return 0
    for (let node = hit?.object; node; node = node.parent) {
      const index = object.parts.indexOf(node)
      if (index !== -1) return index
    }
    return -1
  }
  canvas.onpointerdown = (e) => {
    if (touch || e.button !== 0 || closing) return
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, angle, tilt }
    if (!reverse && object.beginDial && pick(e) === 0) touch.dial = object.beginDial(ray.ray)
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!touch) {
      hover = pick(e)
      canvas.style.cursor = hover >= 0 ? 'pointer' : ''
      dirty = true
      return
    }
    if (touch.id !== e.pointerId) return
    const dx = e.clientX - touch.x,
      dy = e.clientY - touch.y
    if (Math.hypot(dx, dy) > 5) touch.moved = true
    if (touch.moved) {
      hover = -1
      if (touch.dial) {
        touch.dial.move(aim(e))
        dirty = true
        return
      }
      angle = touch.angle - dx * 0.009
      tilt = Math.min(1.32, Math.max(-0.2, touch.tilt + dy * 0.008))
      dirty = true
    }
  }
  canvas.onpointerup = (e) => {
    if (touch?.id !== e.pointerId) return
    if (touch.dial) {
      turn(touch.dial.finish(touch.moved, step))
    } else if (!touch.moved) {
      const i = pick(e)
      if (i === -2) {
        touch = null
        return
      }
      if (reverse) link.click()
      else if (object.hangUp && object.parts[i] === object.hangUp) exit()
      else if (i >= 0 && object.select) turn(object.select(i, step) - step)
      else turn(1)
    } else if (tilt <= -0.19 && touch.y - e.clientY > 105 && Math.abs(touch.x - e.clientX) < 65) invert()
    touch = null
  }
  canvas.onpointerleave = () => {
    hover = -1
    dirty = true
  }
  function cancelTouch() {
    touch?.dial?.finish(false, step)
    touch = null
    dirty = true
  }
  canvas.onpointercancel = cancelTouch
  canvas.onwheel = (e) => {
    if (!e.ctrlKey) {
      e.preventDefault()
      scale = Math.min(1.8, Math.max(0.8, scale - e.deltaY * 0.0015))
      dirty = true
    }
  }
  new ResizeObserver(() => {
    dirty = true
  }).observe(canvas)
  reduced.addEventListener('change', () => {
    dirty = true
    if (closing) close()
  })
  canvas.addEventListener('webglcontextlost', () => {
    if (closing) close()
    useStill()
  })
  addEventListener('hashchange', sync)
  addEventListener('popstate', sync)
  sync()
})()

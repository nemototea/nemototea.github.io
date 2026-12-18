// The rug bends around a diagonal roll. Its uncurled part always stays on the floor.
function buildRoomMagic(kit) {
  const {
    T,
    room,
    group,
    mesh,
    box,
    cylinder,
    orb,
    wire,
    ring,
    shade,
    print,
    artwork,
    cream,
    ivory,
    teal,
    wood,
    ink,
    clay,
    sprout,
    batch,
  } = kit
  const cloth = new T.PlaneGeometry(4.84, 2.8, 70, 42)
  const fabric = artwork(768, 448, (c, w, h) => {
    c.fillStyle = '#167364'
    c.fillRect(15, 0, w - 30, h)
    for (let i = 0; i < 140; i++) {
      c.fillStyle = i % 2 ? '#142a2812' : '#ffffe00a'
      c.fillRect(16, 3.2 * i, w - 32, 2)
    }
    c.save()
    for (let j = 0; j < 2; j++) {
      if (j) {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      c.fillStyle = '#ffe8ba'
      for (let k = 0; k < h; k += 15) c.fillRect(0, k, 19, 7)
      for (let k = 0; k < 3; k++) {
        c.fillStyle = k === 1 ? '#e5ac43' : '#fff0c4'
        c.fillRect(30 + k * 16, 0, 7, h)
      }
    }
    c.restore()
    c.fillStyle = '#f7b444'
    c.beginPath()
    c.moveTo(w - 18, h - 133)
    c.lineTo(w - 18, h)
    c.lineTo(w - 146, h)
    c.fill()
  })
  const rug = mesh(
    room,
    cloth,
    new T.MeshStandardMaterial({ map: fabric.map, side: T.DoubleSide, alphaTest: 0.5 }),
    -0.566,
    0.041,
    1.485,
  )
  const positions = cloth.attributes.position
  const flat = positions.array.slice()
  const hatch = group(room, 1.195, 0.009, 2.41)
  box(hatch, 0x251813, 0, 0, 0, 1, 0.014, 0.85)
  for (let j = 0; j < 4; j++)
    box(hatch, [0x41261c, 0x76452a, 0xb57440, 0xe7a95b][j], 0, 0.012, -0.24 + j * 0.17, 0.75, 0.008, 0.075)
  for (const s of [-1, 1]) {
    box(hatch, wood, s * 0.47, 0.011, 0, 0.055, 0.016, 0.844)
    box(hatch, wood, 0, 0.011, s * 0.4, 1, 0.016, 0.05)
    box(hatch, 0xd5a25d, s * 0.32, 0.012, 0, 0.05, 0.007, 0.71)
  }
  batch(hatch)
  let bend = -1
  function fold(t) {
    if (Math.abs(t - bend) < 0.0003) return
    bend = t
    const r = 0.193 + t * 0.044,
      cut = 2.046 - 1.104 * t
    for (let i = 0; i < positions.count; i++) {
      const x = flat[i * 3],
        z = -flat[i * 3 + 1]
      const d = Math.max(0, x * 0.64 + z * 0.768 - cut)
      const theta = Math.min(2.94, d / r)
      const tail = Math.max(0, d - 2.94 * r)
      const raised = r * (1 - Math.cos(theta)) + tail * Math.sin(theta)
      const shift = r * Math.sin(theta) + tail * Math.cos(theta) - d
      positions.setXYZ(i, x + shift * 0.64, raised, z + shift * 0.768)
    }
    positions.needsUpdate = true
    cloth.computeVertexNormals()
    cloth.computeBoundingSphere()
  }
  fold(0)
  const ball = group(room, -0.68, 0.22, 3.93)
  orb(ball, clay, 0, 0, 0, 0.216)
  orb(ball, 0xffba65, 0.043, 0.131, 0.151, 0.044, 0.034, 0.042)
  const shadow = shade(room, -0.68, 0.009, 3.93, 0.87, 0.73)
  let vx = 0,
    vz = 0,
    hit = -1,
    vy = 0
  const key = group(room, -3.13, 0.62, 3.76)
  ring(key, 0xfdb431, 0, 0.143, 0, 0.166, 0.042)
  box(key, 0xfdb431, 0, -0.16, 0, 0.073, 0.388, 0.09, 0.015)
  for (const y of [-0.187, -0.324]) box(key, 0xfdb431, 0.08, y, 0, 0.145, 0.077, 0.09, 0.012)
  key.scale.setScalar(1.24)
  batch(key)
  const bag = group(room, 5.4, 0.015, -1.7)
  shade(bag, 0, 0, 0, 1.88, 1)
  box(bag, 0xbf6237, 0, 0.47, 0, 1.15, 0.85, 0.49, 0.082)
  for (const x of [-0.36, 0.36]) box(bag, 0x633e21, x, 0.47, 0, 0.085, 0.88, 0.505, 0.014)
  wire(bag, ink, 0.04, [
    [-0.18, 0.9, 0],
    [-0.15, 1.04, 0],
    [0.15, 1.04, 0],
    [0.18, 0.9, 0],
  ])
  box(bag, cream, 0.09, 0.6, 0.26, 0.33, 0.19, 0.02).rotation.z = -0.34
  batch(bag)
  const friends = Array.from({ length: 4 }, (_, i) => {
    const a = group(room, -3.48 + i * 0.667, 0, 4.31 + Math.sin(i * 2) * 0.25)
    shade(a, 0, 0, 0, 0.7, 0.56)
    orb(a, ivory, 0, 0.2, 0, 0.23, 0.19, 0.29)
    orb(a, cream, 0, 0.433, 0.118, 0.17)
    orb(a, 0xff981c, 0, 0.419, 0.271, 0.134, 0.051, 0.084)
    for (const s of [-1, 1]) orb(a, ink, 0.074 * s, 0.46, 0.265, 0.019)
    sprout(a, 0, 0.58, 0.12, 0.265)
    batch(a)
    return a
  })
  const card = group(room, 0, 0, 0)
  const face = artwork(400, 280, () => {})
  const page = print(card, face, 0, 0, 0, 1.25, 0.875)
  page.material.side = T.DoubleSide
  const desk = group(room, 5.18, 0, 1.46)
  shade(desk, 0, 0, 0, 2.66, 1.96)
  for (const side of [-1, 1]) {
    for (const j of [-1, 1]) box(desk, wood, 0.69 * side, 0.41, j * 0.48, 0.124, 0.82, 0.118, 0.018)
  }
  box(desk, 0xb96f42, 0, 0.82, 0, 1.81, 0.12, 1.46, 0.06)
  box(desk, 0xe9aa67, 0, 0.9, 0, 1.82, 0.07, 1.48, 0.036)
  const notebook = box(desk, 0x35685f, -0.31, 0.985, -0.18, 0.84, 0.088, 0.88, 0.026)
  notebook.rotation.y = -0.23
  const pen = group(desk, 0.55, 0.994, 0.28)
  cylinder(pen, 0xee8832, 0, 0, 0, 0.043, 0.591).rotation.x = 1.57
  cylinder(pen, 0x563d2f, 0, 0, 0.35, 0, 0.106, 0.043).rotation.x = 1.57
  pen.rotation.y = -0.51
  batch(desk)
  const colour = { harbor: '#e66c42', oneline: '#445772', tea: '#578056', effects: '#468da4', lab: '#367b77' }
  let printId,
    fall = 0,
    flight = 0
  const names = {
    harbor: 'Harbor',
    oneline: 'OneLine',
    tea: 'ちゃすきー',
    effects: 'OCHA DRIVE',
    lab: 'Sound Lab',
  }
  function illustrate(id, w) {
    const map = face.map,
      c = map.image.getContext('2d')
    c.fillStyle = '#fff7e4'
    c.fillRect(0, 0, 400, 280)
    c.fillStyle = colour[id] || '#254a43'
    c.fillRect(14, 14, 372, 192)
    c.fillStyle = '#242f27'
    c.font = 'bold 30px sans-serif'
    c.fillText(names[id] || w.paperName || 'nemotea.', 21, 254, 352)
    c.fillStyle = '#fff1ca'
    c.fillRect(43, 96, 122, 9)
    c.fillRect(43, 121, 83, 7)
    map.needsUpdate = true
    if (location.protocol === 'file:') return
    const pageArt = {
      '/profile/': 'about',
      '/works/': 'works',
      '/podcast/': 'podcast',
      '/contact/': 'contact',
      '/works/apps/harbor/': 'harbor',
      '/works/apps/oneline/': 'oneline',
      '/profile/nbc-2026/': 'nbc',
      '/music-lab/': 'lab',
    }
    const projectArt = {
      harbor: 'harbor.png',
      oneline: 'oneline.png',
      tea: 'chaskey-image.png',
      effects: 'ochadrive2.jpeg',
    }
    const img = new Image()
    img.onload = () => {
      if (printId !== id) return
      if (id === 'page') {
        c.fillStyle = '#faf9f3'
        c.fillRect(0, 0, 400, 280)
        c.fillStyle = '#213028'
        const home = w.paper === '/'
        c.font = '14px monospace'
        c.fillText('Works   About   Podcast   Contact', 98, 35)
        if (home) {
          c.font = 'bold 23px sans-serif'
          c.fillText('Tea-Driven', 24, 105)
          c.fillText('Development.', 24, 132, 156)
          c.font = '13px monospace'
          c.fillText('Hi, I’m nemotea.', 25, 163)
        } else {
          c.font = 'bold 34px sans-serif'
          c.fillText((w.paperName || 'nemotea') + '.', 24, 112, 170)
          c.fillStyle = '#625747'
          for (const [i, n] of [133, 101, 123, 79].entries()) c.fillRect(25, 139 + 14 * i, n, 5)
        }
        if (w.paper === '/works/apps/podsnow/') c.drawImage(img, 187, 88, 202, 96)
        else c.drawImage(img, 187, 59, 202, 155)
        c.fillRect(25, 245, 350, 1)
      } else {
        const k = Math.max(372 / img.width, 192 / img.height)
        c.drawImage(
          img,
          (img.width - 372 / k) / 2,
          (img.height - 192 / k) / 2,
          372 / k,
          192 / k,
          14,
          14,
          372,
          192,
        )
      }
      map.needsUpdate = true
    }
    img.src = siteWorld.url(
      id === 'page'
        ? w.paper === '/works/apps/podsnow/'
          ? 'assets/images/works/podsnow.jpg'
          : 'assets/studio/' + (pageArt[w.paper] || 'hero') + '.webp'
        : id === 'lab'
          ? 'assets/studio/lab.webp'
          : 'assets/images/works/' + projectArt[id],
    )
  }
  return {
    ball,
    card,
    key,
    update({ time, dt, motion, states, hover, egg }) {
      const w = states.world || {}
      const ease = motion ? 1 - Math.exp(-dt * 8) : 1
      const curl = states.rug ? 1 : hover === 'rug' ? 0.34 : motion ? 0.045 * (1 + Math.sin(time * 2)) : 0
      fold(bend + (curl - bend) * ease)
      ball.visible = shadow.visible = !!w.lost
      if (!w.lost) {
        hit = -1
        ball.position.set(-0.68, 0.22, 3.93)
      }
      if (w.lost) {
        if ((states.kick || 0) !== hit) {
          hit = states.kick || 0
          vx = hit % 2 ? -2.2 : 2.4
          vz = hit % 2 ? 0.51 : -0.41
          vy = hit ? 1.5 : 2.5
        }
        const b = ball.position
        if (states.caught) {
          b.lerp(new T.Vector3(2.48, 2.106 + egg * 0.57, 1.53 + 0.92 * egg), ease)
        } else {
          const delta = Math.min(0.055, dt)
          b.x += vx * delta
          b.z += vz * delta
          vx *= Math.exp(-0.92 * delta)
          vz *= Math.exp(-0.92 * delta)
          if (b.x < -3.42 || b.x > -0.48) {
            vx *= -0.73
            b.x = Math.max(-3.42, Math.min(-0.48, b.x))
          }
          if (b.z < 3.25 || b.z > 4.69) {
            vz *= -0.8
            b.z = Math.max(3.25, Math.min(4.69, b.z))
          }
          vy -= 10 * delta
          b.y += vy * delta
          if (b.y < 0.22) {
            vy = -vy * 0.57
            b.y = 0.22
          }
          if (!motion) {
            b.set(hit % 2 ? -2.55 : -0.62, 0.22, 3.75)
          }
        }
        ball.scale.setScalar(states.caught ? 0.67 : hover === 'ball' ? 1.18 : 1)
        shadow.position.set(b.x, 0.011, b.z)
      }
      key.visible = !!states.keyShown && !w.key
      key.rotation.set(-0.32, 0.52, -0.39 + (motion ? 0.12 * Math.sin(time * 3) : 0))
      key.position.y = 0.78 + (motion ? 0.082 * Math.sin(time * 2.8) : 0)
      bag.visible = !!states.entry?.trip
      friends.forEach((a, i) => {
        a.visible = i < (states.entry?.ducks || 0)
        a.rotation.y = 1.45 + (motion ? 0.23 * Math.sin(time * 2 + i) : 0)
        a.rotation.z = motion ? 0.085 * Math.sin(time * 4 + i) : 0
      })
      const id = w.photo || (w.paper ? 'page' : '')
      if (id && (id !== printId || states.paperEntry === 0)) {
        printId = id
        fall = 0
        illustrate(id, w)
      }
      if (!id) printId = ''
      const flying = states.flying
      card.visible = !!id || !!flying
      if (!card.visible) return
      fall = motion ? Math.min(1, fall + dt * 0.71) : 1
      if (id === 'page' && states.paperEntry != null) fall = 0.78 + 0.22 * states.paperEntry
      flight = flying ? (motion ? Math.min(1, flight + dt * 1.32) : 1) : 0
      card.position.set(
        5.18 - 6.9 * flight,
        0.999 + 4.7 * (1 - fall) ** 2 + 2.46 * flight + 1.88 * Math.sin(flight * Math.PI),
        1.5 - 4.44 * flight,
      )
      card.rotation.set(
        -1.55 * (1 - flight) + 0.76 * (1 - fall) + (hover === 'postcard' || hover === 'paper' ? 0.24 : 0),
        1.86 * (1 - fall),
        0.14 * (1 - flight),
      )
      card.position.y += 0.081
      card.scale.setScalar(1 + 2.1 * flight + 1.25 * (1 - fall))
    },
  }
}

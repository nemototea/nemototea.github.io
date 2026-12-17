// The receiver pivots at the cord, so the coil stretches without detaching.
function buildRedPhone(kit) {
  const {
    T,
    root,
    group,
    moving = group,
    mesh,
    box,
    orb,
    cylinder,
    ring,
    wire,
    artwork,
    print,
    shade,
    ink,
    ivory,
    cream,
    teal,
  } = kit
  const red = 0xe74625,
    dark = 0x9c301c,
    brass = 0xe2ac54
  const phone = group(root, -0.18, 0, 0)
  shade(phone, 0, 0, 0, 3.8, 2.9)
  shade(phone, 0, 0.002, 0, 3.1, 2.55)
  box(phone, ink, 0, 0.11, 0, 2.28, 0.2, 1.91, 0.1)
  box(phone, dark, 0, 0.2, 0, 2.47, 0.22, 2.05, 0.11)

  // Taper the sides and rake the upper face of the molded shell.
  const shell = new T.RoundedBoxGeometry(2.5, 1.25, 2.1, 6, 0.23)
  const pos = shell.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / 1.25 + 0.5
    const z = pos.getZ(i) * (1 - 0.1 * t)
    pos.setXYZ(i, pos.getX(i) * (1 - 0.15 * t), 0.19 + t * (0.9 - 0.58 * z), z)
  }
  shell.computeVertexNormals()
  mesh(phone, shell, red)

  const face = group(phone, 0, 0.974, 0.2)
  face.rotation.x = -Math.atan(1 / 0.58)
  const dial = moving(face)
  function disc(parent, color, z, radius, depth) {
    cylinder(parent, color, 0, 0, z, radius, depth, radius, 64).rotation.x = Math.PI / 2
  }
  disc(face, dark, 0.01, 0.76, 0.1)
  disc(face, cream, 0.065, 0.725, 0.065)
  disc(dial, ink, 0.115, 0.66, 0.06)
  ring(dial, brass, 0, 0, 0.145, 0.662, 0.021)
  const numberAngle = (i) => ((1.4 + i) * Math.PI) / 6
  const numbers = artwork(512, 512, (c) => {
    c.font = 'bold 55px monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 0; i < 10; i++) {
      const a = numberAngle(i)
      const x = 256 + 188 * Math.cos(a),
        y = 256 - 188 * Math.sin(a)
      c.fillStyle = '#fff6da'
      c.beginPath()
      c.arc(x, y, 40, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = i < 4 ? '#b12c18' : '#203835'
      c.fillText((i + 1) % 10, x, y + 3)
    }
  })
  print(dial, numbers, 0, 0, 0.15, 1.32, 1.32)
  disc(face, ivory, 0.16, 0.327, 0.05)
  ring(face, brass, 0, 0, 0.185, 0.316, 0.024)
  // The sprouting duck on the home page doubles as the dial's little makers' mark.
  disc(face, teal, 0.189, 0.265, 0.012)
  const badge = artwork(240, 190, (c) => {
    c.scale(10, 10)
    c.fillStyle = '#fff8df'
    c.fill(new Path2D('M12 3h6v1h2v2h1v4h-1v2h-1v2h-1v2h-2v1H6v-1H4v-1H3v-2H2v-2H1V7h2v1h2v1h5V5h2Z'))
    c.fillStyle = '#203835'
    c.fillRect(16, 7, 2, 2)
    c.fillRect(7, 12, 5, 1)
    c.fillStyle = '#ff812a'
    c.fillRect(19, 9, 4, 2)
    c.fillStyle = '#badd67'
    c.fill(new Path2D('M14 4V3h-2V2h-1V0h3v1h1v1h1V1h1V0h3v2h-2v1h-2v1Z'))
  })
  print(face, badge, 0, 0, 0.199, 0.43, 0.34)
  box(face, brass, 0.53, -0.265, 0.18, 0.38, 0.07, 0.09, 0.032).rotation.z = -0.3

  const hinge = moving(phone, 1.7, 1.52, -0.44)
  const receiver = group(hinge, -1.7, 0.34, -0.12)
  const grip = box(receiver, red, 0, 0.07, 0, 2.38, 0.33, 0.44, 0.16).geometry
  const g = grip.attributes.position
  for (let i = 0; i < g.count; i++) g.setY(i, g.getY(i) - 0.115 * g.getX(i) ** 2)
  grip.computeVertexNormals()
  for (const side of [-1, 1]) {
    box(phone, dark, side * 0.7, 1.42, -0.56, 0.26, 0.32, 0.52, 0.11)
    for (const z of [-0.83, -0.29]) {
      box(phone, red, side * 0.7, 1.55, z, 0.19, 0.49, 0.19, 0.086)
    }
    const bell = group(receiver, side * 1.2, -0.16, 0)
    bell.rotation.z = -side * 0.22
    orb(bell, red, 0, 0.055, 0, 0.372, 0.247, 0.38)
    cylinder(bell, red, 0, -0.046, 0, 0.35, 0.24, 0.42)
    cylinder(bell, dark, 0, -0.171, 0, 0.425, 0.048)
    cylinder(bell, red, 0, -0.225, 0, 0.445, 0.086, 0.43)
    cylinder(bell, ink, 0, -0.278, 0, 0.32, 0.025)
    ring(bell, red, 0, -0.258, 0, 0.385, 0.056).rotation.x = Math.PI / 2
  }

  // A spring wound around a vertical axis, with two fixed strain reliefs.
  wire(hinge, ink, 0.048, [
    [-0.28, 0.14, -0.12],
    [-0.07, 0.13, -0.07],
    [0, 0, 0],
  ])
  const coil = moving(phone, 1.7, 0.16, -0.44)
  const turns = Array.from({ length: 181 }, (_, i) => {
    const a = (i * Math.PI) / 6
    return new T.Vector3(0.105 * (1 - Math.cos(a)), (i * 1.36) / 180, 0.105 * Math.sin(a))
  })
  mesh(coil, new T.TubeGeometry(new T.CatmullRomCurve3(turns), 300, 0.036, 7), ink)
  wire(phone, ink, 0.043, [
    [1.7, 0.16, -0.44],
    [1.85, 0.05, -0.23],
    [1.88, 0.05, 0.47],
    [1.61, 0.05, 0.88],
    [1.34, 0.12, 0.69],
    [1.19, 0.31, 0.44],
  ])
  cylinder(phone, ink, 1.21, 0.31, 0.44, 0.085, 0.18).rotation.z = Math.PI / 2
  shade(phone, 1.62, 0, 0.28, 0.9, 1.95)

  const duck = moving(phone, 0, 1.38, -0.56)
  orb(duck, ivory, 0, 0.16, 0, 0.34, 0.19, 0.29)
  orb(duck, ivory, 0, 0.43, 0.048, 0.24, 0.235, 0.24)
  orb(duck, 0xff9a19, 0, 0.39, 0.287, 0.15, 0.048, 0.115)
  for (const s of [-1, 1]) {
    orb(duck, cream, s * 0.28, 0.2, 0, 0.094, 0.1, 0.19)
    orb(duck, ink, s * 0.105, 0.48, 0.256, 0.028)
  }
  return {
    face,
    dial,
    receiver,
    duck,
    numberAngle,
    pose(lift, spin, peek, look) {
      hinge.position.y = 1.52 + lift
      hinge.rotation.z = 0.155 * lift
      hinge.rotation.x = 0.54 * lift
      coil.scale.y = 1 + lift / 1.36
      duck.scale.setScalar(peek)
      duck.rotation.y = look
      dial.rotation.z = spin
    },
  }
}

function buildContact(kit) {
  const { T, ring } = kit
  const phone = buildRedPhone(kit)
  const { face, dial, receiver, duck, numberAngle } = phone
  // Use the actual links, including when scripts load after the page. Miniatures
  // and the still-image renderer only need the model.
  const items = Array.from(document.querySelectorAll('.directory a[data-note]'), (a) => ({
    title: a.querySelector('strong').textContent,
    body: a.dataset.note,
    href: a.href,
    link: a.querySelector('span').textContent,
  }))
  const marker = ring(dial, 0xf16c26, 0, 0, 0.155, 0.115, 0.013)
  let last = 0,
    changedAt = 0,
    twist = 0,
    held = false,
    released = null

  // Project the pointer onto the sloping face, even after orbiting the phone.
  const point = new T.Vector3()
  const inverse = face.matrixWorld.clone()
  function angleAt(ray) {
    inverse.copy(face.matrixWorld).invert()
    const local = ray.clone().applyMatrix4(inverse)
    if (Math.abs(local.direction.z) < 0.0001) return null
    local.at((0.15 - local.origin.z) / local.direction.z, point)
    if (Math.hypot(point.x, point.y) < 0.12) return null
    return Math.atan2(point.y, point.x)
  }
  function beginDial(ray) {
    let previous = angleAt(ray)
    if (previous === null) return
    const initialSpin = dial.rotation.z
    const start = previous - initialSpin
    const slot = Math.round(((start - numberAngle(0)) * 6) / Math.PI)
    const number = ((slot % 12) + 12) % 12
    const onNumbers = Math.hypot(point.x, point.y) > 0.34
    let sweep = 0
    held = true
    released = null
    twist = initialSpin
    return {
      move(ray) {
        const current = angleAt(ray)
        if (current === null) return
        const delta = current - previous
        sweep = Math.max(
          -Math.PI * 1.5,
          Math.min(Math.PI * 1.5, sweep + Math.atan2(Math.sin(delta), Math.cos(delta))),
        )
        previous = current
        twist = initialSpin + sweep
      },
      finish(dragged, step) {
        held = false
        if (dragged) released = performance.now()
        if (!dragged && number < items.length && onNumbers) return number - step
        // Turn in either direction. A short pull advances one entry.
        return Math.abs(sweep) < 0.15
          ? 1
          : -Math.sign(sweep) * Math.max(1, Math.round(Math.abs(sweep) / (Math.PI / 2)))
      },
    }
  }
  return {
    items,
    parts: [face, receiver, duck],
    beginDial,
    hangUp: receiver,
    update({ time, open, step, motion, hover = -1 }) {
      if (last !== step) {
        last = step
        changedAt = time
      }
      const pulse = motion ? Math.sin(Math.min(1, Math.max(0, time - changedAt) * 1.5) * Math.PI) : 0
      const lift = open * (0.59 + (motion ? Math.sin(time * 2) * 0.032 : 0))
      // A physical turn returns to its stop. A tap plays the whole motion.
      const rest = hover === 0 ? -0.08 : 0
      let spin = rest - open * pulse * (0.86 + step * 0.47) - Math.sin(open * Math.PI) * 1.3
      if (held) spin = twist
      if (released !== null) {
        const remaining = motion ? Math.max(0, 1 - (performance.now() - released) / 440) : 0
        spin = rest + (twist - rest) * remaining ** 2
        if (!remaining) {
          released = null
          changedAt = -1
        }
      }
      const a = numberAngle(step)
      marker.visible = open > 0.65 && !!items.length
      marker.position.set(0.485 * Math.cos(a), 0.485 * Math.sin(a), 0.155)
      phone.pose(
        lift + (hover === 1 ? 0.085 : 0),
        spin,
        open,
        0.4 + 0.6 * pulse + (motion ? 0.21 * Math.sin(time * 1.5) : 0),
      )
    },
  }
}

function podcastChannels() {
  return [
    {
      title: 'Spotify',
      body: '番組の最新回をこのページでも聴けます。',
      href: 'https://open.spotify.com/show/5atW1qbFRRo0KMamPAfZQN?si=feb53909a9f14648',
      link: 'Spotifyで聴く',
    },
    {
      title: 'Apple Podcasts',
      body: 'Apple Podcastsから番組をフォローできます。',
      href: 'https://podcasts.apple.com/us/podcast/%E3%81%AD%E3%82%82%E3%81%A8%E3%81%AE%E6%97%A5%E6%9C%AC%E8%8C%B6%E5%86%92%E9%99%BA%E3%83%A9%E3%82%B8%E3%82%AA/id1824109073',
      link: 'Apple Podcastsで聴く',
    },
    {
      title: 'Amazon Music',
      body: 'Amazon Musicでも日本茶冒険ラジオを配信しています。',
      href: 'https://music.amazon.co.jp/podcasts/108d4778-b157-435c-ac14-7c8be4f8f902/',
      link: 'Amazon Musicで聴く',
    },
    {
      title: 'stand.fm',
      body: 'stand.fmのチャンネルから過去の放送を聴けます。',
      href: 'https://stand.fm/channels/67e66bf6ea64634e38e4d386',
      link: 'stand.fmで聴く',
    },
    {
      title: 'LISTEN',
      body: 'お茶の話をAIによる文字起こしでも読めます。',
      href: 'https://listen.style/p/nemotea',
      link: '文字起こしを読む',
    },
  ]
}

// Each preset selects a real listening destination, and a time of day in the tea fields.
function buildPodcast(kit) {
  const {
    root,
    group,
    box,
    orb,
    cylinder,
    ring,
    wire,
    artwork,
    print,
    shade,
    sprout,
    ink,
    cream,
    ivory,
    teal,
    clay,
  } = kit
  const pine = 0x15463f,
    gold = 0xf1b954,
    rust = 0xb84420
  const items = podcastChannels()
  shade(root, 0, 0, 0, 4.22, 2.24)
  shade(root, 0, 0.003, 0, 3.75, 1.62)
  for (const side of [-1, 1]) box(root, ink, side * 1.1, 0.12, 0, 0.48, 0.24, 0.74, 0.09)
  box(root, teal, 0, 1.06, -0.075, 3.32, 1.86, 1.11, 0.25)
  box(root, pine, 0, 1.06, 0.215, 3.33, 1.87, 0.46, 0.215)
  box(root, clay, 0, 1.06, 0.37, 3.36, 1.91, 0.49, 0.24)
  box(root, rust, 0, 1.06, 0.59, 3.075, 1.628, 0.13, 0.065)
  box(root, cream, 0, 1.06, 0.618, 3.03, 1.58, 0.12, 0.06)
  for (let i = 0; i < 8; i++) box(root, pine, 1.657, 0.6 + i * 0.105, -0.18, 0.018, 0.052, 0.43, 0.009)
  cylinder(root, gold, 1.66, 1.58, -0.2, 0.095, 0.065).rotation.z = Math.PI / 2
  wire(root, 0x99512c, 0.044, [
    [1.67, 1.59, -0.2],
    [1.86, 1.39, -0.27],
    [1.86, 0.78, -0.25],
    [1.78, 0.69, -0.11],
    [1.73, 1.29, -0.066],
    [1.67, 1.59, -0.2],
  ])

  const stem = group(root, -0.98, 2, -0.04)
  cylinder(stem, pine, 0, 0, 0, 0.14, 0.055)
  sprout(stem, 0, 0, 0, 0.85)
  orb(root, gold, 1.17, 1.996, -0.19, 0.13)
  const antenna = group(root, 1.17, 2, -0.19)
  cylinder(antenna, ink, 0, 0.31, 0, 0.041, 0.63)
  cylinder(antenna, gold, 0, 0.6, 0, 0.055, 0.062)
  const aerial = group(antenna, 0, 0.95, 0)
  cylinder(aerial, ink, 0, -0.25, 0, 0.024, 0.5)
  orb(aerial, clay, 0, 0, 0, 0.084)

  const speaker = group(root, -0.7, 1.06, 0.69)
  cylinder(speaker, pine, 0, 0, 0, 0.715, 0.085, 0.715, 64).rotation.x = Math.PI / 2
  ring(speaker, gold, 0, 0, 0.05, 0.684, 0.027)
  const grille = artwork(512, 512, (c) => {
    c.fillStyle = '#092d2b'
    for (let j = -12; j <= 12; j++) {
      for (let i = -11; i <= 11; i++) {
        const x = i * 22 + (j % 2) * 11,
          y = j * 19
        if (x * x + y * y > 222 * 222) continue
        c.beginPath()
        c.arc(256 + x, 256 + y, 7.3, 0, Math.PI * 2)
        c.fill()
      }
    }
  })
  print(speaker, grille, 0, 0, 0.046, 1.43, 1.43)
  const field = group(speaker, 0, 0, 0.055)
  ring(field, cream, 0, 0, 0, 0.576, 0.017)
  const landscape = artwork(512, 512, (c, w, h) => {
    c.beginPath()
    c.arc(256, 256, 254, 0, Math.PI * 2)
    c.clip()
    c.fillStyle = '#ffedb7'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#679486'
    c.beginPath()
    c.moveTo(0, 315)
    c.lineTo(195, 138)
    c.lineTo(438, 316)
    c.fill()
    c.fillStyle = '#fffdf0'
    c.beginPath()
    c.moveTo(139, 189)
    c.lineTo(195, 138)
    c.lineTo(261, 187)
    c.lineTo(208, 175)
    c.lineTo(192, 194)
    c.lineTo(176, 176)
    c.fill()
    for (const [x, y, col] of [
      [422, 442, '#407767'],
      [43, 483, '#89b346'],
      [397, 561, '#34643c'],
    ]) {
      c.fillStyle = col
      c.beginPath()
      c.ellipse(x, y, 396, 227, 0, 0, Math.PI * 2)
      c.fill()
    }
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = '#abc948'
      c.lineWidth = 11
      c.beginPath()
      c.ellipse(397, 561 + i * 32, 365, 201, 0, 0, Math.PI * 2)
      c.stroke()
    }
  })
  print(field, landscape, 0, 0, 0, 1.16, 1.16)
  const sun = orb(field, clay, 0, 0, 0.019, 0.077, 0.077, 0.021)

  // The analogue scale, preselect keys and tuning knob share a channel position.
  box(root, pine, 0.756, 1.35, 0.714, 1.26, 0.646, 0.114, 0.056)
  const scale = artwork(560, 250, (c) => {
    c.fillStyle = '#ffefc5'
    c.textAlign = 'center'
    c.font = 'bold 54px monospace'
    for (let i = 0; i < 5; i++) c.fillText('0' + (i + 1), 56 + i * 112, 86)
    c.fillRect(18, 112, 524, 5)
    for (let i = 0; i <= 36; i++) c.fillRect(26 + i * 14, 135, 4, i % 8 === 2 ? 69 : 34)
  })
  print(root, scale, 0.756, 1.35, 0.775, 1.176, 0.525)
  const needle = box(root, clay, 0, 1.245, 0.784, 0.036, 0.31, 0.015)
  const keys = items.map((_, i) =>
    box(root, i === 0 ? gold : ivory, -0.34 + i * 0.259, 2.046, 0.11, 0.22, 0.17, 0.29, 0.04),
  )
  const knobs = [0.43, 1.086].map((x) => {
    const knob = group(root, x, 0.657, 0.7)
    cylinder(knob, rust, 0, 0, 0, 0.272, 0.071).rotation.x = Math.PI / 2
    cylinder(knob, clay, 0, 0, 0.083, 0.23, 0.167, 0.25, 48).rotation.x = Math.PI / 2
    cylinder(knob, ivory, 0, 0, 0.171, 0.189, 0.021).rotation.x = Math.PI / 2
    box(knob, ink, 0, 0.132, 0.19, 0.029, 0.089, 0.021, 0.009)
    return knob
  })
  let channel = 0
  return {
    items,
    parts: [...keys, ...knobs],
    select(i, step) {
      return i < 5 ? i : step + (i === 5 ? -1 : 1)
    },
    update({ time, open, step, motion, hover = -1 }) {
      channel += (step - channel) * (motion ? 0.16 : 1)
      keys.forEach(
        (key, i) =>
          (key.position.y =
            2.046 + (hover === i ? 0.055 : 0) - 0.081 * Math.max(0, 1 - Math.abs(channel - i))),
      )
      knobs[0].rotation.z = 2 - 2.86 * open + (hover === 5 ? 0.23 : 0)
      knobs[1].rotation.z = 2.25 - channel * 1.12 - (hover === 6 ? 0.23 : 0)
      needle.position.x = 0.2856 + channel * 0.2352
      stem.rotation.z = open * (motion ? Math.sin(time * 2.3) * 0.1 : 0.1)
      antenna.rotation.z = 0.76 - open * (0.18 + 0.22 * channel)
      aerial.position.y = 0.95 + open * 0.115
      field.scale.setScalar(open)
      sun.position.x = -0.34 + channel * 0.17
      sun.position.y = 0.198 + 0.19 * Math.sin((channel * Math.PI) / 4)
    },
  }
}

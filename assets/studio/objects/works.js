// Card and paper pivots ease to the next stop as the active item changes.
function workSlide({ renderer }) {
  let value = 0,
    last = 0
  return ({ step, time, motion, open }) => {
    if (renderer && Math.abs(value - step) > 0.002) renderer.shadowMap.needsUpdate = true
    const dt = Math.max(0, time - last)
    last = time
    value = motion && open ? step + (value - step) * Math.exp(-7 * dt) : step
    return value
  }
}

function buildWorks(kit) {
  const {
    root,
    group,
    box,
    orb,
    cylinder,
    ring,
    artwork,
    print,
    shade,
    sprout,
    ink,
    cream,
    ivory,
    teal,
    wood,
    clay,
  } = kit
  const items = [
    ['Web', 'お茶好きが集まるSNS「ちゃすきー」と、Chrome拡張機能のHarbor。', '#web'],
    ['アプリ', 'ポッドキャスト収録用のPodsNow、1行日記のOneLine、音が鳴る電卓Musicalc。', '#apps'],
    ['エフェクター', '自作のOCHA DRIVE、改造したOD-3、キットから組んだDistortion+。', '#effects'],
    ['音楽', '身近な音を録って作った曲と、波形や音程を試せるSound & Theory Lab。', '#music'],
  ].map(([title, body, href]) => ({ title, body, href, link: '作品を見る' }))
  const brass = 0xd39943,
    pine = 0x145147
  shade(root, 0, 0, 0, 4.12, 3.1)
  shade(root, 0, 0, 0, 3.55, 2.6)
  // An open letter file with a rolled lip, fitted feet and a brass label holder.
  for (const s of [-1, 1]) {
    for (const z of [-0.62, 0.62]) cylinder(root, ink, s * 1.07, 0.098, z, 0.12, 0.16)
    box(root, teal, s * 1.26, 0.64, 0, 0.14, 1.03, 1.77, 0.052)
    box(root, pine, s * 1.26, 1.15, 0, 0.155, 0.09, 1.8, 0.037)
    box(root, teal, 0, 0.64, s * 0.865, 2.66, 1.03, 0.13, 0.062)
    box(root, pine, 0, 1.15, s * 0.865, 2.69, 0.09, 0.16, 0.036)
    for (const y of [0.28, 0.98]) orb(root, brass, 1.333, y, s * 0.7, 0.022, 0.047, 0.047)
  }
  box(root, pine, 0, 0.16, 0, 2.67, 0.14, 1.86, 0.047)
  box(root, brass, 0, 0.72, 0.942, 1.32, 0.53, 0.078, 0.038)
  box(root, 0x7c4c27, 0, 0.72, 0.988, 1.05, 0.38, 0.02, 0.01)
  box(root, ivory, 0, 0.72, 1.003, 0.99, 0.32, 0.02, 0.009)
  for (const x of [-0.59, 0.59]) orb(root, cream, x, 0.72, 0.989, 0.034, 0.034, 0.019)
  const label = artwork(340, 106, (c) => {
    c.fillStyle = '#28372a'
    c.textAlign = 'center'
    c.font = 'bold 68px monospace'
    c.fillText('WORKS', 170, 78)
  })
  print(root, label, 0, 0.72, 1.016, 0.99, 0.32)
  box(root, 0xae692f, 0, 0.366, 0.99, 0.83, 0.092, 0.14, 0.042)
  box(root, brass, 0, 0.398, 1.035, 0.83, 0.066, 0.146, 0.03)

  // A rounded tab, indexed by chapter even when the folders have been re-filed.
  const stock = [
    { chaskey: ['ちゃすきー', 0xe85378], harbor: ['Harbor', 0x348eae] },
    { oneline: ['OneLine', 0x78a64f], musicalc: ['Musicalc', 0x7c70b4], podsnow: ['PodsNow', 0xe4b72c] },
    { effects: ['OCHA DRIVE', 0xe85b33], od3: ['OD-3 MOD', 0xedaa23], mxr: ['Distortion+', 0xd99c37] },
    { music: ['音楽作品', 0x348b84], lab: ['Sound &\nTheory Lab', 0x456e9a] },
  ]
  const hit = new kit.T.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: kit.T.DoubleSide,
  })
  const cards = stock.map((projects, i) => {
    const card = group(root)
    const tab = group(card)
    const folder = box(card, cream, 0, -0.63, 0, 2.31, 1.26, 0.082, 0.04)
    const edge = box(tab, cream, 0, 0.054, 0, 0.548, 0.31, 0.081, 0.04)
    // Keep the small tab under the pointer even after the card has lifted.
    print(tab, hit, 0, 0.079, 0.046, 0.614, 0.545)
    box(card, cream, 0, -0.667, 0.044, 2.15, 1.172, 0.034, 0.016)
    const slip = artwork(430, 110, () => {})
    print(card, slip, 0.526, -0.315, 0.064, 0.955, 0.245)
    for (let j = 0; j < 2; j++)
      box(
        card,
        0xd6b98e,
        0.18 + (0.79 - j * 0.22) / 2,
        -0.524 - j * 0.112,
        0.065,
        0.79 - j * 0.22,
        0.028,
        0.01,
      )
    const number = artwork(248, 94, (c) => {
      c.fillStyle = '#fff7da'
      c.font = 'bold 80px monospace'
      c.fillText('0' + (i + 1), 122, 76)
      // Chat bubble, notebook, three knobs and a record.
      if (i === 0) {
        c.fillRect(14, 20, 80, 48)
        c.fillRect(28, 64, 15, 14)
        for (let n = 0; n < 3; n++) c.clearRect(26 + 23 * n, 38, 10, 11)
      } else if (i === 1) {
        c.fillRect(23, 13, 56, 70)
        c.clearRect(30, 24, 43, 8)
        c.clearRect(30, 43, 31, 7)
      } else if (i === 2) {
        for (let n = 0; n < 3; n++) {
          const y = [38, 9, 58][n]
          c.fillRect(24 + 30 * n, 12, 6, 70)
          c.fillRect(16 + 30 * n, y, 22, 20)
        }
      } else {
        c.beginPath()
        c.arc(54, 47, 37, 0, 2 * Math.PI)
        c.arc(54, 47, 14, 0, 2 * Math.PI)
        c.fill('evenodd')
      }
    })
    print(tab, number, 0, 0.091, 0.042, 0.477, 0.18)
    const icon = group(card, -0.48, -0.532, 0.089)
    const badges = Object.fromEntries(Object.keys(projects).map((key) => [key, group(icon)]))
    let accent
    if (i === 0) {
      box(icon, wood, 0, 0, 0, 0.85, 0.716, 0.075, 0.037)
      box(icon, ivory, 0, 0.02, 0.024, 0.83, 0.7, 0.1, 0.05)
      box(icon, ink, 0, 0.072, 0.084, 0.675, 0.43, 0.04, 0.02)
      accent = box(icon, teal, 0, 0.071, 0.104, 0.607, 0.37, 0.03, 0.014)
      box(icon, clay, -0.251, -0.223, 0.084, 0.103, 0.091, 0.03, 0.014)
      box(icon, ink, 0.135, -0.222, 0.084, 0.32, 0.028, 0.019)
      const screen = artwork(
        72,
        44,
        (c) => {
          // Two chat bubbles, with a fresh shoot on the first one.
          c.fillStyle = '#fff4cd'
          c.fillRect(7, 7, 36, 21)
          c.fillRect(12, 28, 6, 5)
          c.fillStyle = '#618b41'
          c.fillRect(16, 12, 8, 5)
          c.fillRect(24, 16, 4, 9)
          c.fillRect(28, 11, 7, 6)
          c.fillStyle = '#ffd660'
          c.fillRect(36, 20, 28, 15)
          c.fillRect(54, 35, 5, 4)
          c.fillStyle = '#685124'
          for (const x of [42, 49, 56]) c.fillRect(x, 26, 3, 3)
        },
        true,
      )
      print(badges.chaskey, screen, 0, 0.072, 0.122, 0.604, 0.369)
      const beacon = artwork(
        72,
        44,
        (c) => {
          c.fillStyle = '#a7e0df'
          c.fillRect(0, 32, 72, 12)
          c.fillStyle = '#fff4cd'
          c.fillRect(29, 10, 14, 24)
          c.fillStyle = '#e85b33'
          c.fillRect(29, 20, 14, 8)
          c.fillRect(26, 5, 20, 6)
          c.fillStyle = '#ffda63'
          c.fillRect(18, 12, 36, 6)
        },
        true,
      )
      print(badges.harbor, beacon, 0, 0.072, 0.122, 0.604, 0.369)
    } else if (i === 1) {
      // A miniature OneLine entry on a phone.
      box(icon, ink, 0, 0, 0, 0.5, 0.83, 0.09, 0.044)
      accent = box(icon, 0x4b677d, 0, 0, 0.045, 0.44, 0.74, 0.03, 0.014)
      box(badges.oneline, ivory, 0, 0.11, 0.065, 0.35, 0.32, 0.02, 0.009)
      box(badges.oneline, clay, 0, 0.24, 0.078, 0.35, 0.062, 0.014)
      for (const y of [0.135, 0.06]) box(badges.oneline, teal, -0.014, y, 0.079, 0.218, 0.023, 0.014)
      box(badges.podsnow, ink, 0, 0.1, 0.065, 0.37, 0.29, 0.02, 0.009)
      for (const [j, height] of [0.06, 0.13, 0.21, 0.09, 0.16, 0.07].entries())
        box(badges.podsnow, 0xffe34d, (j - 2.5) * 0.05, 0.1, 0.083, 0.026, height, 0.014)
      orb(badges.podsnow, clay, 0, -0.163, 0.072, 0.075, 0.075, 0.018)
      box(badges.musicalc, ink, 0, 0.216, 0.068, 0.35, 0.137, 0.023, 0.01)
      for (const x of [-0.13, 0, 0.13])
        for (const y of [0.05, -0.073, -0.196])
          box(badges.musicalc, x > 0 ? brass : ivory, x, y, 0.074, 0.09, 0.084, 0.025, 0.012)
      box(icon, cream, 0, -0.314, 0.065, 0.128, 0.021, 0.016)
    } else if (i === 2) {
      accent = box(icon, clay, 0, 0, 0, 0.57, 0.77, 0.115, 0.05)
      for (const x of [-0.165, 0.165])
        cylinder(icon, ink, x, 0.209, 0.088, 0.066, 0.092).rotation.x = Math.PI / 2
      for (const face of [badges.effects, badges.od3])
        cylinder(face, ink, 0, 0.209, 0.088, 0.066, 0.092).rotation.x = Math.PI / 2
      for (const face of [badges.effects, badges.mxr]) orb(face, ivory, 0, -0.193, 0.072, 0.11, 0.11, 0.053)
      box(badges.od3, ink, 0, -0.176, 0.085, 0.472, 0.287, 0.07, 0.035)
    } else {
      cylinder(badges.music, ink, 0, 0, 0, 0.405, 0.054, 0.405, 48).rotation.x = Math.PI / 2
      for (const r of [0.217, 0.28, 0.33]) ring(badges.music, 0x4b5557, 0, 0, 0.031, r, 0.008)
      accent = orb(badges.music, clay, 0, 0, 0.021, 0.155, 0.155, 0.026)
      orb(badges.music, cream, 0, 0, 0.043, 0.038, 0.038, 0.014)
      box(badges.lab, teal, 0, 0, 0, 0.91, 0.62, 0.12, 0.056)
      box(badges.lab, ink, -0.1, 0, 0.057, 0.59, 0.48, 0.05, 0.024)
      kit.wire(
        badges.lab,
        0x8ce7ac,
        0.021,
        Array.from({ length: 17 }, (_, j) => [-0.356 + 0.032 * j, 0.14 * Math.sin((j * Math.PI) / 8), 0.086]),
      )
      for (const y of [0.126, -0.126]) orb(badges.lab, y > 0 ? clay : ivory, 0.316, y, 0.065, 0.078)
    }
    const first = Object.keys(projects)[0]
    function file(slot, recent) {
      const key = Object.hasOwn(projects, recent) ? recent : first
      const [title, color] = projects[key]
      folder.material = edge.material = kit.paint(color)
      accent.material = kit.paint(i === 0 && key === first ? teal : color)
      for (const name in badges) badges[name].visible = name === key
      const ctx = slip.map.image.getContext('2d')
      ctx.clearRect(0, 0, 430, 110)
      ctx.fillStyle = '#463a2c'
      ctx.textAlign = 'center'
      const lines = title.split('\n')
      ctx.font = lines.length === 1 ? 'bold 84px "Hiragino Sans",sans-serif' : 'bold 54px sans-serif'
      lines.forEach((line, row) => ctx.fillText(line, 215, lines.length === 1 ? 87 : 43 + row * 57, 412))
      slip.map.needsUpdate = true
      card.position.z = 0.469 - slot * 0.336
      tab.position.x = -0.864 + slot * 0.575
      return key
    }
    file(i, first)
    return { card, tab, file, icon, slot: i, lift: 0 }
  })
  const shoot = group(cards[3].tab, 0, 0.163, -0.02)
  sprout(shoot, 0, 0, 0, 0.72)
  const slide = workSlide(kit)
  let last = 0
  return {
    items,
    parts: cards.map((c) => c.card),
    recent(work) {
      return Math.max(
        0,
        stock.findIndex((projects) => Object.hasOwn(projects, work)),
      )
    },
    // File once on entry. Keep tabs in place while someone is leafing through them.
    file(front, recent) {
      cards.forEach((c, i) => {
        c.slot = i === front ? 0 : i < front ? i + 1 : i
        c.lift = 0
        items[i].work = c.file(c.slot, recent)
        if (c.slot === cards.length - 1) c.tab.add(shoot)
      })
    },
    select(i, step) {
      return i === step ? step + 1 : i
    },
    update(state) {
      const pos = slide({ ...state, step: cards[state.step].slot })
      const dt = Math.max(0, state.time - last)
      last = state.time
      const open = state.open
      cards.forEach((c, i) => {
        const { card, icon, slot } = c
        const selected = Math.max(0, 1 - Math.abs(slot - pos))
        const pull = state.hover === i ? 1 : 0
        if (Math.abs(pull - c.lift) > 0.002 && kit.renderer) kit.renderer.shadowMap.needsUpdate = true
        c.lift += (pull - c.lift) * (state.motion ? 1 - Math.exp(-14 * dt) : 1)
        if (slot === 3) shoot.scale.setScalar(1 - open * (0.36 + 0.26 * c.lift))
        icon.position.y = -0.532 - 0.13 * (1 - selected)
        const idle = 2.035 + slot * 0.068 + (slot === 0 ? 0.142 : 0)
        const tucked = Math.min(1, Math.max(0, pos - slot))
        // Keep the next tab exposed while the pointer slides across this one.
        const browsed = 2.29 + 0.03 * slot + 0.063 * selected - 0.756 * tucked
        card.position.y = idle + (browsed - idle + c.lift * (0.105 - 0.032 * selected)) * open
        card.rotation.x = -0.062 - open * 0.043 * selected
        card.rotation.z = (slot === 0 ? 0.032 : 0) * (1 - open) + open * (0.025 * selected - c.lift * 0.025)
      })
    },
  }
}

function buildHarbor(kit) {
  const { T, group, box, orb, cylinder, ring, wire, shade, ink, cream, ivory, clay } = kit
  const root = group(kit.root, 0, 0.11, 0)
  root.scale.setScalar(0.91)
  const items = [
    { title: '灯台', body: 'いつも戻りたいブックマークを、目印になる「Anchor」として固定できます。' },
    { title: '航海中の船', body: '今開いているタブは「Live」にまとまります。' },
    {
      title: '港へ',
      body: 'HarborはChromeのサイドパネルから開けます。',
      href: 'https://chromewebstore.google.com/detail/ohclbdoijlllchljimicpopfnbijbpbo',
      link: 'Chrome ウェブストア',
    },
  ]
  const navy = 0x204053,
    gold = 0xffba35
  shade(root, 0, 0, 0, 4.16, 4.16)
  cylinder(root, navy, 0, 0.105, 0, 1.625, 0.175, 1.555, 72)
  cylinder(root, 0x238e99, 0, 0.208, 0, 1.653, 0.112, 1.625, 72)
  cylinder(root, 0x43bcb8, 0, 0.277, 0, 1.636, 0.037, 1.658, 72)
  for (let i = 0; i < 24; i++) {
    const theta = 2.4 * i,
      r = 0.89 + (i % 5) * 0.143
    orb(
      root,
      i % 3 ? 0xcdf4df : 0x1c989d,
      r * Math.sin(theta),
      0.297,
      r * Math.cos(theta),
      0.058 + (i % 3) * 0.036,
      0.009,
      0.022,
    ).rotation.y = theta
  }

  const tower = group(root, -0.55, 0.29, -0.32)
  cylinder(tower, 0xb39a76, 0, 0.112, 0, 0.645, 0.224, 0.87, 11)
  cylinder(tower, 0x92b34c, 0, 0.23, 0, 0.587, 0.085, 0.675, 11)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      r = 0.735 + (i % 3) * 0.062
    cylinder(
      tower,
      [0x687779, 0x899091, 0x465e65][i % 3],
      r * Math.sin(a),
      0.049,
      r * Math.cos(a),
      0.091 + (i % 3) * 0.036,
      0.124 + (i % 4) * 0.054,
      0.222,
      6,
    ).rotation.z = 0.19 * Math.sin(i)
  }
  cylinder(tower, navy, 0, 0.315, 0, 0.409, 0.125, 0.442)
  for (let i = 0; i < 4; i++)
    cylinder(
      tower,
      i % 2 ? clay : ivory,
      0,
      0.531 + i * 0.307,
      0,
      0.343 - i * 0.039,
      0.307,
      0.382 - i * 0.039,
      48,
    )
  box(tower, 0x276e66, 0, 0.526, 0.344, 0.206, 0.318, 0.079, 0.036)
  orb(tower, gold, 0.066, 0.508, 0.389, 0.018)
  for (const [angle, y] of [
    [1.57, 0.882],
    [0.302, 1.16],
    [-1.9, 1.16],
  ]) {
    const win = group(tower, 0, y, 0)
    win.rotation.y = angle
    const z = 0.382 - (y - 0.377) * 0.127
    ring(win, navy, 0, 0, z, 0.076, 0.024)
    orb(win, 0x69c5d5, 0, 0, z, 0.071, 0.071, 0.023)
  }
  cylinder(tower, navy, 0, 1.624, 0, 0.405, 0.119, 0.321, 48)
  cylinder(tower, cream, 0, 1.685, 0, 0.406, 0.04)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    cylinder(tower, navy, 0.376 * Math.sin(a), 1.785, 0.376 * Math.cos(a), 0.014, 0.192, 0.014, 8)
  }
  ring(tower, navy, 0, 1.883, 0, 0.377, 0.019).rotation.x = Math.PI / 2
  const glass = new T.MeshStandardMaterial({ color: 0xffad24, emissive: 0xffb92e, emissiveIntensity: 0.55 })
  cylinder(tower, glass, 0, 1.922, 0, 0.232, 0.448)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    cylinder(tower, ink, 0.241 * Math.sin(a), 1.925, 0.241 * Math.cos(a), 0.021, 0.446, 0.021, 9)
  }
  cylinder(tower, navy, 0, 2.153, 0, 0.322, 0.078)
  cylinder(tower, clay, 0, 2.293, 0, 0.046, 0.238, 0.354)
  orb(tower, gold, 0, 2.45, 0, 0.071)
  const beacon = group(tower, 0, 1.98, 0)
  const glow = new T.MeshBasicMaterial({ color: 0xffd973, transparent: true, opacity: 0, depthWrite: false })
  cylinder(beacon, glow, 0, 0, 0.884, 0.294, 1.36, 0.077).rotation.x = Math.PI / 2

  const tug = group(root)
  const hull = cylinder(tug, navy, 0, 0.078, 0, 0.23, 0.197, 0.176, 28)
  hull.scale.x = 2.07
  cylinder(tug, clay, 0, 0.148, 0, 0.235, 0.061).scale.x = 2.08
  cylinder(tug, ivory, 0, 0.188, 0, 0.242, 0.04).scale.x = 2.09
  box(tug, cream, -0.032, 0.337, 0, 0.45, 0.307, 0.32, 0.053)
  for (const s of [-1, 1]) {
    box(tug, navy, 0.049, 0.369, 0.16 * s, 0.167, 0.124, 0.018, 0.009)
    ring(tug, ink, -0.205, 0.126, 0.203 * s, 0.069, 0.024)
  }
  box(tug, navy, 0.195, 0.369, 0, 0.018, 0.124, 0.24, 0.009)
  box(tug, clay, -0.034, 0.488, 0, 0.519, 0.069, 0.411, 0.029)
  cylinder(tug, navy, -0.147, 0.59, 0, 0.071, 0.2)
  cylinder(tug, clay, -0.147, 0.676, 0, 0.084, 0.054)
  const puffs = [0, 1, 2].map(() => orb(tug, ivory, 0, 0, 0, 0.06))
  const birds = group(root, 0.744, 2.034, -0.891)
  for (let i = 0; i < 2; i++) {
    const bird = group(birds, i * 0.48, -i * 0.22, 0)
    bird.scale.setScalar(1 - i * 0.32)
    for (const s of [-1, 1])
      wire(bird, navy, 0.019, [
        [0, 0, 0],
        [s * 0.12, 0.109, 0],
        [s * 0.244, 0.096, 0],
      ])
  }
  const slide = workSlide(kit)
  return {
    items,
    parts: [tower, tug, birds],
    select(i, step) {
      return i === step ? step + 1 : i
    },
    update(state) {
      const { open, time, motion } = state
      const t = motion ? time * open : 0
      const angle = 0.607 + slide(state) * 0.72 + 0.048 * Math.sin(t)
      tug.position.set(
        0.246 + Math.cos(angle) * 0.99,
        0.299 + (state.hover === 1 ? 0.05 : 0) + Math.sin(t * 2) * 0.018,
        Math.sin(angle) * 0.986 + 0.157,
      )
      tug.rotation.set(0.071 * Math.sin(2 * t), -angle - Math.PI / 2, 0.065 * Math.sin(t * 1.92))
      puffs.forEach((p, i) => {
        const k = (t * 0.42 + i / 3) % 1
        p.position.set(-0.17 - 0.31 * k, 0.738 + 0.39 * k, 0.039 * Math.sin(k * 6))
        p.scale.setScalar(0.008 + 0.102 * Math.sin(k * Math.PI))
      })
      birds.position.y = 2.034 + 0.066 * Math.sin(t * 1.8)
      beacon.rotation.y = 1.38 + t * 1.04
      glow.opacity = (state.hover === 0 ? 0.38 : 0.21) * open
      glass.emissiveIntensity = 0.55 + open * (0.41 + 0.19 * Math.cos(t * 2))
    },
  }
}

function buildOneline(kit) {
  const { root, group, box, orb, cylinder, ring, artwork, print, shade, sprout, ink, cream, ivory, clay } =
    kit
  const items = [
    { title: '1日1行', body: '今日のことを1行だけ、ホーム画面のウィジェットから記録できます。' },
    { title: '日付ごとのノート', body: '日記は日付をファイル名にしたMarkdownで保存されます。' },
    {
      title: 'いつものエディタで',
      body: 'Gitで同期すると、Obsidianのデイリーノートと一緒に読み書きできます。',
      href: 'https://github.com/nemototea/OneLine',
      link: 'GitHub',
    },
  ]
  const coverColor = 0x3d4966,
    yellow = 0xffb82c,
    brass = 0xd79742
  const journal = group(root)
  journal.rotation.x = -0.163
  const shadow = shade(root, 0, 0, 0.18, 3.63, 1.08)
  box(journal, coverColor, 0, 0, -0.16, 1.85, 2.51, 0.142, 0.07)
  box(journal, cream, 0, 0, -0.003, 1.772, 2.415, 0.196, 0.071)
  for (let i = 0; i < 4; i++) box(journal, 0xe3c696, 0.887, 0, -0.062 + i * 0.044, 0.006, 2.312, 0.009)
  for (let i = 0; i < 3; i++)
    box(journal, [clay, 0x578a69, yellow][i], 0.898, 0.696 - i * 0.34, 0.075, 0.164, 0.267, 0.055, 0.027)
  box(journal, clay, 0.448, -1.217, -0.024, 0.138, 0.329, 0.035, 0.014)
  // Brass binding rings pass through the shared page axis.
  for (let i = 0; i < 9; i++) {
    ring(journal, brass, -0.87, -1.015 + i * 0.254, 0.031, 0.262, 0.031).rotation.x = Math.PI / 2
  }
  const pencil = group(journal, 1.119, 0.027, -0.03)
  cylinder(pencil, yellow, 0, 0, 0, 0.112, 1.81, 0.112, 6)
  cylinder(pencil, 0xf6c48c, 0, 1.008, 0, 0.035, 0.207, 0.112, 6)
  cylinder(pencil, ink, 0, 1.162, 0, 0.008, 0.108, 0.035, 6)
  cylinder(pencil, clay, 0, -1.009, 0, 0.099, 0.25)
  cylinder(pencil, 0x96a3a0, 0, -0.94, 0, 0.119, 0.155)
  for (const y of [-0.978, -0.891]) cylinder(pencil, cream, 0, y, 0, 0.121, 0.012)
  box(journal, coverColor, 1.015, -0.384, -0.027, 0.474, 0.327, 0.299, 0.064)
  box(journal, 0x76839c, 1.02, -0.384, 0.125, 0.395, 0.038, 0.009)
  const hinge = () => group(journal, -0.87, 0, 0.117)
  const cover = hinge()
  box(cover, coverColor, 0.87, 0, 0.092, 1.85, 2.51, 0.102, 0.051)
  box(cover, 0x242f49, 0.055, 0, 0.148, 0.037, 2.354, 0.017, 0.008)
  const title = artwork(540, 180, (c) => {
    c.fillStyle = '#fff5d8'
    c.font = 'bold 114px sans-serif'
    c.textAlign = 'center'
    c.fillText('OneLine', 270, 129)
  })
  print(cover, title, 0.947, 0.671, 0.148, 1.43, 0.476)
  // A raised duck emblem, two ripples, and a sprout on the cloth cover.
  const duck = group(cover, 0.93, -0.129, 0.16)
  orb(duck, ivory, -0.051, 0, 0, 0.401, 0.249, 0.085)
  orb(duck, ivory, 0.19, 0.198, 0, 0.204, 0.215, 0.085)
  orb(duck, yellow, 0.402, 0.168, 0.024, 0.127, 0.049, 0.035)
  orb(duck, ink, 0.247, 0.244, 0.089, 0.027)
  orb(duck, cream, -0.435, 0.102, 0, 0.137, 0.067, 0.057).rotation.z = -0.644
  orb(duck, cream, -0.1, 0.015, 0.078, 0.22, 0.127, 0.037).rotation.z = -0.24
  for (let i = 0; i < 2; i++)
    box(duck, 0x89b5b4, 0.065 - i * 0.136, -0.338 - i * 0.118, 0, 0.898 - i * 0.37, 0.038, 0.024, 0.012)
  sprout(duck, 0.15, 0.387, 0, 0.26)
  for (let i = 0; i < 3; i++) box(cover, yellow, 0.831 + i * 0.124, -0.927, 0.15, 0.077, 0.036, 0.014, 0.007)

  // Flip leaves around the same binding. The reverse side carries a calendar.
  const leaves = items.map((_, i) => {
    const leaf = hinge(),
      z = 0.029 - i * 0.019
    box(leaf, ivory, 0.866, 0, z, 1.738, 2.356, 0.018, 0.009)
    const page = artwork(424, 600, (c, w, h) => {
      c.fillStyle = '#454e65'
      c.font = 'bold 78px monospace'
      c.fillText('0' + (i + 1), 72, 101)
      c.fillStyle = '#c5beaa'
      for (let y = 140; y < h - 35; y += 49) c.fillRect(64, y, w - 96, 2)
      c.save()
      c.translate(344, 75)
      c.fillStyle = ['#eda434', '#799ca9', '#db633c'][i]
      if (i === 0) {
        c.beginPath()
        c.arc(0, 0, 22, 0, Math.PI * 2)
        c.fill()
        for (let r = 0; r < 8; r++) {
          c.rotate(Math.PI / 4)
          c.fillRect(-3, 29, 6, 13)
        }
      } else if (i === 1) {
        for (const x of [-22, 0, 22]) {
          c.beginPath()
          c.arc(x, x ? 6 : -4, x ? 18 : 26, 0, Math.PI * 2)
          c.fill()
        }
      } else {
        c.beginPath()
        c.arc(0, 0, 37, Math.PI, Math.PI * 2)
        c.fill()
        c.fillRect(-2, 0, 4, 31)
        c.fillRect(-15, 28, 15, 5)
      }
      c.restore()
      c.strokeStyle = '#48526b'
      c.lineCap = 'round'
      c.lineWidth = 5
      c.beginPath()
      for (let j = 0; j < 38 + i * 11; j++) {
        const x = 76 + j * 5
        if (j % 12 > 9) c.moveTo(x, 170)
        else c.lineTo(x, 168 + Math.sin(j * 2.7 + i) * 5 + Math.cos(j * 0.56) * 3)
      }
      c.stroke()
    })
    print(leaf, page, 0.866, 0, z + 0.011, 1.569, 2.222)
    return leaf
  })
  const calendar = artwork(420, 600, (c, w, h) => {
    c.fillStyle = '#3d4966'
    c.font = 'bold 58px monospace'
    c.fillText('June', 36, 136)
    c.textAlign = 'center'
    c.font = '29px monospace'
    for (let j = 0; j < 30; j++) {
      const x = 43 + (j % 7) * 47,
        y = 216 + Math.floor(j / 7) * 59
      c.fillStyle = j % 7 ? '#364950' : '#eb6435'
      c.fillText(j + 1, x, y)
    }
    c.fillStyle = '#e8ae46'
    c.fillRect(37, h - 87, w - 74, 5)
  })
  for (const [i, part] of [cover, ...leaves.slice(0, -1)].entries()) {
    const z = i ? 0.018 - (i - 1) * 0.019 : 0.024
    if (!i) box(part, cream, 0.873, 0, 0.033, 1.712, 2.334, 0.014, 0.006)
    print(part, calendar, 0.878, 0, z, 1.54, 2.182).rotation.y = Math.PI
    ring(part, clay, 1.49 - i * 0.172, 0.342, z - 0.003, 0.079, 0.006).scale.y = 1.16
  }
  const slide = workSlide(kit)
  return {
    items,
    parts: [cover, ...leaves, pencil],
    select(i, step) {
      return step + (i <= step ? -1 : 1)
    },
    update(state) {
      const { open } = state
      const scale = 1 - 0.104 * open
      journal.scale.setScalar(scale)
      journal.position.set(-0.057 + 0.759 * open, 1.306 * scale, 0)
      shadow.scale.x = 1 + 0.212 * open
      cover.rotation.y = -Math.PI * 0.979 * open
      const pos = slide(state)
      leaves.forEach((leaf, i) => {
        leaf.rotation.y =
          -Math.PI * 0.979 * open * Math.max(0, Math.min(1, pos - i)) +
          (state.hover === i + 1 ? (i >= pos ? -0.073 : 0.073) : 0)
      })
    },
  }
}

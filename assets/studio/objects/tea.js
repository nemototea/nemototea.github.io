// Turn a pottery profile on the Y axis. Continue over the rim and back down for the inside.
function thrown(kit, parent, color, profile) {
  const geo = new kit.T.CylinderGeometry(1, 1, 1, 64, profile.length - 1, true)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [radius, height] = profile[profile.length - 1 - Math.floor(i / 65)]
    p.setXYZ(i, radius * p.getX(i), height, radius * p.getZ(i))
  }
  geo.computeVertexNormals()
  // Smooth the join between the two ends of each ring.
  const normals = geo.attributes.normal
  const first = new kit.T.Vector3(),
    last = new kit.T.Vector3()
  for (let i = 0; i < normals.count; i += 65) {
    first
      .fromBufferAttribute(normals, i)
      .add(last.fromBufferAttribute(normals, i + 64))
      .normalize()
    normals.setXYZ(i, first.x, first.y, first.z)
    normals.setXYZ(i + 64, first.x, first.y, first.z)
  }
  return kit.mesh(parent, geo, color)
}

function buildAbout(kit) {
  const {
    root,
    group,
    orb,
    sprout,
    cylinder,
    box,
    ring,
    wire,
    shade,
    artwork,
    print,
    ink,
    cream,
    ivory,
    teal,
    clay,
    wood,
  } = kit
  const items = [
    { title: 'プログラミングを始める', body: '新卒でなんとなくIT系に就職して、C#を触り始めました。' },
    {
      title: '日本茶に目覚める',
      body: '岡倉天心の『茶の本』をきっかけに、日本茶インストラクターの資格を取りました。',
    },
    {
      title: 'エフェクターを作る',
      body: '義父の影響で、MXR DISTORTION+のレプリカを作りました。',
      href: '../works/index.html#effects',
      link: 'エフェクターを見る',
    },
    {
      title: '日本茶の淹れ手が競う全国大会（NBC）に出場',
      body: 'TKPガーデンシティ横浜で開かれた本戦に、北海道ブロック代表として出場しました。',
      href: 'nbc-2026/index.html',
      link: 'スライドと準備の記録',
    },
  ]
  const bowl = group(root)
  bowl.rotation.y = 0.44
  shade(bowl, 0, 0, 0, 3.9, 3.4)
  cylinder(bowl, 0x92552d, 0, 0.06, 0, 1.16, 0.1, 1.08, 64)
  ring(bowl, wood, 0, 0.11, 0, 1.1, 0.042).rotation.x = Math.PI / 2
  cylinder(bowl, 0x205348, 0, 0.18, 0, 0.69, 0.15, 0.65)
  thrown(kit, bowl, teal, [
    [0, 0.21],
    [0.65, 0.21],
    [0.79, 0.24],
    [0.93, 0.32],
    [1.06, 0.46],
    [1.15, 0.68],
    [1.2, 1.03],
    [1.13, 1.04],
    [0, 0.93],
  ])
  for (let i = 0; i < 24; i++) {
    const panel = group(bowl)
    panel.rotation.y = (i * Math.PI) / 12
    orb(panel, i % 2 ? 0x63a98c : 0xa8cd92, 0, 0.67, 1.14, 0.09, 0.195, 0.025).rotation.x = 0.255
  }
  ring(bowl, cream, 0, 1.04, 0, 1.175, 0.047).rotation.x = Math.PI / 2
  cylinder(bowl, 0x98b430, 0, 1.04, 0, 1.14, 0.02, 1.13, 64)
  for (let i = 0; i < 28; i++) {
    const a = i * 2.4,
      r = 1.02 - (i % 4) * 0.05
    orb(
      bowl,
      i % 3 ? 0xd3dd66 : cream,
      Math.sin(a) * r,
      1.052,
      Math.cos(a) * r,
      0.025 + (i % 5) * 0.012,
      0.014,
      0.038,
    )
  }
  const duck = group(bowl)
  orb(duck, ivory, 0, 0.29, -0.08, 0.72, 0.46, 0.68)
  orb(duck, cream, 0, 0.38, -0.7, 0.24, 0.17, 0.29).rotation.x = 0.6
  const head = group(duck, 0, 0.98, 0.17)
  orb(head, ivory, 0, 0, 0, 0.615, 0.585, 0.58)
  orb(head, 0xe36618, 0, -0.115, 0.59, 0.25, 0.086, 0.19)
  orb(head, 0xff8c10, 0, -0.067, 0.612, 0.28, 0.094, 0.21)
  sprout(head, 0, 0.56, 0, 0.67)
  const eyes = [],
    wings = []
  for (const s of [-1, 1]) {
    const eye = group(head, s * 0.288, 0.079, 0.503)
    eyes.push(eye)
    orb(eye, ink, 0, 0, 0, 0.061, 0.078, 0.053)
    orb(eye, ivory, 0.013, 0.026, 0.047, 0.013)
    orb(head, 0xffa17c, s * 0.388, -0.065, 0.436, 0.097, 0.046, 0.026).rotation.y = s * 0.65
    const wing = group(duck, s * 0.59, 0.38, 0)
    orb(wing, cream, s * 0.12, 0, -0.06, 0.198, 0.22, 0.4).rotation.x = 0.14
    wings.push(wing)
  }

  // A flip calendar and a rotating collection of souvenirs.
  const calendar = group(bowl, 0, 0.66, 1.17)
  calendar.rotation.x = 0.24
  box(calendar, 0x21544d, 0, 0, 0, 0.96, 0.59, 0.12, 0.05)
  box(calendar, ivory, 0, 0, 0.068, 0.89, 0.51, 0.05, 0.024)
  box(calendar, clay, 0, 0.18, 0.097, 0.89, 0.135, 0.025, 0.01)
  for (const x of [-0.27, 0.27]) ring(calendar, ink, x, 0.27, 0.058, 0.076, 0.023).rotation.y = Math.PI / 2
  const years = ['2015', '2018–19', '2019', '2026'].map((year) => {
    const face = artwork(320, 120, (c) => {
      c.font = 'bold 92px monospace'
      c.textAlign = 'center'
      c.fillStyle = '#223f3d'
      c.fillText(year, 160, 92, 302)
    })
    return print(calendar, face, 0, -0.063, 0.1, 0.78, 0.31)
  })
  const souvenirs = items.map(() => group(bowl))
  const [computer, book, pedal, tea] = souvenirs
  box(computer, cream, 0, 0, 0, 0.74, 0.63, 0.58, 0.09)
  box(computer, ink, 0, 0.05, 0.28, 0.59, 0.39, 0.08, 0.04)
  box(computer, cream, 0, -0.35, 0.24, 0.81, 0.12, 0.53, 0.045)
  for (let i = 0; i < 5; i++)
    box(computer, i ? wood : clay, i * 0.14 - 0.28, -0.284, 0.385, 0.11, 0.055, 0.1, 0.01)
  wire(computer, 0x69ef97, 0.02, [
    [-0.19, 0.12, 0.33],
    [-0.09, 0.05, 0.33],
    [-0.19, -0.02, 0.33],
  ])
  box(computer, 0x69ef97, 0.08, -0.02, 0.333, 0.16, 0.038, 0.01)
  for (const s of [-1, 1]) {
    const page = group(book)
    page.rotation.y = -s * 0.4
    box(page, teal, s * 0.26, 0, 0, 0.52, 0.67, 0.06, 0.02)
    box(page, cream, s * 0.24, 0, 0.05, 0.48, 0.6, 0.11, 0.025)
    for (let i = 0; i < 4; i++) box(page, wood, s * 0.24, i * 0.085 - 0.14, 0.108, 0.29, 0.024, 0.015)
  }
  sprout(book, 0, 0.29, 0, 0.48)
  box(pedal, 0xf6b22d, 0, 0, 0, 0.58, 0.84, 0.27, 0.06)
  for (const s of [-1, 1]) {
    cylinder(pedal, ink, s * 0.135, 0.226, 0.17, 0.096, 0.12).rotation.x = Math.PI / 2
    box(pedal, ivory, s * 0.135, 0.26, 0.232, 0.015, 0.065, 0.014).rotation.z = s * 0.35
  }
  cylinder(pedal, 0xa4ada5, 0, -0.205, 0.17, 0.087, 0.17).rotation.x = Math.PI / 2
  orb(pedal, clay, 0, 0.02, 0.14, 0.04)
  kit.cup(tea, 0, -0.35, 0)
  sprout(tea, 0, 0.3, 0, 0.59)
  let previous = -1,
    changed = 0
  return {
    items,
    parts: [duck, calendar],
    update({ time, open, step, motion, hover = -1 }) {
      if (step !== previous || time < changed) {
        previous = step
        changed = time
      }
      const t = motion ? time : 0
      const progress = motion ? Math.min(1, Math.max(0, time - changed) * 1.8) : 1
      const hop = Math.sin(progress * Math.PI) * open
      const sway = Math.sin(t * 2.6) * open
      duck.position.y = 0.9 + 0.04 * sway + 0.165 * hop
      duck.rotation.y = -0.35 + 0.1 * sway
      head.rotation.z = 0.085 + (hover === 0 ? 0.16 : 0) + 0.06 * sway - hop * 0.27
      eyes.forEach((eye) => (eye.scale.y = 1 - Math.pow(Math.max(0, Math.sin(t * 1.76)), 95) * 0.92))
      wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * (0.19 + 1.22 * hop + 0.19 * sway)))
      calendar.visible = open > 0
      calendar.scale.setScalar(open * (hover === 1 ? 1.08 : 1))
      years.forEach((year, i) => (year.visible = step === i))
      souvenirs.forEach((prop, i) => {
        prop.visible = step === i && open > 0
        if (!prop.visible) return
        const side = i % 2 ? -1 : 1
        prop.position.set(1.33 * side, 1.68 + 0.13 * sway + 0.42 * hop, 0)
        prop.rotation.set(-0.13, -side * 0.36 + sway * 0.26, side * (0.17 + hop * 0.26))
        prop.scale.setScalar(open * Math.min(1, progress * 2.5))
      })
    },
  }
}

function buildNbc(kit) {
  const { root, group, orb, cylinder, ring, shade, wood, ivory, teal } = kit
  const tray = group(root)
  tray.rotation.y = 0.44
  shade(tray, 0, 0, 0, 4.36, 3.8)
  const plate = group(tray)
  plate.scale.z = 0.81
  thrown(kit, plate, 0x844027, [
    [0, 0.02],
    [1.64, 0.02],
    [1.86, 0.08],
    [1.95, 0.16],
    [1.92, 0.2],
    [1.81, 0.12],
    [0, 0.12],
  ])
  ring(plate, wood, 0, 0.19, 0, 1.93, 0.029).rotation.x = Math.PI / 2
  cylinder(plate, 0xc57a41, 0, 0.12, 0, 1.8, 0.018, 1.8, 64)
  const red = 0xb24126,
    rust = 0x8a301a,
    rim = 0xd5673a
  const pivot = group(tray, 0.18, 0.92, -0.3)
  pivot.rotation.order = 'YXZ'
  pivot.rotation.y = 0.76
  const pot = group(pivot, 0, -0.79, 0)
  const shadow = shade(tray, 0.18, 0.13, -0.3, 2.55, 2.36)
  cylinder(pot, rust, 0, 0.06, 0, 0.68, 0.12, 0.62, 64)
  thrown(kit, pot, red, [
    [0, 0.09],
    [0.65, 0.09],
    [0.81, 0.15],
    [0.94, 0.28],
    [1.035, 0.5],
    [1.06, 0.7],
    [1.036, 0.9],
    [0.94, 1.08],
    [0.82, 1.21],
    [0.645, 1.32],
    [0.64, 1.4],
    [0.55, 1.4],
    [0.55, 1.26],
    [0.86, 0.82],
    [0, 0.31],
  ])
  const rimAt = (parent, y, r, thickness, color) => {
    ring(parent, color, 0, y, 0, r, thickness).rotation.x = Math.PI / 2
  }
  rimAt(pot, 1.39, 0.622, 0.029, rust)
  for (let i = 0; i < 3; i++) rimAt(pot, 0.56 + i * 0.065, 1.042 + i * 0.007, 0.011, rust)
  const lid = group(pot, 0, 1.42, 0)
  cylinder(lid, rust, 0, -0.031, 0, 0.54, 0.127)
  thrown(kit, lid, red, [
    [0, 0],
    [0.69, 0],
    [0.685, 0.055],
    [0.58, 0.109],
    [0.365, 0.174],
    [0.14, 0.199],
    [0.12, 0.28],
    [0.16, 0.325],
    [0, 0.33],
  ])
  rimAt(lid, 0.044, 0.679, 0.017, rim)
  orb(lid, red, 0, 0.36, 0, 0.207, 0.114, 0.207)
  orb(lid, 0x471907, -0.26, 0.174, 0.21, 0.033, 0.013, 0.033)

  // Hollow side handle at right angles to the spout.
  const handle = group(pot, 0, 0.84, 0.86)
  handle.rotation.x = 1.27
  thrown(kit, handle, red, [
    [0.35, 0],
    [0.31, 0.17],
    [0.206, 0.35],
    [0.184, 0.62],
    [0.237, 1.06],
    [0.249, 1.14],
    [0.222, 1.175],
    [0.158, 1.175],
    [0.14, 0.91],
  ])
  cylinder(handle, 0x561b0d, 0, 0.96, 0, 0.152, 0.04)
  rimAt(handle, 1.15, 0.227, 0.014, rim)
  const spout = group(pot, -0.81, 0.65, 0)
  spout.rotation.z = 0.84
  thrown(kit, spout, red, [
    [0.36, 0],
    [0.325, 0.24],
    [0.23, 0.43],
    [0.17, 0.71],
    [0.151, 1.01],
    [0.18, 1.11],
    [0.12, 1.13],
    [0.11, 0.93],
  ])
  rimAt(spout, 1.11, 0.151, 0.027, rim)
  cylinder(spout, 0x471907, 0, 1.004, 0, 0.12, 0.01)
  const lip = group(spout, 0, 1.13, 0)
  const leaves = Array.from({ length: 14 }, (_, i) => {
    const leaf = orb(pot, [0x517d23, 0x7d9b25, 0x365720][i % 3], 0, 0, 0, 0.048, 0.019, 0.13)
    leaf.rotation.x = i * 0.78
    return leaf
  })
  const vessel = group(tray, -1.11, 0.13, 0.87)
  shade(vessel, 0, 0, 0, 1.37, 1.1)
  cylinder(vessel, teal, 0, 0.052, 0, 0.3, 0.104, 0.259)
  thrown(kit, vessel, ivory, [
    [0, 0.084],
    [0.264, 0.084],
    [0.362, 0.134],
    [0.45, 0.24],
    [0.501, 0.41],
    [0.519, 0.59],
    [0.471, 0.59],
    [0.447, 0.42],
    [0.36, 0.22],
    [0, 0.14],
  ])
  rimAt(vessel, 0.591, 0.495, 0.022, teal)
  rimAt(vessel, 0.526, 0.509, 0.011, teal)
  for (let i = 0; i < 18; i++) {
    const motif = group(vessel)
    motif.rotation.y = (i * Math.PI) / 9
    orb(motif, i % 2 ? teal : 0x659f93, 0, 0.344, 0.479, 0.037, 0.121, 0.017).rotation.x = 0.28
  }
  const tea = cylinder(vessel, 0xcdcc34, 0, 0.48, 0, 0.472, 0.014, 0.472, 64)
  const highlight = orb(vessel, ivory, -0.24, 0.498, 0.12, 0.07, 0.008, 0.024)
  const stream = cylinder(tray, 0xcac23e, 0, 0, 0, 0.056, 1, 0.038)
  const water = Array.from({ length: 6 }, () => orb(pot, 0x7bc6be, 0, 0, 0, 0.063, 0.094, 0.063))
  const nearby = group(tray, 0.15, 0.13, 1.03)
  shade(nearby, 0.06, 0, 0, 1.22, 0.54)
  for (const s of [-1, 1]) {
    const leaf = group(nearby, 0, 0.057, 0)
    leaf.rotation.y = s * 0.43
    orb(leaf, s > 0 ? 0x51862d : 0x80a731, 0.32, 0, 0, 0.32, 0.052, 0.131)
    orb(leaf, 0x466d2a, 0.24, 0.045, 0, 0.29, 0.013, 0.014)
  }

  let last = -1,
    start = 0
  const end = new kit.T.Vector3()
  return {
    parts: [lid, pot, vessel],
    items: [
      {
        title: '茶葉は7g',
        body: '本戦で使ったのは、しもきた茶苑大山の「拓朗（午）」です。',
        href: '#chapter-5',
        link: 'このお茶を選んだ理由',
      },
      { title: '一煎目の始まり', body: 'まずは50℃のお湯を30mLだけ注ぎ、茶葉を60秒浸します。' },
      {
        title: '追い湯で仕上げる',
        body: '90℃のお湯を170mL足して、10秒後に注ぎ始めます。',
        href: '#chapter-6',
        link: '淹れ方の狙い',
      },
      {
        title: '二煎目',
        body: '開いた茶葉に90℃のお湯を200mL注ぎ、10秒で爽やかに仕上げます。',
        href: 'presentation/index.html',
        link: '本戦のスライドを見る',
      },
    ],
    update({ time, open, step, motion, hover = -1 }) {
      if (last !== step || time < start) {
        last = step
        start = time
      }
      const t = motion ? Math.max(0, time - start) : 1.2
      const phase = Math.min(1, t / 2.8)
      const pour = step >= 2 ? open * Math.min(1, phase * 4, (1 - phase) * 4) : 0
      const lift = step < 2 ? open : 0
      if (kit.renderer && motion && step >= 2 && t < 3) kit.renderer.shadowMap.needsUpdate = true
      const depth = -0.84 * (1 - open)
      tray.position.set(depth * Math.sin(0.44), 0, depth * Math.cos(0.44))
      lid.position.set(
        0.61 * lift,
        1.42 + (hover === 0 ? 0.105 : 0) + lift * (0.61 + 0.032 * Math.sin(t * 2.3)),
        -0.18 * lift,
      )
      lid.rotation.z = -0.38 * lift
      pivot.position.y = 0.92 + pour * 0.92
      pivot.rotation.z = pour * 0.81
      shadow.scale.setScalar(1 - pour * 0.35)
      leaves.forEach((leaf, i) => {
        leaf.visible = step === 0 && open > 0
        const a = i * 2.4 + t * 1.48
        leaf.position.set(
          Math.cos(a) * 0.35 - 0.12,
          2.03 - ((t * 0.43 + i / 14) % 1) * 1.03,
          Math.sin(a) * 0.35,
        )
        leaf.rotation.y = a
      })
      water.forEach((drop, i) => {
        drop.visible = step === 1
        drop.position.set(-0.205, 2.23 - ((t * 1.3 + i / 6) % 1) ** 2 * 1.27, 0.11)
      })
      const filled = step < 2 ? 0 : Math.max(0, Math.min(1, (phase - 0.205) / 0.59))
      tea.position.y = 0.49 - open * 0.27 * (1 - filled)
      tea.scale.setScalar(0.594 + 0.82 * tea.position.y)
      tea.material.color.setHex(step === 3 ? 0xe2cd54 : 0xcdcc34)
      stream.material.color.copy(tea.material.color)
      highlight.position.y = tea.position.y + 0.012
      stream.visible = pour > 0.82
      if (stream.visible) {
        tray.worldToLocal(lip.getWorldPosition(end))
        const bottom = vessel.position.y + tea.position.y
        stream.position.set(end.x, (end.y + bottom) / 2, end.z)
        stream.scale.y = end.y - bottom
      }
    },
  }
}

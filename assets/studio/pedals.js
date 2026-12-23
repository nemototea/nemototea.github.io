// Everything in the effects case. Add an entry here to put another pedal in it:
// the reader, the layout of the case and the camera all follow this list.
// size is [width, depth] in millimetres, build() draws the pedal standing on y = 0.
const pedalRack = [
  {
    work: 'effects',
    tab: 'OCHA',
    title: 'OCHA DRIVE',
    kind: '自作のファズ',
    copy: 'ブティック系ファズの回路を再現し、ケースをラッカーで塗りました。3つのつまみには、お茶の淹れ方にちなんだ名前をつけています。',
    photo: 'ochadrive2.jpeg',
    knobs: [
      ['お湯の量', '音量'],
      ['茶葉の量', 'ゲイン'],
      ['お湯の温度', 'トーン'],
    ],
    size: [60, 104],
    build: buildOchaDrive,
  },
  {
    work: 'od3',
    tab: 'OD-3',
    title: 'BOSS OD-3 MOD',
    kind: '改造したオーバードライブ',
    copy: '中低域の抜けをよくして、ジャキジャキした音が出るように改造しました。回路を調べてくれたのも、パーツをくれたのも義父です。',
    photo: 'od-3.jpg',
    knobs: [
      ['LEVEL', '音量'],
      ['TONE', 'トーン'],
      ['DRIVE', '歪みの深さ'],
    ],
    size: [70, 126],
    build: buildOverDrive,
  },
  {
    work: 'mxr',
    tab: 'MXR',
    title: 'MXR Distortion+',
    kind: 'キットから組んだディストーション',
    copy: 'はんだ付け、配線、組み立ての練習に、プリント基板のキットから作りました。塗装は義父がやってくれました。',
    photo: 'mxrdistortion+.jpg',
    knobs: [
      ['OUTPUT', '音量'],
      ['DISTORTION', '歪みの深さ'],
    ],
    size: [60, 111],
    build: buildDistortion,
  },
]

// Shared hardware: turned knobs, stomp switches, jacks and indicator lamps.
function pedalParts(kit) {
  const { T, moving, group, mesh, cylinder, orb, ring, print, artwork, ink, ivory } = kit
  const rubber = 0x182328
  const nickel = new T.MeshStandardMaterial({ color: 0xb3b6bd, metalness: 0.45, roughness: 0.28 })
  const polished = new T.MeshStandardMaterial({ color: 0xcacbd2, metalness: 0.39, roughness: 0.23 })
  // A lathe-turned metal cap, tinted for silver or gold.
  const turned = ([red, green, blue], pointer) =>
    artwork(224, 224, (ctx) => {
      ctx.translate(112, 112)
      for (let i = 0; i < 180; i++) {
        ctx.rotate(Math.PI / 90)
        const tone = Math.round(177 + 62 * Math.pow(Math.cos((i * Math.PI) / 30), 6))
        ctx.fillStyle = `rgb(${tone * red},${(tone - 2) * green},${(tone - 7) * blue})`
        ctx.fill(new Path2D('M0 0 L-2 108 L3 108 Z'))
      }
      ctx.strokeStyle = '#141d2525'
      for (let r = 8; r <= 108; r += 4) {
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, 2 * Math.PI)
        ctx.stroke()
      }
      if (!pointer) return
      ctx.fillStyle = '#16222b'
      ctx.fillRect(-5, 47, 10, 59)
    })
  // The top radius, base radius and number of flutes describe each skirt.
  function fluted(top, base, height, count, depth) {
    const geo = new T.CylinderGeometry(top, base, height, 80)
    const points = geo.attributes.position
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i),
        z = points.getZ(i)
      const factor = 1 - depth + depth * Math.cos(count * Math.atan2(z, x))
      points.setXYZ(i, x * factor, points.getY(i), z * factor)
    }
    geo.computeVertexNormals()
    return geo
  }
  return {
    rubber,
    nickel,
    polished,
    turned,
    fluted,
    knob(pedal, x, y, z, geo, height, color = rubber) {
      const knob = moving(pedal, x, y, z)
      mesh(knob, geo.clone(), color, 0, height / 2, 0)
      return knob
    },
    face(parent, material, y, w, d = w, x = 0, z = 0) {
      const face = print(parent, material, x, y, z, w, d)
      face.rotation.x = -Math.PI / 2
      return face
    },
    stomp(pedal, y, z) {
      cylinder(pedal, nickel, 0, y + 1.6, z, 8.6, 3.13, 8.6, 6)
      cylinder(pedal, ink, 0, y + 3.2, z, 6.9, 0.35)
      cylinder(pedal, polished, 0, y + 3.8, z, 6.33, 1)
      const foot = moving(pedal, 0, y + 3.7, z)
      cylinder(foot, nickel, 0, 1, 0, 4.6, 4)
      cylinder(foot, polished, 0, 4.8, 0, 5.6, 3.8)
      ring(foot, nickel, 0, 6.68, 0, 5.33, 0.27).rotation.x = Math.PI / 2
      return foot
    },
    jack(pedal, side, x, y, z) {
      const socket = group(pedal, side * x, y, z)
      socket.rotation.z = (-side * Math.PI) / 2
      cylinder(socket, nickel, 0, 0.96, 0, 6.86, 1.92)
      cylinder(socket, polished, 0, 2.6, 0, 6.2, 1.7, 6.2, 6)
    },
    lamp(pedal, x, y, z, off, on, r = 2.82) {
      const bulb = orb(pedal, new T.MeshBasicMaterial({ color: off }), x, y, z, r, r * 0.73, r)
      orb(pedal, ivory, x - r * 0.3, y + r * 0.68, z + r * 0.12, r * 0.23, r * 0.04, r * 0.15)
      return (lit) => bulb.material.color.set(lit ? on : off)
    },
  }
}

// Modelled after the blue OCHA DRIVE in assets/images/works/ochadrive2.jpeg.
function buildOchaDrive(kit, parts, pedal) {
  const { T, box, cylinder, ring, print, artwork, ink, ivory } = kit
  const { rubber, nickel, polished } = parts
  const lacquer = new T.MeshStandardMaterial({ color: 0x52bfed, roughness: 0.37 })
  for (const x of [-23, 23]) for (const z of [-44, 44]) cylinder(pedal, rubber, x, 1.4, z, 4, 2.8)
  box(pedal, 0x448ca2, 0, 4.5, 0, 59.9, 3.5, 104, 1.7)
  box(pedal, 0x205462, 0, 6.2, 0, 59.3, 0.5, 103.3, 0.22)
  box(pedal, lacquer, 0, 16, 0, 60, 19.4, 104, 2.6)
  parts.face(pedal, artwork(800, 1320, drawDriveDecal), 25.76, 55.5, 98.8)
  const invitation = artwork(320, 110, (ctx) => {
    ctx.lineWidth = 2
    ctx.fillStyle = ctx.strokeStyle = '#16292d'
    ctx.stroke(new Path2D('M270 20Q8-20 8 52Q8 102 201 103Q261 103 270 86L277 46L310 16Z'))
    ctx.font = 'bold 25px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('How about a drive', 148, 47)
    ctx.fillText('with a cup of tea?', 144, 79)
  })
  print(pedal, invitation, -7, 15.4, 52.05, 38, 13)

  // A scalloped skirt under each concentric, turned metal cap.
  const skirt = parts.fluted(8.65, 9.5, 9.9, 20, 0.03)
  const cap = parts.turned([1, 1, 1], true)
  const knobs = [
    [-15.5, -35.5],
    [15.5, -35.5],
    [0, -19],
  ].map(([x, z]) => {
    cylinder(pedal, nickel, x, 26, z, 6, 1.7)
    const knob = parts.knob(pedal, x, 26.8, z, skirt, 10)
    cylinder(knob, nickel, 0, 10.5, 0, 8.45, 1.95, 8.7)
    ring(knob, polished, 0, 11.43, 0, 8.22, 0.24).rotation.x = Math.PI / 2
    parts.face(knob, cap, 11.57, 16.62)
    return knob
  })
  cylinder(pedal, rubber, 0, 26.45, 1, 3.94, 1.44)
  ring(pedal, nickel, 0, 27.1, 1, 3.12, 0.34).rotation.x = Math.PI / 2
  const lamp = parts.lamp(pedal, 0, 27, 1, 0x26765a, 0x72ce6b)
  cylinder(pedal, ivory, 0, 26.6, 16.1, 10.8, 1.54)
  const foot = parts.stomp(pedal, 27.3, 16.1)
  for (const side of [-1, 1]) parts.jack(pedal, side, 30, 15.3, 7.8)
  cylinder(pedal, rubber, 30, 15, 29, 6, 2.5).rotation.z = Math.PI / 2
  cylinder(pedal, ink, 31.38, 15, 29, 3.8, 0.4).rotation.z = Math.PI / 2
  return { knobs, foot, lamp, height: 26, jack: [15.3, 7.8] }
}

// The yellow compact from assets/images/works/od-3.jpg, with its hinged treadle.
function buildOverDrive(kit, parts, pedal) {
  const { T, moving, box, cylinder, artwork, ivory } = kit
  const { rubber } = parts
  const yellow = new T.MeshStandardMaterial({ color: 0xf6a81c, roughness: 0.42 })
  box(pedal, rubber, 0, 1, 0, 67, 2, 122)
  box(pedal, yellow, 0, 15, 0, 70, 27, 126, 3)
  box(pedal, yellow, 0, 20, -43, 70, 30, 40, 3)
  const panel = artwork(700, 400, (c) => {
    c.fillStyle = '#1d1a14'
    c.textAlign = 'center'
    c.font = 'bold 34px sans-serif'
    c.fillText('CHECK', 350, 50)
    c.fillText('LEVEL', 145, 362)
    c.fillText('TONE', 350, 362)
    c.fillText('DRIVE', 555, 362)
    for (const x of [145, 555])
      for (const side of [-1, 1]) {
        c.beginPath()
        c.arc(x + side * 92, 285, 8, 0, 2 * Math.PI)
        c.fill()
      }
  })
  parts.face(pedal, panel, 35.15, 70, 40, 0, -43)
  const gold = parts.turned([1, 0.86, 0.6])
  const mark = artwork(16, 64, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 16, 64)
  })
  const large = parts.fluted(8, 8.6, 12, 9, 0.045),
    small = parts.fluted(6, 6.3, 12, 24, 0.015)
  const knobs = [
    [-20.5, -47, large, 8],
    [0, -39, small, 6],
    [20.5, -47, large, 8],
  ].map(([x, z, geo, r]) => {
    const knob = parts.knob(pedal, x, 35, z, geo, 12)
    if (r > 6) cylinder(knob, rubber, 0, 0.8, 0, 10, 1.6)
    cylinder(knob, 0xbd9a5f, 0, 12.1, 0, r * 0.76, 0.5)
    parts.face(knob, gold, 12.45, r * 1.5)
    parts.face(knob, mark, 12.2, 1.1, r * 0.27, 0, r * 0.83)
    return knob
  })
  const lamp = parts.lamp(pedal, 0, 35.3, -55, 0x7c1f16, 0xff4b2e, 2)
  // The treadle hinges just behind the control panel and slopes to the front.
  const foot = moving(pedal, 0, 41, -21)
  foot.rotation.x = 0.055
  box(foot, yellow, 0, -4, 42, 70, 12, 84, 3)
  const lettering = artwork(700, 340, (c) => {
    c.fillStyle = c.strokeStyle = '#1d1a14'
    c.lineWidth = 9
    for (const x of [28, 622]) c.stroke(new Path2D(`M${x + 50} 50H${x}m20-19l-20 19l20 19`))
    c.font = 'bold 37px sans-serif'
    c.fillText('OUTPUT', 92, 63)
    c.textAlign = 'right'
    c.fillText('INPUT', 608, 63)
    c.font = '500 116px "Avenir Next","Century Gothic",sans-serif'
    c.textAlign = 'left'
    c.fillText('OverDrive', 60, 218, 580)
    c.textAlign = 'right'
    c.font = '500 56px "Avenir Next","Century Gothic",sans-serif'
    c.fillText('OD-3', 640, 296)
  })
  parts.face(foot, lettering, 2.15, 68, 33, 0, 18.5)
  box(foot, 0x1d2124, 0, 2, 57.5, 60, 2, 45, 0.9)
  const logo = artwork(560, 170, (c) => {
    c.strokeStyle = '#626a6f'
    c.lineWidth = 6
    c.textAlign = 'center'
    c.font = '900 150px sans-serif'
    c.strokeText('BOSS', 280, 138, 520)
  })
  parts.face(foot, logo, 3.12, 46, 14, 0, 47)
  const screw = cylinder(pedal, rubber, 0, 20, 65, 5, 6)
  screw.rotation.x = Math.PI / 2
  for (const side of [-1, 1]) parts.jack(pedal, side, 35, 20, -32)
  return { knobs, foot, tread: true, lamp, height: 40, jack: [20, -32] }
}

// The tan box from assets/images/works/mxrdistortion+.jpg. Its lamp is on the side.
function buildDistortion(kit, parts, pedal) {
  const { T, box, cylinder, artwork } = kit
  const { rubber, nickel, polished } = parts
  const tan = new T.MeshStandardMaterial({ color: 0xbd9857, roughness: 0.4 })
  box(pedal, 0x8c6d3b, 0, 2, 0, 59.4, 4, 110.4, 1.6)
  box(pedal, tan, 0, 15.6, 0, 60, 25.2, 111, 2.6)
  const lettering = artwork(800, 1480, (c) => {
    c.fillStyle = '#1b1c1f'
    c.textAlign = 'center'
    c.font = 'bold 42px sans-serif'
    c.fillText('OUTPUT', 200, 478)
    c.fillText('DISTORTION', 590, 478)
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side < 0 ? 42 : 758, 700)
      c.rotate((side * Math.PI) / 2)
      c.fillText(side < 0 ? 'OUTPUT' : 'INPUT', 0, 0)
      c.restore()
    }
    const script = '"Snell Roundhand","Segoe Script","Brush Script MT",cursive'
    c.font = 'italic 190px ' + script
    c.fillText('MXR', 400, 680, 480)
    c.font = 'italic 150px ' + script
    c.fillText('Distortion', 360, 1360, 560)
    c.fillRect(690, 1270, 76, 11)
    c.fillRect(722, 1238, 11, 76)
  })
  parts.face(pedal, lettering, 28.3, 57, 105.5)
  const skirt = parts.fluted(8.4, 9.4, 13, 10, 0.035)
  const line = artwork(16, 64, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 16, 64)
  })
  const knobs = [-15, 15].map((x) => {
    const knob = parts.knob(pedal, x, 28.2, -37, skirt, 14)
    cylinder(knob, rubber, 0, 1, 0, 11.6, 2, 12.4)
    parts.face(knob, line, 13.6, 1.2, 8, 0, 3)
    cylinder(knob, 0xffffff, 0, 2.1, 10.4, 0.8, 0.3)
    return knob
  })
  cylinder(pedal, polished, 0, 28.6, 14, 10.4, 0.8)
  const foot = parts.stomp(pedal, 28.6, 14)
  const lamp = parts.lamp(pedal, -30, 17, -20, 0x8e1c22, 0xff4a3d, 2.2)
  for (const side of [-1, 1]) parts.jack(pedal, side, 30, 15.3, 2)
  cylinder(pedal, nickel, 32, 16, 24, 1.2, 6).rotation.z = -1.1
  cylinder(pedal, rubber, -30.6, 15, 27, 5, 2.5).rotation.z = Math.PI / 2
  return { knobs, foot, lamp, height: 28.2, jack: [15.3, 2] }
}

// A road case on the rug. Its lid lifts with the visitor's approach; the pedals sit
// in one row, scaled to the foam, so a longer rack still fits the same case.
function buildPedalCase(kit) {
  const { T, room, moving, group, box, cylinder, orb, wire, shade, artwork, clay } = kit
  const parts = pedalParts(kit)
  const { nickel, polished, rubber } = parts
  const unit = 0.0055,
    W = 266,
    D = 158,
    shell = 0x2f4352,
    foam = 0x3b454b,
    lining = 0xb5553a
  const root = moving(room, -1.99, 0.044, 2.07)
  root.rotation.y = 0.14
  root.scale.setScalar(unit)
  shade(root, 0, 0, 2, W * 1.35, D * 1.42)
  // Open shells: a floor with four walls, an aluminium lip and ball corners.
  function half(parent, z, up, high) {
    // The walls stop inside the lip, so no two faces share a plane.
    const wall = high - 1.6
    box(parent, shell, 0, up * 3, z, W, 6, D, 2)
    for (const s of [-1, 1]) {
      box(parent, shell, s * (W / 2 - 2.5), (up * wall) / 2, z, 5, wall, D - 0.4, 1.5)
      box(parent, shell, 0, (up * wall) / 2, z + s * (D / 2 - 2.5), W - 0.4, wall, 4.8, 1.5)
      box(parent, nickel, s * (W / 2 - 2.5), up * (high - 1.5), z, 6.6, 3, D - 8.4)
      box(parent, nickel, 0, up * (high - 1.5), z + s * (D / 2 - 2.5), W + 1.6, 3, 6.6, 0.6)
      for (const t of [-1, 1]) orb(parent, polished, s * (W / 2 - 4), up * 5, z + t * (D / 2 - 4), 7.5)
    }
  }
  half(root, 0, 1, 34)
  box(root, foam, 0, 8, 0, W - 10, 6, D - 10)
  // The lid pivots on the back edge, hollow side down.
  const lid = moving(root, 0, 34, -D / 2)
  const cover = group(lid, 0, 46, D / 2)
  half(cover, 0, -1, 46)
  box(cover, lining, 0, -7.5, 0, W - 10, 3, D - 10)
  const label = artwork(420, 230, (c, w, h) => {
    c.fillStyle = '#fff1ce'
    c.beginPath()
    c.roundRect(4, 4, w - 8, h - 8, 24)
    c.fill()
    c.strokeStyle = '#ee542e'
    c.lineWidth = 9
    c.beginPath()
    c.roundRect(20, 20, w - 40, h - 40, 14)
    c.stroke()
    c.fillStyle = '#253334'
    c.textAlign = 'center'
    c.font = '900 72px sans-serif'
    c.fillText('EFFECTS', w / 2, 112, 340)
    c.font = 'bold 40px monospace'
    c.fillText('nemotea', w / 2, 172)
  })
  parts.face(cover, label, 0.4, 88, 48, -58, 18).rotation.z = 0.09
  const sticker = artwork(200, 200, (c) => {
    c.fillStyle = '#f7b341'
    c.beginPath()
    c.arc(100, 100, 94, 0, 2 * Math.PI)
    c.fill()
    c.fillStyle = '#28776a'
    c.fill(new Path2D('M98 150Q88 96 30 78Q42 128 98 134ZM102 134Q96 74 160 44Q172 116 102 146Z'))
  })
  parts.face(cover, sticker, 0.4, 44, 44, 62, -26)
  // Latches and the carrying handle face the visitor.
  for (const x of [-82, 82]) {
    box(root, polished, x, 25, D / 2 + 1.5, 20, 14, 3, 1)
    box(cover, polished, x, -40, D / 2 + 1.5, 15, 12, 3, 1)
    box(cover, clay, x, -41, D / 2 + 3.4, 7, 7, 1.6, 0.6)
  }
  for (const x of [-26, 26]) box(root, nickel, x, 20, D / 2 + 3, 9, 11, 6, 1)
  wire(root, rubber, 3.4, [
    [-26, 20, D / 2 + 5],
    [-22, 15, D / 2 + 13],
    [0, 13, D / 2 + 15],
    [22, 15, D / 2 + 13],
    [26, 20, D / 2 + 5],
  ])

  const contents = moving(root, 0, 11, 0)
  const gap = 19
  const total = pedalRack.reduce((sum, p) => sum + p.size[0], gap * (pedalRack.length - 1))
  const depth = Math.max(...pedalRack.map((p) => p.size[1]))
  const fit = Math.min(1, (W - 34) / total, (D - 20) / depth)
  const row = moving(contents)
  row.scale.setScalar(fit)
  let edge = -total / 2
  const pedals = pedalRack.map(({ size, build }) => {
    const [w, d] = size
    const node = moving(row, edge + w / 2, 0, 0)
    edge += w + gap
    shade(node, 0, 0, 0, w * 1.45, d * 1.25)
    const made = build(kit, parts, node)
    return { ...made, w, d, node, rest: made.foot.position.y, on: 0, turn: made.knobs.map(() => 0) }
  })
  // Short patch leads join each output to the next pedal's input.
  for (let i = 1; i < pedals.length; i++) {
    const [a, b] = [pedals[i - 1], pedals[i]]
    const from = [a.node.position.x + a.w / 2, ...a.jack],
      to = [b.node.position.x - b.w / 2, ...b.jack]
    for (const [[x, y, z], s] of [
      [from, 1],
      [to, -1],
    ])
      cylinder(row, rubber, x + s * 5.2, y, z, 4.6, 5.4).rotation.z = Math.PI / 2
    wire(row, clay, 1.7, [
      [from[0] + 7, from[1], from[2]],
      [from[0] + 9.2, from[1] + 5, from[2] + (to[2] - from[2]) * 0.25],
      [to[0] - 9.2, to[1] + 5, to[2] - (to[2] - from[2]) * 0.25],
      [to[0] - 7, to[1], to[2]],
    ])
  }
  // The bass lead is left coiled behind the case.
  const lead = Array.from({ length: 27 }, (_, i) => {
    const a = 2.6 + i * 0.7,
      r = 0.2 + 0.018 * Math.sin(i * 1.9)
    return [-2.42 + r * Math.cos(a), 0.06 + i * 0.0022, 1.13 + r * 0.8 * Math.sin(a)]
  })
  wire(room, rubber, 0.0185, [[-3.24, 0.02, 1.23], [-3, 0.03, 1.36], [-2.75, 0.05, 1.33], ...lead], 220)

  let raised = 0,
    last = 0
  const world = (x, y, z) => {
    const c = Math.cos(root.rotation.y),
      s = Math.sin(root.rotation.y)
    return {
      x: root.position.x + (x * c + z * s) * unit,
      y: root.position.y + y * unit,
      z: root.position.z + (z * c - x * s) * unit,
    }
  }
  return {
    root,
    // Where the camera should look for one pedal, or for the whole open case.
    spot(page) {
      const p = pedals[page]
      if (!p) return { ...world(0, 26, -46), width: W * unit * 1.12, height: D * unit * 1.86 }
      return {
        ...world(p.node.position.x * fit, 11 + 20 * fit, 0),
        width: p.w * fit * unit * 1.62,
        height: p.d * fit * unit * 1.3,
      }
    },
    // Screen bounds of every pedal, followed by the dials of the one in view.
    controls(page, camera) {
      const bounds = pedals.map(({ node, w, d, height }) => {
        const xs = [],
          ys = []
        for (const x of [-w / 2, w / 2])
          for (const y of [0, height])
            for (const z of [-d / 2, d / 2]) {
              const p = node.localToWorld(new T.Vector3(x, y, z)).project(camera)
              xs.push(p.x)
              ys.push(p.y)
            }
        const [l, r, b, t] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
        return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: t - b }
      })
      const dials = (pedals[page]?.knobs || []).map((knob) =>
        knob.localToWorld(new T.Vector3(0, 12, 0)).project(camera),
      )
      return [...bounds, ...dials]
    },
    update(hover, states, time, motion) {
      const dt = Math.max(0, Math.min(0.1, time - last))
      last = time
      const open = Number(!!states.pedal)
      const before = raised
      raised += (open - raised) * (motion ? 1 - Math.exp(-5.5 * dt) : 1)
      if (Math.abs(open - raised) < 0.001) raised = open
      if (raised !== before && kit.renderer) kit.renderer.shadowMap.needsUpdate = true
      lid.rotation.x = -1.86 * raised - (motion ? 0.17 * hover * (1 - raised) : 0)
      contents.visible = raised > 0 || hover > 0.01
      pedals.forEach((p, i) => {
        const active = open && states.pedalPage === i
        const near = open && states.pedalHover === i
        p.on += (Number(!!active) - p.on) * (motion ? 1 - Math.exp(-12 * dt) : 1)
        p.lamp(active || near)
        if (p.tread) p.foot.rotation.x = 0.055 + 0.018 * p.on
        else p.foot.position.y = p.rest - 0.86 * p.on
        p.knobs.forEach((knob, j) => {
          const chosen = active && j === (states.effect || 0)
          p.turn[j] += (Number(!!chosen) - p.turn[j]) * (motion ? 1 - Math.exp(-12 * dt) : 1)
          knob.rotation.y =
            -0.28 - 0.1 * j - 2.62 * p.turn[j] + (motion && active && states.control === j ? 0.27 : 0)
        })
      })
    },
  }
}

// Screen print on the enclosure. The third dial sits between the top pair.
function drawDriveDecal(c) {
  c.scale(2, 2)
  c.fillStyle = c.strokeStyle = '#0e2230'
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.lineWidth = 2.4
  c.textAlign = 'center'
  c.font = 'bold 23px sans-serif'
  c.fillText('water', 82, 213)
  c.fillText('leaf', 318, 213)
  c.fillText('temperature', 200, 303)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side < 0 ? 13 : 387, 329)
    c.rotate((side * Math.PI) / 2)
    c.fillText(side < 0 ? 'output' : 'input', 0, 0)
    c.restore()
  }
  c.font = '900 33px sans-serif'
  c.fillText('OCHA DRIVE', 299, 650, 200)
  const ink = (path) => c.fill(new Path2D(path))
  const line = (path) => c.stroke(new Path2D(path))
  // A roadster and two travellers beneath the switch.
  line(
    'M1 382Q76 383 149 397M56 397L82 355M1 391Q34 388 106 401L144 442M83 411l-25 39M1 442L114 454L151 468M0 490L89 480L137 494M8 517L142 511M13 522L66 519M139 483Q160 526 136 597L214 573L219 510M146 510L228 501M9 390L0 427M6 435L23 398L60 401L42 438L6 435M96 467l-21 9l15-2l12-10Z',
  )
  ink(
    'M0 391L10 388Q38 386 77 398L115 403L148 440L109 427L86 446L97 415L65 404L46 439L28 439L52 398Z M0 563L32 561Q39 520 75 528Q116 526 111 579L131 592L246 566L248 588L116 615L88 603Q65 647 24 626L18 611L0 608Z',
  )
  c.save()
  c.globalCompositeOperation = 'destination-out'
  c.fill(
    new Path2D('M52 614Q37 614 47 567Q67 535 74 566Q76 597 52 614M83 545Q94 555 88 591L93 584Q99 555 83 545'),
  )
  c.restore()
  ink('M52 605Q41 596 56 571Q71 550 68 578Q63 604 52 605M2 542H22L17 553H0Z')
  line('M0 559H30M105 535Q121 551 116 586M49 626Q83 608 78 558')
  // Top hat, lapel, raised hand, striped trousers.
  line(
    'M261 369L255 345Q261 340 284 344L288 365M250 369L303 371M265 373Q286 363 292 381L298 386L289 389L287 399L268 394M275 403L287 399M285 373l-3 6l6-1M291 434L305 423L312 433L304 439',
  )
  ink(
    'M248 367L256 362L291 363L301 371ZM262 379L284 373L265 389ZM263 398Q288 395 300 426L315 411L325 421L293 449L299 475L258 508L240 520L248 478L270 439L250 409ZM314 411L318 397L323 404L337 398L326 406L338 409L323 418ZM283 609Q301 610 311 619L273 617ZM250 611L268 615L276 621L240 621Z',
  )
  line(
    'M257 500L240 612L263 612L275 537L277 611L297 612L294 479M261 497L245 612M265 494L250 612M269 491L255 612M273 490L259 604M277 488L274 536M281 485L280 603M285 483L286 605M289 481L292 608',
  )
  // Cloche hat, a long coat and a walking cane.
  ink(
    'M333 398Q332 382 355 382Q373 382 374 399Q397 416 369 408L367 398L341 398L343 409Q311 414 333 398M341 395L367 397L357 393ZM327 619L347 609L345 621L315 625ZM377 616L379 625L369 618L365 606Z',
  )
  line(
    'M340 399Q346 430 360 420L368 406M346 405L350 406M357 405L362 405M353 410L352 415M356 417L352 417M345 418L344 425M363 421L363 426M344 424Q346 451 365 426M343 425Q330 428 325 445L325 471L307 463L303 471L326 485L335 482M335 461L338 499L329 558L386 561L381 478M366 425Q385 425 388 457L387 486L381 503L374 502L378 484L374 444M336 506L374 507M332 430L351 467L374 428M336 560L334 597L326 616M347 560L346 584L335 615M369 562L367 595L375 616M377 561L375 595L379 616M305 458L298 439L306 438L307 461M309 471L329 543M302 468L290 452',
  )
}

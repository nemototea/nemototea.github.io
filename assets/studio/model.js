// The cover and room share an orthographic camera and tabletop model.
function makeStudio(T, canvas, coverOnly = false, miniature = null) {
  const {
    renderer,
    scene,
    camera,
    sky,
    sun,
    fill,
    ink,
    cream,
    ivory,
    clay,
    teal,
    wood,
    paint,
    place,
    group,
    mesh,
    box,
    orb,
    cylinder,
    ring,
    wire,
    artwork,
    print,
    soft,
    shade,
    sprout,
    cup,
    render: draw,
  } = miniature || makeStage(T, canvas, coverOnly)
  // Merge static solid objects of each color to keep the room inexpensive to orbit.
  const articulated = new Set()
  function moving(parent, ...coords) {
    const node = group(parent, ...coords)
    articulated.add(node)
    return node
  }
  function batch(root) {
    const batches = new Map()
    root.updateWorldMatrix(true, true)
    const inverse = root.matrixWorld.clone().invert()
    // Keep separate pivots for props that react to the pointer.
    function collect(m) {
      if (m !== root && articulated.has(m)) return
      m.children.forEach(collect)
      if (!m.isMesh || m.material.transparent) return
      if (!batches.has(m.material)) batches.set(m.material, [])
      batches.get(m.material).push(m)
    }
    collect(root)
    for (const [material, parts] of batches) {
      if (parts.length < 2) continue
      const g = parts.map((m) => {
        const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
        geo.applyMatrix4(inverse.clone().multiply(m.matrixWorld))
        m.removeFromParent()
        return geo
      })
      mesh(root, T.mergeGeometries(g), material)
    }
  }
  // Pixel art on the phosphor screen, drawn at its native resolution.
  function monitorPicture({ look = 0, swim = 0 } = {}) {
    return artwork(
      134,
      96,
      (c, w, h) => {
        const rect = (color, ...a) => {
          c.fillStyle = color
          c.fillRect(...a)
        }
        const white = '#fff9dd',
          black = '#193d37',
          t = '#7cb99c'
        c.beginPath()
        c.roundRect(0, 0, w, h, 10)
        c.clip()
        rect('#163f3b', 0, 0, w, h)
        const glow = c.createRadialGradient(66, 48, 3, 66, 48, 80)
        glow.addColorStop(0, '#367964')
        glow.addColorStop(1, '#102f30')
        rect(glow, 0, 0, w, h)
        const bird =
          look === 2
            ? [
                '      #######      ',
                '     #wwwwwww#     ',
                '    #wwwwwwwww#    ',
                '    #wbwwwwwbw#    ',
                '    #wwwooooww#    ',
                '    #wwoooooow#    ',
                '   #wwwwwwwwwww#   ',
                '  #wswwwwwwwwwsw#  ',
                '  #wswwwwwwwwwsw#  ',
                '   ##wwwwwwwww##   ',
                '    ##wwwwwww##    ',
                '      #######      ',
              ]
            : look === 1
              ? [
                  '         ######    ',
                  '       ##wwwwww#   ',
                  '      #wwwwwwwww#  ',
                  '      #wwwbwwwwb#  ',
                  '      #wwwwwoooo#  ',
                  ' #    #wwwwwooooo  ',
                  ' #w###wwwwwwwwww#  ',
                  ' #wwwwwwwwwwwwww#  ',
                  '  #wwwssswwwwwww#  ',
                  '  #wwwwwwwwwwww#   ',
                  '   ##wwwwwwwww#    ',
                  '     #########     ',
                ]
              : [
                  '           #####   ',
                  '         ##wwwww#  ',
                  '        #wwwwwwww# ',
                  '        #wwwwwwbw# ',
                  '        #wwwwwwwwoo',
                  ' #      #wwwwwwwooo',
                  ' #w#####wwwwwwww#  ',
                  ' #wwwwwwwwwwwwww#  ',
                  '  #wwwssswwwwwww#  ',
                  '  #wwwwwwwwwwww#   ',
                  '   #wwwwwwwwww#    ',
                  '    ##########     ',
                ]
        bird.forEach((row, i) =>
          [...row].forEach((k, j) => {
            if (k !== ' ')
              rect(
                { '#': black, w: white, b: '#14241d', s: '#d2dab6', o: '#ff963c' }[k],
                27 + j * 4 - swim,
                23 + i * 4 - look * 2 + Math.round(Math.sin(swim / 8) * 3),
                4,
                4,
              )
          }),
        )
        ;[
          [21, 69, 13],
          [39, 73, 38],
          [80, 72, 16],
          [102, 68, 9],
          [57, 79, 14],
          [85, 77, 6],
        ].forEach(([x, y, w]) => rect(t, x, y, w, 2))
        for (const [x, y, r] of [
          [27, 28, 4],
          [104, 48, 3],
          [95, 18, 2],
          [19, 49, 1],
        ]) {
          rect('#ecf399', x - r, y, r * 2 + 2, 2)
          rect('#ecf399', x, y - r, 2, r * 2 + 2)
        }
        for (let i = 0; i < h; i += 2) rect('#001e241d', 0, i, w, 1)
        rect('#f9fffd17', 11, 6, 45, 2)
        rect('#f9fffd26', 7, 9, 5, 3)
      },
      true,
    )
  }
  const island = group(scene)
  const deck = group(island, -0.66, 1.66, -1.28)
  deck.scale.setScalar(0.68)
  const machine = moving(deck)
  shade(machine, -0.32, 0, -0.02, 4.85, 3.55)
  shade(machine, 0, 0.005, 0.16, 3.97, 2.97)
  box(machine, 0x968c72, 0, 0.15, 0, 2.27, 0.285, 1.59, 0.11)
  box(machine, 0xdac9a7, 0, 1.35, -0.19, 2.46, 2.38, 1.54, 0.19)
  box(machine, 0xa49a82, 0, 1.365, 0.495, 2.5, 2.39, 0.17, 0.08)
  box(machine, cream, 0, 1.36, 0.765, 2.54, 2.44, 0.5, 0.147)
  box(machine, 0xd4be99, 0, 1.564, 1, 2.255, 1.754, 0.13, 0.065)
  box(machine, 0x595749, 0, 1.569, 1.063, 2.101, 1.606, 0.1, 0.045)
  box(machine, ink, 0, 1.57, 1.11, 2.009, 1.516, 0.055, 0.026)
  const display = print(machine, monitorPicture(), 0, 1.57, 1.14, 1.957, 1.447)
  // Vents, drive, tactile switches and indicator.
  for (let i = 0; i < 10; i++)
    box(machine, 0x736650, 1.226, 1.96, -0.68 + i * 0.108, 0.021, 0.68, 0.053, 0.01)
  for (let i = 0; i < 7; i++)
    box(machine, 0xa39678, 1.229, 0.53, -0.66 + i * 0.126, 0.018, 0.27, 0.064, 0.009)
  box(machine, 0x736150, 0.52, 0.49, 1.016, 0.97, 0.107, 0.036, 0.016)
  box(machine, ink, 0.52, 0.506, 1.035, 0.87, 0.055, 0.018)
  box(machine, 0x796957, -0.879, 0.485, 1.018, 0.344, 0.286, 0.043, 0.019)
  box(machine, clay, -0.886, 0.493, 1.079, 0.278, 0.225, 0.149, 0.035)
  box(machine, 0x589449, -0.51, 0.51, 1.028, 0.126, 0.058, 0.03, 0.013)
  box(machine, 0xc6fa5d, -0.51, 0.523, 1.044, 0.092, 0.027, 0.008)
  sprout(machine, 0.1, 2.54, -0.018, 1.23)
  const keyboard = group(deck, 0, 0, 1.92)
  shade(keyboard, 0, 0, 0, 4.12, 1.71)
  box(keyboard, 0xcbbb98, 0, 0.118, 0, 2.69, 0.194, 1.03, 0.072)
  box(keyboard, cream, 0, 0.172, 0, 2.68, 0.156, 1.03, 0.064)
  box(keyboard, 0x746b58, 0, 0.236, 0, 2.485, 0.048, 0.829, 0.023)
  for (let row = 0; row < 4; row++) {
    let x = -1.218
    const keys =
      row === 3
        ? [1, 1, 1, 5, 1, 1, 1, 1]
        : row === 2
          ? [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5]
          : Array(12).fill(1)
    keys.forEach((units, i) => {
      const w = 0.203 * units,
        z = row * 0.198 - 0.298
      const c =
        (!i && !row) || (i === 10 && row === 2)
          ? clay
          : units === 5
            ? cream
            : i === 0 || i >= 10 || row === 3
              ? 0xbbbaa8
              : ivory
      box(keyboard, c, x + w / 2, 0.306, z, w - 0.019, 0.124, 0.178, 0.024)
      if (units === 1) box(keyboard, 0x938973, x + w / 2, 0.371, z - 0.027, 0.036, 0.005, 0.018)
      x += w
    })
  }
  const mouse = group(deck, 1.832, 0, 1.722)
  mouse.rotation.y = 0.22
  shade(mouse, 0, 0, 0, 0.99, 1.13)
  box(mouse, 0xb6a888, 0, 0.13, 0, 0.5, 0.204, 0.72, 0.09)
  box(mouse, ivory, 0, 0.17, 0, 0.516, 0.253, 0.729, 0.126)
  box(mouse, 0x938a71, 0, 0.293, -0.174, 0.012, 0.01, 0.175)
  box(mouse, clay, 0, 0.293, -0.13, 0.07, 0.047, 0.109, 0.022)
  wire(machine, 0x6e6757, 0.026, [
    [1.76, 0.14, 1.42],
    [1.86, 0.065, 0.78],
    [2.34, 0.048, 0.52],
    [2.45, 0.045, -0.23],
    [2, 0.046, -0.63],
    [1.05, 0.1, -0.45],
  ])
  wire(machine, 0x685f50, 0.028, [
    [-1.26, 0.13, 1.73],
    [-1.48, 0.085, 1.34],
    [-0.81, 0.13, 0.6],
  ])
  const mug = moving(deck, -1.96, 0, 1.14)
  cup(mug, 0, 0, 0)
  batch(keyboard)
  batch(mouse)
  batch(machine)
  const room = group(island)
  const roomLight = place(island, new T.PointLight(0xffac4b, 0, 5, 2), 1.03, 2.87, -1.17)
  // Articulated table light
  const lamp = moving(island, 1.283, 1.676, -1.35)
  shade(lamp, 0, 0, 0, 1, 0.92)
  cylinder(lamp, clay, 0, 0.059, 0, 0.284, 0.112, 0.337)
  wire(lamp, ink, 0.039, [
    [0, 0.11, 0],
    [0.138, 1.11, 0],
    [0.151, 1.157, 0],
    [-0.429, 1.744, 0],
  ])
  orb(lamp, clay, 0.144, 1.132, 0, 0.086)
  const dome = moving(lamp, -0.524, 1.591, 0)
  dome.rotation.z = -0.537
  cylinder(dome, clay, 0, 0, 0, 0.106, 0.34, 0.352)
  orb(dome, clay, 0, 0.131, 0, 0.143)
  cylinder(dome, 0xffc766, 0, -0.166, 0, 0.317, 0.015)
  const bulb = new T.MeshBasicMaterial({ color: 0xfff1bb })
  orb(dome, bulb, 0, -0.183, 0, 0.122)
  let lit = false
  function lighting(dark) {
    if (lit === dark) return
    lit = dark
    roomLight.intensity = dark ? 4.5 : 0

    if (miniature) {
      // The miniature shares daylight with the stage. Keep its lamp local to the desk.
      roomLight.intensity *= 0.14 ** 2
      roomLight.distance = 1.6
      return
    }
    sky.color.set(lit ? 0x658bd5 : 0xfff9ee)
    sky.groundColor.set(lit ? 0xa56765 : 0xf7d5bc)
    sun.color.set(lit ? 0xffaf70 : 0xfff0d4)
    sun.intensity = lit ? 1.05 : 2.25
    fill.color.set(lit ? 0x557ae0 : 0xe8f6ff)
  }
  const closeup = { x: -0.68, y: 2.55, z: -0.84, angle: 0.46, pitch: 0.348, size: 3.19 }

  const render = (w, h, position = closeup) => draw(w, h, position)
  if (coverOnly) {
    sun.target = deck
    lamp.visible = false
    // Export the lamp separately so it can be operated without loading WebGL on the home page.
    function renderPart(lampOnly, dark, pose) {
      if (pose) {
        // Pre-render the little gestures used before entering the room.
        if (lampOnly) {
          const tilt = pose.tilt
          // Keep the back of the shade anchored to the arm.
          dome.rotation.z = -0.537 + tilt
          dome.position.x = -0.524 + 0.17 * (Math.sin(dome.rotation.z) - Math.sin(-0.537))
          dome.position.y = 1.591 - 0.17 * (Math.cos(dome.rotation.z) - Math.cos(-0.537))
          roomLight.position.x = 1.03 + tilt * 0.46
        } else {
          display.material.map.dispose()
          display.material.dispose()
          display.material = monitorPicture(pose)
        }
      }
      lighting(dark)
      deck.visible = !lampOnly
      lamp.visible = lampOnly
      renderer.shadowMap.needsUpdate = true
      if (!lampOnly) return render(1560, 1200)
      // Same pixel density as the cover, cropped to x=76..112%, y=12..88%.
      const right = 0.44 * 1.3 * closeup.size
      render(562, 912, {
        ...closeup,
        x: closeup.x + right * Math.cos(closeup.angle),
        z: closeup.z - right * Math.sin(closeup.angle),
        size: closeup.size * 0.76,
      })
    }
    return { render, renderPart, renderer }
  }
  // Two walls open towards the camera. All signs and patterns are local canvas textures.
  const walnut = 0x834629,
    pine = 0xdb9051,
    butter = 0xffba35,
    forest = 0x245c4f,
    sea = 0x4b9990
  function poster(w, h, draw) {
    return artwork(w, h, draw)
  }
  buildHouseShell({ room, box, wood })
  // Recessed window
  box(room, walnut, -1.67, 3.41, -3.2, 3.96, 2.75, 0.21, 0.05)
  const windowPane = print(room, ivory, -1.67, 3.41, -3.08, 3.76, 2.58)
  for (const x of [-3.58, -1.67, 0.24]) box(room, cream, x, 3.41, -3.04, 0.085, 2.69, 0.12, 0.018)
  for (const y of [2.1, 4, 4.72]) box(room, cream, -1.67, y, -3.04, 3.92, 0.085, 0.12, 0.016)
  box(room, wood, -1.67, 2.08, -2.99, 4.2, 0.13, 0.51, 0.033)
  const outside = buildWindow({ artwork, windowPane })
  // Low bookcase, wall shelves, and vinyl sleeves
  function book(p, x, y, z, h, c, w = 0.14, d = 0.42) {
    box(p, c, x, y + h / 2, z, w, h, d, 0.018)
    for (const offset of [0.07, 0.12, h - 0.11])
      box(p, cream, x, y + offset, z + d / 2, w * 0.8, 0.018, 0.011)
  }
  const books = [0x397c71, 0xf0a42d, 0xfcdb95, 0xbc4430, 0x3c4e5f, 0xf28762, 0x5c9f9b]
  function stack(p, x, y, z, n) {
    for (let i = 0; i < n; i++)
      book(p, x + i * 0.162, y, z, 0.47 + 0.27 * (Math.sin(i * 46) * 0.5 + 0.5), books[(i + 3) % 7], 0.16)
  }
  function plant(p, x, y, z, s) {
    const pot = moving(p, x, y, z)
    pot.scale.setScalar(s)
    shade(pot, 0, 0, 0, 1.2, 1.2)
    cylinder(pot, 0xd65e37, 0, 0.285, 0, 0.406, 0.57, 0.322)
    cylinder(pot, 0xf58149, 0, 0.56, 0, 0.446, 0.14)
    cylinder(pot, 0x64391f, 0, 0.638, 0, 0.383, 0.018)
    for (let i = 0; i < 11; i++) {
      const stem = group(pot, 0, 0.64, 0)
      stem.rotation.y = i * 2.4
      stem.rotation.z = 0.3 + i * 0.093
      const len = 0.65 - i * 0.031
      orb(stem, [0x397445, 0x579045, 0x82ad38, 0x216244][i % 4], 0, len, 0, 0.18, len, 0.077).rotation.y =
        0.63
    }
    return pot
  }
  const shelf = group(room, 2.79, 0, -2.33)
  shade(shelf, 0, 0, 0.13, 4.5, 2.6)
  for (const x of [-1, 1])
    for (const z of [-0.44, 0.44]) cylinder(shelf, walnut, x, 0.13, z, 0.09, 0.24, 0.075)
  box(shelf, wood, 0, 0.83, 0, 2.58, 1.28, 1.26, 0.046)
  box(shelf, walnut, 0, 0.827, 0.639, 2.42, 1.078, 0.04)
  for (const y of [0.31, 0.83, 1.37]) box(shelf, pine, 0, y, 0.68, 2.52, 0.092, 0.17, 0.01)
  box(shelf, wood, 0, 0.83, 0.68, 0.09, 1.12, 0.17)
  stack(shelf, -1.08, 0.365, 0.62, 6)
  for (let i = 0; i < 2; i++) {
    box(shelf, 0xd78648, 0.61, 0.58 + i * 0.52, 0.701, 1.105, 0.407, 0.139, 0.03)
    box(shelf, walnut, 0.61, 0.62 + i * 0.52, 0.801, 0.26, 0.066, 0.07, 0.029)
  }
  // Compact stereo, dials, speaker grilles
  function speaker(p, x, y, z, s) {
    const a = group(p, x, y, z)
    a.scale.setScalar(s)
    box(a, walnut, 0, 0.5, 0, 0.58, 1, 0.51, 0.046)
    box(a, ink, 0, 0.5, 0.254, 0.515, 0.94, 0.024, 0.01)
    for (const [r, h] of [
      [0.095, 0.8],
      [0.214, 0.372],
    ]) {
      cylinder(a, 0x51504a, 0, h, 0.279, r, 0.047).rotation.x = Math.PI / 2
      ring(a, 0x141f22, 0, h, 0.311, r * 0.8, 0.031)
      orb(a, 0x263437, 0, h, 0.314, r * 0.51, r * 0.51, 0.04)
    }
  }
  function vinyl(p, x, y, z, r) {
    const record = moving(p, x, y, z)
    cylinder(record, ink, 0, 0, 0, r, 0.04)
    ring(record, 0x515452, 0, 0.021, 0, r * 0.86, 0.005).rotation.x = Math.PI / 2
    cylinder(record, clay, 0, 0.023, 0, r * 0.32, 0.02)
    cylinder(record, ivory, 0, 0.039, 0, 0.034, 0.036)
    for (const r of [0.208, 0.278, 0.327, 0.426])
      ring(record, 0x3c4240, 0, 0.021, 0, r, 0.003).rotation.x = Math.PI / 2
    box(record, cream, 0.067, 0.037, 0, 0.054, 0.01, 0.098)
    for (let i = 0; i < 6; i++) {
      const highlight = group(record)
      highlight.rotation.y = i * 0.16
      box(highlight, 0x555954, 0, 0.024, 0.289, 0.011, 0.005, 0.187)
    }
    return record
  }
  speaker(shelf, 0.918, 1.48, 0, 0.95)
  box(shelf, 0xb35030, -0.415, 1.545, 0, 1.39, 0.15, 1.04, 0.042)
  box(shelf, cream, -0.415, 1.648, 0, 1.36, 0.087, 1.03, 0.036)
  const disc = vinyl(shelf, -0.531, 1.712, -0.025, 0.456)
  const arm = moving(shelf, 0.1, 1.7, -0.33)
  wire(arm, ink, 0.027, [
    [0, 0, 0],
    [0, 0.102, 0],
    [-0.07, 0.12, 0.48],
    [-0.27, 0.05, 0.55],
  ])
  box(arm, clay, -0.27, 0.061, 0.55, 0.128, 0.064, 0.081, 0.02)
  box(room, pine, 2.15, 3.77, -2.961, 2.98, 0.119, 0.501, 0.02)
  stack(room, 1.035, 3.84, -2.921, 5)
  const topPlant = plant(room, 3.33, 3.839, -2.934, 0.612)
  // Framed print
  function printArt(p, x, y, z, w, h, title, sky, num) {
    box(p, walnut, x, y, z, w, h, 0.091, 0.03)
    box(p, ivory, x, y, z + 0.05, w - 0.09, h - 0.09, 0.048)
    print(
      p,
      poster(440, 540, (c, w, h) => {
        c.fillStyle = sky
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#fff0c1'
        c.beginPath()
        c.arc(298, 247, 97, 0, Math.PI * 2)
        c.fill()
        ;['#854639', '#283f38', '#57907b', '#213737'].forEach((tone, i) => {
          c.fillStyle = tone
          c.beginPath()
          c.moveTo(0, h)
          for (let x = 0; x <= w; x++) c.lineTo(x, 300 + i * 60 + Math.cos(x * 0.009 + i * 2) * 62)
          c.lineTo(w, h)
          c.fill()
        })
        c.fillStyle = '#fff4d7'
        c.font = 'bold 65px sans-serif'
        c.fillText(title, 22, 79)
        c.font = 'bold 25px monospace'
        c.fillText('NEMOTEA   /   0' + num, 25, 120)
      }),
      x,
      y,
      z + 0.077,
      w * 0.79,
      h * 0.81,
    )
  }
  const wallArt = moving(room, 2.813, 2.89, -3.178)
  const prints = [
    ['SENCHA', '#ee6438'],
    ['GYOKURO', '#228578'],
    ['HOJICHA', '#915335'],
  ].map(([name, sky], i) => {
    const frame = moving(wallArt)
    printArt(frame, 0, 0, 0, 1.06, 1.29, name, sky, i + 1)
    return frame
  })
  // The left wall has its own local frame facing into the room.
  const left = group(room, -4, 0, 0)
  left.rotation.y = Math.PI / 2
  box(left, wood, 0.77, 3.35, 0, 2.52, 1.77, 0.079, 0.032)
  box(left, 0xcb9363, 0.77, 3.35, 0.055, 2.41, 1.67, 0.047)
  const photo = poster(320, 320, (c, w, h) => {
    c.fillStyle = '#f8f3db'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#679988'
    c.fillRect(17, 17, 286, 252)
    c.fillStyle = '#ffecaf'
    c.beginPath()
    c.arc(114, 101, 45, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#1e4c42'
    c.beginPath()
    c.moveTo(17, 269)
    c.lineTo(205, 96)
    c.lineTo(303, 201)
    c.lineTo(303, 269)
    c.fill()
  })
  for (const [x, y, r] of [
    [0.11, 3.69, 0.13],
    [1.3, 3.26, -0.16],
    [0.444, 2.966, 0.045],
  ]) {
    print(left, photo, x, y, 0.09, 0.679, 0.677).rotation.z = r
    orb(left, clay, x, y + 0.26, 0.122, 0.049)
  }
  const clock = moving(left, -1.604, 3.966, 0.024)
  cylinder(clock, wood, 0, 0, 0, 0.589, 0.141).rotation.x = Math.PI / 2
  cylinder(clock, ivory, 0, 0, 0.086, 0.517, 0.041).rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i++) {
    const a = group(clock)
    a.rotation.z = (Math.PI / 6) * i
    box(a, ink, 0, 0.43, 0.119, 0.022, 0.071, 0.019)
  }
  orb(clock, clay, 0, 0, 0.163, 0.05)
  // Workbench
  shade(room, -0.648, 0, -1.04, 7, 4)
  box(room, wood, -0.65, 1.506, -1.164, 4.89, 0.184, 3.005, 0.057)
  box(room, 0xe2a262, -0.65, 1.604, -1.164, 4.957, 0.119, 3.041, 0.036)
  for (const x of [-2.715, 1.433])
    for (const z of [-2.31, 0.02]) box(room, wood, x, 0.759, z, 0.174, 1.461, 0.174, 0.032)
  const drawer = moving(room, -2.265, 1.199, -0.24)
  box(drawer, wood, 0, -0.21, 0, 1.22, 0.06, 1)
  for (const side of [-1, 1]) box(drawer, wood, 0.575 * side, 0, 0, 0.062, 0.45, 1, 0.012)
  box(drawer, pine, 0, 0, 0.46, 1.27, 0.49, 0.103, 0.027)
  box(drawer, walnut, 0, 0, 0.54, 0.329, 0.077, 0.076, 0.02)
  // A pair of stompboxes tucked in the drawer.
  for (const side of [-1, 1]) {
    const pedal = group(drawer, side * 0.26, -0.07, 0.017)
    pedal.rotation.y = side * 0.093
    box(pedal, side === 1 ? butter : sea, 0, 0, 0, 0.383, 0.2, 0.59, 0.038)
    for (const x of [-0.107, 0, 0.107]) cylinder(pedal, ink, x, 0.129, -0.16, 0.041, 0.07)
    cylinder(pedal, ivory, 0, 0.13, 0.146, 0.054, 0.072)
    cylinder(pedal, clay, 0, 0.11, -0.003, 0.021, 0.024)
  }
  for (const x of [-2.72, 1.41]) box(room, wood, x, 0.361, -1.125, 0.122, 0.153, 2.379, 0.024)
  const deskPlant = plant(room, -2.522, 1.671, -1.861, 0.821)
  speaker(room, 0.679, 1.672, -2.05, 0.82)
  const stool = moving(room, -0.77, 0.045, 1.591)
  shade(stool, 0, 0, 0, 2.044, 1.91)
  for (let i = 0; i < 4; i++) {
    const leg = group(stool)
    leg.rotation.y = (i * Math.PI) / 2 + 0.69
    cylinder(leg, wood, 0.39, 0.485, 0, 0.079, 0.976, 0.065).rotation.z = 0.195
  }
  ring(stool, wood, 0, 0.359, 0, 0.423, 0.032).rotation.x = Math.PI / 2
  cylinder(stool, walnut, 0, 0.95, 0, 0.555, 0.133)
  cylinder(stool, clay, 0, 1.061, 0, 0.564, 0.169, 0.599)
  orb(stool, 0xfe6731, 0, 1.132, 0, 0.568, 0.089, 0.568)
  ring(stool, 0xf99957, 0, 1.094, 0, 0.571, 0.014).rotation.x = Math.PI / 2
  const floorPlant = plant(room, -3.35, 0.023, 2.64, 1.07)
  const bass = moving(room, -3.31, 0.055, 0.88)
  bass.rotation.order = 'YXZ'
  bass.rotation.set(-0.168, 0.97, -0.09)
  const instrument = group(bass)
  instrument.scale.setScalar(0.00355)
  buildWoodline(T, instrument, { group, mesh, box, orb, cylinder, artwork, print, batch })
  shade(room, -3.31, 0.01, 0.88, 1.58, 1.11)
  // A second transform of the same meshes lets the visitor examine both sides.
  const showcase = group(scene)
  const study = instrument.clone()
  study.position.y = -1.775
  showcase.add(study)
  showcase.visible = false
  const stand = group(room, -3.31, 0.06, 0.88)
  stand.rotation.y = 0.97
  wire(stand, ink, 0.029, [
    [-0.4, 0, 0.17],
    [0, 0.08, -0.22],
    [0.4, 0, 0.17],
  ])
  for (const side of [-1, 1])
    wire(stand, ink, 0.027, [
      [0, 0.07, -0.22],
      [side * 0.22, 0.06, -0.04],
      [side * 0.24, 0.045, 0.166],
      [side * 0.24, 0.159, 0.192],
    ])
  // Tea chest in the foreground
  const chest = group(room, 2.716, 0, 1.466)
  chest.rotation.y = -0.17
  shade(chest, 0, 0, 0, 3, 2.83)
  box(chest, 0x99542c, 0, 0.498, 0, 1.567, 0.946, 1.345, 0.084)
  for (const y of [0.147, 0.786]) box(chest, 0xd28846, 0, y, 0, 1.59, 0.132, 1.367, 0.036)
  box(chest, pine, 0, 1.014, 0, 1.651, 0.15, 1.443, 0.038)
  box(chest, cream, 0, 0.46, 0.677, 0.861, 0.371, 0.014)
  print(
    chest,
    poster(360, 160, (c) => {
      c.fillStyle = '#313a2c'
      c.textAlign = 'center'
      c.font = 'bold 78px sans-serif'
      c.fillText('新 茶', 180, 89)
      c.font = 'bold 23px monospace'
      c.fillText('N E M O T E A', 180, 133)
    }),
    0,
    0.46,
    0.689,
    0.85,
    0.35,
  )
  for (const [x, z, h, color] of [
    [0.46, -0.31, 0.644, teal],
    [0.513, 0.235, 0.409, clay],
  ]) {
    cylinder(chest, color, x, 1.09 + h / 2, z, 0.188, h)
    cylinder(chest, butter, x, 1.09 + h, z, 0.194, 0.073)
    box(chest, cream, x, 1.09 + h / 2, z + 0.18, 0.137, h * 0.55, 0.01)
  }
  const props = buildRoomProps({
    renderer,
    room,
    articulated,
    moving,
    group,
    mesh,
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
    clay,
    teal,
    wood,
    T,
  })
  // Large teacup, with a tiny visitor just visible over the rim.
  const bath = moving(chest, -0.234, 1.09, 0.077)
  shade(bath, 0, 0, 0, 1.44, 1.34)
  cylinder(bath, forest, 0, 0.077, 0, 0.296, 0.15, 0.252)
  cylinder(bath, sea, 0, 0.341, 0, 0.495, 0.506, 0.272)
  ring(bath, cream, 0, 0.595, 0, 0.477, 0.032).rotation.x = Math.PI / 2
  cylinder(bath, 0xacc344, 0, 0.588, 0, 0.46, 0.019)
  for (let i = 0; i < 14; i++) {
    const a = group(bath)
    a.rotation.y = (Math.PI / 7) * i
    orb(a, 0xdfe2ab, 0, 0.349, 0.389, 0.062, 0.121, 0.016).rotation.x = 0.395
  }
  // Soft contact shadows for the wall edges and furniture
  shade(room, 7, 0.006, -3.12, 22.1, 1.22)
  shade(room, -3.95, 0.006, 2.12, 1.22, 10.9)
  print(room, soft, 2.1, 3.67, -3.223, 4.37, 0.537)
  print(room, soft, -1.68, 2, -3.223, 5.65, 0.381)
  print(room, soft, 2.7, 0.85, -3.22, 4.35, 2.6)
  print(room, soft, -3.98, 2.53, -3.215, 0.61, 5.05)
  const blooms = [floorPlant, deskPlant, topPlant].map((plant, i) => {
    const crown = moving(plant, 0, 1.58, 0)
    for (let j = 0; j < 3; j++) {
      const flower = group(crown, (j - 1) * 0.33, j === 1 ? 0.41 : 0.19, 0.14)
      flower.rotation.x = -0.48
      flower.rotation.y = 0.37 * j
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3
        orb(
          flower,
          i === 1 ? butter : ivory,
          Math.cos(a) * 0.125,
          Math.sin(a) * 0.125,
          0,
          0.096,
          0.096,
          0.047,
        )
      }
      orb(flower, i === 1 ? clay : butter, 0, 0, 0.045, 0.087)
    }
    return crown
  })
  // A crayon portrait pinned above the little writing table.
  const picture = poster(410, 310, (c) => {
    c.fillStyle = '#fff8e3'
    c.fillRect(0, 0, 410, 310)
    c.lineCap = 'round'
    c.lineWidth = 7
    for (let i = 0; i < 4; i++) {
      const x = 67 + i * 94,
        y = [87, 97, 147, 172][i]
      c.strokeStyle = ['#336966', '#db6233', '#efae20', '#3783ab'][i]
      c.beginPath()
      c.arc(x, y, 33, 0, Math.PI * 2)
      c.moveTo(x, y + 34)
      c.lineTo(x, 242)
      c.lineTo(x - 21, 272)
      c.moveTo(x, 242)
      c.lineTo(x + 21, 269)
      c.moveTo(x - 42, y + 38)
      c.lineTo(x, y + 51)
      c.lineTo(x + 41, y + 37)
      c.stroke()
      c.fillStyle = '#55392e'
      for (const dx of [-12, 10]) c.fillRect(x + dx, y - 7, 6, 10)
      c.beginPath()
      c.arc(x, y + 5, 11, 0.28, 2.9)
      c.stroke()
    }
  })
  print(room, picture, 5.27, 3.58, -3.193, 1.37, 1.05).rotation.z = -0.08
  box(room, clay, 5.28, 4.08, -3.18, 0.39, 0.135, 0.012).rotation.z = 0.12
  plant(room, 5.46, 0.014, -2.38, 1.15)
  const kit = {
    T,
    scene,
    room,
    moving,
    group,
    mesh,
    box,
    orb,
    cylinder,
    ring,
    wire,
    artwork,
    print,
    shade,
    sprout,
    cup,
    ink,
    cream,
    ivory,
    clay,
    teal,
    wood,
    articulated,
    batch,
  }
  const atelier = buildAtelier(kit)
  const living = buildLivingRoom({ ...kit, plant }, atelier)
  const fiat = buildFiat(kit)
  const family = buildFamily({ ...kit, fiat })
  batch(room)
  for (const pivot of articulated) if (pivot !== machine && pivot !== bass) batch(pivot)
  for (const person of Object.values(family.people)) person.traverse((m) => (m.castShadow = false))
  fiat.car.traverse((m) => (m.castShadow = false))
  const magic = buildRoomMagic(kit)
  let secrets,
    activeArea = '',
    visibility = {},
    shadowArea = ''
  const locations = { treasure: 'basement', sign: 'backstage', boards: 'backstage', worker: 'backstage' }
  function enabled(id) {
    if ((locations[id] || '') !== activeArea) return false
    return visibility[id] ?? true
  }
  // The dial keeps Japan time, even when the room is in night mode.
  // In the second computer, the same dial also appears in the window above the desk.
  const dial = clock.clone()
  room.add(dial)
  dial.position.set(-2.01, 3.32, -2.88)
  dial.rotation.y = -0.13
  dial.scale.setScalar(0.79)
  dial.visible = false
  const hours = group(clock),
    minutes = group(clock)
  box(hours, ink, 0, 0.115, 0.135, 0.047, 0.269, 0.023, 0.01)
  box(minutes, ink, 0, 0.159, 0.146, 0.033, 0.36, 0.017, 0.008)
  const fastHands = [hours.clone(), minutes.clone()]
  dial.add(...fastHands)
  const vapor = group(mug, 0, 0.7, 0)
  const wisps = [-1, 1].map((side) => {
    const mist = new T.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, depthWrite: false })
    return wire(vapor, mist, 0.017, [
      [0, 0, 0],
      [0.05 * side, 0.15, 0.01],
      [-0.032 * side, 0.31, 0.02],
      [0, 0.456, 0],
    ])
  })
  const duck = group(island, 2.443, 1.687, 1.504)
  const body = group(duck)
  orb(body, ivory, 0, 0.224, 0, 0.441, 0.294, 0.48)
  orb(body, ivory, 0, 0.637, 0.153, 0.36, 0.36, 0.346)
  orb(body, 0xff8c10, 0, 0.579, 0.486, 0.179, 0.066, 0.139)
  for (const s of [-1, 1]) {
    orb(body, ink, 0.164 * s, 0.675, 0.451, 0.034, 0.045, 0.029)
    orb(body, 0xffab74, 0.219 * s, 0.599, 0.418, 0.054, 0.029, 0.023)
    orb(body, cream, 0.395 * s, 0.24, -0.058, 0.111, 0.161, 0.275)
  }
  sprout(body, 0, 0.978, 0.14, 0.383)
  batch(body)
  const sparkles = group(island)
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4
    const dot = group(sparkles, 2.44 + 1.28 * Math.cos(a), 2 + Math.sin(i * 23), 1.5 + Math.sin(a))
    for (const r of [0, Math.PI / 2]) orb(dot, bulb, 0, 0, 0, 0.024, 0.13, 0.024).rotation.z = r
    dot.rotation.y = a
  }
  // Keep painted contact shadows on touch screens without sampling the room-wide shadow map.
  const useShadows = !matchMedia('(pointer: coarse) and (hover: none)').matches
  renderer.shadowMap.enabled = useShadows
  function update({ reveal, egg, time, dark, inspect, hover, states = {}, motion = true, dt = 0.1 }) {
    if (showcase.visible !== !!inspect) renderer.shadowMap.needsUpdate = true
    renderer.shadowMap.enabled = useShadows && !inspect
    showcase.visible = !!inspect
    const { world = {}, depth = 0, area = '', passage = 0 } = states
    const descent = area === 'basement' ? passage : 0
    const behind = area === 'backstage' ? passage : 0
    activeArea = passage > 0.98 ? area : ''
    island.position.set(-18 * behind, 14.3 * descent, 0)
    island.rotation.y = -Math.PI * behind
    island.visible = !inspect && passage < 0.999
    deck.visible = !inspect
    lamp.visible = !inspect && depth < 6
    lamp.scale.setScalar(states.inScreen ? Math.max(0.001, reveal) : 1)
    if (area && !secrets) {
      secrets = buildSecrets(kit)
      for (const drawer of secrets.drawers) {
        const id = 'drawer-' + drawer.name
        locations[id] = 'basement'
        drawer.hit = zone(id, drawer.tray.position.x, drawer.tray.position.y + 0.45, -1.71, 0.86, 0.98, 0.32)
      }
    }
    const key = [
      passage === 1 ? area : passage ? 'moving' : '',
      states.treasure,
      area === 'basement' ? world.drawers?.join() : '',
      !!states.inScreen,
      depth,
      states.rug,
      states.entry?.trip,
      states.keyShown,
      world.key,
    ].join('/')
    if (key !== shadowArea) {
      shadowArea = key
      renderer.shadowMap.needsUpdate = true
    }
    if (secrets) {
      const { basement, backstage } = secrets
      basement.visible = !inspect && descent > 0
      backstage.visible = !inspect && behind > 0
      basement.position.y = (descent - 1) * 14.3
      backstage.position.x = (1 - behind) * 18
      backstage.rotation.y = Math.PI * (1 - behind)
      if (passage) secrets.update({ time, dt, motion, hover, states })
      if (basement.visible) {
        for (const { hit, pull } of secrets.drawers) {
          hit.position.z = -1.71 + pull / 2
          hit.scale.z = 0.32 + pull
          hit.updateMatrixWorld()
        }
      }
    }
    if (!island.visible && !inspect) {
      lighting(false)
      return
    }
    if (inspect) {
      room.visible = duck.visible = sparkles.visible = false
      lighting(false)
      showcase.rotation.set(inspect.pitch, inspect.angle, inspect.portrait ? 0 : -Math.PI / 2, 'YXZ')
      return
    }
    room.visible = reveal > 0 && depth < 6
    room.position.y = -6 * (1 - reveal) ** 3
    room.scale.setScalar(0.82 + 0.18 * reveal)
    lighting(dark)
    outside({ time, motion, dark, weather: states.weather, photo: world.view, dot: !!world.lost })
    windowPane.rotation.z = depth >= 3 ? Math.PI : 0

    const moment = { time, dt, motion, hover, states, dark }
    family.update(moment)
    atelier.update(moment)
    living.update(moment)
    family.people.owner.visible = !(states.focus === 'computer' && states.near > 0.35)
    magic.update({ time, dt, motion, hover, states, egg })
    if (states.rug) {
      rugZone.position.set(0.32, 0.29, 1.94)
      rugZone.scale.set(0.66, 0.49, 0.55)
    } else {
      rugZone.position.set(1.46, 0.19, 2.66)
      rugZone.scale.set(1.07, 0.46, 0.86)
    }
    rugZone.updateMatrixWorld()
    visibility = {
      hatch: !!states.rug,
      ball: !!world.lost && !states.caught,
      key: magic.key.visible,
      postcard: !!world.photo && !states.flying,
      paper: !!world.paper && !world.photo && !states.flying,
    }
    for (const [id, node] of [
      ...Object.entries(family.people),
      ['fiat', fiat.car],
      ['ball', magic.ball],
      ['key', magic.key],
    ]) {
      tracked[id].position.copy(node.position)
      if (id === 'baby') tracked[id].position.y += 0.41
      if (id === 'toddler') tracked[id].position.y += 0.66
      if (id === 'owner' || id === 'wife') tracked[id].position.y += 1.08
      if (id === 'fiat') {
        tracked.fiat.position.y = 0.43
        tracked.fiat.rotation.y = node.rotation.y
      }
      tracked[id].updateMatrixWorld()
    }
    const japanMinutes = Math.floor(Date.now() / 60000) + 9 * 60
    minutes.rotation.z = (-Math.PI * 2 * (japanMinutes % 60)) / 60
    hours.rotation.z = (-Math.PI * 2 * (japanMinutes % 720)) / 720
    if (depth >= 2) minutes.rotation.z = time * 1.7
    dial.visible = depth === 2 && !!states.inScreen
    if (dial.visible) {
      fastHands[0].rotation.z = hours.rotation.z
      fastHands[1].rotation.z = minutes.rotation.z
    }
    wisps.forEach((line, i) => {
      const t = (0.18 + i * 0.47 + time * 0.48) % 1
      line.position.set(i * 0.16 - 0.08, t * 0.38, 0)
      line.material.opacity = 0.66 * Math.sin(t * Math.PI)
    })
    duck.visible = reveal > 0.99 && depth < 6
    duck.scale.setScalar(0.41 + egg * 0.82)
    duck.rotation.y = -0.22 + 0.15 * Math.sin(time * 1.7)
    duck.position.y = 1.635 + egg * 0.47 + egg * 0.1 * Math.sin(time * 2.9)
    duck.rotation.z = 0.08 * Math.cos(time * 2.2)
    sparkles.visible = duck.visible && egg > 0.2
    sparkles.children.forEach((dot, i) =>
      dot.scale.setScalar(0.05 + egg * (0.63 + 0.4 * Math.sin(time * 2 + i))),
    )
    react(hover, states, time, motion, dt)
    const floating = depth >= 4 || states.entry?.dream
    const lift = floating ? 0.53 + 0.2 * Math.sin(time * 1.6) : 0
    mug.position.y += lift
    stool.position.y = 0.045 + lift
    bass.position.y += lift
    chairZone.position.y = 0.77 + lift
    chairZone.updateMatrixWorld()
    duck.position.x = 2.443
    duck.position.z = 1.504
    if (depth === 5) {
      duck.position.set(stool.position.x, stool.position.y + 1.19, stool.position.z)
      duck.scale.setScalar(1.35)
      sparkles.visible = false
    }
    if (reveal < 1) room.userData.ready = false
    if (reveal === 1 && !room.userData.ready) {
      room.userData.ready = true
      renderer.shadowMap.needsUpdate = true
    }
  }
  function project(x, y, z) {
    return new T.Vector3(x, y, z).project(camera)
  }
  // Separate pick volumes from animations, so a rising or rocking prop can never
  // shake itself off the cursor. The closest intersected volume wins.
  const targets = {}
  const zones = []
  const cube = new T.BoxGeometry()
  function zone(id, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    const hit = new T.Mesh(cube)
    hit.position.set(x, y, z)
    hit.scale.set(w, h, d)
    hit.rotation.set(rx, ry, rz, 'YXZ')
    hit.updateMatrixWorld()
    hit.name = id
    zones.push(hit)
    if (id) targets[id] ??= hit.position
    return hit
  }
  zone('computer', -0.66, 2.65, -1.24, 1.77, 1.99, 1.5)
  zone('computer', -0.65, 1.81, 0.02, 1.95, 0.32, 0.74)
  zone('computer', 0.58, 1.82, -0.13, 0.44, 0.29, 0.55)
  zone('light', 0.84, 3.28, -1.35, 0.75, 0.71, 0.75)
  zone('light', 1.32, 2.23, -1.35, 0.46, 1.34, 0.45)
  zone('light', 1.28, 1.76, -1.35, 0.73, 0.19, 0.71)
  zone('tea', 2.46, 1.62, 1.52, 1, 1.14, 1)
  zone('tea', 2.72, 0.87, 1.47, 1.62, 1.69, 1.4, -0.17)
  zone('radio', 2.34, 4.18, -2.91, 1.12, 0.72, 0.53, 0.06)
  const phone = props.phone
  zone('phone', phone.position.x, phone.position.y + 0.45, phone.position.z, 1.7, 0.99, 1.1, phone.rotation.y)
  zone('pedal', props.pedal.position.x, 0.27, props.pedal.position.z, 1.48, 0.46, 0.93, props.pedal.rotation.y)
  const birdZone = zone('tea', 2.44, 1.79, 1.53, 0.48, 0.47, 0.48)
  zone('bass', -3.39, 0.72, 0.77, 0.97, 1.42, 0.27, 0.97, -0.168, -0.09)
  zone('bass', -3.54, 2.32, 0.49, 0.31, 2.59, 0.34, 0.97, -0.168, -0.09)
  zone('disc', 2.4, 1.71, -2.33, 1.48, 0.43, 1.11)
  zone('disc', 3.71, 1.95, -2.33, 0.59, 1, 0.61)
  const drawerZone = zone('drawer', -2.26, 1.21, 0.16, 1.25, 0.46, 0.41)
  zone('clock', -3.94, 3.97, 1.6, 0.24, 1.24, 1.24)
  zone('art', 2.81, 2.89, -3.1, 1.11, 1.34, 0.25)
  zone('mug', -1.99, 1.94, -0.5, 0.61, 0.55, 0.6)
  const chairZone = zone('seat', -0.77, 0.77, 1.59, 1.18, 1.17, 1.16)
  zone('plant', -3.35, 0.9, 2.64, 1.38, 1.88, 1.22)
  zone('foliage', -2.52, 2.38, -1.86, 0.93, 1.48, 0.92)
  zone('succulent', 3.33, 4.4, -2.92, 0.77, 1.14, 0.68)
  zone('', -0.65, 1.53, -1.16, 4.94, 0.194, 3.01)
  for (const [id, bounds] of Object.entries({ ...atelier.zones, ...living.zones })) zone(id, ...bounds)
  const rugZone = zone('rug', 1.46, 0.19, 2.66, 1.07, 0.46, 0.86)
  zone('hatch', 1.195, 0.09, 2.41, 1.16, 0.38, 1.03)
  for (const name of ['paper', 'postcard']) zone(name, 5.18, 1.1, 1.5, 1.48, 0.26, 0.98)
  zone('pane', -1.67, 3.41, -3.1, 3.9, 2.61, 0.14)
  targets.pane = new T.Vector3(-2.37, 4.26, -3.1)
  zone('treasure', 0.36, 1.21, 0.96, 2.5, 2.42, 1.55, 0.24)
  zone('sign', 0, 3.86, -1.9, 5.9, 1.34, 0.25)
  zone('boards', 0, 2.36, -1.75, 5.3, 1.06, 0.32)
  zone('worker', 0.4, 1.23, 1.02, 1.75, 2.25, 1.68)
  const tracked = {
    owner: zone('owner', 0.48, 1.03, 0.98, 0.95, 2.06, 0.99),
    wife: zone('wife', 13.42, 1.07, 0.42, 0.93, 2.16, 0.97),
    toddler: zone('toddler', 7.52, 0.63, 2, 0.75, 1.29, 0.75),
    fiat: zone('fiat', 7.1, 0.43, 6.46, 1.09, 0.88, 1.72, Math.PI / 2),
    baby: zone('baby', 8.64, 0.41, 2.32, 0.91, 0.8, 0.72),
    ball: zone('ball', 0, 0, 0, 0.58, 0.58, 0.58),
    key: zone('key', 0, 0, 0, 0.62, 0.81, 0.4),
  }
  const ray = new T.Raycaster()
  function pick(x, y, pad) {
    function cast(dx, dy) {
      ray.setFromCamera(
        { x: (2 * (x + dx)) / canvas.clientWidth - 1, y: 1 - (2 * (y + dy)) / canvas.clientHeight },
        camera,
      )
      return ray.intersectObjects(zones, false).find((hit) => enabled(hit.object.name))?.object.name
    }
    return cast(0, 0) || cast(pad, 0) || cast(-pad, 0) || cast(0, pad) || cast(0, -pad)
  }
  const reactions = {
    computer: [machine, keyboard, mouse],
    radio: [props.radio],
    phone: [props.phone],
    pedal: [props.pedal],
    tea: [bath, duck],
    light: [lamp],
    bass: [bass],
    disc: [disc, arm],
    drawer: [drawer],
    art: [wallArt],
    clock: [clock],
    mug: [mug],
    seat: [stool],
    plant: [floorPlant],
    foliage: [deskPlant],
    succulent: [topPlant],
  }
  // Batch per articulated pivot, then isolate its materials from other props.
  const tints = {}
  for (const [id, parts] of Object.entries(reactions)) {
    const copies = new Map()
    for (const part of parts)
      part.traverse((m) => {
        if (!m.material?.emissive) return
        if (!copies.has(m.material)) copies.set(m.material, m.material.clone())
        m.material = copies.get(m.material)
      })
    tints[id] = [...copies.values()]
  }
  const over = {},
    on = {}
  let refreshShadow = 0
  let shadowPose = ''
  function react(hover, states, time, motion, dt) {
    const ease = motion ? 1 - Math.exp(-dt * 15) : 1
    for (const id in reactions) {
      over[id] = (over[id] || 0) * (1 - ease) + Number(hover === id) * ease
      on[id] = (on[id] || 0) * (1 - ease) + Number(!!states[id]) * ease
      for (const m of tints[id]) m.emissive.setRGB(0.16 * over[id], 0.095 * over[id], 0.028 * over[id])
    }
    props.update(over, states, time, motion)
    const pose = [
      states.radio,
      states.pedal,
      states.seat,
      states.drawer,
      states.plant,
      states.foliage,
      states.succulent,
      duck.scale.x > 0.7,
    ].join()
    if (pose !== shadowPose) {
      shadowPose = pose
      refreshShadow = motion ? 0.34 : 0.001
    }
    if (refreshShadow > 0) {
      refreshShadow -= dt
      if (refreshShadow <= 0) renderer.shadowMap.needsUpdate = true
    }
    const move = motion ? 1 : 0
    machine.position.y = 0.104 * over.computer * move
    machine.rotation.y = -0.052 * over.computer * move
    keyboard.rotation.x = 0.074 * over.computer * move
    display.material.color.setScalar(1 + over.computer * 0.62)
    dome.rotation.z = -0.537 + 0.28 * over.light * move
    bulb.color.set(over.light > 0.3 ? 0xffc138 : 0xfff1bb)
    duck.position.y += 0.204 * over.tea * move
    duck.rotation.y += 0.71 * over.tea * move
    birdZone.position.y = duck.position.y + 0.41 * duck.scale.x
    birdZone.scale.setScalar(0.93 * duck.scale.x)
    birdZone.updateMatrixWorld()
    bass.rotation.z = -0.09 + 0.103 * over.bass * move
    bass.position.y = 0.055 + 0.07 * over.bass * move
    bass.position.x = -3.31 + 0.13 * over.bass * move
    drawer.position.z = -0.24 + 0.826 * on.drawer + 0.132 * over.drawer * (1 - on.drawer) * move
    drawerZone.position.z = 0.16 + on.drawer * 0.48
    drawerZone.scale.z = 0.41 + on.drawer * 0.79
    drawerZone.updateMatrixWorld()
    stool.position.z = 1.591 - 0.945 * on.seat
    stool.position.x = -0.77 + 0.277 * on.seat
    stool.rotation.z = 0.097 * over.seat * move
    chairZone.position.z = stool.position.z
    chairZone.position.x = stool.position.x
    chairZone.updateMatrixWorld()
    clock.rotation.z = 0.102 * over.clock * move
    minutes.rotation.z += on.clock * Math.PI * 2
    prints.forEach((f, i) => (f.visible = i === ((states.art || 0) + Number(states.depth > 0)) % 3))
    wallArt.rotation.z = -0.083 * over.art * move + (states.depth ? Math.PI : 0)
    wallArt.position.z = -3.178 + 0.102 * over.art * move
    mug.position.y = 0.14 * over.mug * move
    mug.rotation.z = -0.092 * over.mug * move
    vapor.scale.setScalar(1 + on.mug * 1.5)
    disc.rotation.y -= dt * on.disc * 3.49 * move
    disc.position.y = 1.712 + 0.039 * over.disc * move * (1 - on.disc)
    arm.rotation.y = (1 - on.disc) * 0.48 - 0.12 * over.disc * move
    arm.position.y = 1.7 + 0.077 * over.disc * move
    ;[floorPlant, deskPlant, topPlant].forEach((pot, i) => {
      const id = ['plant', 'foliage', 'succulent'][i]
      pot.rotation.z = over[id] * move * (0.098 + 0.038 * Math.sin(time * 8))
      const size = states.world?.garden || states.entry?.garden ? 1 : on[id]
      blooms[i].visible = size > 0.015
      blooms[i].scale.setScalar(Math.max(0.01, size))
    })
  }

  return {
    render,
    update,
    project,
    closeup,
    renderer,
    pick,
    targets,
    enabled,
    drive: family.drive,
    visit: family.visit,
    controls: (name, page) => props.controls(name, camera, page),
    spot: props.spot,
  }
}

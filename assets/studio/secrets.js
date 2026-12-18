// The trapdoor and the back of the page use the same wooden stage as the studio.
function buildSecrets({
  T,
  scene,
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
  batch,
}) {
  const basement = group(scene),
    backstage = group(scene)
  const half = Math.PI / 2,
    oak = 0xca8950,
    walnut = 0x62331e,
    gold = 0xffb934,
    bronze = 0xa95d21
  const bulb = new T.MeshBasicMaterial({ color: 0xffeda3 })
  const brass = new T.MeshStandardMaterial({ color: gold, metalness: 0.23, roughness: 0.37 })

  // Sandwiched floorboards, with enough thickness to see the edge during the descent.
  function platform(root, colors) {
    box(root, walnut, 0, -0.24, 0, 8.55, 0.36, 6.63, 0.055)
    for (let i = 0; i < 11; i++)
      box(root, colors[i % colors.length], 0, -0.075, (i - 5) * 0.6, 8.58, 0.15, 0.598, 0.018)
    for (const side of [-1, 1]) {
      box(root, wood, side * 4.26, -0.26, 0, 0.08, 0.16, 6.63, 0.019)
      box(root, wood, 0, -0.26, side * 3.3, 8.53, 0.16, 0.08, 0.019)
    }
  }
  function light(root, x, y, z, power, distance) {
    const lamp = new T.PointLight(0xffaf43, power, distance)
    lamp.position.set(x, y, z)
    root.add(lamp)
    return lamp
  }
  function ladder(root, x, z, length, width, steps) {
    const frame = group(root, x, 0, z)
    frame.rotation.x = -0.24
    for (const sign of [-1, 1]) {
      box(frame, oak, (sign * width) / 2, length / 2, 0, 0.134, length, 0.19, 0.025)
      for (const y of [0.12, length - 0.12])
        box(frame, ink, (sign * width) / 2, y, 0, 0.146, 0.17, 0.2, 0.019)
    }
    for (let i = 1; i <= steps; i++) {
      const y = (length * i) / (steps + 1)
      cylinder(frame, wood, 0, y, 0, 0.074, width, 0.074, 14).rotation.z = half
      for (const s of [-1, 1])
        cylinder(frame, bronze, (s * width) / 2, y, 0.1, 0.038, 0.024, 0.038, 8).rotation.x = half
    }
    shade(root, x, 0, z, width * 2, 0.9)
  }

  const cellar = group(basement)
  platform(cellar, [0x8a4e35, 0x81472d, 0x774432, 0x8b5034])
  function wall(x, z, w, h, angle) {
    const p = group(cellar, x, 0, z)
    p.rotation.y = angle
    box(p, 0x543b34, 0, h / 2, 0, w, h, 0.17)
    const colors = [0x94503b, 0x87402e, 0x884635, 0x994832, 0x783d2e]
    for (let i = 0; i < h / 0.39 - 0.4; i++) {
      for (let j = 0; j < w; j++) {
        const left = Math.max(0, j - (i % 2) * 0.5),
          right = Math.min(w, j + 1 - (i % 2) * 0.5)
        box(
          p,
          colors[(i * 3 + j * 7 + i * j) % colors.length],
          (left + right - w) / 2,
          i * 0.39 + 0.188,
          0.065,
          right - left - 0.018,
          0.371,
          0.115,
          0.018,
        )
      }
    }
    for (const side of [-1, 1]) box(p, walnut, side * (w / 2 - 0.15), h / 2, 0.12, 0.27, h, 0.33, 0.03)
    for (const y of [0.16, h - 0.1]) box(p, walnut, 0, y, 0.14, w, 0.25, 0.34, 0.025)
  }
  wall(0, -3.14, 8.48, 4.36, 0)
  wall(-4.08, 0.02, 6.45, 3.18, half)
  ladder(cellar, -2.7, -0.78, 5.45, 1.15, 11)

  // Copper heating pipes with an old gate valve.
  const pipes = group(cellar, 0, 0, -2.52)
  wire(pipes, bronze, 0.13, [
    [-3.91, 3.78, 0],
    [2.64, 3.78, 0],
    [3.17, 3.71, 0],
    [3.29, 2.8, 0],
    [3.29, 0, 0],
  ])
  for (const x of [-1.35, 1.44, 2.47]) {
    cylinder(pipes, oak, x, 3.78, 0, 0.17, 0.14).rotation.z = half
    box(pipes, ink, x, 3.78, -0.21, 0.11, 0.32, 0.42, 0.02)
  }
  for (const y of [0.22, 1.72, 2.09, 2.74]) cylinder(pipes, oak, 3.29, y, 0, 0.17, 0.1)
  cylinder(pipes, ink, 3.29, 1.9, 0.17, 0.136, 0.5).rotation.x = half
  const valve = group(pipes, 3.29, 1.9, 0.4)
  ring(valve, clay, 0, 0, 0, 0.355, 0.056)
  for (const r of [0, Math.PI / 3, (2 * Math.PI) / 3])
    box(valve, clay, 0, 0, 0, 0.059, 0.684, 0.044, 0.018).rotation.z = r
  cylinder(valve, brass, 0, 0, 0.047, 0.094, 0.068, 0.094, 6).rotation.x = half

  // A single pendant over the chest. The cabled fixture is anchored at the wall beams.
  wire(cellar, ink, 0.027, [
    [-3.9, 3.13, 2.2],
    [-2.1, 3.74, 0.95],
    [-1.29, 4.4, -0.22],
    [1.85, 3.97, -1.72],
    [3.72, 4.31, -3.09],
  ])
  const lamp = group(cellar, -1.29, 3.85, -0.22)
  cylinder(lamp, ink, 0, 0.29, 0, 0.035, 0.59)
  cylinder(lamp, bronze, 0, 0.056, 0, 0.117, 0.28)
  cylinder(lamp, teal, 0, -0.12, 0, 0.18, 0.23, 0.497)
  cylinder(lamp, brass, 0, -0.24, 0, 0.506, 0.038)
  orb(lamp, bulb, 0, -0.31, 0, 0.167, 0.23, 0.167)
  light(lamp, 0, -0.63, 0.26, 9.6, 5.7)
  // Tea tins, records and parcels waiting on the shelves.
  const rack = group(cellar, 0.34, 0, -2.2)
  for (const x of [-1.89, 1.89])
    for (const z of [-0.43, 0.43]) box(rack, walnut, x, 1.68, z, 0.13, 3.36, 0.14, 0.023)
  for (const y of [0.21, 1.24, 2.16, 3.26]) box(rack, wood, 0, y, 0, 4, 0.115, 1.06, 0.018)
  for (let i = 0; i < 3; i++) {
    const bundle = group(rack, (i - 1) * 1.14, 1.3, 0.07)
    const h = [0.43, 0.64, 0.52][i]
    box(bundle, [0xbd7540, 0xc4955a, 0xa26943][i], 0, h / 2, 0, 1, h, 0.83, 0.018)
    box(bundle, ivory, -0.122, h * 0.57, 0.42, 0.44, 0.19, 0.014)
    box(bundle, cream, 0.25, h / 2, 0, 0.052, h + 0.012, 0.85)
    box(bundle, clay, -0.245, h * 0.57, 0.43, 0.09, 0.1, 0.01)
  }
  for (let i = 0; i < 6; i++) {
    const can = group(rack, (i - 2.5) * 0.566, 0.27, 0)
    const c = [teal, 0x934021, 0x426765][i % 3]
    cylinder(can, c, 0, 0.38, 0, 0.241, 0.76, 0.241, 18)
    for (const y of [0.056, 0.728]) cylinder(can, brass, 0, y, 0, 0.253, 0.086, 0.253, 18)
    box(can, cream, 0, 0.38, 0.239, 0.218, 0.37, 0.02, 0.014)
    box(can, clay, 0, 0.438, 0.253, 0.097, 0.118, 0.01)
    box(can, ink, 0, 0.277, 0.253, 0.114, 0.023, 0.01)
  }
  // Leave the four movable trays outside the static shelf batch.
  const drawers = ['Works', 'About', 'Podcast', 'Contact'].map((section, i) => {
    const tray = group(basement, 0.34 + (i - 1.5) * 0.875, 2.23, -2.2)
    box(tray, oak, 0, 0.44, 0.46, 0.835, 0.88, 0.118, 0.026)
    box(tray, wood, 0, 0.04, 0, 0.8, 0.08, 0.92)
    for (const s of [-1, 1]) box(tray, oak, 0.36 * s, 0.31, 0, 0.08, 0.5, 0.83)
    box(tray, ivory, 0, 0.3, 0, 0.621, 0.43, 0.73)
    box(tray, [teal, gold, clay, walnut][i], 0, 0.522, 0.03, 0.6, 0.015, 0.66)
    box(tray, cream, 0, 0.576, 0.524, 0.73, 0.248, 0.018, 0.009)
    print(
      tray,
      artwork(192, 52, (ctx) => {
        ctx.fillStyle = '#683424'
        ctx.textAlign = 'center'
        ctx.font = 'bold 39px "Zen Kaku Gothic New",sans-serif'
        ctx.fillText(section, 96, 39, 186)
      }),
      0,
      0.576,
      0.536,
      0.68,
      0.205,
    )
    box(tray, walnut, 0, 0.273, 0.539, 0.33, 0.122, 0.06, 0.016)
    box(tray, brass, 0, 0.305, 0.585, 0.316, 0.058, 0.094, 0.015)
    batch(tray)
    return { tray, name: section.toLowerCase(), pull: 0 }
  })
  function crate(x, y, z, angle) {
    const c = group(cellar, x, y, z)
    c.rotation.y = angle
    shade(c, 0, 0, 0, 2, 1.8)
    box(c, wood, 0, 0.54, 0, 1.18, 1.07, 1.14, 0.025)
    for (const a of [0, half, Math.PI, -half]) {
      const side = group(c)
      side.rotation.y = a
      for (const yy of [0.11, 0.96]) box(side, oak, 0, yy, 0.595, 1.29, 0.175, 0.109, 0.014)
      for (const xx of [-0.536, 0.536]) box(side, oak, xx, 0.54, 0.589, 0.173, 0.72, 0.11, 0.012)
      box(side, oak, 0, 0.54, 0.593, 0.154, 1.02, 0.102, 0.013).rotation.z = -0.877
    }
    for (const x of [-0.52, 0.52]) box(c, oak, x, 1.073, 0, 0.155, 0.07, 1.21, 0.014)
  }
  crate(-3.07, 0, 1.23, 0.08)
  crate(-3.09, 1.11, 1.23, 0.26)
  crate(-2.54, 0, 2.46, -0.12)
  crate(3.07, 0, -0.76, -0.23)
  const pot = group(cellar, 3.07, 1.12, -0.76)
  cylinder(pot, clay, 0, 0.185, 0, 0.29, 0.37, 0.203)
  cylinder(pot, walnut, 0, 0.376, 0, 0.256, 0.023)
  sprout(pot, 0, 0.37, 0, 0.73)
  // The floppies are a little older than the computer upstairs.
  for (const [x, y, z, angle, color] of [
    [2.64, 0, 0.875, 0.16, ink],
    [2.6, 0.084, 0.853, -0.12, teal],
    [2.77, 0.168, 0.88, 0.32, ink],
    [3.33, 0, 1.96, 1.2, clay],
  ]) {
    const floppy = group(cellar, x, y, z)
    floppy.rotation.y = angle
    shade(floppy, 0, 0, 0, 1.74, 1.55)
    box(floppy, color, 0, 0.04, 0, 1.024, 0.08, 0.972, 0.032)
    box(floppy, cream, 0, 0.081, 0.19, 0.79, 0.014, 0.468, 0.011)
    box(floppy, 0xc8c2b8, 0, 0.081, -0.309, 0.498, 0.017, 0.33, 0.012)
    box(floppy, ink, 0.134, 0.09, -0.309, 0.101, 0.009, 0.217)
    for (const row of [0.137, 0.245]) box(floppy, bronze, -0.063, 0.09, row, 0.465, 0.008, 0.028)
    box(floppy, clay, 0.282, 0.095, 0.189, 0.132, 0.016, 0.178, 0.006)
  }
  batch(cellar)

  // The lid turns on a real hinge. A wax-sealed envelope rises from the lining.
  const chest = group(basement, 0.36, 0, 0.96)
  chest.rotation.y = 0.24
  const trunk = group(chest)
  shade(trunk, 0, 0, 0, 4.14, 2.92)
  box(trunk, walnut, 0, 0.52, 0, 2.32, 0.87, 1.38, 0.05)
  box(trunk, 0x611a14, 0, 0.964, 0, 2.13, 0.038, 1.18, 0.022)
  for (const s of [-1, 1]) {
    for (const y of [0.34, 0.61, 0.88]) {
      box(trunk, 0xaa3218, 0, y, s * 0.69, 2.35, 0.265, 0.089, 0.017)
      box(trunk, 0x8d2416, s * 1.155, y, 0, 0.089, 0.265, 1.38, 0.016)
    }
    for (const x of [-0.836, 0.836]) {
      box(trunk, bronze, x, 0.65, s * 0.735, 0.266, 0.922, 0.08, 0.017)
      box(trunk, brass, x, 0.65, s * 0.765, 0.205, 0.922, 0.074, 0.013)
      for (const y of [0.434, 0.858])
        cylinder(trunk, bronze, x, y, s * 0.811, 0.045, 0.032, 0.045, 8).rotation.x = half
    }
    ring(trunk, brass, s * 1.266, 0.51, 0, 0.196, 0.045).rotation.y = half
    box(trunk, bronze, s * 1.245, 0.731, 0, 0.14, 0.16, 0.287, 0.04)
  }
  for (const y of [0.18, 1.055]) {
    for (const z of [-0.716, 0.716]) box(trunk, brass, 0, y, z, 2.486, 0.132, 0.114, 0.029)
    for (const x of [-1.181, 1.181]) box(trunk, brass, x, y, 0, 0.124, 0.132, 1.402, 0.023)
  }
  box(trunk, brass, 0, 0.898, 0.8, 0.567, 0.511, 0.108, 0.069)
  cylinder(trunk, ink, 0, 0.963, 0.858, 0.095, 0.017).rotation.x = half
  cylinder(trunk, ink, 0, 0.867, 0.858, 0.049, 0.189, 0.091, 4)
  batch(trunk)
  const hinge = group(chest, 0, 1.12, -0.722)
  function arch(x, w, r, color) {
    const geo = new T.CylinderGeometry(r, r, w, 28, 1, false, 0, Math.PI)
    const m = mesh(hinge, geo, color, x, 0, 0.722)
    m.rotation.z = half
  }
  arch(0, 2.36, 0.722, 0xaa3218)
  for (const s of [-1, 1]) {
    arch(s * 0.836, 0.267, 0.758, bronze)
    arch(s * 0.836, 0.204, 0.788, brass)
    arch(s * 1.178, 0.095, 0.751, brass)
    for (const a of [0.365, 1.08, 2.06, 2.777])
      orb(hinge, bronze, s * 0.836, 0.788 * Math.sin(a), 0.722 + 0.788 * Math.cos(a), 0.048)
  }
  box(hinge, walnut, 0, 0, 0.722, 2.371, 0.056, 1.452, 0.02)
  box(hinge, 0x851c17, 0, -0.038, 0.722, 2.184, 0.043, 1.256, 0.023)
  box(hinge, brass, 0, 0.106, 1.443, 0.388, 0.208, 0.094, 0.029)
  batch(hinge)
  const letter = group(chest, 0, 1, 0.165)
  box(letter, cream, 0, 0, 0, 1.16, 0.754, 0.087, 0.045)
  for (const side of [-1, 1])
    box(letter, oak, side * 0.26, 0.168, 0.045, 0.628, 0.026, 0.014, 0.006).rotation.z = side * 0.534
  cylinder(letter, clay, 0, -0.011, 0.063, 0.118, 0.051, 0.118, 14).rotation.x = half
  ring(letter, 0x9e2114, 0, -0.011, 0.094, 0.078, 0.009)
  batch(letter)
  const goldLight = light(chest, 0, 1.34, 0.685, 0, 2.81)
  const glints = Array.from({ length: 6 }, (_, i) => {
    const star = group(chest, (i % 2 ? 1 : -1) * (0.49 + 0.242 * (i % 3)), 1, 0.45 * Math.cos(i))
    for (const angle of [0, half]) orb(star, bulb, 0, 0, 0, 0.029, 0.136, 0.029).rotation.z = angle
    batch(star)
    return star
  })

  // Behind the page the type reads backwards. The signs are bolted to timber trestles.
  const workshop = group(backstage)
  platform(workshop, [oak, 0xcd9158, 0xc38857, 0xd4985c])
  box(workshop, 0xf7e8c9, 0, 2.97, -2.57, 7.3, 4.44, 0.11, 0.055)
  for (const x of [-3.55, 0, 3.55]) {
    box(workshop, wood, x, 2.64, -2.41, 0.201, 5.27, 0.214, 0.018)
    box(workshop, ink, x, 0.18, -2.415, 0.222, 0.348, 0.237, 0.02)
    for (const y of [0.79, 5.11])
      cylinder(workshop, bronze, x, y, -2.12, 0.06, 0.087, 0.06, 8).rotation.x = half
    if (x === 0) continue
    box(workshop, wood, x, 0.117, -0.6, 0.295, 0.234, 4.17, 0.028)
    box(workshop, oak, x, 2.36, -0.69, 0.173, 5.65, 0.173, 0.024).rotation.x = -0.64
    box(workshop, ink, x, 0.341, 0.83, 0.181, 0.43, 0.186, 0.014).rotation.x = -0.64
    for (const z of [-1.52, -0.87]) box(workshop, wood, x, 0.695, z, 0.151, 1.39, 0.15)
  }
  for (const y of [0.79, 5.11]) box(workshop, wood, 0, y, -2.227, 7.72, 0.181, 0.176, 0.018)
  for (const z of [-1.856, -1.35, -0.844]) box(workshop, oak, 0, 1.42, z, 7.91, 0.164, 0.5, 0.022)
  for (const x of [-1.77, 1.77])
    box(workshop, wood, x, 2.967, -2.293, 0.163, 5.39, 0.125, 0.013).rotation.z = x > 0 ? 0.68 : -0.68
  ladder(workshop, -2.55, -0.035, 1.85, 0.854, 4)
  wire(workshop, ink, 0.036, [
    [-3.64, 5.16, -2.06],
    [-1.52, 4.86, -2.03],
    [1.32, 4.94, -2.04],
    [3.96, 5.14, -2.02],
    [4.11, 3.26, -1.34],
    [3.93, 0.311, -0.69],
    [3.45, 0.044, 0.238],
    [2.81, 0.041, 1.05],
  ])
  for (const x of [-2.71, -1.34, 0, 1.34, 2.71]) {
    const y = 4.76 + 0.031 * x * x
    cylinder(workshop, ink, x, y + 0.068, -2.045, 0.058, 0.226)
    orb(workshop, bulb, x, y - 0.065, -2.045, 0.086, 0.118, 0.086)
  }
  light(workshop, 0, 4.44, -0.21, 4.2, 5.2)

  function placard(parent, title, w, h, color, face) {
    box(parent, walnut, 0, 0, -0.058, w, h, 0.144, 0.035)
    box(parent, color, 0, 0, 0.015, w - 0.026, h - 0.026, 0.151, 0.044)
    const text = artwork(1024, Math.round((1024 * h) / w), (ctx, width, height) => {
      ctx.font = '700 190px "Zen Kaku Gothic New", sans-serif'
      ctx.letterSpacing = title.endsWith('.') ? '-13px' : '-6px'
      const label = title.replace('.', '')
      const metrics = ctx.measureText(title)
      const scale = Math.min(
        (width * 0.796) / (metrics.width + 13),
        (height * 0.753) / (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent),
      )
      ctx.translate(width / 2, height / 2)
      ctx.scale(-scale, scale)
      ctx.translate(
        -metrics.width / 2,
        (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2,
      )
      ctx.fillStyle = face
      ctx.fillText(label, 0, 0)
      if (title.endsWith('.')) {
        ctx.fillStyle = '#fa572c'
        ctx.fillText('.', ctx.measureText(label).width + 3, 0)
      }
    })
    print(parent, text, 0, 0, 0.095, w, h)
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        cylinder(
          parent,
          bronze,
          s * (w / 2 - 0.116),
          t * (h / 2 - 0.11),
          0.093,
          0.041,
          0.031,
          0.041,
          8,
        ).rotation.x = half
    batch(parent)
  }
  const sign = group(backstage, 0, 3.86, -1.9)
  placard(sign, 'Tea-Driven Development.', 5.9, 1.34, ivory, '#222821')
  const boards = [-1, 1].map((s) => {
    const piece = group(backstage, s * 1.37, 2.36, -1.75)
    placard(piece, s < 0 ? 'GitHub' : 'Podcast', 2.47, 1.028, s < 0 ? ink : teal, '#fff7de')
    return piece
  })

  // The visitor's trail is drafted on a roll of paper under the scaffold.
  const plan = group(workshop, -1.95, 0.034, 1.91)
  plan.rotation.y = -0.106
  box(plan, ivory, 0, 0, 0, 2.95, 0.037, 1.902, 0.015)
  for (const side of [-1, 1]) {
    cylinder(plan, cream, side * 1.442, 0.087, 0, 0.11, 1.902).rotation.x = half
    cylinder(plan, wood, side * 1.442, 0.087, 0.956, 0.072, 0.011).rotation.x = half
  }
  const path = artwork(512, 340, () => {})
  print(plan, path, 0, 0.026, 0, 2.617, 1.732).rotation.x = -half
  function trace(points) {
    const c = path.map.image.getContext('2d')
    c.clearRect(0, 0, 512, 340)
    c.strokeStyle = '#accabb'
    c.lineWidth = 2
    c.beginPath()
    for (let i = 0; i <= 512; i += 32) {
      c.moveTo(i, 0)
      c.lineTo(i, 340)
      c.moveTo(0, i)
      c.lineTo(512, i)
    }
    c.stroke()
    c.strokeStyle = '#1e6e65'
    c.lineWidth = 8
    c.strokeRect(12, 12, 488, 316)
    for (const y of [141, 173, 205]) c.strokeRect(54, y, 152, 4)
    c.strokeRect(274, 89, 168, 148)
    c.strokeRect(291, 106, 131, 111)
    c.strokeRect(252, 240, 214, 21)
    c.strokeStyle = '#f34e1f'
    c.lineWidth = 11
    c.lineCap = c.lineJoin = 'round'
    c.beginPath()
    for (const [x, y] of points) c.lineTo(24 + 464 * x, 24 + 292 * y)
    c.stroke()
    const [u, v] = points.at(-1) || [0.715, 0.536]
    c.save()
    c.translate(24 + 464 * u, 24 + 292 * v)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(8, 60)
    c.lineTo(23, 45)
    c.lineTo(43, 71)
    c.lineTo(55, 63)
    c.lineTo(34, 37)
    c.lineTo(57, 30)
    c.closePath()
    c.fillStyle = '#f34e1f'
    c.fill()
    c.restore()
    path.map.needsUpdate = true
  }
  function paintCan(x, y, z, c, size) {
    const tin = group(workshop, x, y, z)
    tin.scale.setScalar(size)
    shade(tin, 0, 0, 0, 1.37, 1.37)
    cylinder(tin, cream, 0, 0.355, 0, 0.345, 0.71)
    cylinder(tin, c, 0, 0.343, 0, 0.351, 0.47)
    for (const h of [0.058, 0.716]) cylinder(tin, ink, 0, h, 0, 0.359, 0.061)
    cylinder(tin, c, 0, 0.751, 0, 0.311, 0.033)
    wire(tin, ink, 0.018, [
      [-0.35, 0.589, 0],
      [-0.265, 0.39, 0.291],
      [0, 0.344, 0.43],
      [0.265, 0.39, 0.291],
      [0.35, 0.589, 0],
    ])
    orb(tin, c, 0.081, 0.6, 0.334, 0.058, 0.166, 0.033)
  }
  paintCan(2.34, 0, 1.27, clay, 1.07)
  paintCan(3.04, 0, 0.748, teal, 1.23)
  paintCan(2.99, 0, 1.67, gold, 0.848)
  paintCan(3.13, 1.512, -1.15, clay, 0.762)
  for (const [x, z, r, color] of [
    [1.99, 1.82, 0.178, clay],
    [1.79, 2.11, 0.067, clay],
    [2.17, 1.966, 0.06, clay],
    [3.19, 2.19, 0.089, gold],
    [2.27, 0.679, 0.128, teal],
  ])
    orb(workshop, color, x, 0.014, z, r, 0.022, r * 0.893)
  const cart = group(workshop, 0.4, 0, 1.02)
  shade(cart, 0, 0, 0, 2.86, 2.17)
  box(cart, teal, 0, 0.34, 0, 1.774, 0.233, 1.33, 0.057)
  box(cart, oak, 0, 0.456, 0, 1.83, 0.094, 1.403, 0.023)
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      cylinder(cart, ink, side * 0.603, 0.17, end * 0.532, 0.167, 0.22).rotation.x = half
      cylinder(cart, bronze, side * 0.603, 0.17, end * 0.649, 0.084, 0.026).rotation.x = half
    }
  batch(workshop)
  // The same duck as on the desk, now wearing a paint-spattered hard hat.
  const worker = group(backstage, 0.4, 0.504, 1.02)
  worker.scale.setScalar(1.33)
  const body = group(worker)
  for (const side of [-1, 1]) orb(body, 0xff8c10, side * 0.196, 0.062, 0.203, 0.136, 0.062, 0.22)
  orb(body, ivory, 0, 0.354, 0, 0.442, 0.303, 0.47)
  orb(body, cream, -0.403, 0.357, -0.057, 0.115, 0.163, 0.273).rotation.x = -0.35
  orb(body, ivory, 0, 0.759, 0.154, 0.36, 0.36, 0.346)
  orb(body, 0xff8c10, 0, 0.695, 0.492, 0.179, 0.066, 0.139)
  for (const s of [-1, 1]) {
    orb(body, ink, 0.164 * s, 0.791, 0.45, 0.034, 0.045, 0.029)
    orb(body, 0xffab74, 0.219 * s, 0.712, 0.42, 0.054, 0.029, 0.023)
  }
  cylinder(body, teal, 0, 0.545, 0.056, 0.316, 0.09, 0.375)
  orb(body, gold, 0, 0.954, 0.145, 0.383, 0.241, 0.371)
  orb(body, gold, 0, 0.966, 0.199, 0.417, 0.045, 0.426)
  box(body, gold, 0, 1.066, 0.145, 0.092, 0.277, 0.55, 0.046)
  orb(body, clay, 0.125, 1.139, 0.332, 0.049, 0.047, 0.052)
  sprout(body, 0, 1.162, 0.12, 0.32)
  batch(body)
  const brush = group(worker, 0.407, 0.385, 0.037)
  orb(brush, cream, 0, 0.017, 0.129, 0.141, 0.169, 0.278)
  cylinder(brush, wood, 0.056, 0.186, 0.353, 0.041, 0.696, 0.063)
  box(brush, ink, 0.056, 0.59, 0.353, 0.273, 0.177, 0.127, 0.025)
  box(brush, cream, 0.056, 0.752, 0.353, 0.253, 0.22, 0.111, 0.022)
  box(brush, clay, 0.056, 0.845, 0.353, 0.257, 0.109, 0.118, 0.023)
  batch(brush)
  let opened = 0,
    tilt = 0,
    skew = 0,
    wave = 0,
    lastPoint = null
  const over = { treasure: 0, sign: 0, boards: 0, worker: 0 }
  return {
    basement,
    backstage,
    drawers,
    update({ time = 0, dt = 0.1, motion = true, hover, states = {} }) {
      const t = motion ? time : 0
      const k = motion ? 1 - Math.exp(-dt * 10) : 1
      for (const id in over) over[id] += ((hover === id ? 1 : 0) - over[id]) * k
      if (basement.visible) {
        for (const drawer of drawers) {
          const selected = states.world?.drawers?.includes(drawer.name)
          const near = hover === 'drawer-' + drawer.name
          const target = (selected ? 0.68 : 0) + (near ? 0.1 : 0)
          drawer.pull += (target - drawer.pull) * k
          drawer.tray.position.z = -2.2 + drawer.pull
        }
        opened += ((states.treasure ? 1 : 0) - opened) * k
        hinge.rotation.x = -1.63 * opened - over.treasure * (1 - opened) * (0.116 + 0.036 * Math.sin(t * 5))
        goldLight.intensity = opened * 3.33 + over.treasure * 0.62
        letter.visible = opened > 0.13
        letter.position.y = 0.693 + opened * (1.195 + 0.074 * Math.sin(t * 2.6))
        letter.rotation.z = -0.137 + 0.061 * Math.cos(t * 2)
        letter.rotation.x = -0.212
        glints.forEach((star, i) => {
          const rise = (i * 0.66 + t * 0.55) % 1
          star.visible = opened > 0.32
          star.position.y = 1.17 + rise * 1.59
          star.rotation.z = t + i
          star.scale.setScalar(Math.max(0.001, opened * Math.sin(Math.PI * rise)))
        })
      }
      if (backstage.visible) {
        tilt += ((states.sign ? 1 : 0) - tilt) * k
        skew += ((states.boards ? 1 : 0) - skew) * k
        wave += ((states.worker ? 1 : 0) - wave) * k
        sign.rotation.z = ((5 * Math.PI) / 180) * tilt + over.sign * (0.034 + 0.018 * Math.sin(t * 4))
        sign.position.z = -1.9 + 0.165 * over.sign
        boards.forEach((piece, i) => {
          piece.position.y = 2.36 - 0.063 * skew
          piece.position.z = -1.75 + 0.139 * over.boards
          piece.rotation.z = (((i ? 10 : -7) * Math.PI) / 180) * skew + (i ? 1 : -1) * over.boards * 0.044
        })
        worker.rotation.y = 0.116 + 0.171 * Math.sin(t * 1.84) + 0.366 * over.worker
        worker.position.y = 0.504 + over.worker * 0.119 + 0.022 * (1 + Math.sin(t * 3.1))
        body.rotation.z = 0.055 * Math.sin(t * 3.1) - 0.1 * over.worker
        brush.rotation.z = -0.68 + 0.23 * Math.sin(t * 2.1) + wave * (0.247 + 0.36 * Math.sin(t * 8))
        brush.rotation.x = -0.23 + 0.233 * over.worker
        const newest = states.trail?.at(-1)
        if (lastPoint !== newest) {
          lastPoint = newest
          trace(states.trail || [])
        }
      }
    },
  }
}

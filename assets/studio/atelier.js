// An illustrator's workroom. The cover, wall studies and loose pencil drawing
// use the same characters as the three spreads on the drawing board.
function buildAtelier({
  T,
  room,
  group,
  moving,
  mesh,
  box,
  cylinder,
  wire,
  artwork,
  print,
  shade,
  ink,
  cream,
  ivory,
  clay,
  teal,
  wood,
}) {
  const oak = 0xdf985f,
    walnut = 0x834629,
    mint = 0x77b6a0,
    rose = 0xbe5346,
    honey = 0xffba35,
    denim = 0x344b59
  const swatches = [teal, clay, honey, mint, rose, denim]
  const { PI, cos, sin } = Math
  const bead = new T.SphereGeometry(1, 12, 8)
  function dot(p, color, x, y, z, w, h = w, d = w) {
    const part = mesh(p, bead, color, x, y, z)
    part.scale.set(w, h, d)
    return part
  }
  const zones = {
    sketch: [13.56, 1.85, -1.09, 2.54, 1.64, 0.72],
    cake: [15.77, 1.04, 0.67, 1.1, 0.8, 1.04],
    books: [16.83, 1.6, -2.56, 2.22, 2.78, 0.84],
  }
  const line = '#203d46',
    milk = '#fff7da',
    sky = '#84daee',
    orange = '#ea6537'
  // Only the finished layers survive a visit. No dates or browsing history.
  const progressKey = 'nemotea:atelier:colour'
  function progress() {
    try {
      const saved = Number(localStorage.getItem(progressKey))
      if ([1, 2, 3].includes(saved)) return saved
    } catch {}
    return 0
  }
  let visits = progress(),
    inAtelier = false
  function fill(c, color, path) {
    c.fillStyle = color
    c.fill(new Path2D(path))
  }
  function disc(c, color, x, y, r) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, 2 * PI)
    c.fill()
  }
  function placeArt(c, draw, x, y, scale, flip = false) {
    c.save()
    c.translate(x, y)
    c.scale(flip ? -scale : scale, scale)
    draw(c)
    c.restore()
  }
  function duck(c) {
    fill(c, line, 'M-58 -9 Q-38 2 -17 -5 C-21 -69 49 -67 43 -16 Q72 5 35 1 Q31 37 -6 37 Q-57 37 -58 -9')
    fill(c, milk, 'M-53 -4 Q-39 6 -13 -2 C-16 -62 46 -65 39 -15 L32 0 Q27 34 -6 32 Q-51 32 -53 -4')
    fill(c, '#f7a62b', 'M31 -15 Q47 -19 56 -6 Q33 1 31 -15')
    disc(c, line, 24, -27, 4)
    fill(c, '#f8ca66', 'M-33 6 Q-1 27 2 3 Q-9 -5 -33 6')
    fill(c, '#3d8960', 'M10 -51 Q-14 -51 -10 -66 Q6 -65 10 -51 Q16 -73 31 -69 Q29 -50 10 -51')
  }
  function car(c) {
    fill(c, line, 'M-135 42 Q-149 -4 -109 -19 C-72 -124 48 -115 82 -29 Q141 -21 137 39 Q130 51 -117 50Z')
    fill(c, sky, 'M-130 36 Q-141 -4 -104 -15 C-67 -115 45 -104 78 -24 Q134 -17 131 33 Q127 47 -110 45Z')
    fill(c, line, 'M-90 -21 Q-77 -68 -27 -75 L-27 -20ZM-18 -77 Q39 -82 65 -21 L-18 -20Z')
    fill(c, '#4e94a5', 'M-83 -25 Q-73 -60 -32 -68 L-32 -25Z')
    placeArt(c, duck, 16, -38, 0.38)
    fill(c, '#459eb5', 'M-128 15 Q0 35 132 13 L131 34 L-129 39Z')
    fill(c, milk, 'M-10 -11H10V-6H-10Z M-139 22H-112V33H-139Z M108 23H142V33H108Z')
    disc(c, '#ffea83', 120, 2, 11)
    disc(c, orange, -129, 6, 7)
    for (const x of [-82, 79]) {
      disc(c, line, x, 39, 30)
      disc(c, milk, x, 39, 15)
      disc(c, '#75a7ad', x, 39, 6)
    }
  }
  function scenery(c, id) {
    const night = id === 2
    c.fillStyle = ['#8ed3d8', '#699eae', '#293458'][id]
    c.fillRect(0, 0, 800, 450)
    if (night) {
      for (let i = 0; i < 73; i++) disc(c, milk, (i * 97) % 800, 10 + ((i ** 2 * 31) % 183), 1 + (i % 3))
      disc(c, '#ffdb71', 636, 95, 58)
      disc(c, '#293458', 660, 73, 52)
    } else {
      disc(c, '#ffdb71', 627, 98, 56)
      for (const [x, y] of [
        [101, 96],
        [246, 56],
        [427, 111],
        [703, 119],
      ]) {
        for (let i = -1; i <= 1; i++)
          disc(c, id ? '#cad5c7' : milk, x + 35 * i, y + 10 * Math.abs(i), i ? 23 : 32)
      }
    }
    fill(c, night ? '#485182' : '#588c7f', 'M0 216Q86 102 214 193T448 203Q593 69 800 215V386H0Z')
    fill(c, night ? '#346265' : '#9fbe66', 'M0 214Q229 285 460 210T800 221V450H0Z')
    for (const [x, y] of [
      [60, 187],
      [315, 221],
      [464, 202],
      [531, 171],
      [716, 201],
      [761, 213],
    ]) {
      c.fillStyle = night ? '#e49d57' : milk
      c.fillRect(x - 20, y - 34, 40, 38)
      fill(c, orange, 'M' + (x - 29) + ' ' + (y - 30) + 'l29 -29 29 29Z')
      disc(c, night ? milk : line, x, y - 16, 6)
    }
  }
  function spread(c, id) {
    scenery(c, id)
    // First the road trip, then a new detail in each sky, finally little travelling companions.
    if (visits >= 2) {
      if (id === 0) {
        fill(c, orange, 'M332 103C322 86 292 59 311 32C333 3 388 16 387 56Q385 77 362 103Z')
        fill(c, '#ffdc72', 'M341 103C312 51 337 17 346 17C363 21 377 54 353 103Z')
        fill(c, line, 'M332 101H337L342 126H337ZM357 102H362L357 126H352Z')
        if (visits === 3) placeArt(c, duck, 346, 116, 0.34)
        fill(c, '#9b593d', 'M331 124H365L360 144H336Z')
      } else if (id === 1) {
        for (const [i, color] of [orange, '#ffca68', '#98ce77', sky].entries()) {
          c.strokeStyle = color
          c.lineWidth = 14
          c.beginPath()
          c.arc(408, 162, 125 - 13 * i, PI, 2 * PI)
          c.stroke()
        }
        for (const x of [296, 514]) {
          disc(c, milk, x - 13, 161, 13)
          disc(c, milk, x + 9, 153, 21)
          disc(c, milk, x + 34, 161, 13)
        }
      } else {
        fill(c, '#7c99bd', 'M60 53Q251 31 444 97L431 118Q267 46 60 53')
        fill(c, '#f7b658', 'M161 48Q281 39 451 94L440 105Q314 58 161 48')
        fill(c, milk, 'M460 45L471 85L517 91L476 111L480 152L450 121L408 139L427 100L398 69L442 76Z')
        if (visits === 3) placeArt(c, duck, 399, 64, 0.65)
      }
    }
    if (id === 1) {
      fill(c, '#397b9b', 'M0 208Q313 161 456 316T800 305V450H0Z')
      for (let i = 0; i < 10; i++) {
        c.fillStyle = sky
        c.fillRect(12 + ((i * 117) % 368), 248 + ((i * 41) % 180), 60, 5)
      }
      fill(c, '#a84432', 'M385 258Q578 190 811 282V360Q583 277 385 341Z')
      fill(c, '#f9aa47', 'M385 295Q599 225 811 320V338Q599 242 385 309Z')
      placeArt(c, car, 598, 183, 0.94, true)
      for (let i = 0; i < 96; i++) {
        c.fillStyle = '#d0edf5'
        c.fillRect((i * 61) % 800, (i * 47) % 436, 2, 13)
      }
      placeArt(c, duck, 176, 311, 1.57)
      fill(c, '#ffd051', 'M64 200Q180 36 305 200Q242 170 189 203Q140 169 64 200')
      c.fillStyle = line
      c.fillRect(180, 195, 6, 43)
    } else {
      fill(
        c,
        id === 2 ? '#374453' : '#ffc068',
        'M0 421V283Q313 215 601 280Q746 313 800 240V377Q738 408 591 364Q380 295 0 421',
      )
      placeArt(c, car, 181, 265, 1.13)
      placeArt(c, duck, 608, 267, 1.65)
      for (let i = 0; i < 37; i++)
        disc(c, [orange, milk, '#ffd75d'][i % 3], (i * 89) % 796, 386 + ((i * 53) % 65), (i % 7) + 3)
    }
    if (visits === 3) {
      const x = id === 1 ? 301 : 445
      placeArt(c, duck, x, 327, 0.76)
      if (id === 1) {
        fill(c, sky, 'M254 356Q322 347 368 356Q305 365 254 356')
      } else {
        placeArt(c, duck, 362, 334, 0.53)
      }
    }
    // Printed grain and a warm paper margin remain visible at close range.
    for (let i = 1; i < 1600; i++)
      disc(c, i % 2 ? '#64391d11' : '#fff7cf18', (i * 431) % 800, (i * 2771) % 451, 1 + (i % 3))
    c.strokeStyle = milk
    c.lineWidth = 19
    c.strokeRect(0, 0, 800, 450)
  }

  // A barrel-arched window with one view for each light setting.
  function view(night) {
    return artwork(480, 340, (c) => {
      c.save()
      c.beginPath()
      c.moveTo(0, 340)
      c.lineTo(0, 156)
      c.ellipse(240, 156, 240, 156, 0, PI, 2 * PI)
      c.lineTo(480, 340)
      c.clip()
      c.scale(0.6, 0.76)
      scenery(c, night ? 2 : 0)
      fill(c, night ? '#222f4a' : '#5c9b6a', 'M0 334Q165 240 401 369T800 285V460H0Z')
      c.restore()
    })
  }
  const windowFrame = group(room, 13.86, 2.53, -3.088)
  const views = [view(false), view(true)]
  const pane = print(windowFrame, views[0], 0, 1.12, 0, 3.16, 2.24)
  for (const s of [-1, 1]) box(windowFrame, cream, s * 1.59, 0.607, 0, 0.127, 1.27, 0.17, 0.019)
  const arch = Array.from({ length: 15 }, (_, i) => {
    const angle = (i * PI) / 14
    return [1.59 * cos(angle), 1.21 + 1.04 * sin(angle), 0]
  })
  wire(windowFrame, cream, 0.075, arch)
  box(windowFrame, cream, 0, 1.2, 0.022, 3.19, 0.07, 0.1, 0.015)
  box(windowFrame, cream, 0, 1.12, 0.022, 0.071, 2.24, 0.1, 0.014)
  box(windowFrame, wood, 0, 0, 0.044, 3.54, 0.14, 0.49, 0.035)
  // A little geranium on the sill.
  const pot = group(windowFrame, -1.22, 0.071, 0.056)
  cylinder(pot, teal, 0, 0.145, 0, 0.185, 0.29, 0.134, 18)
  cylinder(pot, cream, 0, 0.276, 0, 0.191, 0.045, 0.19, 18)
  for (let i = 0; i < 7; i++) {
    const f = group(pot)
    f.rotation.y = 2.39 * i
    dot(f, 0x418652, 0.149, 0.411, 0, 0.162, 0.067, 0.076).rotation.z = 0.37
    if (i % 2 === 0) {
      dot(f, rose, 0.112, 0.54 + 0.06 * sin(i), 0, 0.084)
      dot(f, clay, 0.182, 0.56 + 0.06 * sin(i), 0, 0.077)
    }
  }

  // The illustrator's table and angled book cradle.
  const table = group(room, 14.05, 0, -0.87)
  shade(table, 0, 0.011, 0, 4.44, 2.88)
  for (const x of [-1.33, 1.33]) {
    for (const z of [-0.71, 0.71]) box(table, wood, x, 0.48, z, 0.135, 0.96, 0.13, 0.015)
    box(table, oak, x, 0.33, 0, 0.117, 0.106, 1.48, 0.015)
  }
  box(table, wood, 0, 0.825, 0.01, 2.96, 0.25, 1.72, 0.036)
  for (const x of [-0.71, 0.71]) {
    box(table, oak, x, 0.827, 0.876, 1.39, 0.22, 0.059, 0.014)
    box(table, walnut, x, 0.84, 0.926, 0.28, 0.043, 0.064, 0.01)
  }
  box(table, oak, 0, 0.986, 0, 3.18, 0.148, 1.94, 0.037)
  for (const x of [-1.18, 0.11]) {
    box(table, wood, x, 1.566, -0.45, 0.108, 1.22, 0.108, 0.01).rotation.x = 0.32
  }
  const board = moving(room, 13.56, 1.841, -1.104)
  box(board, teal, 0, 0, -0.045, 2.62, 1.504, 0.081, 0.037)
  for (const s of [-1, 1]) box(board, ivory, s * 0.627, 0, 0.011, 1.26, 1.435, 0.061, 0.025)
  box(board, walnut, 0, -0.757, 0, 2.78, 0.096, 0.273, 0.017)
  const pages = [0, 1, 2].map((id) => artwork(800, 450, (c) => spread(c, id)))
  function leaf(side) {
    const geo = new T.PlaneGeometry(1.24, 1.394, 12, 1)
    const { position, uv } = geo.attributes
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i)
      position.setXYZ(i, position.getX(i) + side * 0.62, position.getY(i), 0.047 + 0.049 * sin(u * PI))
      uv.setX(i, (side > 0 ? 0.5 : 0) + u * 0.5)
    }
    return mesh(board, geo, pages[0])
  }
  const left = leaf(-1),
    right = leaf(1),
    fold = leaf(1),
    reverse = leaf(-1)
  // A freshly drawn study at the near edge, where the illustrator stands.
  function drawStudy(c) {
    c.fillStyle = milk
    c.fillRect(0, 0, 388, 222)
    if (visits >= 2) {
      disc(c, '#ffdb71', 270, 57, 37)
      fill(c, '#a9c96d', 'M18 184Q92 74 186 140Q256 77 317 130V204H18Z')
      fill(c, '#f7bb65', 'M18 177Q100 149 317 171V200Q91 176 18 203Z')
    }
    placeArt(c, car, visits < 3 ? 174 : 128, 121, visits < 3 ? 0.92 : 0.76)
    if (visits === 3) placeArt(c, duck, 271, 139, 0.73, true)
    for (let i = 0; i < 5; i++) disc(c, [orange, line, sky, '#619864', '#efb72c'][i], 343, 45 + 32 * i, 10)
  }
  const study = artwork(388, 222, drawStudy)
  function revisit() {
    // Another open tab may have added a layer since this room was loaded.
    visits = Math.min(3, Math.max(visits, progress()) + 1)
    try {
      localStorage.setItem(progressKey, String(visits))
    } catch {}
    if (visits === 1) return
    pages.forEach(({ map }, id) => {
      spread(map.image.getContext('2d'), id)
      map.needsUpdate = true
    })
    drawStudy(study.map.image.getContext('2d'))
    study.map.needsUpdate = true
  }
  const sheet = print(table, study, 0, 1.076, 0.637, 1.11, 0.62)
  sheet.rotation.set(-PI / 2, -0.032, 0, 'YXZ')
  box(table, ivory, 0, 1.066, 0.637, 1.11, 0.017, 0.62).rotation.y = -0.032
  const jar = group(table, 1.048, 1.06, -0.44)
  cylinder(jar, teal, 0, 0.237, 0, 0.212, 0.474, 0.173, 20)
  cylinder(jar, cream, 0, 0.465, 0, 0.226, 0.06, 0.217, 20)
  cylinder(jar, ink, 0, 0.496, 0, 0.195, 0.006, 0.194, 20)
  function pencil(p, color, length) {
    cylinder(p, color, 0, length / 2, 0, 0.035, length, 0.035, 6)
    cylinder(p, cream, 0, length + 0.044, 0, 0.01, 0.088, 0.035, 6)
    cylinder(p, color, 0, length + 0.102, 0, 0.002, 0.031, 0.011, 6)
  }
  swatches.forEach((color, i) => {
    const p = group(jar, 0.115 * cos(i * 2.4), 0.435, 0.115 * sin(i * 2.4))
    p.rotation.z = (i - 2.5) * 0.147
    p.rotation.x = 0.23 * sin(i * 2.4)
    pencil(p, color, 0.46 + 0.07 * cos(i * 7))
  })
  const paintbox = group(table, -1.067, 1.073, 0.57)
  paintbox.rotation.y = 0.126
  box(paintbox, ivory, 0, 0.06, 0, 0.78, 0.107, 0.55, 0.032)
  swatches.forEach((color, i) =>
    cylinder(paintbox, color, ((i % 3) - 1) * 0.234, 0.12, i < 3 ? -0.12 : 0.12, 0.099, 0.025, 0.1, 12),
  )
  const spare = group(table, 0.914, 1.104, 0.751)
  spare.rotation.z = -1.57
  spare.rotation.x = 0.503
  pencil(spare, rose, 0.49)

  // A small cafe pedestal, a saucer of black tea, and genoise layered with berries.
  const teaTable = group(room, 15.62, 0, 0.69)
  shade(teaTable, 0, 0.007, 0, 1.18, 1.16)
  cylinder(teaTable, walnut, 0, 0.061, 0, 0.254, 0.081, 0.339, 24)
  cylinder(teaTable, wood, 0, 0.434, 0, 0.076, 0.714, 0.125, 20)
  cylinder(teaTable, wood, 0, 0.816, 0, 0.519, 0.085, 0.46, 32)
  cylinder(teaTable, oak, 0, 0.872, 0, 0.518, 0.056, 0.519, 32)
  const tea = group(teaTable, 0.25, 0.902, -0.164)
  cylinder(tea, cream, 0, 0.022, 0, 0.177, 0.043, 0.125, 24)
  cylinder(tea, teal, 0, 0.117, 0, 0.131, 0.15, 0.077, 24)
  cylinder(tea, ivory, 0, 0.192, 0, 0.132, 0.019, 0.131, 24)
  cylinder(tea, walnut, 0, 0.205, 0, 0.114, 0.01, 0.114, 24)
  wire(tea, teal, 0.018, [
    [0.107, 0.162, 0],
    [0.176, 0.151, 0],
    [0.158, 0.086, 0],
    [0.086, 0.081, 0],
  ])
  const sweets = moving(room, 15.48, 0.919, 0.803)
  cylinder(sweets, teal, 0, 0.012, 0, 0.314, 0.037, 0.283)
  cylinder(sweets, ivory, 0, 0.035, 0, 0.291, 0.014, 0.284)
  for (let i = 0; i < 5; i++) {
    cylinder(sweets, i % 2 === 0 ? ivory : 0xe9ae62, 0, 0.071 + i * 0.061, 0, 0.223, 0.062, 0.223, 32)
  }
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6
    dot(sweets, ivory, 0.186 * cos(a), 0.346, 0.186 * sin(a), 0.059, 0.046, 0.059)
    if (!(i % 2)) dot(sweets, rose, 0.182 * cos(a), 0.191, 0.182 * sin(a), 0.048, 0.031, 0.048)
  }
  const berry = moving(sweets)
  dot(berry, 0xd92e30, 0, 0.444, 0, 0.11, 0.129, 0.108)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      y = -0.078 + 0.014 * i
    const r = 0.108 * Math.sqrt(1 - (y / 0.13) ** 2)
    dot(berry, honey, r * cos(a), 0.444 + y, r * sin(a), 0.008, 0.012, 0.008)
    if (!(i % 3)) {
      const leaf = group(berry, 0, 0.558, 0)
      leaf.rotation.y = i * 2.6
      dot(leaf, teal, 0.041, 0, 0, 0.069, 0.016, 0.028).rotation.z = -0.23
    }
  }
  // The lined cabinet combines loose bindings with a display copy that opens.
  const library = group(room, 16.81, 0, -2.704)
  shade(library, 0, 0.01, 0.1, 3.33, 1.86)
  box(library, walnut, 0, 0.956, -0.318, 2.286, 1.725, 0.109)
  for (const s of [-1, 1]) box(library, wood, s * 1.12, 0.932, 0, 0.117, 1.804, 0.803, 0.015)
  for (const y of [0.157, 0.982, 1.823]) box(library, oak, 0, y, 0, 2.352, 0.124, 0.803, 0.023)
  for (let i = 0; i < 2; i++) {
    const shelf = i * 0.826 + 0.222
    for (let j = 0; j < 8; j++) {
      const x = -0.97 + 0.159 * j
      const h = 0.448 + 0.11 * (1 + sin(3.82 * j + i * 2.6))
      box(library, swatches[(j + i * 2) % 6], x, shelf + h / 2, 0.084, 0.151, h, 0.553, 0.01)
      box(library, cream, x, shelf + h - 0.093, 0.364, 0.104, 0.039, 0.01)
      box(library, ivory, x, shelf + 0.061, 0.364, 0.106, 0.021, 0.01)
    }
    for (let j = 0; j < 4; j++) {
      const x = 0.684 + 0.032 * sin(j * 3.75)
      box(
        library,
        swatches[(j * 5 + 2 * i) % 6],
        x,
        shelf + j * 0.149 + 0.074,
        0.063,
        0.642,
        0.143,
        0.537,
        0.012,
      )
      box(library, ivory, x, shelf + j * 0.149 + 0.074, 0.332, 0.573, 0.095, 0.015)
    }
  }
  const boardArt = artwork(560, 340, (c) => {
    c.fillStyle = '#b97750'
    c.fillRect(0, 0, 560, 340)
    function sheet(x, y, angle, draw) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.fillStyle = '#603526'
      c.fillRect(-112, -62, 233, 137)
      c.fillStyle = milk
      c.fillRect(-116, -68, 232, 136)
      draw()
      c.fillStyle = '#f4c665'
      c.fillRect(-22, -75, 44, 18)
      c.restore()
    }
    sheet(149, 94, -0.079, () => placeArt(c, car, 0, 0, 0.648))
    sheet(422, 96, 0.079, () => {
      placeArt(c, duck, -41, 8, 0.927)
      placeArt(c, duck, 57, 20, 0.657, true)
    })
    sheet(139, 249, 0.074, () => {
      c.lineWidth = 3
      c.strokeStyle = '#566f68'
      c.stroke(
        new Path2D(
          'M-107 4Q-18 -55 99 3V25Q-1 -32 -107 23Z M-83 15V56 M-61 7V56 M48 3V56 M71 11V56 M-21-29Q-2-52 23-27Z',
        ),
      )
      placeArt(c, duck, -23, 32, 0.422)
    })
    sheet(416, 248, -0.071, () => {
      for (let i = 0; i < 5; i++) {
        const x = -85 + i * 42
        disc(c, [sky, '#efd46e', '#d94740', '#54856a', line][i], x, -21, 17)
        c.fillStyle = '#d0906e'
        c.fillRect(x - 13, 15, 26, 4)
        c.fillRect(x - 9, 25, 18, 3)
      }
    })
  })
  box(room, walnut, 16.86, 4, -3.118, 2.27, 1.492, 0.143, 0.033)
  print(room, boardArt, 16.86, 4, -3.039, 2.15, 1.371)
  const edition = moving(room, 16.55, 1.89, -2.539)
  box(edition, teal, 0, 0.587, 0, 0.834, 1.149, 0.176, 0.02)
  box(edition, cream, 0, 0.589, 0.081, 0.804, 1.107, 0.141, 0.017)
  const inside = artwork(312, 430, (c) => {
    c.fillStyle = milk
    c.fillRect(0, 0, 312, 430)
    placeArt(c, duck, 141, 173, 1.84)
    c.fillStyle = line
    c.fillRect(60, 318, 185, 5)
    c.fillRect(60, 338, 142, 5)
  })
  print(edition, inside, 0, 0.589, 0.16, 0.793, 1.084)
  const cover = moving(edition, -0.413, 0.587, 0.163)
  box(cover, teal, 0.413, 0, 0, 0.834, 1.149, 0.04, 0.016)
  const coverArt = artwork(312, 430, (c) => {
    c.fillStyle = '#177770'
    c.fillRect(0, 0, 312, 430)
    disc(c, '#f9dc8f', 157, 243, 137)
    placeArt(c, car, 154, 251, 0.938)
    c.fillStyle = milk
    c.textAlign = 'center'
    c.font = 'bold 35px sans-serif'
    c.fillText('みずいろの車', 156, 73, 260)
  })
  print(cover, coverArt, 0.413, 0, 0.022, 0.798, 1.108)
  const bouquet = group(library, 0.777, 1.89, 0.057)
  dot(bouquet, clay, 0, 0.203, 0, 0.197, 0.214, 0.198)
  cylinder(bouquet, rose, 0, 0.41, 0, 0.103, 0.174, 0.092, 16)
  for (const s of [-1, 0, 1]) {
    const a = group(bouquet, 0, 0.461, 0)
    a.rotation.z = s * 0.311
    cylinder(a, teal, 0, 0.22, 0, 0.014, 0.468, 0.014, 8)
    dot(a, teal, -0.071, 0.18, 0, 0.106, 0.052, 0.037).rotation.z = -0.62
    for (let i = 0; i < 5; i++)
      dot(a, ivory, 0.085 * cos(i * 1.257), 0.442 + 0.085 * sin(i * 1.257), 0, 0.069, 0.069, 0.038)
    dot(a, honey, 0, 0.443, 0.024, 0.071, 0.071, 0.054)
  }
  // Reading corner.
  const chair = group(room, 16.86, 0, 0.75)
  chair.rotation.y = -0.16
  shade(chair, 0, 0.018, 0.11, 2.39, 2.18)
  cylinder(chair, teal, 0, 0.011, 0.147, 1.285, 0.019, 1.284, 42).scale.z = 0.863
  cylinder(chair, mint, 0, 0.02, 0.147, 1.19, 0.013, 1.19, 42).scale.z = 0.863
  for (const s of [-1, 1]) {
    for (const z of [-0.492, 0.492]) cylinder(chair, walnut, 0.521 * s, 0.134, z, 0.061, 0.268, 0.048, 10)
    box(chair, rose, 0.593 * s, 0.623, 0.034, 0.208, 0.626, 1.16, 0.087)
  }
  box(chair, rose, 0, 0.324, 0, 1.37, 0.266, 1.22, 0.089)
  box(chair, 0xe99168, 0, 0.489, 0.046, 1.037, 0.222, 1.12, 0.08)
  box(chair, rose, 0, 0.99, -0.567, 1.395, 1.431, 0.302, 0.089).rotation.x = -0.138
  for (const x of [-0.314, 0, 0.314]) dot(chair, walnut, x, 1.289, -0.46, 0.044, 0.044, 0.031)
  // A blanket tucked over the arm, with a striped border and small tassels.
  box(chair, honey, 0.59, 0.949, 0.204, 0.27, 0.063, 0.588, 0.014)
  box(chair, honey, 0.727, 0.694, 0.204, 0.056, 0.522, 0.588, 0.009)
  for (const y of [0.477, 0.535]) box(chair, ivory, 0.759, y, 0.205, 0.012, 0.029, 0.586)
  for (let i = 0; i < 7; i++) box(chair, ivory, 0.732, 0.391, -0.037 + i * 0.081, 0.026, 0.095, 0.044)
  const light = group(room, 17.72, 0, -0.155)
  cylinder(light, walnut, 0, 0.064, 0, 0.249, 0.118, 0.299)
  cylinder(light, wood, 0, 1.352, 0, 0.035, 2.65, 0.035, 12)
  cylinder(light, honey, 0, 2.471, 0, 0.262, 0.465, 0.414, 24)
  cylinder(light, ivory, 0, 2.245, 0, 0.416, 0.046, 0.427, 24)
  dot(light, ivory, 0, 2.219, 0, 0.171, 0.094, 0.171)
  dot(light, walnut, 0, 2.726, 0, 0.056, 0.064, 0.056)
  const over = { sketch: 0, cake: 0, books: 0 }
  let selected = 0,
    previous = 0,
    turn = 1,
    bite = 0,
    read = 0
  function update({ time = 0, dt = 0.016, motion = true, states = {}, hover, dark = states.world?.night }) {
    // Looking around or turning pages in place is still one visit.
    if (states.place && !states.inScreen && !states.area) {
      const here = states.place === 'atelier'
      if (here && !inAtelier && visits < 3) revisit()
      inAtelier = here
    }
    const step = motion ? 1 - Math.exp(-dt * 10) : 1
    const t = motion ? time : 0
    pane.material = views[dark ? 1 : 0]
    for (const k in over) over[k] += ((hover === k ? 1 : 0) - over[k]) * step
    const id = states.sketch || 0
    if (id !== selected) {
      previous = selected
      selected = id
      turn = 0
    }
    turn = motion ? Math.min(1, turn + dt * 1.65) : 1
    board.rotation.x = -0.48 + over.sketch * 0.102
    board.position.y = 1.841 + over.sketch * 0.052
    left.material = pages[turn === 1 ? selected : previous]
    right.material = pages[selected]
    const angle = turn * turn * (3 - 2 * turn) * PI
    fold.visible = turn < 0.5
    fold.material = pages[previous]
    fold.rotation.y = -angle
    reverse.visible = turn >= 0.5 && turn < 1
    reverse.material = pages[selected]
    reverse.rotation.y = PI - angle
    right.rotation.y = turn === 1 ? -0.127 * over.sketch : 0
    bite += ((states.cake ? 1 : 0) - bite) * step
    read += ((states.books ? 1 : 0) - read) * step
    sweets.position.y = 0.919 + over.cake * (0.086 + 0.012 * sin(t * 4))
    sweets.rotation.y = bite * PI * 0.75
    berry.position.y = sin(bite * PI) * 0.158
    berry.rotation.z = 0.117 * over.cake
    edition.position.y = 1.89 + over.books * 0.136 + read * 0.178
    edition.rotation.x = -0.19 + over.books * 0.166
    edition.rotation.y = 0.134 + 0.29 * read
    cover.rotation.y = -1.38 * read - 0.133 * over.books
  }
  update({ motion: false })
  return {
    update,
    zones,
    pages: pages.map((m) => m.map.image),
    get edition() {
      return Math.max(1, visits)
    },
  }
}

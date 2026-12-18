// One continuous floor. Short returns on the two dividing walls leave a clear view across the rooms.
function buildHouseShell({ room, box, wood }) {
  const pine = 0xdb9051
  box(room, 0x834629, 7.025, -0.285, 2.185, 22.65, 0.52, 11.27, 0.14)
  for (let i = 0; i < 23; i++) {
    const z = 7.575 - i * 0.49
    const start = -4.265
    let x = start,
      joint = 1.74 + ((i * 3.71) % 5.1)
    while (x < 18.29) {
      const end = Math.min(18.31, x + joint)
      box(
        room,
        [0xe4a66d, 0xeab481, 0xe8a970, 0xe9b17b][(i + Math.floor(x + 5)) % 4],
        (x + end) / 2,
        -0.05,
        z,
        end - x - 0.013,
        0.1,
        0.48,
        0.012,
      )
      x = end
      joint = 6.15
    }
  }
  for (const [a, b, tint] of [
    [-4.26, 4.3, 0xffe8c6],
    [4.3, 11.65, 0xaad1bf],
    [11.65, 18.31, 0xf6c5ae],
  ]) {
    box(room, tint, (a + b) / 2, 2.55, -3.35, b - a, 5.15, 0.23, 0.03)
  }
  box(room, 0x8ab2a2, -4.15, 2.55, 2.185, 0.23, 5.15, 11.27, 0.04)
  for (const y of [0.16, 5.14]) {
    box(room, pine, 7.025, y, -3.33, 22.67, 0.22, 0.34, 0.037)
    box(room, pine, -4.15, y, 2.185, 0.34, 0.22, 11.28, 0.037)
  }
  for (const [x, z] of [
    [18.2, -3.33],
    [-4.15, 7.66],
    [-4.04, -3.24],
  ])
    box(room, pine, x, 2.56, z, 0.26, 5.15, 0.29, 0.042)
  for (const x of [4.3, 11.65]) {
    box(room, 0xffebce, x, 2.55, -2.64, 0.18, 5.14, 1.44, 0.03)
    box(room, wood, x, 2.56, -1.96, 0.2, 5.15, 0.2, 0.024)
    box(room, pine, x, 5.14, -2.6, 0.27, 0.22, 1.7, 0.04)
  }
}

function buildLivingRoom(kit, atelier) {
  const {
    room,
    group,
    moving,
    box,
    orb,
    cylinder,
    artwork,
    print,
    shade,
    wire,
    wood,
    cream,
    ivory,
    teal,
    ink,
    clay,
    plant,
  } = kit
  const walnut = 0x824525,
    pine = 0xe19b59,
    butter = 0xffba35,
    blue = 0x79bfcc
  const half = Math.PI / 2
  const floorPrint = (material, x, y, z, w, h) => {
    // Keep the road and play mat clear of the floor at shallow viewing angles.
    // Draw before contact shadows without writing depth through transparent texels.
    material.polygonOffset = true
    material.polygonOffsetFactor = -1
    material.polygonOffsetUnits = -1
    material.depthWrite = false
    const paper = print(room, material, x, y, z, w, h)
    paper.renderOrder = -1
    paper.rotation.x = -half
    return paper
  }
  // The soft road follows the same turning radius as the ride-on car.
  const road = artwork(1392, 456, (c) => {
    c.scale(100, 100)
    c.beginPath()
    c.roundRect(0.91, 0.88, 12.08, 2.8, 1.36)
    for (const [w, color] of [
      [1.35, '#af7d54'],
      [1.31, '#f7da9d'],
      [1.18, '#718481'],
      [1.05, '#667574'],
    ]) {
      c.lineWidth = w
      c.strokeStyle = color
      c.stroke()
    }
    c.lineWidth = 0.04
    c.strokeStyle = '#f8edcf'
    c.setLineDash([0.27, 0.2])
    c.stroke()
    c.fillStyle = '#fff5d7'
    for (const x of [2.35, 9.5]) {
      for (let i = 0; i < 6; i++) c.fillRect(x, 0.4 + i * 0.17, 0.62, 0.09)
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? '#344448' : '#fff2cc'
        c.fillRect(5.69 + j * 0.14, 3.12 + i * 0.14, 0.141, 0.141)
      }
    for (const x of [3.95, 8.37, 10.12]) {
      c.fillStyle = '#f5ba50'
      c.beginPath()
      c.moveTo(x - 0.15, 3.32)
      c.lineTo(x + 0.2, 3.68)
      c.lineTo(x - 0.15, 4.04)
      c.lineTo(x - 0.15, 3.86)
      c.lineTo(x + 0.025, 3.68)
      c.lineTo(x - 0.15, 3.5)
      c.fill()
    }
  })
  floorPrint(road, 9.66, 0.009, 5.06, 13.92, 4.56)
  const mat = artwork(768, 396, (c, w, h) => {
    c.fillStyle = '#fdf0bb'
    c.beginPath()
    c.roundRect(0, 0, w, h, 45)
    c.fill()
    c.lineWidth = 10
    c.strokeStyle = '#95b48b'
    c.beginPath()
    c.roundRect(19, 19, w - 38, h - 38, 33)
    c.stroke()
    c.beginPath()
    c.roundRect(117, 76, 520, 228, 97)
    c.strokeStyle = '#b07d48'
    c.lineWidth = 32
    c.stroke()
    c.strokeStyle = '#ffe6ae'
    c.lineWidth = 21
    c.stroke()
    c.strokeStyle = '#b07d48'
    c.lineWidth = 39
    c.setLineDash([6, 15])
    c.stroke()
    for (let i = 0; i < 13; i++) {
      c.fillStyle = i % 3 ? '#70a888' : '#afd0a0'
      const x = 153 + ((i * 133) % 408),
        y = 135 + ((i * 77) % 120)
      c.beginPath()
      c.arc(x, y, 17, 0, 7)
      c.fill()
    }
  })
  floorPrint(mat, 8.75, 0.011, 1.9, 3.97, 1.94)

  function couch(x, z, w, angle, color) {
    const seat = group(room, x, 0, z)
    seat.rotation.y = angle
    shade(seat, 0, 0, 0, w + 1.1, 2.32)
    for (const side of [-1, 1]) {
      for (const j of [-1, 1])
        cylinder(seat, walnut, side * (w * 0.5 - 0.235), 0.15, j * 0.44, 0.08, 0.29, 0.076)
      box(seat, color, side * (w / 2 - 0.12), 0.61, 0.04, 0.29, 0.86, 1.39, 0.12)
      box(seat, color, side * (w / 4 - 0.057), 0.548, 0.12, w / 2 - 0.17, 0.25, 1.12, 0.092)
      box(seat, color, side * (w / 4 - 0.055), 1, -0.48, w / 2 - 0.13, 0.98, 0.31, 0.11).rotation.x = -0.12
      const pillow = box(
        seat,
        side < 0 ? butter : cream,
        side * (w / 2 - 0.54),
        0.894,
        -0.11,
        0.59,
        0.57,
        0.22,
        0.09,
      )
      pillow.rotation.set(-0.21, 0.23 * side, -0.2 * side)
    }
    box(seat, color, 0, 0.32, 0, w, 0.34, 1.32, 0.11)
    return seat
  }
  couch(10.27, -0.71, 2.19, -0.35, teal)
  const sofa = couch(-0.97, 5.94, 3.62, 0.24, 0x47877e)
  // A folded blanket over the sofa arm.
  for (const side of [-1, 1]) box(sofa, 0xd97847, 1.69 + side * 0.17, 0.782, 0.26, 0.04, 0.66, 0.69, 0.018)
  box(sofa, 0xffbd72, 1.69, 1.053, 0.26, 0.36, 0.081, 0.69, 0.025)
  for (let i = 0; i < 5; i++) box(sofa, cream, 1.865, 0.48, 0.017 + i * 0.117, 0.026, 0.13, 0.038)
  plant(room, -3.42, 0, 6.51, 0.88)
  plant(room, 17.47, 0.01, 5.89, 1.02)
  const table = moving(room, 7.04, 0, -0.38)
  shade(table, 0, 0, 0, 3.15, 2.96)
  for (const a of [0, 2.095, 4.19]) {
    const leg = group(table)
    leg.rotation.y = a
    cylinder(leg, wood, 0, 0.397, 0.66, 0.079, 0.83, 0.05).rotation.x = -0.17
  }
  cylinder(table, pine, 0, 0.79, 0, 1.043, 0.14, 1.02, 56)
  cylinder(table, 0xf3ba76, 0, 0.872, 0, 1.034, 0.035, 1.04, 56)
  cylinder(table, cream, -0.22, 0.908, 0.07, 0.45, 0.033, 0.423)
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57
    const fruit = group(table, -0.22 + 0.207 * Math.sin(a), 1.06, 0.07 + 0.19 * Math.cos(a))
    orb(fruit, i % 2 ? 0xed6d32 : butter, 0, 0, 0, 0.163, 0.142, 0.163)
    orb(fruit, teal, 0.017, 0.144, 0, 0.074, 0.023, 0.047)
  }
  for (const dx of [-0.57, 0.54]) {
    cylinder(table, dx > 0 ? teal : cream, dx, 1, -0.419, 0.143, 0.205, 0.115)
    cylinder(table, 0xaabb50, dx, 1.102, -0.419, 0.123, 0.01)
  }
  for (const x of [5.55, 8.47]) {
    cylinder(room, wood, x, 0.28, -0.32, 0.27, 0.554, 0.33)
    cylinder(room, clay, x, 0.594, -0.32, 0.376, 0.126, 0.36)
    shade(room, x, 0, -0.32, 1.04, 1.07)
  }
  // The storybook stands open so the illustrations are visible from a child's height.
  const story = moving(room, 9.96, 0.04, 1.18)
  story.rotation.y = -0.42
  shade(room, story.position.x, 0.012, story.position.z, 1.64, 0.95)
  const sheets = []
  for (const side of [-1, 1]) {
    const leaf = moving(story)
    box(leaf, clay, side * 0.246, 0.025, 0, 0.492, 0.04, 0.65, 0.015)
    box(leaf, cream, side * 0.238, 0.074, 0, 0.451, 0.06, 0.62, 0.015)
    const illustration = artwork(216, 288, () => {})
    print(leaf, illustration, side * 0.239, 0.107, 0, 0.44, 0.61).rotation.x = -half
    sheets.push({ leaf, illustration })
  }
  // Print the current spread from the studio onto both pages on the play mat.
  let lastPage, lastEdition
  function printBook(page) {
    if (lastPage === page && lastEdition === atelier.edition) return
    const image = atelier.pages[page]
    sheets.forEach(({ illustration }, i) => {
      const c = illustration.map.image.getContext('2d')
      c.fillStyle = '#fff8d9'
      c.fillRect(0, 0, 216, 288)
      c.drawImage(image, i * 400, 0, 400, 450, 0, 7, 216, 239)
      c.fillStyle = '#815334'
      c.fillRect(19, 252, 167, 4)
      c.fillRect(19, 264, 113, 4)
      illustration.map.needsUpdate = true
    })
    lastPage = page
    lastEdition = atelier.edition
  }
  // Low toy garage on the island in the middle of the circuit.
  const garage = group(room, 10.22, 0.008, 5.06)
  const modelCars = []
  box(garage, wood, 0, 0.041, 0, 3.16, 0.082, 1.08, 0.029)
  for (const x of [-1.48, -0.52, 0.52, 1.48]) {
    box(garage, cream, x, 0.345, -0.426, 0.107, 0.592, 0.107, 0.015)
    box(garage, cream, x, 0.345, 0.426, 0.107, 0.592, 0.107, 0.015)
  }
  box(garage, pine, 0, 0.641, 0, 3.18, 0.12, 1.08, 0.028)
  box(garage, teal, 0, 0.727, -0.468, 3.1, 0.19, 0.155, 0.014)
  const garageSign = artwork(400, 72, (c) => {
    c.fillStyle = '#bb4739'
    c.fillRect(0, 0, 400, 72)
    c.font = 'bold 45px monospace'
    c.textAlign = 'center'
    c.fillStyle = '#fff5d4'
    c.fillText('P   5 0 0', 200, 52)
  })
  print(garage, garageSign, 0, 0.645, 0.553, 1.85, 0.304)
  function toy(parent, x, y, z, body, angle) {
    const car = moving(parent, x, y, z)
    car.rotation.y = angle
    box(car, body, 0, 0.138, 0, 0.37, 0.19, 0.648, 0.057)
    box(car, ink, 0, 0.26, -0.038, 0.32, 0.132, 0.366, 0.036)
    box(car, body, 0, 0.326, -0.03, 0.342, 0.049, 0.373, 0.019)
    box(car, body, 0, 0.26, -0.06, 0.34, 0.123, 0.038)
    for (const side of [-1, 1]) {
      box(car, cream, 0.093 * side, 0.16, 0.323, 0.09, 0.049, 0.016, 0.006)
      for (const axle of [-0.197, 0.195])
        cylinder(car, ink, 0.174 * side, 0.089, axle, 0.083, 0.068, 0.083, 12).rotation.z = half
    }
    return car
  }
  for (const [i, c] of [clay, butter, blue].entries())
    modelCars.push(toy(garage, i - 1, 0.086, 0.064, c, (i - 1) * -0.14))
  const truck = toy(garage, -0.67, 0.71, 0, ivory, half)
  box(truck, clay, 0, 0.374, 0, 0.243, 0.056, 0.055, 0.014)
  toy(garage, 0.78, 0.71, 0, blue, half)
  toy(room, 7.84, 0.015, 1.294, clay, 1.38)
  toy(room, 8.44, 0.015, 1.273, blue, 1.64)
  // Children's television. The drawing on the easel can become a programme.
  const tv = moving(room, 8.1, 2.65, -2.805)
  box(tv, walnut, 0, 0, 0, 3.71, 2.249, 0.363, 0.097)
  box(tv, ink, 0, 0.013, 0.176, 3.61, 2.12, 0.13, 0.07)
  orb(tv, 0xbdff94, 1.639, -1.03, 0.25, 0.025)
  box(room, wood, 8.1, 0.774, -2.572, 4.388, 1.102, 0.999, 0.035)
  box(room, pine, 8.1, 1.342, -2.572, 4.52, 0.116, 1.12, 0.044)
  box(room, walnut, 8.1, 0.772, -2.051, 4.222, 0.892, 0.074)
  for (const side of [-1, 1]) {
    box(room, pine, 8.1 + 0.887 * side, 0.772, -2.003, 0.087, 0.94, 0.108)
    for (const z of [-2.87, -2.29]) cylinder(room, wood, 8.1 + 1.85 * side, 0.15, z, 0.081, 0.3)
    box(tv, ink, side * 1.25, -1.16, 0, 0.088, 0.2, 0.149)
    box(tv, ink, side * 1.25, -1.218, 0, 0.5, 0.048, 0.41, 0.016)
    for (let i = 0; i < 6; i++) {
      box(
        room,
        [clay, blue, cream, butter, teal, 0x678ab3][i],
        8.1 + side * (1.081 + i * 0.176),
        0.7,
        -1.996,
        0.156,
        0.6 + 0.104 * (i % 3),
        0.192,
        0.011,
      )
    }
  }
  for (let i = 0; i < 2; i++)
    box(room, i ? ivory : ink, 8.1, 0.46 + i * 0.23, -1.995, 1.18, 0.192, 0.236, 0.023)
  box(room, ink, 8.25, 0.707, -1.872, 0.639, 0.037, 0.016)
  const screen = artwork(512, 288, () => {})
  const ctx = screen.map.image.getContext('2d')
  screen.map.generateMipmaps = false
  screen.map.minFilter = screen.map.magFilter
  print(tv, screen, 0, 0.021, 0.247, 3.46, 1.946)
  function drawTV(time, scene, frame) {
    const c = ctx
    const fill = (color, ...args) => {
      c.fillStyle = color
      c.fillRect(...args)
    }
    const disc = (color, x, y, r) => {
      c.beginPath()
      c.arc(x, y, r, 0, 7)
      c.fillStyle = color
      c.fill()
    }
    if (scene === 1 && atelier.pages?.[frame]) {
      c.drawImage(atelier.pages[frame], 0, 0, 512, 288)
    } else if (scene === 2) {
      fill('#17384b', 0, 0, 512, 288)
      for (let i = 0; i < 44; i++)
        fill('#fff5d2', (i * 167) % 512, (i * 63 + Math.floor(time * 16)) % 288, 5, 5)
      for (let i = 0; i < 5; i++) {
        const x = i * 96 + 38,
          y = 138 + Math.floor(Math.sin(time * 1.2 + i) * 8) * 4
        fill('#e29647', x - 34, y, 68, 22)
        fill('#76ca92', x - 34, y, 68, 7)
      }
      const x = 214,
        y = 91 + Math.floor(Math.sin(time * 4) * 8) * 4
      fill('#fff9e5', x, y, 44, 36)
      fill('#fff9e5', x + 25, y - 25, 28, 35)
      fill('#1e3139', x + 41, y - 19, 6, 6)
      fill('#ff9c39', x + 47, y - 6, 16, 8)
    } else {
      fill('#81cee1', 0, 0, 512, 288)
      disc('#ffe995', 414, 61, 38)
      for (let i = 0; i < 4; i++) {
        const x = ((i * 159 - ((time * 16) % 636) + 636) % 636) - 90
        disc('#fffce9', x, 49, 18)
        disc('#fffce9', x + 24, 39, 26)
        disc('#fffce9', x + 51, 48, 18)
        fill('#fffce9', x, 48, 54, 18)
      }
      for (let i = 0; i < 6; i++) disc(i % 2 ? '#85af67' : '#4e9275', i * 123, 269 + (i % 2) * 29, 149)
      fill('#f8ce73', 0, 209, 512, 79)
      for (let i = 0; i < 8; i++) fill('#fff6c5', i * 80 - ((time * 100) % 80), 254, 42, 6)
      c.save()
      c.translate(249, 181 + Math.sin(time * 5) * 3)
      disc('#23595d', -5, 0, 80)
      disc('#fff3cf', -5, 1, 72)
      fill('#23595d', -9, -73, 10, 79)
      c.fillStyle = '#98dfe7'
      c.beginPath()
      c.roundRect(-118, -15, 235, 60, 22)
      c.fill()
      fill('#98dfe7', -83, -24, 154, 39)
      disc('#ffecac', 105, 3, 13)
      for (const x of [-72, 69]) {
        disc('#19353e', x, 42, 28)
        disc('#fefaea', x, 42, 13)
      }
      disc('#fffdf2', 33, -45, 23)
      fill('#e88227', 46, -45, 21, 9)
      disc('#142f32', 41, -52, 4)
      c.restore()
    }
    screen.map.needsUpdate = true
  }
  // The pennants link the children's drawing to the picture-book shelves.
  const cord = []
  for (let i = 0; i <= 12; i++) {
    const x = 4.66 + i * 0.535,
      y = 5.03 - 0.48 * Math.sin((i / 12) * Math.PI)
    cord.push([x, y, -3.067])
    if (i > 0 && i < 12)
      cylinder(
        room,
        [clay, cream, butter, teal, blue][i % 5],
        x,
        y - 0.22,
        -3.04,
        0.251,
        0.42,
        0,
        3,
      ).scale.z = 0.21
  }
  wire(room, walnut, 0.015, cord)
  const zones = {
    television: [8.1, 2.62, -2.65, 3.73, 2.34, 0.53],
    story: [story.position.x, 0.25, story.position.z, 1.12, 0.56, 0.9, -0.42],
    garage: [10.22, 0.49, 5.06, 3.43, 1.08, 1.13],
    fruit: [7.04, 0.69, -0.38, 2.15, 1.29, 2.15],
  }
  let lastFrame,
    raised = 0,
    moved = 0
  function update({ time, dt, motion, states, hover }) {
    const ease = motion ? 1 - Math.exp(-dt * 10) : 1
    const page = states.sketch || 0
    printBook(page)
    const channel = states.tv ?? (states.activity === 'story' ? 1 : 0)
    const tick = motion && channel !== 1 ? Math.floor(time * 10) : 0
    const frame = [channel, page, atelier.edition, tick].join('/')
    if (lastFrame !== frame) {
      drawTV(motion ? time : 0, channel, page)
      lastFrame = frame
    }
    tv.rotation.y += (Number(hover === 'television') * 0.092 - tv.rotation.y) * ease
    table.rotation.y += ((states.fruit ? 0.75 : 0) + (hover === 'fruit' ? 0.19 : 0) - table.rotation.y) * ease
    raised += ((states.story ? 0.63 : hover === 'story' ? 0.24 : 0) - raised) * ease
    story.position.y = 0.04 + 0.34 * raised
    story.rotation.x = raised
    sheets.forEach(({ leaf }, i) => (leaf.rotation.z = (i ? 1 : -1) * (0.105 + 0.25 * raised)))
    moved += ((states.garage ? 1 : 0) - moved) * ease
    for (const [i, car] of modelCars.entries()) {
      car.position.z = 0.06 + moved * (0.32 + 0.06 * Math.cos(i * 2)) + (hover === 'garage' ? 0.06 : 0)
    }
    truck.position.x = -0.67 + 0.15 * Math.sin(moved * Math.PI)
  }
  return { zones, update }
}

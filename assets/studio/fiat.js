// A child-sized open Cinquecento. Local +Z is the nose and the origin is on the floor.
function buildFiat({ T, room, moving, group, mesh, box, cylinder, shade, artwork, print, ivory }) {
  const { sin, cos, PI, sqrt, atan } = Math
  const sides = [-1, 1]
  const tau = 2 * PI
  const radius = 1.36
  const west = 3.62 + radius,
    east = 15.7 - radius
  const front = 6.46,
    back = 3.66
  const straight = east - west,
    short = front - back - 2 * radius
  const half = straight + short + PI * radius,
    length = 2 * half
  const start = 7.1 - west

  // The return half of the circuit is a half-turn of the outbound half.
  // Keep yaw unwrapped so we can integrate the inner and outer wheel travel.
  function pose(lap) {
    const distance = lap * length + start
    const turn = Math.floor(distance / half)
    const s = distance - half * turn
    let x = west + s,
      z = front,
      yaw = 0
    if (s > straight) {
      const cross = Math.max(0, Math.min(short, s - straight - (PI * radius) / 2))
      yaw = (s - straight - cross) / radius
      x = east + radius * sin(yaw)
      z = front - radius + radius * cos(yaw) - cross
    }
    if (turn % 2) {
      x = west + east - x
      z = front + back - z
    }
    return { x, z, yaw: PI / 2 + yaw + PI * turn }
  }

  const car = moving(room)
  const body = moving(car)
  const paint = (color, roughness, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const blue = paint(0x76d1f3, 0.29, 0.07)
  const chrome = paint(0xe5efec, 0.24, 0.22)
  const rubber = 0x252a30,
    trim = 0x374452,
    leather = 0xb66238
  const red = paint(0xb61c2c, 0.25)
  const lamp = paint(0xfff6cd, 0.18)
  const seat = new T.Vector3(0, 0.43, -0.145)
  const grips = sides.map((s) => new T.Vector3(s * 0.145, 0.73, 0.28))
  const axle = 0.49
  // Eight identical spokes and a quarter-turn differential keep the wheels
  // continuous across the lap seam, including when the car comes to rest.
  const tire = length / (24 * tau),
    track = 2.25 * tire
  shade(car, 0, 0, 0, 1.66, 2.29)

  // Join closed contour rings, averaging the normals at the shared seam.
  function skin(parent, material, rings, around, point) {
    const geometry = new T.PlaneGeometry(1, 1, around, rings.length - 1)
    const { position, normal } = geometry.attributes
    for (let j = 0; j < rings.length; j++) {
      for (let i = 0; i <= around; i++) {
        const a = (tau * i) / around
        position.setXYZ(j * (around + 1) + i, ...point(rings[j], sin(a), cos(a)))
      }
    }
    geometry.computeVertexNormals()
    const join = new T.Vector3(),
      other = new T.Vector3()
    for (let i = 0; i < normal.count; i += around + 1) {
      join
        .fromBufferAttribute(normal, i)
        .add(other.fromBufferAttribute(normal, i + around))
        .normalize()
      normal.setXYZ(i, join.x, join.y, join.z)
      normal.setXYZ(i + around, join.x, join.y, join.z)
    }
    return mesh(parent, geometry, material)
  }
  // Bellied lower bumper, curved wings, rounded bonnet and rolled cockpit lip.
  // The last column follows the arch only up to the shoulder of the body.
  const shell = [
    [0.383, 0.706, 0.143, 0, 1],
    [0.438, 0.751, 0.135, 0, 1],
    [0.472, 0.778, 0.148, 0, 1],
    [0.481, 0.79, 0.165, 0, 1],
    [0.483, 0.796, 0.193, 0, 0.97],
    [0.486, 0.796, 0.238, 0, 0.88],
    [0.48, 0.787, 0.304, 0, 0.7],
    [0.478, 0.773, 0.37, 0, 0.5],
    [0.484, 0.758, 0.423, 0, 0.32],
    [0.486, 0.745, 0.455, 0, 0.2],
    [0.481, 0.729, 0.487, 0, 0.1],
    [0.461, 0.704, 0.52, 0, 0.035],
    [0.422, 0.659, 0.549, 0, 0],
    [0.392, 0.581, 0.563, -0.026, 0],
    [0.361, 0.474, 0.568, -0.062, 0],
    [0.344, 0.449, 0.562, -0.068, 0],
    [0.332, 0.432, 0.545, -0.069, 0],
    [0.327, 0.424, 0.519, -0.069, 0],
  ]
  function contour([width, depth, y, offset, flare], s, c) {
    const k = (s ** 4 + c ** 4) ** -0.25
    const x = -width * s * k,
      z = depth * c * k + offset
    const gap = Math.abs(z) - axle
    const arch = sqrt(Math.max(0, 0.218 ** 2 - gap ** 2))
    const edge = Math.min(1, 20 * arch) * (tire - 0.137)
    return [x, y + (arch + edge) * flare, z]
  }
  skin(body, blue, shell, 132, contour)
  skin(
    body,
    trim,
    [shell.at(-1), [0.326, 0.423, 0.493, -0.069, 0], [0.31, 0.412, 0.252, -0.07, 0]],
    48,
    contour,
  )
  box(body, rubber, 0, 0.196, 0, 0.59, 0.117, 1.33, 0.043)

  const sphere = new T.SphereGeometry(1, 16, 10)
  function oval(parent, color, x, y, z, w, h = w, d = w) {
    const m = mesh(parent, sphere, color, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function tube(parent, color, thickness, points) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    return mesh(parent, new T.TubeGeometry(path, 12, thickness, 6), color)
  }
  function bezel(parent, color, x, y, z, r, t) {
    return mesh(parent, new T.TorusGeometry(r, t, 7, 26), color, x, y, z)
  }
  function disc(parent, color, z, r, depth) {
    const m = cylinder(parent, color, 0, 0, z, r, depth, r, 24)
    m.rotation.x = PI / 2
    return m
  }
  const badge = artwork(128, 128, (c) => {
    c.fillStyle = '#fff7e6'
    c.textAlign = 'center'
    c.font = '900 82px sans-serif'
    c.fillText('FIAT', 64, 93, 107)
  })
  function crest(parent, x, y, z, r, yaw = 0, pitch = 0) {
    const root = group(parent, x, y, z)
    root.rotation.set(-pitch, yaw, 0, 'YXZ')
    disc(root, chrome, 0.004, r, 0.014)
    disc(root, red, 0.012, r * 0.825, 0.009)
    print(root, badge, 0, 0, 0.0175, 1.69 * r, 1.65 * r)
  }
  crest(body, 0, 0.381, 0.777, 0.055, 0, 0.17)
  crest(body, 0, 0.395, -0.774, 0.045, PI, 0.18)
  const wheels = []
  for (const side of sides) {
    // Two pairs of round lights with a chrome bezel and a raised glass cap.
    for (const [x, y, z, r, yaw, pitch] of [
      [0.319, 0.427, 0.717, 0.103, 0.502, 0.26],
      [0.3, 0.276, 0.756, 0.051, 0.42, 0.08],
    ]) {
      const lens = group(body, x * side, y, z)
      lens.rotation.set(-pitch, yaw * side, 0, 'YXZ')
      oval(lens, trim, 0, 0, -0.005, r * 1.12, r * 1.12, 0.042)
      bezel(lens, chrome, 0, 0, 0.016, r * 0.965, r * 0.113)
      oval(lens, lamp, 0, 0, 0.015, r * 0.884, r * 0.884, 0.032)
      oval(lens, ivory, -r * 0.21, r * 0.34, 0.043, r * 0.32, r * 0.125, 0.004)
    }
    const rear = group(body, side * 0.33, 0.366, -0.724)
    rear.rotation.set(-0.18, PI - side * 0.5, 0, 'YXZ')
    box(rear, chrome, 0, 0, 0, 0.135, 0.226, 0.048, 0.022)
    box(rear, red, 0, 0, 0.017, 0.119, 0.212, 0.051, 0.024)
    box(rear, ivory, 0, -0.028, 0.042, 0.087, 0.027, 0.008)
    for (const dy of [-0.014, 0.014]) {
      tube(body, chrome, 0.009, [
        [side * 0.04, 0.38 + dy, 0.791],
        [side * 0.13, 0.38 + dy, 0.785],
        [side * 0.221, 0.398 + dy * 0.36, 0.768],
      ])
    }
    tube(body, chrome, 0.015, [
      [side * 0.037, 0.33, -0.785],
      [side * 0.145, 0.328, -0.78],
      [side * 0.21, 0.325, -0.771],
    ])
    tube(body, chrome, 0.013, [
      [side * 0.205, 0.23, 0.794],
      [side * 0.285, 0.211, 0.774],
      [side * 0.375, 0.212, 0.716],
    ])
    tube(body, chrome, 0.011, [
      [side * 0.09, 0.276, -0.794],
      [side * 0.213, 0.277, -0.784],
      [side * 0.35, 0.263, -0.737],
    ])
    // Flank, flush handles, amber side marker, mirror stalk and mirror.
    oval(body, chrome, side * 0.477, 0.438, -0.175, 0.012, 0.022, 0.073)
    oval(body, 0xff9a24, side * 0.479, 0.42, 0.288, 0.013, 0.02, 0.032)
    tube(body, chrome, 0.012, [
      [side * 0.482, 0.207, -0.25],
      [side * 0.487, 0.203, 0],
      [side * 0.482, 0.207, 0.25],
    ])
    tube(body, trim, 0.018, [
      [side * 0.431, 0.53, 0.215],
      [side * 0.45, 0.574, 0.222],
      [side * 0.493, 0.608, 0.218],
    ])
    oval(body, blue, side * 0.494, 0.62, 0.225, 0.069, 0.052, 0.041)
    oval(body, chrome, side * 0.494, 0.62, 0.197, 0.056, 0.043, 0.016)

    for (const end of sides) {
      const mount = moving(car, side * track, tire, end * axle)
      const wheel = moving(mount)
      shade(car, side * track, 0, end * axle, 0.35, 0.55)
      wheels.push({ side, end, mount, wheel })
      const outer = group(wheel)
      outer.rotation.y = (side * PI) / 2
      // Rounded rubber sidewalls wrap an eight-spoke alloy wheel.
      skin(
        outer,
        rubber,
        [
          [0.003, -0.071],
          [0.137, -0.071],
          [tire - 0.012, -0.058],
          [tire, -0.035],
          [tire, 0.033],
          [tire - 0.008, 0.057],
          [tire - 0.028, 0.072],
          [0.126, 0.072],
          [0.116, 0.062],
        ],
        32,
        ([r, z], s, c) => [r * s, r * c, z],
      )
      disc(outer, trim, 0.056, 0.12, 0.023)
      bezel(outer, chrome, 0, 0, 0.07, 0.115, 0.008)
      for (let j = 0; j < 8; j++) {
        const spoke = group(outer)
        spoke.rotation.z = (j * PI) / 4
        box(spoke, chrome, 0.005, 0.07, 0.071, 0.022, 0.085, 0.013).rotation.z = -0.1
      }
      disc(outer, chrome, 0.075, 0.045, 0.02)
      disc(outer, red, 0.087, 0.026, 0.007)
    }
  }
  // Smiling lower grille, vanity plates and contrasting upholstery.
  oval(body, rubber, 0, 0.222, 0.791, 0.25, 0.058, 0.018)
  const plate = artwork(300, 98, (c, w, h) => {
    c.fillStyle = '#fff4d4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#244691'
    c.fillRect(0, 0, 28, h)
    c.fillRect(w - 28, 0, 28, h)
    c.textAlign = 'center'
    c.font = 'bold italic 94px sans-serif'
    c.fillStyle = '#26362f'
    c.fillText('500', w / 2, 83)
  })
  for (const s of sides) {
    const sign = group(body, 0, 0.238, s * 0.81)
    sign.rotation.y = s === 1 ? 0 : PI
    box(sign, trim, 0, 0, 0, 0.262, 0.092, 0.023, 0.009)
    print(sign, plate, 0, 0, 0.012, 0.246, 0.08)
  }
  box(body, leather, 0, 0.363, seat.z, 0.58, 0.134, 0.42, 0.063)
  box(body, leather, 0, 0.53, -0.407, 0.57, 0.327, 0.108, 0.051).rotation.x = -0.1
  box(body, ivory, 0, 0.55, -0.353, 0.45, 0.223, 0.043, 0.021).rotation.x = -0.1
  for (let i = -2; i <= 2; i++)
    box(body, leather, i * 0.079, 0.542, -0.327, 0.006, 0.153, 0.005).rotation.x = -0.1
  // Low dashboard, instrument dial and chunky steering wheel.
  const column = group(body, 0, 0.73, 0.28)
  column.rotation.x = 0.98
  disc(column, trim, 0.142, 0.038, 0.284)
  const steering = moving(column)
  bezel(steering, trim, 0, 0, 0, 0.145, 0.022)
  for (const a of [-PI / 2, PI / 2, PI]) {
    const spoke = group(steering)
    spoke.rotation.z = a
    box(spoke, chrome, 0, 0.081, 0, 0.037, 0.106, 0.021)
  }
  disc(steering, trim, 0, 0.057, 0.052)
  disc(steering, red, -0.029, 0.033, 0.01)
  oval(body, blue, 0, 0.568, 0.409, 0.172, 0.082, 0.12)
  oval(body, trim, 0, 0.589, 0.328, 0.103, 0.054, 0.022)

  // The floor contact shadows follow the car; never bake its silhouette into the floor.
  const lengthScale = 1 / length
  let response = 0
  function update({ time = 0, dt = 0.016, motion = true, hover, states = {} } = {}) {
    const lap = states.lap || 0
    const { x, z, yaw } = pose(lap)
    car.position.set(x, 0, z)
    car.rotation.y = yaw
    // Anticipate the turn, including the short straight between the two quarter arcs.
    const bend = pose(lap + 0.34 * lengthScale).yaw - pose(lap - 0.16 * lengthScale).yaw
    response += (Number(hover === 'fiat') - response) * (motion ? 1 - Math.exp(-dt * 13) : 1)
    for (const { mount, wheel, side, end } of wheels) {
      mount.rotation.y = end > 0 ? atan((2 * axle * bend) / (0.5 - side * track * bend)) : 0
      wheel.rotation.x = (lap * length - side * track * (yaw - PI / 2)) / tire
    }
    steering.rotation.z = -bend * 1.32
    body.rotation.z = 0.084 * bend
    body.rotation.x = motion ? -0.029 * response * (1 + 0.62 * sin(10 * time)) : 0
    lamp.emissive.setRGB(1.8 * response, 1.25 * response, 0.27 * response)
    blue.emissive.setRGB(0.04 * response, 0.12 * response, 0.14 * response)
  }
  update({ motion: false })
  return { car, update, length, seat, grips, pose }
}

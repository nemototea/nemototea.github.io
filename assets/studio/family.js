// The figures face local +Z. Keep each animated joint separate from the room's static batches.
function buildFamily({
  T,
  room,
  moving,
  group,
  mesh,
  box,
  orb,
  cylinder,
  ring,
  wire,
  shade,
  sprout,
  ink,
  ivory,
  clay,
  teal,
}) {
  const skin = 0xffc393,
    blush = 0xf47b57,
    coffee = 0x392a2a,
    chestnut = 0x6a3c2d,
    honey = 0xffb739,
    denim = 0x344b59,
    sole = 0xad552f
  const { sin, cos, PI } = Math
  const sides = [-1, 1]
  const people = {
    owner: moving(room, 0.48, 0, 0.98),
    wife: moving(room, 4.98, 0, -0.1),
    toddler: moving(room, 4.85, 0, 2.9),
    baby: moving(room, 1.14, 0, 4.39),
  }
  const { owner, wife, toddler, baby } = people
  owner.rotation.y = 0.85
  wife.rotation.y = -0.08
  toddler.rotation.y = 0.1

  // Share indexed geometry for the small round details.
  const sphere = new T.SphereGeometry(1, 14, 10)
  function bead(p, color, x, y, z, w, h = w, d = w) {
    const m = mesh(p, sphere, color, x, y, z)
    m.scale.set(w, h, d)
    return m
  }

  // Limbs with two moving ends, e.g. an elbow following a teacup or a knee leaving the floor.
  const up = new T.Vector3(0, 1, 0),
    delta = new T.Vector3()
  function limb(p, color, radius) {
    const joint = moving(p)
    cylinder(joint, color, 0, 0.5, 0, radius, 1, radius, 14)
    return (a, b) => {
      delta.subVectors(b, a)
      joint.position.copy(a)
      joint.scale.y = delta.length()
      joint.quaternion.setFromUnitVectors(up, delta.normalize())
    }
  }

  function face(p, scale, hair, glasses = false, hood = false) {
    const head = moving(p)
    head.scale.setScalar(scale)
    orb(head, skin, 0, 0, 0, 0.433, 0.4, 0.414)
    const eyes = moving(head, 0, -0.037, 0)
    for (const s of sides) {
      if (!hood) {
        bead(head, skin, 0.418 * s, -0.038, 0, 0.075, 0.084, 0.069)
        bead(head, blush, 0.46 * s, -0.041, 0.044, 0.024, 0.04, 0.017)
      }
      bead(head, blush, 0.244 * s, -0.124, 0.317, 0.068, 0.04, 0.021).rotation.y = 0.67 * s
      bead(eyes, ink, 0.161 * s, 0, 0.382, 0.033, 0.049, 0.027)
      bead(eyes, ivory, 0.156 * s, 0.015, 0.406, 0.009)
      bead(head, hair, 0.17 * s, 0.065, 0.375, 0.056, 0.016, 0.015).rotation.z = -s * 0.17
      if (glasses) {
        ring(head, ink, 0.171 * s, -0.031, 0.411, 0.127, 0.015).rotation.y = s * 0.29
        wire(head, ink, 0.011, [
          [s * 0.305, -0.02, 0.37],
          [s * 0.415, 0.01, 0.23],
          [s * 0.447, 0.011, 0.008],
        ])
      }
    }
    if (glasses) bead(head, ink, 0, -0.008, 0.448, 0.061, 0.012, 0.012)
    bead(head, 0xffa770, 0, -0.093, 0.405, 0.03, 0.022, 0.025)
    wire(head, coffee, 0.012, [
      [-0.061, -0.146, 0.384],
      [0, -0.173, 0.38],
      [0.061, -0.146, 0.384],
    ])
    return { head, eyes }
  }

  function adult(person, isOwner) {
    const hair = isOwner ? coffee : chestnut
    const shirt = isOwner ? teal : honey
    const torso = moving(person)
    const { head, eyes } = face(torso, 1, hair, isOwner)
    head.position.y = 1.51
    orb(head, hair, 0, 0.079, -0.071, 0.475, 0.421, 0.432)
    orb(head, hair, 0, 0.227, 0.007, 0.457, 0.287, 0.416)
    for (const s of sides) {
      bead(head, hair, s * 0.386, 0.08, 0.159, 0.084, 0.175, 0.1).rotation.z = 0.16 * s
      if (!isOwner) {
        bead(head, honey, s * 0.444, -0.117, 0.05, 0.032)
        bead(head, clay, 0.3 * s, 0.167, 0.312, 0.015, 0.05, 0.014).rotation.z = s * 0.54
      }
    }
    if (isOwner) {
      for (const [x, y, z, r] of [
        [-0.248, 0.251, 0.246, 0.092],
        [-0.105, 0.276, 0.327, 0.127],
        [0.067, 0.296, 0.315, 0.114],
        [0.218, 0.28, 0.241, 0.105],
      ]) {
        orb(head, hair, x, y, z, r, 0.226, 0.094).rotation.z = -0.81
      }
    } else {
      for (const s of sides) {
        orb(head, hair, 0.213 * s, 0.223, 0.276, 0.129, 0.24, 0.113).rotation.z = s * 0.92
      }
      bead(head, hair, 0, 0.014, -0.291, 0.384, 0.373, 0.24)
      bead(head, teal, -0.1, 0.399, -0.236, 0.188, 0.108, 0.154)
      orb(head, hair, -0.118, 0.49, -0.281, 0.202, 0.182, 0.187)
      bead(head, hair, -0.056, 0.54, -0.313, 0.14, 0.119, 0.129)
    }

    shade(person, 0, 0, 0, 1.24, 0.99)
    cylinder(torso, skin, 0, 1.17, 0, 0.14, 0.2)
    orb(torso, shirt, 0, 0.966, 0, 0.318, 0.206, 0.297)
    cylinder(torso, shirt, 0, 0.783, 0, 0.293, 0.355, 0.323)
    cylinder(torso, ivory, 0, 1.131, 0, 0.19, 0.08, 0.222)
    if (!isOwner) {
      cylinder(torso, 0xb45531, 0, 0.521, 0, 0.283, 0.409, 0.402)
      cylinder(torso, 0x8e452a, 0, 0.323, 0, 0.401, 0.037, 0.406)
      cylinder(torso, honey, 0, 0.702, 0, 0.306, 0.082, 0.335)
    } else {
      orb(torso, denim, 0, 0.575, 0, 0.318, 0.115, 0.226)
      cylinder(torso, 0x1f6055, 0, 0.61, 0, 0.327, 0.07)
      for (const y of [0.705, 0.829, 0.955]) bead(torso, ivory, 0, y, 0.31, 0.019)
      box(torso, 0x1f6055, 0, 0.862, 0.298, 0.031, 0.41, 0.019, 0.007)
    }
    const elbows = [],
      hands = [],
      forearms = []
    const grip = moving(torso)
    for (const s of sides) {
      const legX = s * 0.154
      cylinder(
        person,
        isOwner ? denim : ivory,
        legX,
        0.334,
        0,
        isOwner ? 0.132 : 0.085,
        0.453,
        isOwner ? 0.117 : 0.079,
      )
      if (isOwner) cylinder(person, 0x627a81, legX, 0.198, 0, 0.123, 0.072)
      const boot = group(person, legX, 0, 0.036)
      boot.rotation.y = s * 0.15
      box(boot, sole, 0, 0.044, 0, 0.244, 0.077, 0.343, 0.038)
      box(boot, isOwner ? ivory : teal, 0, 0.096, 0.008, 0.25, 0.128, 0.355, 0.063)
      bead(boot, isOwner ? ivory : teal, 0, 0.134, -0.042, 0.123, 0.068, 0.123)
      shade(boot, 0, 0, 0, 0.479, 0.658)
      box(torso, ivory, s * 0.076, 1.086, 0.225, 0.147, 0.102, 0.083, 0.024).rotation.z = 0.52 * s
      bead(torso, shirt, 0.295 * s, 0.937, 0.073, 0.115, 0.181, 0.127).rotation.x = -0.48
      const elbow = bead(torso, shirt, 0.327 * s, 0.824, 0.133, 0.108)
      elbows.push(elbow.position)
      const hand = bead(grip, skin, (isOwner ? 0.29 : 0.166) * s, 0, 0, 0.081, 0.083, 0.092)
      hands.push(hand.position)
      bead(grip, skin, (isOwner ? 0.245 : 0.134) * s, 0.048, 0.053, 0.037, 0.045, 0.044)
      forearms.push(limb(torso, shirt, 0.093))
    }
    const target = new T.Vector3()
    function hold(y, z, pitch) {
      grip.position.set(0, y, z)
      grip.rotation.x = pitch
      hands.forEach((hand, i) => {
        target.copy(hand).applyQuaternion(grip.quaternion).add(grip.position)
        forearms[i](elbows[i], target)
      })
    }
    return { torso, head, eyes, grip, hold }
  }
  const reader = adult(owner, true)
  const drinker = adult(wife, false)
  // An open cloth-bound notebook with a ribbon marker and a pop-up seedling.
  for (const s of sides) {
    const page = group(reader.grip, 0, 0.031, 0.109)
    page.rotation.y = s * 0.27
    box(page, clay, 0.151 * s, 0, 0, 0.304, 0.381, 0.037, 0.017)
    box(page, ivory, 0.148 * s, 0.003, -0.034, 0.29, 0.353, 0.041, 0.014)
    if (s === 1) {
      box(page, honey, 0.198, -0.042, 0.019, 0.025, 0.38, 0.008)
      box(page, ivory, 0.124, 0.064, 0.02, 0.158, 0.076, 0.008)
      box(page, sole, 0.124, 0.071, 0.026, 0.102, 0.01, 0.005)
      box(page, sole, 0.104, 0.052, 0.026, 0.062, 0.008, 0.005)
    }
  }
  cylinder(reader.grip, sole, 0, 0.032, 0.104, 0.021, 0.378)
  const pop = moving(reader.grip, 0, 0.21, 0.036)
  sprout(pop, 0, 0, 0, 0.37)

  const mug = drinker.grip
  cylinder(mug, teal, 0, 0.012, 0, 0.155, 0.188, 0.117)
  ring(mug, ivory, 0, 0.108, 0, 0.147, 0.013).rotation.x = PI / 2
  cylinder(mug, 0x758432, 0, 0.096, 0, 0.14, 0.006)
  cylinder(mug, ivory, 0, -0.091, 0, 0.094, 0.023)
  for (const s of sides) bead(mug, ivory, s * 0.03, 0.006, 0.141, 0.036, 0.022, 0.008).rotation.z = 0.43 * s
  const steam = moving(mug, 0, 0.118, 0.055)
  wire(steam, ivory, 0.009, [
    [0, 0, 0],
    [-0.022, 0.061, 0],
    [0.018, 0.119, 0],
    [-0.018, 0.193, 0],
  ])

  // A small builder in a mandarin-shaped beret.
  const child = face(toddler, 0.733, coffee)
  child.head.position.y = 0.806
  const hat = group(child.head)
  hat.rotation.z = -0.081
  orb(hat, coffee, 0, 0.113, -0.074, 0.47, 0.365, 0.44)
  for (const s of sides) {
    bead(hat, coffee, s * 0.325, 0.125, 0.227, 0.104, 0.138, 0.089)
    bead(hat, coffee, s * 0.169, 0.214, 0.332, 0.103, 0.118, 0.077)
  }
  bead(hat, coffee, 0, 0.227, 0.364, 0.101, 0.138, 0.089)
  cylinder(hat, 0xd54b2a, 0, 0.24, 0, 0.447, 0.086, 0.436)
  orb(hat, clay, 0, 0.322, 0, 0.496, 0.185, 0.467)
  sprout(hat, 0, 0.483, 0, 0.216)
  shade(toddler, 0, 0, 0, 0.954, 0.778)
  orb(toddler, ivory, 0, 0.397, 0, 0.207, 0.189, 0.161)
  orb(toddler, denim, 0, 0.287, 0, 0.216, 0.134, 0.181)
  box(toddler, denim, 0, 0.39, 0.148, 0.229, 0.126, 0.087, 0.02)
  const shoulder = bead(toddler, ivory, 0.165, 0.405, 0.056, 0.068)
  const sleeve = limb(toddler, ivory, 0.059)
  const hand = moving(toddler)
  bead(hand, skin, 0, 0, 0, 0.058)
  for (const s of sides) {
    bead(toddler, denim, 0.111 * s, 0.212, 0, 0.092, 0.147, 0.104)
    bead(toddler, honey, 0.111 * s, 0.071, 0.025, 0.1, 0.074, 0.137)
    box(toddler, denim, 0.087 * s, 0.46, 0.138, 0.049, 0.136, 0.051, 0.014)
    bead(toddler, honey, 0.084 * s, 0.412, 0.194, 0.02)
  }
  bead(toddler, ivory, -0.206, 0.349, 0.074, 0.074, 0.109, 0.082).rotation.x = -0.58
  bead(toddler, skin, -0.218, 0.266, 0.135, 0.054)
  const tower = group(toddler, 0.558, 0, 0.128)
  shade(tower, 0, 0, 0, 0.702, 0.62)
  box(tower, teal, 0, 0.087, 0, 0.248, 0.171, 0.237, 0.019)
  cylinder(tower, honey, 0, 0.248, 0, 0.106, 0.151)
  const roof = moving(toddler)
  cylinder(roof, clay, 0, 0.088, 0, 0.012, 0.176, 0.147, 8)
  const loose = group(toddler, -0.148, 0, 0.394)
  loose.rotation.y = 0.335
  box(loose, 0xd69857, 0, 0.082, 0, 0.164, 0.164, 0.164, 0.018)
  bead(loose, ivory, 0, 0.082, 0.082, 0.047, 0.047, 0.004)
  shade(loose, 0, 0, 0, 0.36, 0.36)

  // Duck onesie. The head is independent of the hips so it can look around while crawling.
  const little = face(baby, 0.544, coffee, false, true)
  orb(little.head, honey, 0, 0.048, -0.156, 0.521, 0.496, 0.52)
  orb(little.head, honey, 0, 0.337, -0.041, 0.447, 0.196, 0.422)
  for (const s of sides) bead(little.head, ink, 0.166 * s, 0.338, 0.348, 0.031, 0.043, 0.03)
  orb(little.head, 0xf56d19, 0, 0.208, 0.36, 0.139, 0.042, 0.106)
  sprout(little.head, 0, 0.502, -0.073, 0.174)
  const suit = moving(baby)
  orb(suit, honey, 0, 0, 0, 0.176, 0.156, 0.267)
  bead(suit, ivory, 0, 0.025, -0.231, 0.078, 0.079, 0.095)
  for (const s of sides) bead(suit, ivory, 0.146 * s, 0.031, -0.042, 0.046, 0.066, 0.103).rotation.x = -0.25
  shade(baby, 0, 0, 0, 0.886, 1.331)
  const limbs = sides.map((s) => {
    const hand = moving(baby),
      knee = moving(baby),
      toe = moving(baby)
    bead(hand, skin, 0, 0, 0.016, 0.063, 0.05, 0.076)
    bead(knee, honey, 0, 0, 0, 0.079)
    bead(toe, ivory, 0, 0, 0, 0.064, 0.061, 0.089)
    const kneeShadow = shade(baby, 0, 0, 0, 0.327, 0.352)
    const palmShadow = shade(baby, 0, 0, 0, 0.244, 0.277)
    const sleeve = limb(baby, honey, 0.061),
      leg = limb(baby, honey, 0.077),
      sock = limb(baby, honey, 0.059)
    const shoulder = new T.Vector3(),
      hip = new T.Vector3()
    return (phase, sit, wave) => {
      const stride = 0.06 - 0.24 * Math.abs(phase - 0.5)
      const lift = Math.max(0, sin(phase * 2 * PI)) * 0.056
      const low = 1 - sit
      shoulder.set(0.128 * s, 0.237 + 0.086 * sit, 0.125 - 0.168 * sit)
      hand.position.set(
        s * (0.171 + 0.12 * sit),
        (0.05 + lift) * low + (0.425 + s * wave) * sit,
        (0.178 + stride) * low + 0.084 * sit,
      )
      hip.set(0.105 * s, 0.219, -0.205 + 0.074 * sit)
      knee.position.set(
        0.11 * s,
        0.079 + Math.max(0, -sin(phase * 2 * PI)) * 0.043 * low,
        (-0.118 - stride) * low + 0.033 * sit,
      )
      toe.position.set(0.115 * s, 0.061 + 0.028 * low, (-0.302 - stride) * low + 0.177 * sit)
      kneeShadow.position.set(knee.position.x, 0.004, knee.position.z)
      palmShadow.position.set(hand.position.x, 0.004, hand.position.z)
      palmShadow.visible = sit < 0.03
      sleeve(shoulder, hand.position)
      leg(hip, knee.position)
      sock(knee.position, toe.position)
    }
  })

  // Four alternating strides, then pivot on the spot. Lifting the opposite knee keeps
  // a diagonal pair of joints planted for each half-stride.
  let travel = 0
  function crawl(dt, time, look, sit) {
    travel += dt * (1 - sit) * (1 - look * 0.77)
    const legTime = travel % 4,
      direction = travel % 8 < 4 ? 1 : -1
    const run = Math.min(1, legTime / 3.1)
    const turn = (1 - cos(PI * Math.max(0, (legTime - 3.1) / 0.9))) / 2
    const phase = run * 4
    const bob = 0.014 * sin(phase * 4 * PI) * (1 - sit)
    baby.position.x = 1.14 + 0.48 * (2 * run - 1) * direction
    baby.rotation.y = ((direction * (1 - 2 * turn) * PI) / 2) * (1 - sit) + 0.53 * sit
    suit.position.set(0, 0.23 + bob, -0.054 - 0.043 * sit)
    suit.rotation.x = -0.075 - 1.096 * sit
    little.head.position.set(0, 0.413 + bob + 0.122 * sit, 0.241 - 0.239 * sit)
    little.head.rotation.set(
      -0.07 - 0.306 * look - 0.104 * sit,
      (0.53 - baby.rotation.y) * (0.31 + 0.29 * look),
      0.057 * sin(time * 3.5),
      'YXZ',
    )
    limbs.forEach((pose, i) => pose((phase + i * 0.5) % 1, sit, 0.05 * sin(time * 8)))
  }

  const characters = { owner: reader, wife: drinker, toddler: child, baby: little }
  const ids = Object.keys(people)
  const looks = {},
    actions = {}
  function update({ time = 0, dt = 0.016, motion = true, hover, states = {} }) {
    const t = motion ? time : 0
    const speed = motion ? Math.min(dt, 0.1) : 0
    ids.forEach((id, i) => {
      const look = Number(hover === id),
        act = Number(!!states[id])
      looks[id] = motion ? T.MathUtils.damp(looks[id] || 0, look, 11, speed) : look
      actions[id] = motion ? T.MathUtils.damp(actions[id] || 0, act, 7, speed) : act
      const blink = Math.max(0, 1 - Math.abs(((t + i * 0.94) % 3.956) - 0.45) * 10)
      characters[id].eyes.scale.y = 1 - 0.89 * blink
    })

    const read = looks.owner
    reader.torso.position.y = 0.008 * sin(t * 2.3)
    reader.head.rotation.set(
      0.118 + 0.033 * sin(t * 1.9) - read * 0.46,
      -0.12 + 0.115 * sin(t * 1.3) - read * 0.2,
      -0.055 + 0.153 * read,
      'YXZ',
    )
    reader.hold(0.925 + 0.027 * sin(t * 1.9) - read * 0.059, 0.409, -0.38 - 0.08 * read)
    // The room batches geometry using each pivot's inverse matrix, even when hidden.
    pop.visible = actions.owner > 0.01
    pop.scale.setScalar(pop.visible ? actions.owner : 1)

    const sip = actions.wife,
      smile = looks.wife
    drinker.torso.position.y = 0.006 * sin(t * 2)
    drinker.head.rotation.set(
      -0.056 - 0.233 * smile * (1 - sip) - 0.056 * sip,
      0.159 + 0.091 * sin(t * 1.6) + smile * 0.377 * (1 - sip),
      0.112 * smile,
      'YXZ',
    )
    const cradle = 0.019 * sin(t * 1.6) + 0.05 * smile
    drinker.hold(0.964 + 0.343 * sip + cradle * (1 - sip), 0.441 + 0.079 * sip, -0.255 * sip)
    drinker.eyes.scale.y *= 1 - sip * 0.88
    steam.position.y = 0.129 + 0.021 * sin(t * 3.3)
    steam.rotation.z = 0.188 * sin(t * 2.4)
    steam.visible = sip < 0.99
    steam.scale.setScalar(steam.visible ? 1 - sip : 1)

    const stack = actions.toddler,
      reach = looks.toddler
    child.head.rotation.set(
      0.164 - 0.426 * reach + 0.051 * sin(t * 2.86),
      0.756 - 0.353 * reach + 0.104 * sin(t * 2.3),
      -0.11 + 0.18 * reach,
      'YXZ',
    )
    const lift = sin(stack * PI)
    const play = 0.034 * reach + 0.024 * (1 - cos(t * 2.86))
    roof.position.set(
      0.345 + 0.213 * stack,
      0.093 + 0.23 * stack + 0.144 * lift + play * (1 - stack),
      0.332 - 0.204 * stack,
    )
    roof.rotation.z = -0.092 * (1 - stack)
    hand.position.copy(roof.position)
    hand.position.x -= 0.053 + 0.065 * stack + 0.042 * stack ** 8
    hand.position.y += 0.156 - 0.069 * stack + 0.112 * stack ** 8 * reach
    hand.position.z -= 0.042 * (1 - stack)
    sleeve(shoulder.position, hand.position)
    crawl(speed, t, looks.baby, actions.baby)
  }
  update({ motion: false })
  return { people, update }
}

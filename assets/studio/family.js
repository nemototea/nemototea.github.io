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
  fiat,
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
    wife: moving(room, 13.42, 0, 0.42),
    toddler: moving(room, 7.52, 0.014, 2),
    baby: moving(room, 8.72, 0.014, 2.32),
  }
  const { owner, wife, toddler, baby } = people
  owner.rotation.y = 0.85
  wife.rotation.y = 2.36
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

  const clamp = (v) => Math.max(0, Math.min(1, v))
  const ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v))
  const mix = (a, b, f) => a + (b - a) * f

  // Stride phase comes from real distance, so feet stay planted during a change of pace.
  function stride(phase, amount, length, index) {
    const p = (phase + 0.25 + index * 0.5) % 1
    return {
      z: (0.25 - Math.abs(0.5 - p)) * length * amount,
      lift: Math.max(0, sin(2 * PI * p)) * 0.1 * length * amount,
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
    let skirt
    if (!isOwner) {
      skirt = moving(torso, 0, 0.7, 0)
      cylinder(skirt, 0xb45531, 0, -0.179, 0, 0.283, 0.409, 0.402)
      cylinder(skirt, 0x8e452a, 0, -0.377, 0, 0.401, 0.037, 0.406)
      cylinder(torso, honey, 0, 0.702, 0, 0.306, 0.082, 0.335)
    } else {
      orb(torso, denim, 0, 0.575, 0, 0.318, 0.115, 0.226)
      cylinder(torso, 0x1f6055, 0, 0.61, 0, 0.327, 0.07)
      for (const y of [0.705, 0.829, 0.955]) bead(torso, ivory, 0, y, 0.31, 0.019)
      box(torso, 0x1f6055, 0, 0.862, 0.298, 0.031, 0.41, 0.019, 0.007)
    }
    const elbows = [],
      hands = [],
      forearms = [],
      legs = []
    const grip = moving(torso)
    for (const s of sides) {
      const legX = s * 0.154
      const thigh = limb(person, isOwner ? denim : 0xb45531, isOwner ? 0.13 : 0.098)
      const calf = limb(person, isOwner ? denim : ivory, isOwner ? 0.119 : 0.082)
      const hip = new T.Vector3(),
        ankle = new T.Vector3()
      const knee = moving(person)
      bead(knee, isOwner ? denim : ivory, 0, 0, 0, isOwner ? 0.124 : 0.088)
      const boot = moving(person, legX, 0, 0.036)
      if (isOwner) cylinder(boot, 0x627a81, 0, 0.198, -0.036, 0.123, 0.072)
      boot.rotation.y = s * 0.15
      box(boot, sole, 0, 0.044, 0, 0.244, 0.077, 0.343, 0.038)
      box(boot, isOwner ? ivory : teal, 0, 0.096, 0.008, 0.25, 0.128, 0.355, 0.063)
      bead(boot, isOwner ? ivory : teal, 0, 0.134, -0.042, 0.123, 0.068, 0.123)
      const shadow = shade(person, legX, 0, 0, 0.479, 0.658)
      legs.push((step, sit) => {
        hip.set(legX, 0.557 + torso.position.y, 0)
        boot.position.set(legX, step.lift + 0.26 * sit, 0.036 + step.z + 0.54 * sit)
        ankle.copy(boot.position)
        ankle.y += 0.129
        ankle.z -= 0.036
        knee.position.lerpVectors(hip, ankle, 0.47)
        knee.position.z += step.lift * 0.82 + sit * 0.18
        thigh(hip, knee.position)
        calf(knee.position, ankle)
        shadow.position.z = boot.position.z
        shadow.visible = sit < 0.3
      })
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
    function hold(y, z, pitch, x = 0) {
      grip.position.set(x, y, z)
      grip.rotation.x = pitch
      hands.forEach((hand, i) => {
        target.copy(hand).applyQuaternion(grip.quaternion).add(grip.position)
        forearms[i](elbows[i], target)
      })
    }
    function step(phase, amount, t, sit = 0) {
      torso.position.y = 0.23 * sit + 0.006 * sin(t * 2.3) + amount * 0.038 * sin(phase * 2 * PI) ** 2
      torso.rotation.z = amount * 0.044 * sin(phase * 2 * PI)
      if (skirt) {
        skirt.rotation.x = -0.84 * sit
        skirt.scale.z = 1 - 0.46 * sit
      }
      legs.forEach((pose, i) => pose(stride(phase, amount, 0.9, i), sit))
    }
    return { torso, head, eyes, grip, hold, step }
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

  // The artist alternates between a pencil, a picture book, a forkful of cake and tea.
  const pencil = moving(drinker.grip, 0.219, -0.127, 0.177)
  pencil.rotation.x = -0.72
  pencil.rotation.z = 0.24
  cylinder(pencil, denim, 0, 0.024, 0, 0.017, 0.048, 0, 8)
  cylinder(pencil, 0xffd393, 0, 0.064, 0, 0.031, 0.038, 0.017, 8)
  cylinder(pencil, 0x16848a, 0, 0.32, 0, 0.032, 0.478, 0.032, 8)
  cylinder(pencil, clay, 0, 0.571, 0, 0.033, 0.033, 0.033, 8)
  const story = moving(drinker.grip)
  for (const s of sides) {
    const leaf = group(story, 0, 0.046, 0.101)
    leaf.rotation.y = s * 0.3
    box(leaf, teal, 0.16 * s, 0, 0, 0.318, 0.356, 0.027, 0.012)
    box(leaf, ivory, 0.16 * s, 0, -0.03, 0.301, 0.333, 0.036, 0.012)
    if (s < 0) {
      box(leaf, ivory, -0.16, 0.04, 0.016, 0.135, 0.034, 0.009)
      box(leaf, honey, -0.16, -0.014, 0.016, 0.075, 0.022, 0.009)
    } else {
      bead(leaf, honey, 0.249, 0.107, 0.018, 0.035, 0.035, 0.01)
      box(leaf, 0x70d8f2, 0.157, -0.028, 0.027, 0.216, 0.064, 0.016, 0.008)
      box(leaf, ivory, 0.146, 0.023, 0.023, 0.134, 0.046, 0.014, 0.006)
      for (const x of [0.093, 0.222]) bead(leaf, denim, x, -0.057, 0.035, 0.028, 0.028, 0.013)
    }
  }
  const cake = moving(drinker.grip)
  cylinder(cake, ivory, 0, 0, 0, 0.19, 0.024)
  box(cake, 0xf3b157, 0, 0.046, 0, 0.216, 0.078, 0.16, 0.019)
  box(cake, ivory, 0, 0.092, 0, 0.222, 0.043, 0.161, 0.013)
  bead(cake, clay, 0, 0.133, 0, 0.049, 0.052, 0.049)
  const mug = moving(drinker.grip)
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
  const childShadow = shade(toddler, 0, 0, 0, 0.954, 0.778)
  orb(toddler, ivory, 0, 0.397, 0, 0.207, 0.189, 0.161)
  orb(toddler, denim, 0, 0.287, 0, 0.216, 0.134, 0.181)
  box(toddler, denim, 0, 0.39, 0.148, 0.229, 0.126, 0.087, 0.02)
  const childLimbs = sides.map((s, i) => {
    const shoulder = bead(toddler, ivory, 0.165 * s, 0.405, 0.056, 0.068)
    const sleeve = limb(toddler, ivory, 0.061)
    const hand = moving(toddler)
    bead(hand, skin, 0, 0, 0, 0.058)
    const hip = new T.Vector3(0.111 * s, 0.262, 0)
    const trouser = limb(toddler, denim, 0.089)
    const boot = moving(toddler)
    bead(boot, honey, 0, 0, 0.025, 0.1, 0.074, 0.137)
    box(toddler, denim, 0.087 * s, 0.46, 0.138, 0.049, 0.136, 0.051, 0.014)
    bead(toddler, honey, 0.084 * s, 0.412, 0.194, 0.02)
    return (phase, walk, seat, playing, playTarget) => {
      const foot = stride(phase, walk, 0.58, i)
      boot.position.set(0.111 * s, 0.074 + foot.lift + 0.036 * seat, foot.z + 0.236 * seat)
      trouser(hip, boot.position)
      hand.position.set(0.241 * s, 0.245, 0.069 + s * 0.128 * walk * cos(2 * PI * phase))
      hand.position.lerp(playTarget, playing)
      const grip = fiat.grips[i]
      hand.position.set(
        mix(hand.position.x, grip.x, seat),
        mix(hand.position.y, grip.y - fiat.seat.y + 0.165, seat),
        mix(hand.position.z, grip.z - fiat.seat.z, seat),
      )
      sleeve(shoulder.position, hand.position)
    }
  })
  // The play mat stays in the living room even when its builder is driving.
  const mat = group(room, 7.52, 0.014, 2)
  mat.rotation.y = 0.1
  const tower = group(mat, 0.558, 0, 0.128)
  shade(tower, 0, 0, 0, 0.702, 0.62)
  box(tower, teal, 0, 0.087, 0, 0.248, 0.171, 0.237, 0.019)
  cylinder(tower, honey, 0, 0.248, 0, 0.106, 0.151)
  const roof = moving(mat)
  cylinder(roof, clay, 0, 0.088, 0, 0.012, 0.176, 0.147, 8)
  const loose = group(mat, -0.368, 0, 0.048)
  loose.rotation.y = 0.335
  box(loose, 0xd69857, 0, 0.082, 0, 0.164, 0.164, 0.164, 0.018)
  bead(loose, ivory, 0, 0.082, 0.082, 0.047, 0.047, 0.004)
  shade(loose, 0, 0, 0, 0.36, 0.36)
  const toy = moving(mat, -0.333, 0, 0.327)
  box(toy, 0x67c8e2, 0, 0.094, 0, 0.332, 0.099, 0.166, 0.041)
  box(toy, 0x264e60, -0.014, 0.164, 0, 0.194, 0.081, 0.149, 0.032)
  box(toy, ivory, -0.014, 0.202, 0, 0.162, 0.019, 0.143, 0.009)
  shade(toy, 0, 0, 0, 0.567, 0.32)
  for (const s of sides) {
    bead(toy, ivory, 0.159, 0.107, s * 0.048, 0.012, 0.018, 0.018)
    for (const x of [-0.103, 0.103]) {
      cylinder(toy, ink, x, 0.053, 0.076 * s, 0.047, 0.038).rotation.x = PI / 2
      cylinder(toy, ivory, x, 0.053, 0.098 * s, 0.024, 0.01).rotation.x = PI / 2
    }
  }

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
  function crawl(dt, time, look, sit, listening) {
    travel += dt * (1 - sit) * (1 - look * 0.77)
    const legTime = travel % 4,
      direction = travel % 8 < 4 ? 1 : -1
    const run = Math.min(1, legTime / 3.1)
    const turn = (1 - cos(PI * Math.max(0, (legTime - 3.1) / 0.9))) / 2
    const phase = run * 4
    const bob = 0.014 * sin(phase * 4 * PI) * (1 - sit)
    baby.position.x = 9.06 + 0.42 * (2 * run - 1) * direction
    const attention = listening ? 1.62 : 0.53
    baby.rotation.y = ((direction * (1 - 2 * turn) * PI) / 2) * (1 - sit) + attention * sit
    suit.position.set(0, 0.23 + bob, -0.054 - 0.043 * sit)
    suit.rotation.x = -0.075 - 1.096 * sit
    little.head.position.set(0, 0.413 + bob + 0.122 * sit, 0.241 - 0.239 * sit)
    little.head.rotation.set(
      -0.07 - 0.306 * look - 0.104 * sit,
      (attention - baby.rotation.y) * (0.31 + 0.29 * look),
      0.057 * sin(time * 3.5),
      'YXZ',
    )
    limbs.forEach((pose, i) => pose((phase + i * 0.5) % 1, sit, 0.05 * sin(time * 8)))
  }

  const characters = { owner: reader, wife: drinker, toddler: child, baby: little }
  const ids = Object.keys(people)
  const looks = {},
    actions = {}
  const approach = (from, to, f) => from + Math.atan2(sin(to - from), cos(to - from)) * f

  // Follow the free strips between furniture; keep steps locked to distance, not the frame rate.
  function walker(person, strideLength) {
    let distance = 0,
      pace = 0
    const route = []
    function step(dt, speed, facing) {
      const p = person.position
      let advance = 0
      if (route.length) {
        const [x, z] = route[0],
          dx = x - p.x,
          dz = z - p.z,
          remaining = Math.hypot(dx, dz)
        if (remaining > 0.001) {
          facing = Math.atan2(dx, dz)
          advance = Math.min(remaining, dt * speed)
          p.x += (dx * advance) / remaining
          p.z += (dz * advance) / remaining
          distance += advance
        }
        if (remaining - advance < 0.001) route.shift()
      }
      const k = 1 - Math.exp(-dt * 12)
      person.rotation.y = approach(person.rotation.y, facing, k)
      pace = mix(pace, advance > 0 ? 1 : 0, k)
      return [distance / strideLength, pace]
    }
    return { route, step }
  }
  const dad = walker(owner, 0.9),
    artist = walker(wife, 0.9)
  const home = [0.48, 0.98],
    familyTable = [6.44, 1.85]
  const corridor = [
    [0.4, 3.24],
    [2.45, 3.24],
    [3.9, 2.83],
    [6.44, 2.7],
  ]
  const work = [13.42, 0.42],
    reading = [16.86, 0.75],
    snack = [15.62, 1.71],
    kids = [10.91, 1.96]
  const places = { sketch: work, books: reading, cake: snack, story: kids }
  const order = ['sketch', 'cake', 'books', 'story']
  const stopTime = { sketch: 9, cake: 5.7, books: 8.3, story: 10 }
  const heading = { sketch: 2.36, cake: 0.16, books: -0.16, story: -1.28 }
  let painting = 'sketch',
    artistWait = 6.8,
    dadWait = 12,
    atDesk = true,
    seated = 0
  let drawing = 0,
    clock = 0,
    paused = false
  let driveTime = 0,
    driveWait = 8.8,
    manual = false,
    reduced = false
  const walkTime = 3.38,
    board = 0.84
  const startLap = walkTime + board
  const lapTime = fiat.length / 2.48 + 0.96
  const total = 2 * startLap + lapTime

  function visit(place) {
    if (!Object.hasOwn(places, place)) return
    painting = place
    artistWait = stopTime[place]
    const [x, z] = places[place]
    const path = artist.route
    path.length = 0
    const p = wife.position
    if (Math.hypot(p.x - x, p.z - z) < 0.05) return
    if (reduced) {
      wife.position.set(x, 0, z)
      wife.rotation.y = heading[place]
      return
    }
    if (p.z < 1.52) path.push([p.x, 1.83])
    path.push([x, 1.83], [x, z])
  }
  function drive() {
    if (reduced) {
      paused = false
      driveTime = driveTime < startLap ? startLap : driveTime + lapTime / 4
      if (driveTime > startLap + lapTime + 0.01) driveTime = 0
      return driveTime ? 'step' : 'stop'
    }
    if (driveTime > 0) {
      paused = !paused
      return paused ? 'pause' : 'resume'
    }
    driveTime = 0.001
    manual = true
    paused = false
    return 'start'
  }

  const playHands = [new T.Vector3(), new T.Vector3()]
  let stack = 0,
    together = 0
  function outing(dt, states, t) {
    if (driveTime <= 0) {
      if (looks.toddler < 0.1 && painting !== 'story') driveWait -= dt
      if (driveWait <= 0 && dt > 0) driveTime = 0.001
    }
    if (driveTime > 0 && !paused) driveTime += dt
    if (driveTime >= total) {
      driveTime = 0
      driveWait = manual ? 39 : 27
      manual = false
    }
    const elapsed = clamp((driveTime - startLap) / lapTime) * lapTime
    const ramp = 0.96
    const v = Math.min(elapsed, lapTime - elapsed)
    const meters = v < ramp ? (v * v) / (2 * ramp) : v - ramp / 2
    const progress = meters / (lapTime - ramp)
    states.lap = reduced ? elapsed / lapTime : elapsed > lapTime / 2 ? 1 - progress : progress
    states.driving = driveTime > 0
    states.drivePaused = paused
    const toSeat = Math.min(driveTime, total - driveTime)
    const seat = ease((toSeat - walkTime) / board)
    states.riding = seat > 0.97
    fiat.update({ time: t, dt, motion: !reduced, hover: states.carHover ? 'fiat' : '', states })
    const car = fiat.car,
      yaw = car.rotation.y
    const walk = clamp(toSeat / walkTime)
    const departing = driveTime < total * 0.5
    // Walk to the passenger side, step up, and sit behind the steering wheel.
    const angle = departing ? 0.1 - 0.27 * ease(walk * 5) : PI - 0.18
    const dist = walk * 3.56
    const step = clamp(Math.min(walk, 1 - walk) * 9)
    const stance = walk < 0.2 ? approach(0.1, angle, ease(walk * 5)) : angle
    const footX = mix(7.52, 6.955, walk),
      footZ = mix(2, 5.59, walk)
    const targetX = car.position.x + sin(yaw) * fiat.seat.z
    const targetZ = car.position.z + cos(yaw) * fiat.seat.z
    toddler.position.set(
      mix(footX, targetX, seat),
      0.014 +
        step * 0.023 * sin((dist * PI) / 0.29) ** 2 +
        seat * (fiat.seat.y - 0.165) +
        0.43 * sin(seat * PI),
      mix(footZ, targetZ, seat),
    )
    toddler.rotation.y = seat === 1 ? yaw : approach(stance, yaw, seat)
    childShadow.visible = seat < 0.25
    const watching = states.activity === 'story' && !states.driving
    together = mix(together, Number(watching), reduced ? 1 : 1 - Math.exp(-dt * 5))
    toddler.rotation.y += 0.76 * together
    const playing = (1 - ease(walk * 8)) * (1 - together)
    const look = looks.toddler
    // Finish placing the roof before walking away. Only the child can lift it again.
    const stacking = states.toddler ? 1 : !reduced ? ease((sin(t * 0.98 - 1.3) + 0.58) * 1.12) : 0
    stack = mix(stack, mix(1, stacking, playing), reduced ? 1 : 1 - Math.exp(-dt * 13))
    const truck = sin(t * 2.6) * 0.092 * playing
    toy.position.x = -0.334 + truck
    roof.position.set(
      0.332 + 0.226 * stack,
      0.014 + 0.31 * stack + 0.186 * sin(PI * stack),
      0.32 - 0.192 * stack,
    )
    roof.rotation.z = -0.088 * (1 - stack)
    playHands[0].set(toy.position.x, 0.25, 0.31)
    playHands[1].copy(roof.position).add(delta.set(-0.075, 0.137, 0))
    childLimbs.forEach((fn, i) => fn((departing ? dist : 8 - dist) / 0.58, step, seat, playing, playHands[i]))
    child.head.rotation.set(
      0.2 * playing - 0.43 * look + 0.05 * sin(t * 3) - 0.13 * seat - 0.18 * together,
      playing * (0.21 + 0.34 * stack) + 0.53 * together + 0.086 * sin(t * 2.3) - 0.19 * look,
      -0.072 + 0.16 * look + 0.067 * seat,
      'YXZ',
    )
  }

  function update({ time = 0, dt = 0.016, motion = true, hover, states = {} }) {
    reduced = !motion
    const t = motion ? time : 0
    const speed = motion ? Math.min(0.12, dt) : 0
    const step = states.near > 0.22 || states.passage || states.inScreen ? 0 : speed
    const k = motion ? 1 - Math.exp(-speed * 9) : 1
    clock += step
    ids.forEach((id, i) => {
      const look = Number(hover === id),
        act = Number(!!states[id])
      looks[id] = mix(looks[id] || 0, look, k)
      actions[id] = mix(actions[id] || 0, act, k)
      const blink = Math.max(0, 1 - Math.abs(((t + i * 0.94) % 3.956) - 0.45) * 10)
      characters[id].eyes.scale.y = 1 - 0.89 * blink
    })
    const dadDt = step * (1 - looks.owner)
    if (!dad.route.length && (dadWait -= dadDt) <= 0) {
      dad.route.push(...(atDesk ? corridor : [...corridor].reverse()), atDesk ? familyTable : home)
      atDesk = !atDesk
      dadWait = atDesk ? 18 : 11
    }
    const [stride, pace] = dad.step(dadDt, 1.31, atDesk ? 0.85 : 1.2)
    reader.step(stride, pace, t)
    reader.head.rotation.set(
      0.118 + 0.033 * sin(t * 1.9) - looks.owner * 0.46,
      -0.12 + 0.115 * sin(t * 1.3) - looks.owner * 0.2,
      -0.055 + 0.153 * looks.owner,
      'YXZ',
    )
    reader.hold(0.925 + 0.027 * sin(t * 1.9) - looks.owner * 0.059, 0.409, -0.38 - 0.08 * looks.owner)
    pop.visible = actions.owner > 0.01
    pop.scale.setScalar(pop.visible ? actions.owner : 1)

    const artDt = step * (1 - looks.wife)
    const waitingForDriver = painting === 'story' && states.driving && !reduced && !paused
    if (!artist.route.length && !waitingForDriver && (artistWait -= artDt) <= 0) {
      visit(order[(order.indexOf(painting) + 1) % order.length])
    }
    const sit = painting === 'books' && !artist.route.length
    seated = mix(seated, Number(sit), k)
    const [phase, walk] = artist.step(
      seated > 0.2 && artist.route.length ? 0 : artDt,
      1.43,
      heading[painting],
    )
    drinker.step(phase, walk, t, seated)
    states.activity = artist.route.length ? 'walk' : painting
    const sketch = states.activity === 'sketch'
    drawing = mix(drawing, Number(sketch), k)
    const smile = looks.wife
    const nibble = ease((sin(t * 2.1) - 0.05) * 1.5)
    mug.visible = !!states.wife
    pencil.visible = !mug.visible && sketch
    cake.visible = !mug.visible && states.activity === 'cake'
    story.visible = !pencil.visible && !mug.visible && !cake.visible
    const sip = mug.visible ? actions.wife : nibble * Number(cake.visible)
    const action = sketch && !mug.visible ? drawing : 0
    drinker.head.rotation.set(
      0.13 + 0.165 * action - 0.28 * smile - 0.23 * sip,
      0.09 * sin(t * 1.6) + 0.45 * smile + 0.13 * action * sin(t * 2.11),
      0.083 * smile,
      'YXZ',
    )
    drinker.hold(
      0.956 + 0.32 * sip + 0.232 * action + 0.016 * sin(t * 2.4),
      0.441 + 0.084 * sip + 0.07 * action,
      story.visible ? -0.36 : -0.23 * sip,
      action * (0.077 * sin(t * 5.5) + 0.05 * sin(t * 2.1)),
    )
    drinker.eyes.scale.y *= 1 - 0.88 * sip
    steam.position.y = 0.129 + 0.021 * sin(t * 3.3)
    steam.rotation.z = 0.188 * sin(t * 2.4)
    steam.visible = sip < 0.99

    states.carHover = hover === 'fiat'
    outing(step, states, t)
    const listening = states.activity === 'story'
    // Count the actual drive, not the walk to the car or the time parked there.
    const rolling = states.riding && states.lap > 0 && states.lap < 1 && !paused
    if (!states.inScreen && !states.passage && !(states.near > 0.22))
      globalThis.familyTraces?.remember(listening && story.visible, rolling)
    const sitBaby = states.baby || listening || (!reduced && clock % 12 > 8.4)
    baby.userData.sitting = mix(baby.userData.sitting || 0, Number(sitBaby), k)
    crawl(step, t, looks.baby, baby.userData.sitting, listening)
  }
  update({ motion: false })
  return { people, update, drive, visit }
}

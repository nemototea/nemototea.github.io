// The shelf set, telephone and effects case share the room's lights and orbit.
function buildRoomProps(kit) {
  const { room, moving, group, box, cylinder, shade, T, ivory } =
    kit
  const radio = moving(room, 2.34, 3.831, -2.91)
  radio.rotation.y = 0.06
  radio.scale.setScalar(0.316)
  // Reuse the podcast page's exact radio, including its miniature landscape. The
  // presets and tuning needle are individual boxes that must survive room batching.
  const receiver = buildPodcast({
    ...kit,
    root: radio,
    group: moving,
    box(parent, ...args) {
      const part = box(parent, ...args)
      kit.articulated.add(part)
      return part
    },
  })

  // Leave the desktop clear. A low telephone stand fits between the sofa arm
  // and the road, with a pair of old directories on its shelf.
  const phone = moving(room, 1.95, 0.99, 6.26)
  phone.rotation.y = 0.08
  phone.scale.setScalar(0.423)
  const stand = group(room, phone.position.x, 0, phone.position.z)
  stand.rotation.y = phone.rotation.y
  shade(stand, 0, 0, 0, 2.61, 1.95)
  for (const x of [-0.72, 0.72]) {
    for (const z of [-0.44, 0.44]) cylinder(stand, kit.wood, x, 0.15, z, 0.079, 0.3, 0.057, 12)
    box(stand, kit.wood, x, 0.58, 0, 0.112, 0.67, 1.11, 0.024)
  }
  box(stand, 0x814223, 0, 0.58, -0.498, 1.4, 0.65, 0.109)
  box(stand, kit.wood, 0, 0.283, 0, 1.53, 0.1, 1.1, 0.023)
  box(stand, 0xeead64, 0, 0.91, 0, 1.73, 0.16, 1.24, 0.055)
  for (const [i, color] of [0x217768, 0xf9b331].entries()) {
    const book = group(stand, -0.08 + i * 0.076, 0.427 + i * 0.183, 0.157)
    book.rotation.y = i ? 0.09 : -0.046
    box(book, ivory, 0, 0, 0, 0.889, 0.135, 0.7, 0.016)
    for (const h of [-0.076, 0.076]) box(book, color, 0, h, 0, 0.92, 0.028, 0.75, 0.009)
    box(book, color, 0, 0, 0.344, 0.92, 0.176, 0.079, 0.024)
    box(book, ivory, -0.21, 0, 0.387, 0.31, 0.067, 0.01)
  }
  const telephone = buildRedPhone({ ...kit, root: phone })

  const effects = buildPedalCase(kit)
  let radioOn = 0,
    last = 0
  return {
    radio,
    phone,
    pedal: effects.root,
    spot: effects.spot,
    // Use the actual positions of the keys, pedals and dials as touch targets.
    controls(name, camera, page) {
      if (name === 'effects') return effects.controls(page, camera)
      return receiver.parts.map((part, i) =>
        part.localToWorld(new T.Vector3(0, 0, i < 5 ? 0 : 0.19)).project(camera),
      )
    },
    update(over, states, time, motion) {
      const dt = Math.max(0, Math.min(0.1, time - last))
      last = time
      const ease = motion ? 1 - Math.exp(-12 * dt) : 1
      const lift = Math.max(states.call || 0, over.phone * 0.43)
      const ring = motion ? Math.sin(time * 22) * lift : 0
      telephone.pose(0.62 * lift + 0.045 * ring, -0.91 * lift + 0.085 * ring, lift, 0.45 + 0.25 * ring)
      radioOn += (Number(!!states.radio) - radioOn) * ease
      const tune = motion ? over.radio || 0 : 0
      radio.rotation.y = 0.06 + 0.115 * tune
      receiver.update({
        time,
        open: radioOn,
        step: states.channel || 0,
        motion,
        hover: motion && states.radio ? states.control : tune > 0.35 ? 6 : -1,
      })
      effects.update(over.pedal || 0, states, time, motion)
    },
  }
}

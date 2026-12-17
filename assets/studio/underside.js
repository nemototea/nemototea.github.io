// A reversible wooden stage. The other side holds a working miniature from a neighbour.
function makeUnderside(kit, build) {
  const { T, box, group, mesh, orb, cylinder, ring, scene, teal } = kit
  const axle = group(scene)
  const top = group(axle)
  const reverse = group(axle, 0, -0.2, 0)
  reverse.rotation.x = Math.PI
  const island = group(axle)
  const rim = 0xcc8541
  cylinder(island, 0x7a3b24, 0, -0.1, 0, 1.91, 0.16, 1.91, 72)
  cylinder(island, teal, 0, -0.025, 0, 1.9, 0.05, 1.86, 72)
  cylinder(island, 0x457e71, 0, -0.179, 0, 1.86, 0.042, 1.9, 72)
  ring(island, rim, 0, -0.17, 0, 1.88, 0.04).rotation.x = Math.PI / 2
  ring(island, rim, 0, -0.025, 0, 1.88, 0.036).rotation.x = Math.PI / 2
  for (let i = 0; i < 36; i++) {
    const tick = group(island)
    tick.rotation.y = (i * Math.PI) / 18
    box(tick, 0xffce78, 0, -0.1, 1.908, 0.019, i % 3 ? 0.04 : 0.077, 0.012)
  }
  const guest = group(reverse)
  guest.scale.setScalar(0.8)
  const other = build({ ...kit, root: guest })
  const amber = new T.MeshBasicMaterial({ color: 0xffd06b })
  const sliver = new T.Shape()
  sliver.moveTo(0.095, 0.262)
  sliver.bezierCurveTo(-0.37, 0.355, -0.405, -0.34, 0.043, -0.302)
  sliver.quadraticCurveTo(0.235, -0.29, 0.278, -0.1)
  sliver.bezierCurveTo(-0.01, -0.225, -0.114, 0.103, 0.095, 0.262)
  const moon = mesh(
    reverse,
    new T.ExtrudeGeometry(sliver, {
      depth: 0.056,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 3,
    }),
    amber,
    -1.62,
    2.23,
    -0.43,
  )
  const stars = [
    [-1.82, 1.24, 0.05],
    [0.3, 2.22, -0.84],
    [1.37, 1.64, -0.63],
    [1.68, 1.25, 0.58],
    [1.58, 2.39, 0.06],
    [-1.4, 0.7, 0.85],
  ].map(([x, y, z], i) => {
    const star = group(reverse, x, y, z)
    const material = i % 2 ? amber : kit.ivory
    orb(star, material, 0, 0, 0, 0.036, 0.139, 0.035)
    orb(star, material, 0, 0, 0, 0.092, 0.036, 0.036)
    return star
  })
  let room,
    model,
    opened = 0
  return {
    top,
    reverse,
    moon,
    installRoom() {
      const scene = new T.Group()
      model = makeStudio(T, null, false, { ...kit, scene })
      room = scene
      room.visible = false
      reverse.add(room)
    },
    update({ time, motion, showRoom, moonHover, delta }, progress) {
      const swing = Math.sin(progress * Math.PI)
      axle.rotation.x = -Math.PI * progress
      top.visible = progress < 0.67
      reverse.visible = progress > 0.33
      island.visible = progress > 0.001
      const size = Math.min(1, progress * 4)
      island.scale.set(size, size, size)
      top.scale.setScalar(Math.max(0.001, 1 - Math.max(0, progress - 0.12) * 1.82))
      if (reverse.visible) {
        reverse.scale.setScalar(Math.min(1, (progress - 0.33) * 1.86))
        if (room) {
          const amount = motion ? Math.min(1, delta * 1.05) : 1
          const next = Math.max(0, Math.min(1, opened + (showRoom ? amount : -amount)))
          if (next !== opened) kit.renderer.shadowMap.needsUpdate = true
          opened = next
          room.visible = opened > 0.36
          if (room.visible) {
            const t = (opened - 0.36) / 0.64
            room.scale.setScalar(0.136 * t * (2 - t))
            room.position.set(-0.955 * t, 0.18 * t, -0.296 * t)
            room.rotation.y = (1 - t) * 1.6
            model.update({ reveal: 1, time, motion, dark: true, egg: 0, dt: delta })
          }
          guest.visible = opened < 0.45
          guest.scale.setScalar(0.8 * Math.max(0, 1 - opened / 0.45))
        }
        if (guest.visible) other.update({ time, open: Math.max(0, (progress - 0.6) * 2.5), step: 0, motion })
        moon.rotation.z = -0.28 + 0.12 * Math.sin(time * 1.3)
        moon.scale.setScalar(moonHover && motion ? 1.23 : 1)
        amber.color.set(moonHover ? 0xfff3ba : 0xffd06b)
        stars.forEach((s, i) => s.scale.setScalar(0.66 + 0.23 * Math.sin(time * 2.65 + i * 9.5)))
      } else opened = 0
      axle.position.y = 1.03 * swing
    },
  }
}

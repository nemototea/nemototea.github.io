// The cover and the room use the same geometry. Coordinates are Y-up, +Z faces the visitor.
function makeStage(T, canvas, coverOnly = false, objectScene = false) {
  const context = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: coverOnly,
  })
  const renderer = context ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true }) : null
  if (renderer) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
  } else if (!objectScene) throw Error('WebGL2 unavailable')
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  const sky = new T.HemisphereLight(0xfff9ee, 0xf7d5bc, 1.84)
  const sun = new T.DirectionalLight(0xfff0d4, 2.25)
  sun.position.set(5, 9, 4)
  sun.castShadow = true
  const home = !coverOnly && !objectScene
  if (home) {
    sun.target.position.set(6.95, 0, 2)
    scene.add(sun.target)
    sun.position.set(16.95, 18, 10)
  }
  const span = home ? 14.5 : 2.8
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 0.1,
    far: home ? 48 : 24,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.015
  sun.shadow.bias = -0.00019
  scene.add(sun, sky)
  const fill = new T.DirectionalLight(0xe8f6ff, 1)
  fill.position.set(-4, 4, 3)
  scene.add(fill)
  const ink = 0x253334,
    cream = 0xfff1ce,
    ivory = 0xfff7de,
    clay = 0xee542e,
    teal = 0x28776a,
    wood = 0xb26739
  const materials = new Map()
  function paint(color) {
    if (typeof color === 'object') return color
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.76 }))
    return materials.get(color)
  }
  function place(parent, obj, x = 0, y = 0, z = 0) {
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const group = (p, ...pos) => place(p, new T.Group(), ...pos)
  function mesh(p, geo, color, ...pos) {
    const m = new T.Mesh(geo, paint(color))
    m.receiveShadow = m.castShadow = !m.material.transparent
    return place(p, m, ...pos)
  }
  function box(p, c, x, y, z, w, h, d, r = 0) {
    return mesh(
      p,
      r ? new T.RoundedBoxGeometry(w, h, d, r > 0.09 ? 4 : 1, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    )
  }
  const orb = (p, c, x, y, z, w, h = w, d = w) => {
    const m = mesh(p, new T.SphereGeometry(1, 24, 16), c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  const cylinder = (p, c, x, y, z, rt, h, rb = rt, n = 32) =>
    mesh(p, new T.CylinderGeometry(rt, rb, h, n), c, x, y, z)
  const ring = (p, c, x, y, z, r, t) => mesh(p, new T.TorusGeometry(r, t, 12, 40), c, x, y, z)
  function wire(p, c, r, points, segments = 40) {
    const line = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
    return mesh(p, new T.TubeGeometry(line, segments, r, 8), c)
  }
  function artwork(w, h, draw, pixel = false) {
    const img = document.createElement('canvas')
    img.width = w
    img.height = h
    draw(img.getContext('2d'), w, h)
    const map = new T.CanvasTexture(img)
    map.colorSpace = T.SRGBColorSpace
    if (pixel) map.magFilter = T.NearestFilter
    return new T.MeshBasicMaterial({ map, transparent: true })
  }
  function print(p, m, x, y, z, w, h) {
    return mesh(p, new T.PlaneGeometry(w, h), m, x, y, z)
  }
  const soft = artwork(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [at, a] of [
      [0, 0.62],
      [0.5, 0.36],
      [0.77, 0.09],
      [1, 0],
    ])
      g.addColorStop(at, 'rgba(46,26,18,' + a + ')')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  soft.depthWrite = false
  if (home) {
    soft.polygonOffset = true
    soft.polygonOffsetFactor = -0.5
    soft.polygonOffsetUnits = -1
  }
  function shade(p, x, y, z, w, d) {
    const s = print(p, soft, x, y + 0.004, z, w, d)
    s.rotation.x = -Math.PI / 2
    return s
  }
  function sprout(p, x, y, z, s) {
    const a = group(p, x, y, z)
    a.scale.setScalar(s)
    wire(a, 0x426d36, 0.032, [
      [0, 0, 0],
      [0, 0.18, 0],
      [0.05, 0.33, 0.01],
    ])
    const leaf = (side, len, high, tilt, c) => {
      const l = group(a, 0, high, 0)
      l.rotation.z = side * tilt
      l.rotation.y = side * 0.33
      orb(l, c, side * len, 0, 0, len, 0.079, len * 0.55).rotation.x = 0.4
      orb(l, 0x436c30, side * len, 0.014, 0.03, len * 0.92, 0.023, 0.026)
    }
    leaf(-1, 0.35, 0.18, 0.49, 0x78a531)
    leaf(1, 0.295, 0.25, 0.78, 0x549c3f)
  }
  function cup(p, x, y, z) {
    const a = group(p, x, y, z)
    shade(a, 0, 0, 0, 1.45, 1.25)
    cylinder(a, 0x85502f, 0, 0.035, 0, 0.52, 0.07, 0.49)
    cylinder(a, 0x477356, 0, 0.135, 0, 0.29, 0.16, 0.23)
    cylinder(a, 0x6a9d74, 0, 0.38, 0, 0.355, 0.53, 0.284)
    for (let i = 0; i < 20; i++) {
      const l = group(a)
      l.rotation.y = (i * Math.PI) / 10
      box(l, 0x447c56, 0, 0.344, 0.317, 0.028, 0.42, 0.016, 0.007).rotation.x = 0.135
    }
    cylinder(a, 0x48621d, 0, 0.653, 0, 0.34, 0.01)
    ring(a, 0xd2d99e, 0, 0.66, 0, 0.342, 0.026).rotation.x = Math.PI / 2
    orb(a, 0xb8c841, -0.038, 0.663, 0, 0.27, 0.006, 0.27)
    orb(a, ivory, -0.15, 0.67, 0.14, 0.048, 0.005, 0.018)
  }
  function view({ x, y, z, angle, pitch, size }) {
    const aspect = canvas.width / canvas.height
    camera.top = size / 2
    camera.bottom = -size / 2
    camera.left = (-size * aspect) / 2
    camera.right = -camera.left
    camera.position.set(
      x + 32 * Math.sin(angle) * Math.cos(pitch),
      y + 32 * Math.sin(pitch),
      z + 32 * Math.cos(angle) * Math.cos(pitch),
    )
    camera.lookAt(x, y, z)
    camera.updateProjectionMatrix()
  }
  function render(w, h, position) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    view(position)
    renderer.render(scene, camera)
  }
  return {
    T,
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
    render,
  }
}

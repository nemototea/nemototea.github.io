// The graticule stays fixed as the trace comes out of the glass. No audio in this view.
function buildLab({
  T,
  root,
  group,
  box,
  orb,
  cylinder,
  ring,
  wire,
  mesh,
  shade,
  sprout,
  artwork,
  print,
  ink,
  cream,
  ivory,
  clay,
  teal,
}) {
  const items = [
    {
      title: '正弦波',
      body: '波の山と谷を横から見ると、滑らかな曲線が続きます。',
      href: '#wave-lab',
      link: '波形を比べる',
    },
    {
      title: '倍音',
      body: '奥の波がひと巡りする間に、手前の波は2回、3回と繰り返します。',
      href: '#harmonics',
      link: '倍音を重ねる',
    },
    {
      title: 'オクターブ',
      body: '周波数が2倍になると、音の高さはちょうど1オクターブ上がります。',
      href: '#intervals',
      link: '音程を調べる',
    },
  ]
  const shell = group(root)
  const body = 0x488b82,
    brass = 0xd6a052
  shade(root, 0, 0, 0, 4.45, 3.1)
  for (const x of [-1.19, 1.19])
    for (const z of [-0.54, 0.54]) {
      cylinder(shell, ink, x, 0.12, z, 0.177, 0.236, 0.147)
      cylinder(shell, brass, x, 0.167, z, 0.18, 0.033)
    }
  box(shell, body, 0, 1.14, -0.02, 3.07, 1.92, 1.69, 0.176)
  box(shell, ink, 0, 1.14, 0.606, 3.076, 1.926, 0.072, 0.03)
  box(shell, cream, 0, 1.14, 0.764, 3.119, 1.983, 0.35, 0.155)
  box(shell, 0xe2be84, -0.417, 1.166, 0.942, 1.99, 1.71, 0.136, 0.064)
  box(shell, ink, -0.417, 1.166, 0.998, 1.913, 1.632, 0.182, 0.084)
  box(shell, 0x123c3b, -0.417, 1.166, 1.04, 1.813, 1.535, 0.16, 0.08)
  const grid = artwork(640, 504, (ctx, w, h) => {
    ctx.strokeStyle = '#64937f'
    ctx.beginPath()
    for (let i = 0; i <= 10; i++) {
      const x = (i * w) / 10
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
    }
    for (let j = 0; j <= 8; j++) {
      const y = (j * h) / 8
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
    }
    ctx.stroke()
    ctx.fillStyle = '#8ebea7'
    for (let i = 1; i < 50; i++) ctx.fillRect((i * w) / 50, h / 2 - 5, 1.8, 10)
    for (let i = 1; i < 40; i++) ctx.fillRect(w / 2 - 5, (i * h) / 40, 10, 1.8)
    ctx.font = '500 28px monospace'
    ctx.fillText('CH 1', 19, 40)
  })
  print(shell, grid, -0.417, 1.166, 1.124, 1.687, 1.332)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      box(shell, ink, side * 1.537, 1.407, -0.565 + i * 0.134, 0.017, 0.588, 0.052, 0.008)
  }
  const knobs = []
  for (const y of [1.59, 0.92]) {
    const knob = group(shell, 1.023, y, 0.933)
    for (let i = 0; i <= 10; i++) {
      const marking = group(knob)
      marking.rotation.z = (i - 5) * 0.484
      box(marking, ink, 0, 0.3, 0.015, 0.014, 0.063, 0.021)
    }
    ring(knob, ink, 0, 0, 0.048, 0.213, 0.031)
    const spindle = group(knob)
    cylinder(spindle, y > 1 ? clay : teal, 0, 0, 0.176, 0.201, 0.24, 0.225).rotation.x = Math.PI / 2
    cylinder(spindle, ivory, 0, 0, 0.296, 0.169, 0.023).rotation.x = Math.PI / 2
    box(spindle, ink, 0, 0.109, 0.316, 0.023, 0.119, 0.014)
    knobs.push(spindle)
  }
  const keys = [clay, brass, teal].map((color, i) =>
    box(shell, color, 0.779 + i * 0.25, 0.421, 1, 0.197, 0.158, 0.151, 0.031),
  )
  for (let i = 0; i < 4; i++)
    cylinder(shell, 0x725b43, i % 2 ? -1.39 : 1.39, i < 2 ? 0.33 : 1.95, 0.94, 0.034, 0.011).rotation.x =
      Math.PI / 2
  for (let i = 0; i < 2; i++) box(shell, ink, -0.84 + i * 1.68, 2.112, 0, 0.227, 0.082, 0.266, 0.034)
  wire(shell, ink, 0.083, [
    [-0.84, 2.11, 0],
    [-0.8, 2.333, 0],
    [-0.563, 2.387, 0],
    [0.563, 2.387, 0],
    [0.8, 2.333, 0],
    [0.84, 2.11, 0],
  ])
  box(shell, 0xad6136, 0, 2.39, 0, 1.21, 0.201, 0.221, 0.085)
  sprout(shell, 1.22, 2.09, -0.32, 0.636)
  const traces = [0xc8ec7a, 0x64e9ee, 0xffb258].map((color, i) => {
    const trace = group(root)
    const points = Array.from({ length: 101 }, (_, k) => {
      const t = k / 100
      return new T.Vector3((t - 0.5) * 1.586, 0.338 * Math.sin(4 * Math.PI * t * (i + 1)), 0)
    })
    const material = new T.MeshBasicMaterial({ color })
    const path = new T.CatmullRomCurve3(points)
    const curve = mesh(trace, new T.TubeGeometry(path, 160, 0.022, 8), material)
    curve.castShadow = false
    const marker = orb(trace, ivory, 0, 0, 0, 0.047)
    return { trace, path, marker }
  })
  let spread = 0,
    octave = 0,
    last = 0
  return {
    items,
    parts: [...keys, ...knobs],
    select(i, step) {
      return i < 3 ? i : step + (i === 3 ? -1 : 1)
    },
    update({ time, open, step, motion, hover = -1 }) {
      keys.forEach(
        (key, i) => (key.position.z = 1 + open * ((hover === i ? 0.053 : 0) - (step === i ? 0.052 : 0))),
      )
      const speed = motion && open ? 1 - Math.exp(-8 * Math.max(0, time - last)) : 1
      last = time
      spread += ((step ? 1 : 0) - spread) * speed
      octave += ((step === 2 ? 1 : 0) - octave) * speed
      shell.position.set(0.19 * open, 0.17 * open, -0.59 * open)
      shell.scale.setScalar(1 - 0.16 * open)
      knobs[0].rotation.z = 0.69 - open * 1.2 - spread
      knobs[1].rotation.z = -1.72 + 1.13 * open + 1.9 * octave
      traces.forEach(({ trace, path, marker }, i) => {
        const amount = [1, spread, spread - octave][i]
        trace.visible = amount > 0.001
        trace.position.set(
          -0.417 + 0.218 * open,
          1.166 + (0.235 + 0.04 * i) * open,
          1.151 + open * (-0.25 + i * 0.51),
        )
        trace.scale.set((1 + 0.69 * open) * amount, amount, 1)
        trace.rotation.y = -open * (0.272 + (motion ? 0.057 * Math.sin(time) : 0))
        marker.position.copy(path.getPoint(motion ? (time * 0.28) % 1 : 0.42))
        marker.visible = !!open
      })
    },
  }
}

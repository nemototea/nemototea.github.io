// A single animated print behind the mullions. Keep the subjects either side
// of x=240 and above the monitor, which covers the lower middle of the pane.
function buildWindow({ artwork, windowPane }) {
  const w = 480,
    h = 330
  let c
  const print = artwork(w, h, (ctx) => {
    c = ctx
    c.lineCap = c.lineJoin = 'round'
  })
  // Reuse CanvasTexture's default linear filter without rebuilding mipmaps.
  print.map.generateMipmaps = false
  print.map.minFilter = print.map.magFilter

  const { sin, cos, PI } = Math
  function gradient(y, end, top, bottom) {
    const g = c.createLinearGradient(0, y, 0, end)
    g.addColorStop(0, top)
    g.addColorStop(1, bottom)
    return g
  }
  function rect(color, x, y, width, height) {
    c.fillStyle = color
    c.fillRect(x, y, width, height)
  }
  function disc(color, x, y, radius) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, radius, 0, PI * 2)
    c.fill()
  }
  const paths = new Map()
  function shape(path) {
    if (!paths.has(path)) paths.set(path, new Path2D(path))
    return paths.get(path)
  }
  function fill(color, path) {
    c.fillStyle = color
    c.fill(shape(path))
  }
  function stroke(color, width, path) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(shape(path))
  }

  function sky(t, dark, weather, photo, dot) {
    const wet = weather === 'rain' || weather === 'snow'
    const colors = dark
      ? ['#162852', '#9184ae']
      : wet
        ? ['#6d90af', '#e2efed']
        : photo === 'oneline'
          ? ['#f4c58e', '#fffbea']
          : photo === 'lab'
            ? ['#8972ae', '#ffb792']
            : ['#5bc0e8', '#fff8c0']
    rect(gradient(0, 265, ...colors), 0, 0, w, h)
    if (dark && !wet) {
      for (let i = 0; i < 38; i++) {
        disc('#fff7ce', (i * 193) % w, 8 + sin(46 * i) ** 2 * 157, 1.5 + sin(t * 2 + i))
      }
    }
    if (weather === 'rainbow') {
      const bands = ['#ff745c', '#ffa147', '#ffe15c', '#63c689', '#629ce9', '#9e79c5']
      bands.forEach((color, i) => {
        c.strokeStyle = color
        c.lineWidth = 10
        c.beginPath()
        c.arc(215, 213, 193 - i * 9, PI, 2 * PI)
        c.stroke()
      })
    }
    if (!wet || dot) {
      disc('#fff3c835', 392, 47, 45)
      disc(dot ? '#ff672a' : '#fff6ca', 392, 47, 33)
    }
    if (dark && !wet && !dot) {
      for (const [x, y, r] of [
        [380, 37, 7],
        [385, 53, 3],
        [407, 60, 5],
      ])
        disc('#eed7ad', x, y, r)
    }
    if (dark && !wet) return
    const cloud = wet ? (dark ? '#596287' : '#d9e4f1') : '#fff9df'
    const clouds = [
      [107, 57, 1],
      [286, 34, 0.68],
      [445, 140, 0.78],
    ]
    if (wet && !dot) clouds.push([394, 66, 1.4])
    for (const [x, y, size] of clouds) {
      c.save()
      c.translate(x + 40 * sin(t * 0.15 + x), y)
      c.scale(size, size)
      fill(cloud, 'M-46 4a7 7 0 0 1 0-14h17a19 19 0 0 1 37-4a13 13 0 0 1 22 4h16a7 7 0 0 1 0 14Z')
      c.restore()
    }
  }

  function hills(dark, snow) {
    fill(dark ? '#544e81' : '#7aaea1', 'M0 164Q110 228 214 156T402 180Q440 204 480 189V330H0')
    if (snow)
      fill(dark ? '#adb6d9' : '#f9fcff', 'M214 156Q283 108 346 141L320 139 308 149 281 142 266 155 251 150Z')
    fill(dark ? '#434c72' : '#58a388', 'M0 207Q90 131 198 203T394 223Q448 199 480 200V330H0')
    fill(dark ? '#183952' : '#23755c', 'M0 219Q64 214 150 268Q195 297 293 256T480 269V330H0')
  }

  function harbor(t, dark) {
    fill(dark ? '#485682' : '#6ba29e', 'M0 141Q74 161 172 201L311 198Q402 148 480 161V220H0')
    rect(gradient(192, h, ...(dark ? ['#315786', '#162e4e'] : ['#4ab8c0', '#12628b'])), 0, 192, w, 138)
    for (let i = 0; i < 25; i++) {
      const x = (i * 137) % w
      rect('#fef9cd95', x + 12 * cos(t * 1.5 + i), 197 + ((i * 39) % 126), 9 + (i % 4) * 7, 3)
    }
    fill('#254257', 'M0 197L32 190L83 205L133 207L176 230H0')
    // The rotating beacon passes behind the lantern once per revolution.
    const beam = cos(t * 1.5)
    c.save()
    c.translate(96, 131)
    c.scale(beam, 1)
    fill(dark ? '#ffeb9680' : '#fff7c751', 'M0 -5L392 -66V52L0 5Z')
    c.restore()
    fill('#fff9dc', 'M81 140H111L122 213H70Z')
    fill('#df5036', 'M78 160H114L117 180H75ZM70 212L72 199H120L122 212Z')
    rect('#243a4c', 81, 120, 30, 23)
    rect('#ffde65', 87, 123, 18, 15)
    fill('#b9342e', 'M74 121L96 103L118 121Z')
    rect('#243a4c', 74, 140, 44, 6)
    disc('#fff9da', 96, 131, 5 + 3 * sin(t * 3))
    c.save()
    c.translate(379 + 16 * cos(t * 0.4), 218 + 3 * sin(t * 2))
    c.rotate(0.045 * cos(t * 2))
    rect('#203851', -18, -71, 14, 40)
    rect('#ef6039', -18, -71, 14, 11)
    rect('#fff7da', -32, -49, 66, 35)
    for (const x of [-23, -4, 15]) rect(dark ? '#ffc25a' : '#32678a', x, -42, 12, 14)
    fill('#1a3e57', 'M-58 -21H57L41 3H-39Z')
    rect('#ff8257', -43, -4, 86, 6)
    c.restore()
  }

  function notebook(t, dark) {
    const ink = dark ? '#ffcb8b' : '#ad4739'
    for (let y = 22; y < h; y += 26) rect('#71a1c190', 0, y, w, 2)
    rect('#df6b698a', 44, 0, 3, h)
    fill(dark ? '#3e5074' : '#91bbad', 'M0 231L39 215L81 222L192 181L316 210L444 166L480 179V330H0')
    fill(dark ? '#203657' : '#4b827b', 'M0 257L105 222L252 247L369 202L480 225V330H0')
    c.save()
    c.setLineDash([8, 10])
    c.lineDashOffset = -t * 15
    stroke(ink, 4, 'M502 183C376 111 287 176 327 190S360 120 174 175')
    c.restore()
    c.save()
    c.translate(115 + 4 * sin(t * 0.9), 152 + 6 * cos(t * 1.6))
    c.rotate(0.055 * cos(t * 1.6))
    const outline = 'M-67 -30L75 -16L45 11L61 44L10 22L-7 37L-13 10Z'
    fill('#fffdf5', outline)
    fill('#f9b053', 'M-67 -30L45 11L61 44Z')
    fill('#ed8555', 'M-67 -30L10 22L-7 37L-13 10Z')
    stroke(ink, 3.5, outline + 'M45 11L-67 -30L10 22')
    c.restore()
  }

  function tea(t, dark) {
    fill(dark ? '#475482' : '#699d9b', 'M158 213Q249 195 344 112H383Q424 161 480 174V218Z')
    fill(
      dark ? '#b6bdde' : '#fffceb',
      'M303 145L344 112H383L416 145L382 134L373 145L354 135L338 145L335 135Z',
    )
    fill(dark ? '#18394c' : '#327758', 'M0 165Q112 130 226 178T480 180V330H0')
    rect(dark ? '#92614b' : '#f9d799', 78, 153, 89, 42)
    rect('#6c4639', 111, 163, 21, 27)
    for (const x of [86, 140]) rect(dark ? '#ffce76' : '#276556', x, 163, 18, 15)
    fill('#a5452f', 'M60 157L93 123H152L185 157Z')
    stroke('#f0a34f', 5, 'M92 123H153')
    // Bow the paths in perspective between the rows of clipped tea bushes.
    for (let i = -8; i <= 8; i++) {
      c.save()
      c.translate(231 + i * 22, 187)
      c.transform(1, 0, i * 0.56, 1, 0, 0)
      fill(dark ? '#406670' : '#a1c54e', 'M-9 8Q-4 -10 9 2L53 150H-63Z')
      fill(dark ? '#28545b' : '#619939', 'M-9 11L-2 6L-22 150H-63Z')
      c.restore()
    }
    for (let i = 0; i < 4; i++) {
      const y = (t * 14 + i * 12) % 48
      c.globalAlpha = 1 - y / 48
      disc('#fff6db', 144 + 8 * sin(y / 10), 123 - y, 4 + y / 10)
    }
    c.globalAlpha = 1
  }

  function circuit(t, dark) {
    for (let x = 0; x < w; x += 29) rect(dark ? '#295067' : '#418f8b', x, 173 + 26 * cos(x), 24, 110)
    rect('#123e3c', 0, 216, w, 114)
    for (const [x, y, width] of [
      [8, 176, 52],
      [83, 119, 76],
      [185, 164, 52],
      [269, 146, 54],
      [345, 175, 44],
      [400, 114, 52],
    ]) {
      for (let row = y + 12; row < 212; row += 18) rect('#efb458', x - 8, row, width + 16, 8)
      rect('#20383e', x, y, width, 222 - y)
      disc('#509b88', x + 14, y + 15, 6)
      rect('#769b8a', x + 15, y + 33, width - 30, 4)
      c.save()
      c.translate(x + width / 2, 217)
      stroke('#eca759', 5, 'M0 0V33L-34 67V100M16 0V44L-14 74V110')
      const pulse = (t * 42 + y) % 106
      disc('#ffef92', -Math.min(34, Math.max(0, pulse - 33)), pulse, 6)
      c.restore()
    }
    for (const x of [120, 426]) {
      rect('#f9c35d', x - 3, 100, 6, 23)
      disc('#f5502b', x, 104, 10)
      disc('#ffdf74', x, 104, 5 + 3 * sin(t * 4 + x))
    }
  }

  function sound(t, dark) {
    const colors = dark ? ['#504984', '#2a4575', '#172e58'] : ['#c96c82', '#854d7b', '#3c4269']
    colors.forEach((color, i) => {
      c.beginPath()
      for (let x = 0; x <= w; x += 2) {
        const a = x * 0.046 + t * 0.8 + i * 4
        c.lineTo(x, 176 + i * 32 + 34 * sin(a) + 11 * sin(a * 3 + t))
      }
      c.lineWidth = 6
      c.strokeStyle = ['#fff7c1', '#ffba7b', '#82ebe2'][i]
      c.stroke()
      c.lineTo(w, h)
      c.lineTo(0, h)
      c.fillStyle = color
      c.fill()
    })
    for (let x = 0; x < w; x += 12) rect('#7dc8cd', x, 270, 6, 17 + 12 * sin(x * 0.07 + t * 2))
  }

  function precipitation(t, snow) {
    // Each drop follows the same path across updates; no per-frame random noise.
    for (let i = 0; i < 80; i++) {
      const y = (1000 * (1 + sin(i * 41)) + t * (snow ? 27 : 265) * (1 + (i % 3) * 0.28)) % 365
      const x = (i * 193 + (snow ? 24 * sin(y * 0.03 + i) : -y * 0.24) + w) % w
      if (snow) disc('#fffdf2e8', x, y - 8, 2 + (i % 4))
      else {
        c.beginPath()
        c.moveTo(x + 5, y - 22)
        c.lineTo(x, y)
        c.lineWidth = 2 + (i % 2)
        c.strokeStyle = '#e9f6ffb8'
        c.stroke()
      }
    }
  }

  const views = { harbor, oneline: notebook, tea, effects: circuit, lab: sound }
  let previous
  function update({ time = 0, motion = true, dark = false, weather = 'clear', photo = '', dot = false }) {
    windowPane.material = print
    const frame = motion ? Math.floor(time * 15) : 0
    const key = [frame, dark, weather, photo, dot].join('/')
    if (previous === key) return
    previous = key
    const t = frame / 15
    sky(t, dark, weather, photo, dot)
    if (Object.hasOwn(views, photo)) views[photo](t, dark)
    else hills(dark, weather === 'snow')
    if (weather === 'rain' || weather === 'snow') precipitation(t, weather === 'snow')
    print.map.needsUpdate = true
  }
  update({ motion: false })
  return update
}

// Bacchus WOOD LINE ASH4 NA/OIL study. One local unit = 1/1000 of the instrument length.
// Body outlines run from tail to head; local X spans the strings and Z faces the player.
function buildWoodline(T, root, { group, mesh, box, orb, cylinder, artwork, print, batch }) {
  const dark = 0x15161a,
    nickel = new T.MeshStandardMaterial({ color: 0xcdd3db, metalness: 0.38, roughness: 0.27 })
  const stringSteel = new T.MeshStandardMaterial({ color: 0x716c64, metalness: 0.42, roughness: 0.29 })
  const silver = new T.MeshStandardMaterial({ color: 0xf2f5f4, metalness: 0.21, roughness: 0.22 })
  const maple = 0xe0b879,
    ivory = 0xfcf3d9
  const part = (x, y, z) => group(root, x, y, z)
  function plate(path, material, z, depth, bevel = 0) {
    const s = new T.Shape()
    const coords = (a) => a.map((_, i) => a[i ^ 1])
    s.moveTo(...coords(path[0]))
    for (const a of path.slice(1)) {
      if (a.length === 2) s.lineTo(...coords(a))
      else s.bezierCurveTo(...coords(a))
    }
    s.closePath()
    const geo = new T.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 10,
    })
    return mesh(root, geo, material, 0, 0, z)
  }
  // Natural oil: long ash growth rings with fine open pores, finer maple on the headstock.
  function ash(path, start, end, width, z, depth, bevel) {
    const head = start > 0
    const map = artwork(640, 960, (c, w, h) => {
      let seed = 179
      const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
      c.fillStyle = head ? '#e1bc82' : '#dbb879'
      c.fillRect(0, 0, w, h)
      // The body is bookmatched around the centre line.
      for (const dir of [-1, 1]) {
        c.save()
        c.translate(w / 2, 0)
        c.scale(dir, 1)
        c.beginPath()
        c.rect(0, 0, w / 2, h)
        c.clip()
        for (let base = -65; base < w / 2 + 90; base += 11 + random() * 26) {
          const bend = (y) =>
            head
              ? 0.014 * y + Math.sin(y / 73 + base) * 2
              : 0.055 * y +
                13 * Math.sin(0.006 * y + base * 0.038) +
                6 * Math.sin(0.011 * y + base * 0.007) +
                (base < 198 ? -0.065 : 0) * Math.abs(y - 460)
          for (let k = 0; k < 18; k++) {
            const offset = base + (k < 5 ? random() * 6 : random() * 28)
            c.beginPath()
            for (let y = 0; y <= h; y += 4) {
              const x = offset + bend(y) + Math.sin(y * 0.025 + base + k * 0.2) * 1.35 + random() * 1.2
              c.lineTo(x, y)
            }
            c.strokeStyle = k % 5 === 0 ? '#fff6ca58' : head ? '#8f55201c' : k < 5 ? '#753f1548' : '#a774393b'
            c.lineWidth = 0.5 + random() * (k < 5 ? 1.85 : 0.9)
            c.stroke()
          }
        }
        c.restore()
      }
      for (let i = 0; i < 22000; i++) {
        c.fillStyle = random() < 0.55 ? '#fff3ce3b' : '#72431833'
        c.fillRect(random() * w, random() * h, 0.9, random() * 6)
      }
      const fade = c.createRadialGradient(302, 439, 141, 320, 480, 540)
      fade.addColorStop(0, '#fff6d21c')
      fade.addColorStop(1, '#96591e49')
      c.fillStyle = fade
      c.fillRect(0, 0, w, h)
    }).map
    const wood = plate(path, new T.MeshStandardMaterial({ map, roughness: 0.68 }), z, depth, bevel)
    const { position, uv } = wood.geometry.attributes
    for (let i = 0; i < position.count; i++)
      uv.setXY(i, position.getX(i) / width + 0.5, (position.getY(i) - start) / (end - start))
  }
  function stud(x, y, z, r, depth, mat = nickel) {
    const m = cylinder(root, mat, x, y, z, r, depth, r, 18)
    m.rotation.x = Math.PI / 2
    return m
  }
  function screw(x, y, z) {
    stud(x, y, z, 2.28, 1.35)
    box(root, dark, x, y, z + 0.76, 3, 0.54, 0.35).rotation.z = y * 0.6
  }
  ash(
    [
      [10, 0],
      [9, -108, 68, -144, 122, -137],
      [196, -133, 227, -86, 282, -87],
      [319, -87, 365, -126, 405, -110],
      [432, -101, 446, -84, 417, -83],
      [387, -83, 355, -79, 356, -45],
      [356, -27, 370, -22, 374, -21],
      [373, 24],
      [341, 21, 307, 23, 302, 47],
      [295, 79, 328, 88, 351, 91],
      [373, 95, 347, 110, 320, 112],
      [269, 120, 227, 86, 187, 91],
      [155, 91, 110, 145, 65, 142],
      [20, 140, 6, 114, 10, 0],
    ],
    0,
    450,
    310,
    -14,
    28,
    5,
  )
  cylinder(root, nickel, 0, 4, 0, 3.4, 8, 5)
  cylinder(root, nickel, -89, 443, 0, 5, 8, 3.3)
  // Rear neck plate
  box(root, nickel, 0, 323, -20, 45, 61, 3, 2)
  for (const x of [-16, 16])
    for (const y of [300, 346]) {
      stud(x, y, -22, 3.1, 1.8)
      box(root, dark, x, y, -23, 3.8, 0.7, 0.4).rotation.z = -0.52
    }
  // Tapered maple neck, maple fingerboard and binding
  plate(
    [
      [285, -23],
      [805, -14],
      [810, 14],
      [285, 23],
    ],
    maple,
    -2,
    21,
    3,
  )
  plate(
    [
      [285, -25],
      [805, -16],
      [805, 16],
      [285, 25],
    ],
    ivory,
    21,
    5,
    0.5,
  )
  plate(
    [
      [285, -24],
      [805, -15],
      [805, 15],
      [285, 24],
    ],
    0xe1bc7e,
    26,
    1,
    0.25,
  )
  ash(
    [
      [803, -14],
      [823, -13, 813, -42, 836, -39],
      [908, -25, 991, -21, 997, 3],
      [1004, 23, 980, 41, 973, 33],
      [937, -2, 872, 43, 856, 38],
      [850, 34, 849, 17, 803, 15],
    ],
    798,
    1005,
    92,
    -1,
    14,
    1.8,
  )
  // Transparent pickguard, separate from the metal control plate
  plate(
    [
      [151, 40],
      [174, 3, 168, -28, 176, -47],
      [179, -67, 190, -72, 212, -64],
      [255, -47, 272, -29, 341, -45],
      [354, -48, 352, -38, 342, -27],
      [279, -27],
      [279, 27],
      [311, 27],
      [266, 60, 323, 92, 349, 95],
      [327, 119, 228, 85, 193, 85],
      [178, 55],
      [151, 40],
    ],
    new T.MeshStandardMaterial({ color: 0xe4eee1, transparent: true, opacity: 0.16, depthWrite: false }),
    19.55,
    1,
  )
  for (const [y, x] of [
    [161, 39],
    [193, 78],
    [246, 94],
    [298, 103],
    [337, 97],
    [294, 32],
    [291, -33],
    [342, -42],
    [239, -54],
    [176, -23],
    [238, 2],
  ])
    screw(x, y, 21)
  plate(
    [
      [151, 43],
      [180, 58],
      [186, 88],
      [147, 99, 99, 147, 74, 136],
      [55, 124, 116, 85, 151, 43],
    ],
    nickel,
    19.6,
    1.6,
    0.45,
  )
  for (const [x, y] of [
    [51, 154],
    [88, 179],
    [128, 81],
  ])
    screw(x, y, 22)
  for (const [x, y] of [
    [67, 168],
    [85, 143],
    [101, 118],
  ]) {
    stud(x, y, 24, 10, 4, dark)
    stud(x, y, 31, 8.7, 12, nickel)
    stud(x, y, 37.1, 7.85, 0.6, silver)
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI) / 9
      box(root, 0x63605c, x + 8.63 * Math.sin(a), y + 8.63 * Math.cos(a), 31, 0.58, 0.58, 9.5)
    }
    box(root, dark, x - 3, y + 2, 37.5, 1.5, 7.8, 0.8).rotation.z = 0.91
  }
  stud(119, 92, 22, 6.8, 4)
  stud(119, 92, 24.3, 4.1, 0.9, dark)
  // Bacchus DB: two separate pieces with visible timber between them.
  box(root, nickel, 0, 55, 21, 72, 26, 4, 1.8)
  box(root, dark, 0, 55, 23, 66, 21, 0.4)
  box(root, nickel, 0, 24, 23, 68, 10, 8, 2)
  box(root, silver, 0, 20, 24, 64, 2, 8, 0.8)
  for (const y of [116, 205]) {
    box(root, dark, 0, y, 23, 80, 17, 8, 2)
    for (const sign of [-1, 1]) {
      box(root, dark, 17 * sign, y, 22, 12, 25, 6, 2)
      for (const edge of [-1, 1]) stud(17 * sign, y + 9 * edge, 25, 1.42, 1)
    }
    for (let i = 0; i < 4; i++)
      for (const offset of [-3, 3]) stud((i - 1.5) * (y === 116 ? 15.6 : 14.4) + offset, y, 27.3, 1.7, 1)
  }
  // Equal temperament gives the actual progressively tighter fret spacing.
  const fret = (n) => 54 + 750 * 2 ** (-n / 12)
  for (let n = 1; n <= 21; n++) {
    const y = fret(n),
      w = 30 + (804 - y) * 0.034
    box(root, stringSteel, 0, y, 27.55, w, 1.5, 1.2, 0.57)
    if ([1, 3, 5, 7, 9, 12, 15, 17, 19, 21].includes(n))
      box(root, ivory, 0, (y + fret(n - 1)) / 2, 27.48, w * 0.76, Math.min(14, (fret(n - 1) - y) * 0.42), 0.2)
  }
  box(root, ivory, 0, 804, 28, 32, 4, 5, 0.65)
  function string(a, b, r) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      mid = start.clone().lerp(end, 0.5)
    const m = cylinder(root, stringSteel, mid.x, mid.y, mid.z, r, start.distanceTo(end), r, 8)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 16.3,
      nut = (i - 1.5) * 7.7,
      pegX = -18 + i * 7.1,
      pegY = 837 + i * 39
    box(root, nickel, x, 54 + i * 1.3, 26.3, 15.1, 12, 6.3, 1.3)
    box(root, nickel, x, 47, 26, 4, 8, 3.8, 1)
    stud(x, 24, 27.4, 4, 1.6, dark)
    stud(x, 24, 28.1, 2.6, 1.9, silver)
    for (const s of [-1, 1]) stud(x + 4.8 * s, 54 + i * 1.3, 29.8, 1.4, 0.91, dark)
    stud(x, 64, 23.6, 2, 1)
    const r = [1.05, 0.85, 0.69, 0.55][i]
    string([x, 24, 29], [x, 54, 31], r)
    string([x, 54, 31], [nut, 804, 31], r)
    string([nut, 804, 31], [pegX, pegY, 21], r)
    stud(pegX, pegY, 16, 8.3, 3)
    stud(pegX, pegY, 21, 5, 9)
    stud(pegX, pegY, 26, 3.4, 1, silver)
    box(root, nickel, pegX, pegY, -5, 26, 31, 6, 2)
    stud(pegX, pegY, -9, 9, 4)
    stud(pegX, pegY, -12, 4, 3, dark)
    for (const x of [-10, 10]) for (const y of [-12, 12]) stud(pegX + x, pegY + y, -8.2, 1.5, 1.4)
    box(root, nickel, pegX - 28, pegY + 5, -5, 37, 4.5, 5.6, 1).rotation.z = -0.18
    const key = part(pegX - 47, pegY + 8, -5)
    key.rotation.z = -0.18
    for (const sign of [-1, 1]) orb(key, nickel, 0, sign * 6, 0, 8, 8, 2.6)
    orb(key, nickel, -4, 0, 0, 7, 9, 2.6)
  }
  stud(7, 859, 24, 6, 5)
  const logo = artwork(320, 96, (c) => {
    c.fillStyle = '#261809'
    c.textAlign = 'center'
    c.font = 'italic bold 72px "Apple Chancery",Georgia,serif'
    c.fillText('Bacchus', 160, 72)
  })
  const decal = print(root, logo, 21, 886, 15, 61, 18.3)
  decal.rotation.z = Math.PI / 2 + 0.265
  batch(root)
}

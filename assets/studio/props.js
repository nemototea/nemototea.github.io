// The shelf set, telephone and pedal share the room's lights and orbit.
function buildRoomProps(kit) {
  const { room, moving, group, mesh, box, cylinder, orb, ring, wire, shade, print, artwork, T, ink, ivory } =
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

  // Modelled after the blue OCHA DRIVE in assets/images/works/ochadrive2.jpeg.
  // All local measurements are relative to its 60 × 104 enclosure.
  const pedal = moving(room, -2.04, 0.044, 1.97)
  pedal.rotation.y = 0.29
  pedal.scale.setScalar(0.0095)
  const lacquer = new T.MeshStandardMaterial({ color: 0x52bfed, roughness: 0.37 })
  const nickel = new T.MeshStandardMaterial({ color: 0xb3b6bd, metalness: 0.45, roughness: 0.28 })
  const polished = new T.MeshStandardMaterial({ color: 0xcacbd2, metalness: 0.39, roughness: 0.23 })
  const rubber = 0x182328
  shade(pedal, 0, 0, 1, 109, 148)
  shade(pedal, 0, 0, 0, 97, 144)
  for (const x of [-23, 23]) {
    for (const z of [-44, 44]) cylinder(pedal, rubber, x, 1.4, z, 4, 2.8)
  }
  box(pedal, 0x448ca2, 0, 4.5, 0, 59.9, 3.5, 104, 1.7)
  box(pedal, 0x205462, 0, 6.2, 0, 59.3, 0.5, 103.3, 0.22)
  box(pedal, lacquer, 0, 16, 0, 60, 19.4, 104, 2.6)

  const decal = artwork(800, 1320, drawDriveDecal)
  print(pedal, decal, 0, 25.76, 0, 55.5, 98.8).rotation.x = -Math.PI / 2
  const invitation = artwork(320, 110, (ctx) => {
    ctx.lineWidth = 2
    ctx.fillStyle = ctx.strokeStyle = '#16292d'
    ctx.stroke(new Path2D('M270 20Q8-20 8 52Q8 102 201 103Q261 103 270 86L277 46L310 16Z'))
    ctx.font = 'bold 25px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('How about a drive', 148, 47)
    ctx.fillText('with a cup of tea?', 144, 79)
  })
  print(pedal, invitation, -7, 15.4, 52.05, 38, 13)

  // A scalloped skirt under each concentric, turned metal cap.
  const skirt = new T.CylinderGeometry(8.65, 9.5, 9.9, 80)
  const vertices = skirt.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      z = vertices.getZ(i)
    const factor = 0.97 + 0.03 * Math.cos(20 * Math.atan2(z, x))
    vertices.setXYZ(i, x * factor, vertices.getY(i), z * factor)
  }
  skirt.computeVertexNormals()
  const cap = artwork(224, 224, (ctx) => {
    ctx.translate(112, 112)
    for (let i = 0; i < 180; i++) {
      ctx.rotate(Math.PI / 90)
      const tone = Math.round(177 + 62 * Math.pow(Math.cos((i * Math.PI) / 30), 6))
      ctx.fillStyle = 'rgb(' + tone + ',' + (tone - 2) + ',' + (tone - 7) + ')'
      ctx.fill(new Path2D('M0 0 L-2 108 L3 108 Z'))
    }
    ctx.strokeStyle = '#141d2525'
    for (let r = 8; r <= 108; r += 4) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, 2 * Math.PI)
      ctx.stroke()
    }
    ctx.fillStyle = '#16222b'
    ctx.fillRect(-5, 47, 10, 59)
  })
  const knobs = [
    [-15.5, -35.5],
    [15.5, -35.5],
    [0, -19],
  ].map(([x, z]) => {
    cylinder(pedal, nickel, x, 26, z, 6, 1.7)
    const knob = moving(pedal, x, 26.8, z)
    mesh(knob, skirt.clone(), rubber, 0, 5, 0)
    cylinder(knob, nickel, 0, 10.5, 0, 8.45, 1.95, 8.7)
    ring(knob, polished, 0, 11.43, 0, 8.22, 0.24).rotation.x = Math.PI / 2
    print(knob, cap, 0, 11.57, 0, 16.62, 16.62).rotation.x = -Math.PI / 2
    return knob
  })

  // Bezel and recessed indicator, followed by washer, locknut and footswitch.
  cylinder(pedal, rubber, 0, 26.45, 1, 3.94, 1.44)
  ring(pedal, nickel, 0, 27.1, 1, 3.12, 0.34).rotation.x = Math.PI / 2
  const indicator = orb(pedal, new T.MeshBasicMaterial({ color: 0x26765a }), 0, 27, 1, 2.82, 2.06, 2.82)
  orb(pedal, ivory, -0.84, 28.92, 1.33, 0.65, 0.1, 0.42)
  cylinder(pedal, ivory, 0, 26.6, 16.1, 10.8, 1.54)
  cylinder(pedal, nickel, 0, 28.9, 16.1, 8.6, 3.13, 8.6, 6)
  cylinder(pedal, ink, 0, 30.5, 16.1, 6.9, 0.35)
  cylinder(pedal, polished, 0, 31.08, 16.1, 6.33, 1)
  const foot = moving(pedal, 0, 31, 16.1)
  cylinder(foot, nickel, 0, 1, 0, 4.6, 4)
  cylinder(foot, polished, 0, 4.8, 0, 5.6, 3.8)
  ring(foot, nickel, 0, 6.68, 0, 5.33, 0.27).rotation.x = Math.PI / 2

  // Side jacks and the patch cable running toward the bass.
  for (const side of [-1, 1]) {
    const socket = group(pedal, side * 30, 15.3, 7.8)
    socket.rotation.z = (-side * Math.PI) / 2
    cylinder(socket, nickel, 0, 0.96, 0, 6.86, 1.92)
    cylinder(socket, polished, 0, 3, 0, 6.4, 2.54, 6.4, 6)
    cylinder(socket, rubber, 0, 4.45, 0, 4.36, 1.1)
    ring(socket, nickel, 0, 5, 0, 4.13, 0.55).rotation.x = Math.PI / 2
    if (side === 1) {
      cylinder(socket, nickel, 0, 8, 0, 4.4, 6.6)
      cylinder(socket, rubber, 0, 14, 0, 4.3, 6.5, 5)
      cylinder(socket, 0xf7b341, 0, 13, 0, 4.83, 1)
    }
  }
  cylinder(pedal, rubber, 30, 15, 29, 6, 2.5).rotation.z = Math.PI / 2
  cylinder(pedal, ink, 31.38, 15, 29, 3.8, 0.4).rotation.z = Math.PI / 2
  wire(pedal, rubber, 1.95, [
    [46, 15.3, 7.8],
    [53, 15.3, 7.8],
    [63, 11, 4],
    [65, 3, -10],
    [55, 2, -47],
    [31, 2, -69],
    [0, 2, -72],
    [-54, 2, -72],
    [-81, -1, -77],
    [-90, -2.5, -91],
    [-99, -2.5, -111],
  ])
  let radioOn = 0,
    pedalOn = 0,
    last = 0
  const selected = [0, 0, 0]
  return {
    radio,
    phone,
    pedal,
    // Use the actual centres of the keys and dial faces as touch targets.
    controls(name, camera) {
      const radioView = name === 'podcast'
      const parts = radioView ? receiver.parts : knobs
      return parts.map((part, i) => {
        const face = radioView ? new T.Vector3(0, 0, i < 5 ? 0 : 0.19) : new T.Vector3(0, 11.6, 0)
        return part.localToWorld(face).project(camera)
      })
    },
    update(over, states, time, motion) {
      const dt = Math.max(0, Math.min(0.1, time - last))
      last = time
      const ease = motion ? 1 - Math.exp(-12 * dt) : 1
      const lift = Math.max(states.call || 0, over.phone * 0.43)
      const ring = motion ? Math.sin(time * 22) * lift : 0
      telephone.pose(0.62 * lift + 0.045 * ring, -0.91 * lift + 0.085 * ring, lift, 0.45 + 0.25 * ring)
      radioOn += (Number(!!states.radio) - radioOn) * ease
      pedalOn += (Number(!!states.pedal) - pedalOn) * ease
      const tune = motion ? over.radio || 0 : 0
      radio.rotation.y = 0.06 + 0.115 * tune
      receiver.update({
        time,
        open: radioOn,
        step: states.channel || 0,
        motion,
        hover: motion && states.radio ? states.control : tune > 0.35 ? 6 : -1,
      })
      const press = motion ? over.pedal || 0 : 0
      foot.position.y = 31 - 1.8 * press - 0.86 * pedalOn
      indicator.material.color.set(pedalOn > 0.4 ? 0x72ce6b : 0x26765a)
      knobs.forEach((knob, i) => {
        const active = !!states.pedal && i === (states.effect || 0)
        selected[i] += (Number(active) - selected[i]) * ease
        knob.rotation.y =
          -0.28 -
          0.1 * i -
          0.26 * press -
          2.62 * selected[i] +
          (motion && states.pedal && states.control === i ? 0.27 : 0)
      })
    },
  }
}

// Screen print on the enclosure. The third dial sits between the top pair.
function drawDriveDecal(c) {
  c.scale(2, 2)
  c.fillStyle = c.strokeStyle = '#0e2230'
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.lineWidth = 2.4
  c.textAlign = 'center'
  c.font = 'bold 23px sans-serif'
  c.fillText('water', 82, 213)
  c.fillText('leaf', 318, 213)
  c.fillText('temperature', 200, 303)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side < 0 ? 13 : 387, 329)
    c.rotate((side * Math.PI) / 2)
    c.fillText(side < 0 ? 'output' : 'input', 0, 0)
    c.restore()
  }
  c.font = '900 33px sans-serif'
  c.fillText('OCHA DRIVE', 299, 650, 200)
  const ink = (path) => c.fill(new Path2D(path))
  const line = (path) => c.stroke(new Path2D(path))
  // A roadster and two travellers beneath the switch.
  line(
    'M1 382Q76 383 149 397M56 397L82 355M1 391Q34 388 106 401L144 442M83 411l-25 39M1 442L114 454L151 468M0 490L89 480L137 494M8 517L142 511M13 522L66 519M139 483Q160 526 136 597L214 573L219 510M146 510L228 501M9 390L0 427M6 435L23 398L60 401L42 438L6 435M96 467l-21 9l15-2l12-10Z',
  )
  ink(
    'M0 391L10 388Q38 386 77 398L115 403L148 440L109 427L86 446L97 415L65 404L46 439L28 439L52 398Z M0 563L32 561Q39 520 75 528Q116 526 111 579L131 592L246 566L248 588L116 615L88 603Q65 647 24 626L18 611L0 608Z',
  )
  c.save()
  c.globalCompositeOperation = 'destination-out'
  c.fill(
    new Path2D('M52 614Q37 614 47 567Q67 535 74 566Q76 597 52 614M83 545Q94 555 88 591L93 584Q99 555 83 545'),
  )
  c.restore()
  ink('M52 605Q41 596 56 571Q71 550 68 578Q63 604 52 605M2 542H22L17 553H0Z')
  line('M0 559H30M105 535Q121 551 116 586M49 626Q83 608 78 558')
  // Top hat, lapel, raised hand, striped trousers.
  line(
    'M261 369L255 345Q261 340 284 344L288 365M250 369L303 371M265 373Q286 363 292 381L298 386L289 389L287 399L268 394M275 403L287 399M285 373l-3 6l6-1M291 434L305 423L312 433L304 439',
  )
  ink(
    'M248 367L256 362L291 363L301 371ZM262 379L284 373L265 389ZM263 398Q288 395 300 426L315 411L325 421L293 449L299 475L258 508L240 520L248 478L270 439L250 409ZM314 411L318 397L323 404L337 398L326 406L338 409L323 418ZM283 609Q301 610 311 619L273 617ZM250 611L268 615L276 621L240 621Z',
  )
  line(
    'M257 500L240 612L263 612L275 537L277 611L297 612L294 479M261 497L245 612M265 494L250 612M269 491L255 612M273 490L259 604M277 488L274 536M281 485L280 603M285 483L286 605M289 481L292 608',
  )
  // Cloche hat, a long coat and a walking cane.
  ink(
    'M333 398Q332 382 355 382Q373 382 374 399Q397 416 369 408L367 398L341 398L343 409Q311 414 333 398M341 395L367 397L357 393ZM327 619L347 609L345 621L315 625ZM377 616L379 625L369 618L365 606Z',
  )
  line(
    'M340 399Q346 430 360 420L368 406M346 405L350 406M357 405L362 405M353 410L352 415M356 417L352 417M345 418L344 425M363 421L363 426M344 424Q346 451 365 426M343 425Q330 428 325 445L325 471L307 463L303 471L326 485L335 482M335 461L338 499L329 558L386 561L381 478M366 425Q385 425 388 457L387 486L381 503L374 502L378 484L374 444M336 506L374 507M332 430L351 467L374 428M336 560L334 597L326 616M347 560L346 584L335 615M369 562L367 595L375 616M377 561L375 595L379 616M305 458L298 439L306 438L307 461M309 471L329 543M302 468L290 452',
  )
}

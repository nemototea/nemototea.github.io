// Run from the repository root with playwright-core available to Node.
const { chromium } = require('playwright-core')
const fs = require('node:fs')
async function main() {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = await b.newPage()
    p.on('pageerror', (e) => console.log(e.stack))
    for (const src of [
      'vendor/three',
      'stage',
      'objects/communication',
      'props',
      'woodline',
      'family',
      'window',
      'magic',
      'secrets',
      'model',
    ])
      await p.addScriptTag({ path: 'assets/studio/' + src + '.js' })
    const shots = await p.evaluate(() => {
      const c = document.createElement('canvas'),
        app = makeStudio(THREE, c)
      const out = {}
      function photo(id, x, y, z, angle, pitch, size, states = {}, dark = false, egg = 0) {
        const cover = id === 'room'
        for (let i = 0; i < 14; i++)
          app.update({ reveal: 1, egg, time: i * 0.1, dark, states, dt: 0.1, motion: !cover })
        app.renderer.shadowMap.needsUpdate = true
        app.render(cover ? 1520 : 1024, cover ? 1060 : 768, { x, y, z, angle, pitch, size })
        const image = c.toDataURL('image/webp', 0.94)
        if (!image.startsWith('data:image/webp;')) throw Error('WebP rendering failed for ' + id)
        out[id] = image.split(',')[1]
      }
      photo('room', 1, 2.28, 0.98, 0.53, 0.47, 12.05)
      photo('blocks', 3.04, 1.06, 3.53, -0.18, 0.26, 4.07, { toddler: true, baby: true, wife: true })
      photo('visitor', 2.42, 2.08, 1.53, 0.41, 0.22, 2.65, { world: { lost: true }, caught: true }, false, 1)
      photo('night', -0.025, 1.48, 1.05, 0.21, 0.15, 3.41, { mug: true, owner: true, weather: 'rain' }, true)
      photo('workshop', 0.38, 1.14, 1.04, 0.13, 0.11, 2.97, { area: 'backstage', passage: 1, worker: true })
      app.renderer.dispose()
      return out
    })
    for (const id in shots)
      fs.writeFileSync(
        (id === 'room' ? 'assets/studio/' : 'underfloor/') + id + '.webp',
        Buffer.from(shots[id], 'base64'),
      )
  } finally {
    await b.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

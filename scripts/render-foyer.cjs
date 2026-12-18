// Build the 2D entrance animations from the same orthographic models as the stills.
// Run like render-objects.cjs with optional names (works about contact podcast hero lamp).
const { chromium } = require('playwright-core')
const fs = require('node:fs')
const path = require('node:path')
const src = 'assets/studio/'
const names = process.argv.slice(2)

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage()
    for (const script of [
      'vendor/three',
      'stage',
      'objects/tea',
      'objects/works',
      'objects/communication',
      'model',
      'foyer',
    ])
      await page.addScriptTag({ path: path.resolve(src + script + '.js') })
    for (const name of names.length ? names : ['hero', 'lamp', 'about', 'contact', 'podcast', 'works']) {
      const result = await page.evaluate((name) => {
        const canvas = document.createElement('canvas')
        const home = name === 'hero' || name === 'lamp'
        const kit = home ? makeStudio(THREE, canvas, true) : makeStage(THREE, canvas, true, true)
        const model = home
          ? null
          : window['build' + name[0].toUpperCase() + name.slice(1)]({
              ...kit,
              root: kit.group(kit.scene),
            })
        function draw(i, night) {
          if (home) {
            const pose =
              name === 'lamp' ? { tilt: (0.25 * i) / 5 } : i <= 2 ? { look: i } : { swim: (i - 2) * 10 }
            kit.renderPart(name === 'lamp', night, pose)
          } else {
            const state = { time: 0, step: 0, open: 0, motion: true }
            if (name === 'podcast') Object.assign(state, { step: i / 3, motion: false })

            model.update(state)
            const part = model.parts[0]
            if (name === 'contact') {
              const receiver = model.parts[1]
              receiver.rotation.z = -i * 0.009
              receiver.position.y = 0.34 + i * 0.015
            }
            if (name === 'works') {
              part.position.y += i * 0.027
              part.rotation.z -= i * 0.014
            }
            if (name === 'about') {
              const t = i / 8
              part.rotation.y += 0.38 * t
              part.rotation.x = -0.21 * t
              part.position.y += 0.072 * t
              part.children.find((child) => child.isGroup).rotation.z -= 0.23 * t
            }
            kit.renderer.shadowMap.needsUpdate = true
            kit.render(1560, 1200, { x: 0, y: 1.24, z: 0, angle: 0.44, pitch: 0.34, size: 3.45 })
          }
        }
        const [x, y, w, h, count] = foyerStrip(name)
        // The original still serves as frame zero. Only the changing rectangle is needed.
        const sheet = document.createElement('canvas')
        sheet.width = (w / 2) * count
        const rows = name === 'lamp' ? 2 : 1
        sheet.height = (h / 2) * rows
        const strip = sheet.getContext('2d')
        strip.imageSmoothingQuality = 'high'
        for (let night = 0; night < rows; night++) {
          for (let i = 1; i <= count; i++) {
            draw(i, night)
            strip.drawImage(canvas, x, y, w, h, ((i - 1) * w) / 2, (night * h) / 2, w / 2, h / 2)
          }
        }
        kit.renderer.dispose()
        kit.renderer.forceContextLoss()
        return sheet.toDataURL('image/webp', 0.83)
      }, name)
      if (!result.startsWith('data:image/webp;')) throw Error('Cannot render ' + name)
      fs.writeFileSync(src + 'gestures/' + name + '.webp', Buffer.from(result.split(',')[1], 'base64'))
      console.log(name)
    }
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

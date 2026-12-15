// Run from the repository root with playwright-core available to Node.
const { chromium } = require('playwright-core')
const fs = require('node:fs')
const path = require('node:path')
const src = 'assets/studio/'
const files = {
  works: 'works',
  harbor: 'works',
  oneline: 'works',
  about: 'tea',
  nbc: 'tea',
  contact: 'communication',
  podcast: 'communication',
  lab: 'lab',
}
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(files)
async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = await browser.newPage()
    for (const script of ['vendor/three', 'stage', ...new Set(names.map((n) => 'objects/' + files[n]))]) {
      await p.addScriptTag({ path: path.resolve(src + script + '.js') })
    }
    for (const name of names) {
      const data = await p.evaluate((name) => {
        const canvas = document.createElement('canvas')
        const kit = makeStage(THREE, canvas, true, true)
        const obj = window['build' + name[0].toUpperCase() + name.substring(1)]({
          ...kit,
          root: kit.group(kit.scene),
        })
        obj.update({ time: 0, open: 0, step: 0, motion: true })
        kit.render(1560, 1200, { x: 0, y: 1.24, z: 0, angle: 0.44, pitch: 0.34, size: 3.45 })
        const data = canvas.toDataURL('image/webp', 0.93)
        kit.renderer.dispose()
        kit.renderer.forceContextLoss()
        return data
      }, name)
      if (!data.startsWith('data:image/webp;')) throw new Error('WebP rendering failed for ' + name)
      fs.writeFileSync(src + name + '.webp', Buffer.from(data.split(',')[1], 'base64'))
      console.log(name)
    }
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})

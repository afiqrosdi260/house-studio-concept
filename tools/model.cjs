// Run both passes before updating the browser assets.
const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const {gunzipSync} = require('node:zlib')
const root = path.resolve(__dirname, '..')
const blender = process.env.BLENDER || 'blender'
for (const script of ['export', 'shade']) {
  execFileSync(blender, [
    '--background', '--factory-startup', '--disable-autoexec', 'blender/House.blend',
    '--python-exit-code', '1', '-P', 'blender/' + script + '.py'
  ], {cwd: root, stdio: 'inherit'})
}
const mesh = fs.readFileSync(path.join(root, 'blender/house.gz'))
const shade = fs.readFileSync(path.join(root, 'blender/shade.webp'))
if (!gunzipSync(mesh).length || shade.toString('ascii', 8, 12) !== 'WEBP') {
  throw Error('Blender returned invalid assets')
}
fs.writeFileSync(path.join(root, 'house.gz'), mesh)
fs.writeFileSync(path.join(root, 'media/shade.webp'), shade)
require('../build.cjs')

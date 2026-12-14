const fs = require('node:fs')
const path = require('node:path')
const bytes = file => fs.readFileSync(path.join(__dirname, file))
const read = file => bytes(file).toString('utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const images = {}
for (const name of fs.readdirSync(path.join(__dirname, 'media')).sort()) {
  if (!/^[a-z0-9-]+\.webp$/.test(name)) continue
  images[name.slice(0,-5)] = 'data:image/webp;base64,' + bytes('media/' + name).toString('base64')
}
for (const key of ['sun','orbit0','desk','table','glass','garden','shade']) {
  if (!images[key]) throw Error('Missing media/' + key + '.webp')
}
const css = ['style.css','live.css'].map(read).join('\n')
  .replace(/url\(media\/([a-z0-9-]+)\.webp\)/g, (_, key) => {
    if (!images[key]) throw Error('Missing CSS texture ' + key)
    return 'url(' + images[key] + ')'
  })
const js = [
  'const THREE=(()=>{let exports={};', read('three.cjs'), 'return exports})();',
  'const files=' + JSON.stringify(images) + ';',
  'const model64="' + bytes('house.gz').toString('base64') + '";',
  ...['profile.js', 'scene.js', 'app.js', 'camera.js'].map(read)
].join('\n')
new Function(js) // Parse the assembled script before replacing a working build.
const html = read('template.html')
  .replace('<body>', () => '<style>' + css + '</style><body>')
  .replace('<script src="bundle.js"></script>', () =>
    '<script>' + js.replace(/<\/script/gi,'<\\/script') + '</script>')
  .replace('</html>', () => '<!--\n' + read('LICENSE') + '\n' + read('THREE-LICENSE.txt') + '\n--></html>')
fs.writeFileSync(path.join(__dirname, 'index.html'), html)
console.log('Built index.html (' + Buffer.byteLength(html) + ' bytes)')
if (process.argv.includes('--pages')) {
  fs.writeFileSync(path.join(__dirname, 'docs', 'index.html'), html)
}

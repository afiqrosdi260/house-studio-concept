const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync, readdirSync} = require('node:fs')
const {gunzipSync} = require('node:zlib')
const vm = require('node:vm')

const text = path => readFileSync(path, 'utf8')
const html = text('index.html')
const textures = readdirSync('media').filter(name => /^[a-z0-9-]+\.webp$/.test(name))

test('the generated page contains the viewer, geometry, media and notices', () => {
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|url\(media\//i)
  assert.match(html, /<canvas|createElement\('canvas'\)/)
  for (const filename of ['house.gz', ...textures.map(n => 'media/' + n)]) {
    const data = readFileSync(filename)
    if (filename.endsWith('.webp')) assert.equal(data.toString('ascii', 8, 12), 'WEBP')
    assert.ok(html.includes(data.toString('base64')), filename)
  }
  for (const notice of ['LICENSE', 'THREE-LICENSE.txt']) {
    assert.ok(html.includes(text(notice).replace(/\r\n/g, '\n').trim()))
  }
})

test('every mesh block contains complete triangles in the browser format', () => {
  const data = gunzipSync(readFileSync('house.gz'))
  const names = new Set()
  let offset = 0
  while (offset < data.length) {
    const name = data.toString('ascii', offset, offset + 8).replaceAll('\0', '')
    const length = data.readUInt32LE(offset + 8)
    assert.ok(['base', 'wood', 'garden', 'lit', 'brass', 'canopy'].includes(name), name)
    assert.ok(!names.has(name), 'duplicate mesh group ' + name)
    names.add(name)
    assert.ok(length > 0)
    assert.equal(length % (name === 'garden' ? 60 : 36), 0)
    offset += 12 + length
  }
  assert.equal(offset, data.length)
  assert.ok(names.has('base'))
})

test('the portfolio data fits the routes, artwork and three-step diagrams', () => {
  const data = vm.runInNewContext(text('profile.js') + '\n;({profile, content, projects})')
  assert.ok(data.profile.name)
  assert.equal(data.content.title.length, 2)
  assert.equal(data.projects.length, 4, 'The local demo uses project four')
  for (const project of data.projects) {
    assert.ok(textures.includes(project.image + '.webp'), project.name)
    assert.equal(project.steps.length, 3)
    for (const pair of project.steps) assert.equal(pair.length, 2)
  }
})

test('the editable Blender file decompresses to a Blender document', () => {
  const archive = readFileSync('blender/House.blend')
  const data = archive[0] === 31 ? gunzipSync(archive) : archive
  assert.equal(data.toString('ascii', 0, 7), 'BLENDER')
})

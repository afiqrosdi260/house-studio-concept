// Serve only the generated demo on loopback.
require('../build.cjs')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const server = http.createServer((req, res) => {
  if (!['/', '/index.html'].includes(req.url)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'})
  fs.createReadStream(path.join(__dirname, '..', 'index.html')).pipe(res)
})
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log('House Studio running at http://127.0.0.1:' + server.address().port)
})

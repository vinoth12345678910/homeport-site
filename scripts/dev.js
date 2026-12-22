// A local preview on http://localhost:4321. It builds again when a file changes: reload the page to see it.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import config from '../site.config.js'

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }
const port = Number(process.env.PORT) || 4321
const build = () => spawnSync(process.execPath, ['scripts/build.js'], { stdio: 'inherit' })

build()
let timer
for (const folder of ['content', 'lib', 'assets', 'screenshots', 'site.config.js']) {
  fs.watch(folder, { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 100) })
}

http.createServer((req, res) => {
  const asked = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  const inside = asked.startsWith(config.base) ? asked.slice(config.base.length) : asked
  let file = path.join('dist', path.normalize(`/${inside}`))
  if (file.endsWith(path.sep) || file === 'dist') file = path.join(file, 'index.html')
  const found = fs.existsSync(file) && fs.statSync(file).isFile()
  if (!found) file = 'dist/404.html'
  res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' })
  res.end(fs.readFileSync(file))
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}${config.base}`))

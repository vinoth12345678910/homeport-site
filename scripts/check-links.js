// Checks every link, picture and file the built pages point to, also the #parts. Run it after npm run build.
import fs from 'node:fs'
import path from 'node:path'
import config from '../site.config.js'

const pages = fs.readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'))
const html = new Map(pages.map((f) => [f, fs.readFileSync(path.join('dist', f), 'utf8')]))
const problems = []
let count = 0

function check(from, target) {
  count += 1
  if (/^(https?:|mailto:)/.test(target)) { if (target !== config.repositoryUrl) problems.push(`${from}: outside link ${target}`); return }
  const [where, part] = target.split('#')
  let file = from
  if (where) {
    if (!where.startsWith(config.base)) { problems.push(`${from}: ${target} does not start with ${config.base}`); return }
    file = where.slice(config.base.length)
    if (file === '' || file.endsWith('/')) file += 'index.html'
  }
  if (!fs.existsSync(path.join('dist', file))) problems.push(`${from}: ${target} does not exist`)
  else if (part && !html.get(file)?.includes(`id="${part}"`)) problems.push(`${from}: ${target} has no such part`)
}

for (const [file, text] of html) {
  for (const [, target] of text.matchAll(/\s(?:href|src)="([^"]*)"/g)) check(file, target)
  const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) problems.push(`${file}: two parts are called #${id}`)
}
for (const { path: target } of JSON.parse(fs.readFileSync('dist/search.json', 'utf8'))) check('search.json', config.base + target)

problems.forEach((p) => console.log(p))
console.log(`${pages.length} pages, ${count} links, ${problems.length} problems`)
process.exit(problems.length ? 1 : 0)

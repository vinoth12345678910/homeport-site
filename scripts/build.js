// Writes the whole site to dist/. Run: npm run build
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import config from '../site.config.js'
import { home } from '../content/home.js'
import { guide, guideIndex, guidePage } from '../content/guide/index.js'
import { apiPage } from '../content/api-page.js'
import { groups } from '../content/api/index.js'
import { layout } from '../lib/layout.js'

const FONTS = {
  'bitter.woff2': 'bitter/files/bitter-latin-wght-normal.woff2',
  'dm-sans.woff2': 'dm-sans/files/dm-sans-latin-wght-normal.woff2',
  'jetbrains-mono.woff2': 'jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
}

const words = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim()

/** One entry per guide page, per heading in it, and per API call. */
function searchIndex() {
  const pages = guide.flatMap((page) => {
    const [intro, ...parts] = page.body.split(/(?=<h2 id=)/)
    const top = { title: page.title, where: 'Guide', path: `guide/${page.slug}/`, text: words(`${page.slug} ${page.summary} ${intro}`) }
    return [top, ...parts.map((part) => {
      const [, id, title] = /<h2 id="([^"]+)">(.*?)<\/h2>/.exec(part)
      return { title: words(title), where: `Guide, ${page.title}`, path: `guide/${page.slug}/#${id}`, text: words(part) }
    })]
  })
  const calls = groups.flatMap((g) => g.calls.map((c) => ({
    title: c.title, where: `API, ${g.title}`, path: `api/#${c.id}`, text: `${c.method} ${c.path} ${words(c.text)} ${c.params.map((p) => p[0]).join(' ')}`,
  })))
  return [...pages, ...calls]
}

export function build(out = 'dist') {
  fs.rmSync(out, { recursive: true, force: true })
  const write = (file, text) => {
    const target = path.join(out, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, text)
  }
  write('index.html', layout(home()))
  write('guide/index.html', layout(guideIndex()))
  for (const page of guide) write(`guide/${page.slug}/index.html`, layout(guidePage(page)))
  write('api/index.html', layout(apiPage()))
  write('404.html', layout({
    title: 'Page not found · Homeport', description: 'This page does not exist.',
    body: `<div class="page-head"><h1>There is no page here</h1><p>Try the <a href="${config.base}guide/">guide</a>, the <a href="${config.base}api/">API reference</a> or the <a href="${config.base}">front page</a>.</p></div>`,
  }))
  write('search.json', JSON.stringify(searchIndex()))

  for (const file of ['site.css', 'site.js', 'favicon.svg']) fs.copyFileSync(path.join('assets', file), path.join(out, file))
  fs.mkdirSync(path.join(out, 'fonts'))
  for (const [name, source] of Object.entries(FONTS)) fs.copyFileSync(path.join('node_modules/@fontsource-variable', source), path.join(out, 'fonts', name))
  if (config.screenshots.length) fs.mkdirSync(path.join(out, 'screenshots'))
  for (const file of config.screenshots.flatMap((s) => [`${s.name}-dark.webp`, `${s.name}-light.webp`])) fs.copyFileSync(path.join('screenshots', file), path.join(out, 'screenshots', file))
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  build()
  console.log('Built dist/')
}

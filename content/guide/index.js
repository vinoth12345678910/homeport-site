import { icon, url } from '../../lib/html.js'
import { sideNav } from '../../lib/layout.js'
import { contents } from './parts.js'
import { install, owner, cliSignIn, dashboard } from './start.js'
import { firstApp, domain } from './apps.js'
import { teams, members, roles, approvals } from './people.js'
import { rollback, phoneCodes, upkeep } from './care.js'

export const guide = [install, owner, cliSignIn, dashboard, firstApp, domain, teams, members, roles, approvals, rollback, phoneCodes, upkeep]

const nav = (slug) => sideNav('Guide', [{
  items: guide.map((p, i) => ({ href: url(`guide/${p.slug}/`), html: `<span class="number">${i + 1}</span>${p.title}`, current: p.slug === slug })),
}])

const page = (slug, title, summary, body) => ({
  title: slug ? `${title} · Homeport guide` : 'Guide · Homeport',
  description: summary,
  section: 'guide',
  body: `<div class="with-side">${nav(slug)}<div><div class="page-head"><h1>${title}</h1><p>${summary}</p></div><div class="article">${body}</div></div></div>`,
})

export const guideIndex = () => page('', 'Guide', `${guide.length} short steps, in the order you need them. Stop when you have what you want.`, contents(guide))

export function guidePage(p) {
  const i = guide.indexOf(p)
  const before = guide[i - 1]
  const after = guide[i + 1]
  return page(p.slug, p.title, p.summary, `${p.body}
    <nav class="next" aria-label="Next and previous step">
      ${before ? `<a href="${url(`guide/${before.slug}/`)}">${icon('back')} ${before.title}</a>` : ''}
      ${after ? `<a href="${url(`guide/${after.slug}/`)}">${after.title} ${icon('arrow')}</a>` : `<a href="${url('api/')}">API reference ${icon('arrow')}</a>`}
    </nav>`)
}

import { url } from '../../lib/html.js'

export const h2 = (id, title) => `<h2 id="${id}">${title}</h2>`
export const to = (slug, label) => `<a href="${url(`guide/${slug}/`)}">${label}</a>`
export const api = (id, label) => `<a href="${url(`api/#${id}`)}">${label}</a>`

export const contents = (pages) => `<ol class="contents">${pages.map((p, i) => `<li><a href="${url(`guide/${p.slug}/`)}"><span class="number">${i + 1}</span><strong>${p.title}</strong><span>${p.summary}</span></a></li>`).join('')}</ol>`

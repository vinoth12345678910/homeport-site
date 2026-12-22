import config from '../site.config.js'

export const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** A link inside the site: url('guide/install/') */
export const url = (path = '') => config.base + path

const ICONS = {
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
}
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`

/** Comments in commands, and names and texts in JSON, get their own colour. */
function paint(text, lang) {
  const safe = esc(text)
  if (lang === 'sh') return safe.replace(/(^|\n)(#[^\n]*)/g, '$1<i>$2</i>')
  if (lang === 'json') return safe.replace(/(&quot;(?:(?!&quot;).|\\&quot;)*&quot;)(\s*:)?/g, (_, s, colon) => (colon ? `<b>${s}</b>${colon}` : `<em>${s}</em>`))
  return safe
}

/** A block of code. site.js adds the Copy button to those with a label for copying. */
export function code(text, { label = 'Terminal', lang = 'sh', copy = true } = {}) {
  return `<figure class="code"${copy ? ' data-copy' : ''}><figcaption>${label}</figcaption><pre tabindex="0"><code>${paint(text.trim(), lang)}</code></pre></figure>`
}

/** What a command prints: nothing to copy. */
export const output = (text, label = 'You see') => code(text, { label, lang: '', copy: false })

export const note = (html, kind = 'note') => `<aside class="note ${kind}">${html}</aside>`

export function table(caption, head, rows) {
  const cells = (row) => row.map((cell, i) => (i === 0 ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`)).join('')
  return `<div class="table" role="region" aria-label="${esc(caption)}" tabindex="0"><table>
    <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${cells(row)}</tr>`).join('')}</tbody>
  </table></div>`
}

import config from '../site.config.js'

export const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** A link inside the site: url('guide/install/') */
/** The GitHub mark, from Octicons (MIT). */
export const githubMark = '<svg class="github-mark" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>'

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

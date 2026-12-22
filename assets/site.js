// Everything here is an extra: the site reads fine without it.
const base = document.currentScript.dataset.base
const root = document.documentElement
const $ = (selector) => document.querySelector(selector)

// Dark and light
const themeButton = $('.theme')
themeButton.hidden = false
themeButton.addEventListener('click', () => {
  const dark = root.classList.toggle('dark')
  try { localStorage.theme = dark ? 'dark' : 'light' } catch { /* private window */ }
})

// Copy buttons
for (const figure of document.querySelectorAll('[data-copy]')) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'Copy'
  button.setAttribute('aria-live', 'polite')
  button.setAttribute('aria-label', `Copy: ${figure.querySelector('figcaption').textContent}`)
  button.addEventListener('click', async () => {
    let said = 'Copied'
    try { await navigator.clipboard.writeText(figure.querySelector('code').textContent) } catch { said = 'Press Ctrl+C' }
    if (said !== 'Copied') getSelection().selectAllChildren(figure.querySelector('code'))
    button.textContent = said
    setTimeout(() => { button.textContent = 'Copy' }, 1600)
  })
  figure.querySelector('figcaption').append(button)
}

// Which call is on screen, in the list at the side of the API page
const calls = [...document.querySelectorAll('.call')]
if (calls.length) {
  const links = new Map([...document.querySelectorAll('.side a')].map((a) => [a.hash.slice(1), a]))
  const seen = new Set()
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) seen[isIntersecting ? 'add' : 'delete'](target)
    const current = calls.find((c) => seen.has(c))
    if (!current) return
    for (const [id, a] of links) id === current.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')
    const list = $('.side-list')
    const a = links.get(current.id)
    if (list.scrollHeight > list.clientHeight) list.scrollTop = a.offsetTop - list.clientHeight / 2
  }, { rootMargin: '-120px 0px -55% 0px' })
  calls.forEach((c) => watcher.observe(c))
}

// The folded list closes again after a choice
const fold = $('.side details')
$('.side-list')?.addEventListener('click', (e) => { if (e.target.closest('a')) fold.open = false })

// Search
const dialog = $('.search')
const input = dialog.querySelector('input')
const results = dialog.querySelector('ul')
const status = dialog.querySelector('[role=status]')
let index

async function openSearch() {
  dialog.showModal()
  index ||= await (await fetch(`${base}search.json`)).json()
  find()
}

function find() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
  const score = (item) => words.reduce((sum, w) => {
    if (item.title.toLowerCase().includes(w)) return sum + 3
    return item.text.toLowerCase().includes(w) ? sum + 1 : -Infinity
  }, 0)
  const hits = words.length ? index.map((item) => [score(item), item]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, 12) : []
  results.replaceChildren(...hits.map(([, item]) => {
    const li = document.createElement('li')
    const a = Object.assign(document.createElement('a'), { href: base + item.path })
    a.append(Object.assign(document.createElement('strong'), { textContent: item.title }), Object.assign(document.createElement('span'), { textContent: item.where }))
    li.append(a)
    return li
  }))
  status.textContent = words.length ? (hits.length ? '' : 'Nothing found. Try another word.') : 'Type a word, like rollback or invite.'
}

const opener = $('.search-open')
opener.hidden = false
opener.addEventListener('click', openSearch)
input.addEventListener('input', () => index && find())
results.addEventListener('click', () => dialog.close())
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); results.querySelector('a')?.click() }
  if (e.key === 'ArrowDown') { e.preventDefault(); results.querySelector('a')?.focus() }
})
results.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]
  if (!step) return
  e.preventDefault()
  const next = e.target.closest('li')[step]
  if (next) next.firstChild.focus(); else if (e.key === 'ArrowUp') input.focus()
})
addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return
  e.preventDefault()
  openSearch()
})

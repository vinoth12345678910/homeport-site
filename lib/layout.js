import config from '../site.config.js'
import { esc, githubMark, icon, url } from './html.js'
import { logo } from './logo.js'

const link = (path, label, current) => `<a href="${url(path)}"${current ? ' aria-current="page"' : ''}>${label}</a>`

export function layout({ title, description, section = '', body, className = '' }) {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark light">
<link rel="icon" href="${url('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${url('fonts/dm-sans.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${url('fonts/bitter.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url('site.css')}">
<script>try { if (localStorage.theme === 'light') document.documentElement.classList.remove('dark') } catch {}</script>
<script src="${url('site.js')}" data-base="${config.base}" defer></script>
</head>
<body class="${className}">
<a class="skip" href="#content">Skip to the content</a>
<header class="top">
  <a class="home" href="${url()}" aria-label="Homeport, front page">${logo}</a>
  <nav aria-label="Main">
    ${link('guide/', 'Guide', section === 'guide')}
    ${link('api/', 'API', section === 'api')}
  </nav>
  <div class="tools">
    ${config.repositoryUrl ? `<a class="github" href="${config.repositoryUrl}" aria-label="Homeport on GitHub">${githubMark}<span>GitHub</span></a>` : ''}
    <button type="button" class="search-open" hidden>${icon('search')}<span>Search</span><kbd>/</kbd></button>
    <button type="button" class="theme" aria-label="Switch between dark and light" hidden>${icon('sun')}${icon('moon')}</button>
  </div>
</header>
<main id="content" tabindex="-1">
${body}
</main>
<footer class="bottom">
  <span>Homeport is released under the MIT license.</span>
  <nav aria-label="Footer">${link('guide/', 'Guide')}${link('api/', 'API')}${config.repositoryUrl ? `<a href="${config.repositoryUrl}">GitHub</a>` : ''}</nav>
</footer>
<dialog class="search" aria-label="Search">
  <form method="dialog"><input type="text" enterkeyhint="search" placeholder="Search the guide and the API" aria-label="Search the guide and the API" autocomplete="off" spellcheck="false"><button>Close</button></form>
  <ul></ul>
  <p role="status"></p>
</dialog>
</body>
</html>
`
}

/** The list at the side of the guide and the API pages. On a small screen it is folded. */
export function sideNav(label, groups) {
  const list = groups.map((g) => `${g.title ? `<h2>${g.href ? `<a href="${g.href}">${g.title}</a>` : g.title}</h2>` : ''}<ul>${g.items.map((i) => `<li><a href="${i.href}"${i.current ? ' aria-current="page"' : ''}>${i.html}</a></li>`).join('')}</ul>`).join('')
  return `<nav class="side" aria-label="${label}"><details><summary>${label}</summary></details><div class="side-list">${list}</div></nav>`
}

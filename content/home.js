import config from '../site.config.js'
import { code, esc, githubMark, icon, table, url } from '../lib/html.js'
import { mark } from '../lib/logo.js'
import { guide } from './guide/index.js'
import { contents } from './guide/parts.js'

const steps = [
  ['Push', 'You push to GitHub, press Deploy, or run <code>homeport deploy</code>.'],
  ['Check', 'It looks for leaked secrets and risky Dockerfile lines. A real finding stops the deploy.'],
  ['Build', 'Your Dockerfile is built, with a time limit and a check for free disk space.'],
  ['Try', 'The new version starts beside the old one, on a spare port.'],
  ['Ask', 'Its health page has to answer 200 three times in a row.'],
]

const features = [
  ['Deploy', [
    ['Previews', 'Every branch can have its own container and address. Production is not touched.'],
    ['Canary', 'Send 10%, then 50%, then 100% of the traffic to a new version. It stops by itself when the health checks fail. Needs a domain.'],
    ['Your domain', 'Connect a domain once and each app gets its own address. With Cloudflare it has HTTPS too.'],
  ]],
  ['Watch', [
    ['Live logs', 'Build logs and the logs of the running app. The values of your variables are blanked out.'],
    ['Crash reports', 'The exit code, the last lines, memory use and what changed since the last good version, with a likely cause.'],
    ['Alerts', 'Slack and Discord messages for crashes and failed deploys, with a link that rolls back once.'],
  ]],
  ['Protect', [
    ['Encrypted variables', 'The dashboard and the API never show a value again after it is saved.'],
    ['Confirming again', 'Deleting an app or changing people asks for your phone code or password again.'],
    ['Quarantine', 'Freeze an app you do not trust any more, cut its network, and keep the evidence.'],
  ]],
  ['Work together', [
    ['Three roles', 'Owner, developer and viewer. People only see the apps you give them.'],
    ['Approvals', 'Developers ship previews alone. Production waits for an owner.'],
    ['Activity log', 'Who did what, and when. A built-in check finds edited or removed entries.'],
  ]],
]

const limits = [
  '<strong>One server.</strong> There is no cluster and no automatic scaling.',
  '<strong>Docker is required,</strong> and your repository needs a Dockerfile. Code comes from GitHub only.',
  '<strong>A short gap on a normal deploy.</strong> The new version is tested first, then it replaces the old one. For that moment the app does not answer.',
  '<strong>Canary looks at health checks,</strong> not at how real visitors fare.',
  '<strong>Apps share one machine.</strong> Use it with people you trust, not to run code from strangers.',
  '<strong>No scheduled backups.</strong> What Homeport stores is in one Docker volume, and copying it is up to you.',
]

// The place for pictures of the real dashboard. Fill `screenshots` in site.config.js and this section appears.
function screenshots() {
  if (!config.screenshots.length) return '<!-- SCREENSHOTS: list them in site.config.js and they show up here -->'
  const figures = config.screenshots.map((s) => `<figure>
    ${['dark', 'light'].map((theme) => `<a class="in-${theme}" href="${url(`screenshots/${s.name}-${theme}.webp`)}"><img src="${url(`screenshots/${s.name}-${theme}.webp`)}" width="${s.width}" height="${s.height}" alt="${esc(s.alt)}" loading="lazy"></a>`).join('')}
    <figcaption>${esc(s.caption)}</figcaption></figure>`)
  return `<section class="band"><div class="wrap"><h2>The dashboard</h2><p class="lead">Real screens, with example data. Open one to see it in full size.</p><div class="shots">${figures.join('')}</div></div></section>`
}

export const home = () => ({
  title: 'Homeport: Build. Deploy. Host.',
  description: 'Homeport builds your GitHub repositories with Docker on one server you own, checks each new version, and rolls back when it breaks.',
  className: 'front',
  body: `
<section class="hero"><div class="wrap">
  <div>
    <h1>Build. Deploy. Host.</h1>
    <p>Your apps, on your own server. Give Homeport a GitHub repository. It builds it with Docker, checks that it answers, and only then puts it live. If it breaks later, the version before comes back.</p>
    ${code(`npm install -g ${config.packageName}\nhomeport up\nhomeport deploy https://github.com/you/repo`, { label: 'Install and deploy' })}
    <p class="needs">You need Docker and Node.js 18 or newer, on macOS, Linux or Windows.</p>
    <div class="actions"><a class="button main" href="${url('guide/')}">Read the guide ${icon('arrow')}</a><a class="button" href="${url('api/')}">API reference</a>${config.repositoryUrl ? `<a class="button" href="${config.repositoryUrl}">${githubMark} See on GitHub</a>` : ''}</div>
  </div>
  ${mark()}
</div></section>

<section class="band"><div class="wrap">
  <h2>What happens when you deploy</h2>
  <p class="lead">The old version keeps serving while the new one is built and tested.</p>
  <ol class="voyage">${steps.map(([name, text]) => `<li><strong>${name}</strong><p>${text}</p></li>`).join('')}</ol>
  <div class="outcomes">
    <div class="outcome">${icon('check')}<div><strong>It answers: it goes live</strong><p>Homeport keeps asking every 30 seconds. After 5 failures in a row it goes back to the version before.</p></div></div>
    <div class="outcome bad">${icon('undo')}<div><strong>It does not: nothing changes</strong><p>The old version stays live, and you see at which step it failed and why.</p></div></div>
  </div>
</div></section>

${screenshots()}

<section class="band"><div class="wrap">
  <h2>What is on board</h2>
  <div class="manifest">${features.map(([name, items]) => `<section><h3>${name}</h3><dl>${items.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></section>`).join('')}</div>
</div></section>

<section class="band"><div class="wrap two">
  <div><h2>Alone or with a team</h2>
    <p>Alone, every deploy goes straight through. When you invite somebody, team rules switch on by themselves: a developer asks for production, and an owner says yes or no.</p>
    <p><a href="${url('guide/roles/')}">What each role can do</a></p></div>
  ${table('Roles in short', ['', 'Owner', 'Developer', 'Viewer'], [
    ['Preview deploy', 'Yes', 'Yes', 'No'],
    ['Production deploy', 'Yes', 'Asks an owner', 'No'],
    ['Logs and crash reports', 'Every app', 'Their apps', 'Their apps'],
    ['Variables', 'All', 'Preview only', 'No'],
    ['People and settings', 'Yes', 'No', 'No'],
  ])}
</div></section>

<section class="band"><div class="wrap two">
  <div><h2>What it does not do</h2><p>Homeport is small on purpose. Check this list before you choose it.</p></div>
  <ul class="limits">${limits.map((l) => `<li>${l}</li>`).join('')}</ul>
</div></section>

<section class="band"><div class="wrap">
  <h2>Start here</h2>
  <p class="lead">The guide follows the order you need: from the first install to a team that ships together.</p>
  ${contents(guide)}
</div></section>`,
})

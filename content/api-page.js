import config from '../site.config.js'
import { groups, commonErrors, samples } from './api/index.js'
import { curl, fill, plain } from '../lib/example.js'
import { code, esc, table, url } from '../lib/html.js'
import { sideNav } from '../lib/layout.js'

const show = { base: config.serverUrl, vars: samples }

function params(list) {
  if (!list.length) return ''
  return `<h4>What you send</h4><dl class="params">${list.map(([name, type, required, text]) => `<div>
    <dt>${name}<span>${type}</span>${required ? '<span class="required">required</span>' : ''}</dt>${text ? `<dd>${text}</dd>` : ''}</div>`).join('')}</dl>`
}

const status = (n) => `<span class="status${n >= 400 ? ' bad' : ''}">${n}</span>`

function errors(call) {
  if (!call.errors.length) return ''
  return `<h4>Errors</h4>${table(`Errors of ${call.title}`, ['Status', 'Message'], call.errors.map((e) => [status(e.status), esc(e.message) + (e.when ? `<br><span class="who">${e.when}</span>` : '')]))}`
}

function example(call, item, open) {
  const answer = plain(fill(item.response, samples))
  return `<details class="example"${open ? ' open' : ''}><summary>${status(item.status)} ${item.title}</summary>
    ${code(curl(call, item, show), { label: 'Request' })}
    ${code(typeof answer === 'string' ? answer : JSON.stringify(answer, null, 2), { label: `Answer ${item.status}`, lang: 'json' })}
  </details>`
}

const renderCall = (call) => `<section class="call" id="${call.id}">
  <div>
    <h3><a href="#${call.id}">${call.title}</a></h3>
    <p class="address"><span class="method ${call.method}">${call.method}</span><span>${call.path}</span></p>
    <p class="who">${call.who}</p>
    ${call.text}
    ${params(call.params)}
    ${errors(call)}
  </div>
  <div class="examples">${call.examples.map((item, i) => example(call, item, i === 0)).join('')}</div>
</section>`

const renderGroup = (group) => `<div class="api-group">
  <h2 id="${group.id}">${group.title}</h2>
  <div class="api-intro">${group.intro}</div>
  ${group.calls.map(renderCall).join('')}
</div>`

export function apiPage() {
  const nav = sideNav('All calls', [
    { items: [{ href: '#start', html: 'Before you start' }] },
    ...groups.map((g) => ({
      title: g.title, href: `#${g.id}`,
      items: g.calls.map((c) => ({ href: `#${c.id}`, html: `<span class="method ${c.method}">${c.method === 'DELETE' ? 'DEL' : c.method}</span>${c.title}` })),
    })),
  ])
  return {
    title: 'API reference · Homeport',
    description: 'The calls you need to run Homeport from a script: sign in, deploy, roll back, and manage people.',
    section: 'api',
    body: `<div class="with-side">${nav}<div>
  <div class="page-head"><h1>API reference</h1>
    <p>The calls most people need, in the order you meet them. The examples were run against a test server.</p></div>
  <div class="api-group"><h2 id="start">Before you start</h2>
    <div class="api-intro">
      <p>The address is your own server. The examples use <code>${config.serverUrl}</code>. Send and receive JSON.</p>
      <p>Most calls need an access token from <a href="#sign-in">sign-in</a>, or an <a href="#keys">API key</a>. The examples read them from your terminal:</p>
      ${code(`export TOKEN="the accessToken you got"\nexport HOMEPORT_API_KEY="your server key"`)}
      <p>The CLI and the dashboard use this same API. New here? Read the <a href="${url('guide/')}">guide</a> first.</p>
      <h3>Errors any call can give</h3>
      <p>An error is JSON with a <code>message</code> in plain words.</p>
      ${table('Errors any call can give', ['Status', 'Message', 'When'], commonErrors.map((e) => [status(e.status), esc(e.message), e.when || '']))}
    </div>
  </div>
  ${groups.map(renderGroup).join('')}
</div></div>`,
  }
}

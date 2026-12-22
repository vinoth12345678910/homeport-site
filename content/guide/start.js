import config from '../../site.config.js'
import { code, note, output } from '../../lib/html.js'
import { h2, to } from './parts.js'

const server = config.serverUrl

export const install = {
  slug: 'install',
  title: 'Install',
  summary: 'One npm package, one command, one Docker container.',
  body: `
${h2('need', 'What you need')}
<ul>
<li>A computer with <strong>macOS, Linux or Windows</strong>. A laptop is fine to try it.</li>
<li><strong>Docker</strong>, running.</li>
<li><strong>Node.js 18</strong> or newer.</li>
</ul>
${note('<p>Homeport starts and stops containers through Docker on this machine. Install it on a server whose users you trust.</p>')}
${h2('install', 'Install and start')}
${code(`npm install -g ${config.installFrom}\nhomeport up`)}
<p>The package is called <code>${config.packageName}</code>. The command is <code>homeport</code>.</p>
<p>The first start builds the Docker image. That takes a few minutes. Then Homeport asks for the name, email and password of the owner. That is ${to('owner', 'the next step')}.</p>
${output(`Starting Homeport (homeport) on ${server}.... ready!\n\n  Dashboard:  ${server}/homeport\n  Only this machine can open it. For your network: homeport up --bind 0.0.0.0`)}
${h2('network', 'Open it to your network')}
<p>At first only this machine can open Homeport. To let other computers in:</p>
${code('homeport up --bind 0.0.0.0')}
<p>Behind a router, or on a cloud server, also name the public address:</p>
${code('homeport up --bind 0.0.0.0 --allowed-hosts 203.0.113.7')}
<p>Without a ${to('domain', 'domain')} this is plain HTTP. Passwords cross the network unencrypted, so use it on a network you trust.</p>
${h2('options', 'Other options')}
${code(`# another port
homeport up --port 8080

# also open the built-in nginx, for a domain without Cloudflare
homeport up --http-port 80

# is it running, and who am I
homeport status

# stop it, keep the data
homeport down`)}`,
}

export const owner = {
  slug: 'owner',
  title: 'Create the owner',
  summary: 'The first account owns the server. It needs a setup code, so nobody else can claim it.',
  body: `
${h2('same-machine', 'On the same machine')}
<p><code>homeport up</code> finds the setup code by itself. You only type a username, an email and a password. If you skipped that:</p>
${code('homeport setup')}
<p>Your terminal is signed in when it is done.</p>
${h2('browser', 'In the browser, or from another computer')}
<p>Read the setup code on the server:</p>
${code('docker exec homeport cat /data/data/setup-code')}
<p>Then open <code>${server}/homeport</code>. A new server shows <strong>Set up Homeport</strong>: fill in the code and your details. Or run the setup from your own computer:</p>
${code('homeport setup http://203.0.113.7:3000 --code K7QM-2VXA-RD5T')}
<p>The code is also in the log of the container, after <code>Setup code for the owner account</code>. It stops working once the owner exists.</p>
${h2('password', 'About the password')}
<ul>
<li>8 characters or more. Very common passwords are refused.</li>
<li>It cannot be your username or email.</li>
<li>Turn on ${to('phone-codes', 'phone codes')} soon. Then a stolen password alone does not open your account.</li>
</ul>`,
}

export const cliSignIn = {
  slug: 'cli-sign-in',
  title: 'Sign in the CLI',
  summary: 'You approve a terminal in your browser. Your password never goes through it.',
  body: `
<p>The terminal where you ran the setup is already signed in. Do this later, or on another computer.</p>
${h2('login', 'Sign in')}
${code(`npm install -g ${config.installFrom}\nhomeport login ${server}`)}
${output(`Open this page, check that it shows the same code, and press Allow:

    ${server}/homeport/cli?code=BCDF-GHJK

    Code: BCDF-GHJK

Waiting for you...`)}
<ol>
<li>Your browser opens the page. Sign in there if you have to.</li>
<li>Check that the page shows <strong>the same code</strong> and the name of your computer.</li>
<li>Press <strong>Allow</strong>. The terminal says <code>Logged in as ...</code>.</li>
</ol>
${note('<p>Did somebody send you such a link? Press <strong>Deny</strong>. If you allow it, their terminal gets your access.</p>', 'careful')}
<p>The code works for 10 minutes. On a server without a browser, add <code>--no-browser</code> after the address and open the link on another computer.</p>
${h2('scripts', 'In scripts and CI')}
<p>Set these two variables. No sign-in is needed.</p>
${code(`export HOMEPORT_URL=${server}\nexport HOMEPORT_API_KEY=your-key\nhomeport deploy my-shop`)}
<p>Use your own key: make one in the dashboard, Settings, API key. The server key also works. It is full owner access, like a root password. Do not put it in a repository. <code>homeport rotate-key</code>, run on the server, replaces it.</p>
<p>To see the server key: <code>docker exec homeport cat /data/data/secrets.json</code>.</p>`,
}

export const dashboard = {
  slug: 'dashboard',
  title: 'Open the dashboard',
  summary: 'Your apps, your people and your settings in one place. You see what your role allows.',
  body: `
<p>Open <code>${server}/homeport</code> and sign in.</p>
${h2('places', 'Where things are')}
<ul>
<li><strong>Apps:</strong> everything you can reach. Open one for its tabs: Overview, Deployments, Logs, Pre-flight and Settings.</li>
<li><strong>Teams:</strong> groups of people and the apps they share.</li>
<li><strong>Settings:</strong> your own account, phone codes and GitHub.</li>
</ul>
${h2('admin', 'The Admin part, for owners')}
<ul>
<li><strong>Members:</strong> invite people, change roles, remove people, help with a lost phone, switch between solo and team.</li>
<li><strong>Activity:</strong> who did what, and when.</li>
<li><strong>Domain:</strong> your domain and the Cloudflare tunnel.</li>
<li><strong>Keys:</strong> the key that encrypts your variables. Rotate it here.</li>
<li><strong>Server logs</strong> and <strong>Security audit:</strong> the state of the server itself.</li>
</ul>
<p>Developers and viewers do not see Admin.</p>
${h2('first', 'Two things to do first')}
<ol>
<li>In Settings, turn on ${to('phone-codes', 'phone codes')}.</li>
<li>In Settings, connect GitHub. You need it for private repositories. ${to('first-app', 'Your first app')} shows how.</li>
</ol>`,
}

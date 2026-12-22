import config from '../../site.config.js'
import { code, note, output } from '../../lib/html.js'
import { api, h2, to } from './parts.js'

export const firstApp = {
  slug: 'first-app',
  title: 'Deploy your first app',
  summary: 'A GitHub link is enough. Give it its variables before the first deploy.',
  body: `
${h2('repository', 'What the repository needs')}
<ul>
<li>A <strong>Dockerfile</strong>. Homeport has no separate build or start command.</li>
<li>The app listens on one port. Homeport expects <code>3000</code>.</li>
<li>A page that answers <strong>200</strong> when the app is well. Homeport asks <code>/health</code>.</li>
</ul>
<p>A small Dockerfile for a Node.js app:</p>
${code(`FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]`, { label: 'Dockerfile', lang: '' })}
${h2('deploy', 'Deploy it')}
${code('homeport deploy https://github.com/you/my-shop')}
<p>With another port or another health page:</p>
${code('homeport deploy https://github.com/you/my-shop --port 8080 --health /')}
<p>The build log runs in your terminal. At the end you see the state and the address on this machine:</p>
${output(`State: SUCCESS (9f2c4e1)
Local URL: http://localhost:4000
Dashboard: ${config.serverUrl}/homeport/dashboard/apps/my-shop`)}
<p>In the dashboard, open Apps and choose <strong>Import from GitHub</strong>.</p>
${h2('variables', 'Variables before the first deploy')}
<p>Most apps need a database address or a key to start. Put them in a <code>.env</code> file and send it with the first deploy:</p>
${code('homeport deploy https://github.com/you/my-shop --env-file .env')}
<p>Homeport saves them first, encrypted, and then deploys. Each value has to fit on one line. Keep that file out of your repository: a leaked secret stops the deploy.</p>
<p>The import page in the dashboard has the same thing: paste a whole <code>.env</code> into a name field, or drop the file on the box.</p>
<p>Later, one at a time:</p>
${code(`homeport env my-shop                          # names only, values are never shown
homeport env my-shop set LOG_LEVEL=info
homeport env my-shop del LOG_LEVEL
homeport deploy my-shop                       # a change needs a deploy`)}
${h2('again', 'Deploy again')}
${code(`homeport deploy my-shop                       # the branch main
homeport deploy my-shop --branch new-cart     # any other branch becomes a preview`)}
${note('<p>If your production branch is not called <code>main</code>, name it each time: <code>--branch master</code>. The CLI uses <code>main</code> when you leave it out.</p>')}
${h2('github', 'Private repositories and automatic deploys')}
<p>Once, an owner makes an OAuth app on GitHub (Settings, Developer settings, OAuth Apps), ticks <strong>Enable Device Flow</strong>, and saves its Client ID:</p>
${code('homeport github client-id Ov23liAbC123dEf456Gh')}
<p>Then everybody connects their own account with a short code:</p>
${code('homeport github login')}
<p>Now you can pick private repositories. When your server also has a ${to('domain', 'domain')}, Homeport sets up the webhook for each app you import, and each push deploys by itself.</p>
${h2('failed', 'When it fails')}
<ul>
<li><strong>FAILED_AT_PREFLIGHT:</strong> a secret in the code or a risky Dockerfile line. The Pre-flight tab names the file.</li>
<li><strong>FAILED_AT_BUILD:</strong> the Docker build stopped. Read the end of the log.</li>
<li><strong>FAILED_AT_VERIFY:</strong> the app started but did not answer 200. Check the port, the health page and missing variables.</li>
</ul>
<p>By script: ${api('import-app', 'import an app')}, ${api('deploy-status', 'get the status')}.</p>`,
}

export const domain = {
  slug: 'domain',
  title: 'Connect a domain',
  summary: 'Connect it once. Every app then gets its own address.',
  body: `
<p>With <code>mycompany.com</code> connected:</p>
<ul>
<li><code>my-shop.mycompany.com</code> is your app.</li>
<li><code>new-cart--my-shop.mycompany.com</code> is a preview of a branch.</li>
<li><code>homeport.mycompany.com</code> is the dashboard.</li>
</ul>
${h2('cloudflare', 'With Cloudflare')}
<p>The simplest way. You open no ports and make no certificates. Cloudflare serves HTTPS.</p>
<ol>
<li>Put the domain on Cloudflare, or buy it there.</li>
<li>Make an API token with <strong>Account, Cloudflare Tunnel, Edit</strong> and <strong>Zone, DNS, Edit</strong>.</li>
<li>Connect it. The command asks for the token:</li>
</ol>
${code('homeport domain cloudflare mycompany.com\nhomeport domain                               # shows how it is going')}
<p>In the dashboard: Admin, <strong>Domain</strong>. Homeport makes one tunnel and one wildcard DNS record. It never overwrites a DNS record it did not make.</p>
${h2('nginx', 'With your own DNS')}
<p>Point <code>*.mycompany.com</code> at the server, open port 80, and tell Homeport the name:</p>
${code('homeport up --bind 0.0.0.0 --http-port 80\nhomeport domain set mycompany.com')}
<p>This way is plain HTTP. For HTTPS, put your own proxy in front, or use Cloudflare.</p>
${h2('one-app', 'A different domain for one app')}
${code('homeport domain add my-shop shop.example.com')}
<p>It prints a TXT record that proves the domain is yours. Publish it, wait a minute, then:</p>
${code('homeport domain verify my-shop shop.example.com')}
<p>Nothing is sent to the app before that check. A domain belongs to one app only.</p>`,
}

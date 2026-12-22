import config from '../../site.config.js'
import { code, note, table } from '../../lib/html.js'
import { api, h2, to } from './parts.js'

export const rollback = {
  slug: 'rollback',
  title: 'Roll back and read crash reports',
  summary: 'Going back starts an earlier image again. Nothing is built.',
  body: `
${h2('back', 'Go back yourself')}
${code('# to the version before this one\nhomeport rollback my-shop')}
<p>Or in the dashboard: the app, <strong>Deployments</strong>, the menu of the version you want. Only owners can roll back.</p>
<p>You can return to any earlier production version whose image is still on the server. Homeport keeps the newest five builds of an app, and always the live and the previous one.</p>
${h2('automatic', 'When Homeport goes back by itself')}
<ul>
<li>It asks each app every 60 seconds if it is well.</li>
<li>After 5 failures in a row it goes back to the version before.</li>
<li>After 3 rollbacks in half an hour it waits, so a broken app does not go round in circles.</li>
</ul>
<p>Variables do not roll back. If a changed variable broke the app, correct it and deploy.</p>
${h2('crash', 'Crash reports')}
<p>After a crash, open the app, <strong>Logs</strong>. Or:</p>
${code('homeport autopsies my-shop')}
<p>A report has the exit code, whether memory ran out, the last log lines, and which files changed since the last good version. For common causes it also names a likely reason:</p>
<ul>
<li>out of memory</li>
<li>a port that does not match</li>
<li>a missing variable</li>
<li>a database that cannot be reached</li>
<li>a missing package</li>
<li>a file the app may not open</li>
</ul>
${h2('alerts', 'Hear about it')}
<p>In the app, Settings, <strong>Alerts</strong>, paste a Slack or Discord webhook and send a test alert. Messages about a crash carry a rollback link. It works once, for 24 hours.</p>
<p>By script: ${api('rollback', 'the rollback calls')}, ${api('logs', 'runtime logs')}.</p>`,
}

export const phoneCodes = {
  slug: 'phone-codes',
  title: 'Phone codes and confirming again',
  summary: 'A second lock on your account, and a second question before dangerous actions.',
  body: `
${h2('on', 'Turn on phone codes')}
<ol>
<li>Open Settings, <strong>Phone codes</strong>, and press <strong>Turn on</strong>.</li>
<li>Type your password, then scan the picture with an authenticator app.</li>
<li>Type the 6-digit code the app shows.</li>
<li>Save the ten backup codes. Each one works once. They are not shown again.</li>
</ol>
<p>Every other session of yours is signed out. From now on, sign-in asks for a code after your password.</p>
${h2('lost', 'You lost your phone')}
<ol>
<li>Sign in with a <strong>backup code</strong> in place of the phone code.</li>
<li>No backup codes? Ask another owner: Admin, Members, <strong>Lost phone</strong>.</li>
<li>No other owner? On the server itself:</li>
</ol>
${code('docker exec homeport node scripts/reset-2fa.js your-username')}
<p>Your password stays the same. Turn phone codes on again with the new phone.</p>
${h2('confirm', 'Confirming again')}
<p>Some actions ask for a phone code again, or for your password when phone codes are off. Somebody who finds your laptop open cannot do them.</p>
${table('When you confirm again', ['Action', 'How often'], [
    ['Delete an app', 'Once every two hours'],
    ['Export variables', 'Once every two hours'],
    ['Invite or remove people, change a role', 'Once every two hours'],
    ['Rotate the encryption key', 'Once every two hours'],
    ['Domain, Cloudflare and GitHub settings', 'Once every two hours'],
    ['Link the server to a central account service', 'Once every two hours'],
    ['Make somebody an owner', 'Every time'],
    ['Turn off phone codes for somebody', 'Every time'],
  ])}
<p>The two hours count for each session. The CLI asks too. A personal API key cannot do these things at all. The server key can, and is never asked, so guard it well. See ${api('confirm', 'how it works in the API')}.</p>`,
}

const run = 'docker run --rm -v homeport-data:/data -v "$PWD":/backup alpine'

export const upkeep = {
  slug: 'upkeep',
  title: 'Upgrade, back up, remove',
  summary: 'What Homeport stores is in one Docker volume called homeport-data.',
  body: `
${h2('upgrade', 'Upgrade')}
${code(`npm install -g ${config.packageName}@latest\nhomeport up`)}
<p>This builds the new version and replaces the Homeport container. Your data stays. Your apps are separate containers and keep running, but their domains go through Homeport, so those do not answer until it is back.</p>
<p>Homeport remembers <code>--bind</code>. Give your other options again, such as <code>--port</code>, <code>--http-port</code>, <code>--allowed-hosts</code> or <code>--public-url</code>.</p>
${h2('backup', 'Back up')}
<p>There is no backup command yet. Stop Homeport, copy the volume, and start it again:</p>
${code(`homeport down\n${run} \\
  tar czf /backup/homeport-backup.tar.gz -C /data .\nhomeport up`)}
${note('<p>The file holds your keys, accounts and variables. Whoever has it has everything. Keep it somewhere safe.</p>', 'careful')}
<p>The databases of your apps are not in it. Back those up yourself.</p>
${h2('restore', 'Put a backup back')}
<p>On a machine where the volume does not exist yet:</p>
${code(`docker volume create homeport-data\n${run} \\
  tar xzf /backup/homeport-backup.tar.gz -C /data\nhomeport up`)}
<p>On a new machine, deploy each app again: the built images are not in the backup.</p>
${h2('delete-app', 'Delete one app')}
<p>The dashboard and the CLI cannot do this yet. Use the API: ${api('delete-app', 'delete an app')}.</p>
${h2('remove', 'Remove Homeport')}
<ol>
<li>Delete your apps first. If you do not, their containers keep running.</li>
<li>If you used Cloudflare, remove the tunnel and its DNS records: <code>homeport domain disconnect --cleanup</code>.</li>
<li>Then remove the rest. This deletes everything Homeport knows and cannot be undone:</li>
</ol>
${code(`homeport down\ndocker volume rm homeport-data\nnpm uninstall -g ${config.packageName}\nrm -r ~/.homeport`)}
<p>Only want to stop it for a while? <code>homeport down</code> keeps the data, and <code>homeport up</code> brings it back.</p>`,
}

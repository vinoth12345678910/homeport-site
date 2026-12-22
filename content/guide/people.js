import config from '../../site.config.js'
import { code, note, output, table } from '../../lib/html.js'
import { roleTable } from '../roles.js'
import { api, h2, to } from './parts.js'

export const teams = {
  slug: 'teams',
  title: 'Make a team',
  summary: 'A team is a group of people and the apps they can all reach.',
  body: `
<p>You can skip teams and give people single apps. A team saves work when several people share the same apps.</p>
${h2('make', 'Make one')}
<ol>
<li>Open <strong>Teams</strong> and press <strong>New team</strong>. Give it a name, like Storefront.</li>
<li>Add the apps this team works on.</li>
<li>Add people who already have an account. New people join through ${to('members', 'their invite')}.</li>
</ol>
${h2('how', 'How it works')}
<ul>
<li>A team decides <strong>which apps</strong> people reach. Their ${to('roles', 'role')} decides <strong>what they may do</strong> there.</li>
<li>Somebody can be in more than one team.</li>
<li>Take a person or an app out of a team, and the access it gave ends at once.</li>
<li>Delete a team, and the people and the apps stay.</li>
<li>Developers and viewers see the teams they are in, and who else is in them.</li>
</ul>
<p>By script: ${api('teams', 'the team calls')}.</p>`,
}

export const members = {
  slug: 'members',
  title: 'Invite people',
  summary: 'You make a link and send it yourself. It works once.',
  body: `
${h2('invite', 'Invite somebody')}
<ol>
<li>Open Admin, <strong>Members</strong>, and press <strong>Invite</strong>.</li>
<li>Choose a role, and a team or single apps.</li>
<li>Choose how long the link works: 1 to 30 days. Normally 3.</li>
<li>Confirm with your phone code or password when it asks.</li>
<li>Copy the link and send it. It is shown only once. Homeport sends no email.</li>
</ol>
${note('<p><strong>The first invite switches your server to team rules.</strong> Production deploys by developers then wait for an owner. Variables you saved while working alone go to production only. Give one to previews in the app under Settings, Environment.</p>')}
${h2('join', 'Join with an invite')}
<p>Open the link, choose a username and a password, and you are in. Or in the terminal, with the last part of the link:</p>
${code(`npm install -g ${config.packageName}\nhomeport signup https://homeport.mycompany.com --invite INVITE_TOKEN`)}
<p>The invited person has to be able to open your server: on your ${to('install', 'network')} or through a ${to('domain', 'domain')}.</p>
${h2('later', 'Later')}
<ul>
<li><strong>Change a role:</strong> pick another one in the list. It counts at once.</li>
<li><strong>Remove a person:</strong> their sessions stop at once, and the apps they created move to you.</li>
<li><strong>Take a link back:</strong> press Revoke while nobody has used it.</li>
<li>There is always at least one owner. The last one cannot be removed.</li>
</ul>
<p>By script: ${api('invites', 'the invite calls')} and ${api('members', 'the member calls')}.</p>`,
}

export const roles = {
  slug: 'roles',
  title: 'What each role can do',
  summary: 'Three roles. The server checks them on every call, not only in the dashboard.',
  body: `
${table('What each role can do', ['', 'Owner', 'Developer', 'Viewer'], roleTable.map(([what, , ...who]) => [what, ...who]))}
<p><strong>Their apps</strong> are the apps they created, the ones you gave them, and the ones of their teams. An app they cannot reach looks as if it does not exist.</p>
${h2('developer', 'A normal day for a developer')}
<ol>
<li>Push a branch, or run <code>homeport deploy my-shop --branch dana/new-cart</code>. It becomes a preview.</li>
<li>Share the preview, and read its logs when something is wrong.</li>
<li>Set preview variables for it. Production variables stay out of reach.</li>
<li>Merge, then ask for ${to('approvals', 'production')}.</li>
</ol>
${h2('viewer', 'A viewer')}
<p>Good for a product manager, a client or a new colleague. They follow deploys, read logs and crash reports, and change nothing.</p>
${h2('less', 'Give less')}
<p>In an app, Settings, <strong>Access</strong>, choose who reaches it and which branches a developer may deploy, for example <code>dana/*</code>.</p>`,
}

export const approvals = {
  slug: 'approvals',
  title: 'Ship to production together',
  summary: 'A developer asks. An owner approves. Nothing is built before that.',
  body: `
${h2('ask', 'The developer asks')}
${code('homeport deploy my-shop')}
${output('Triggering deploy for my-shop (branch: main)...\nProduction needs an owner: your request is waiting for approval')}
<p>In a team, a push to the production branch waits in the same way, whoever pushed it.</p>
${h2('decide', 'The owner decides')}
<ol>
<li>Open the app. The Overview shows <strong>Waiting for approval</strong>: the branch, the commit and who asked.</li>
<li>Press <strong>Approve</strong> and the deploy starts. Or press <strong>Reject</strong>.</li>
</ol>
<p>The developer sees the result in the app, under Settings, Production.</p>
${h2('rules', 'Change the rules')}
<p>In the app, Settings, <strong>Production</strong>:</p>
<ul>
<li><strong>Require approval for pushes to production.</strong> On in a team. When it is off, a push to the production branch deploys at once. A developer who presses Deploy or uses the CLI still has to ask.</li>
<li><strong>Production branch.</strong> Normally <code>main</code> or <code>master</code>. All other branches are previews.</li>
</ul>
${note('<p>When a developer imports a new app, its variables are saved for previews only. Before you approve the first production deploy, add the production variables in Settings, Environment.</p>')}
${h2('forks', 'Working from a fork')}
<p>A developer can connect their own fork in the app, Settings, <strong>Forks</strong>. Each branch pushed there becomes a preview with their GitHub name in it. It gets preview variables only, never production ones.</p>
<p>By script: ${api('approvals', 'the approval calls')}.</p>`,
}

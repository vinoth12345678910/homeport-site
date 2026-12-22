import { like } from '../../lib/example.js'
import { roles } from '../roles.js'

export default {
  id: 'keys',
  title: 'API keys',
  intro: `<p>For scripts and CI, send a key in the <code>x-api-key</code> header in place of a token.</p>
<ul>
<li><strong>The server key</strong> is <code>HOMEPORT_API_KEY</code>, made at the first start and kept in <code>secrets.json</code> in the data folder. It is full owner access. Treat it like a root password. <code>homeport rotate-key</code> replaces it.</li>
<li><strong>Your personal key</strong> is the <code>apiKey</code> you got when you signed up. It can do what you can do.</li>
</ul>
<p>Keys are never asked to confirm, and never asked for a phone code.</p>`,
  calls: [
    {
      id: 'who-am-i',
      title: 'Test a key',
      method: 'GET',
      path: '/orgs/me',
      auth: 'key',
      who: 'Any key or token',
      text: '<p>Tells you who the server thinks you are, what you may do, and which apps you can reach. <code>mode</code> is <code>solo</code> or <code>team</code>.</p>',
      params: [],
      examples: [{
        title: 'The server key',
        setup: 'backToSolo',
        status: 200,
        response: {
          org: { id: 1, name: 'My Organization', created_at: like('2026-12-22 09:55:01') },
          user: { id: 0, username: 'server-key', role: 'owner' },
          permissions: roles.owner.permissions,
          apps: {},
          mode: 'solo',
        },
      }],
      errors: [{ status: 401, message: 'Authentication required', when: 'The key is wrong or missing.', try: { auth: 'none', headers: { 'x-api-key': 'wrong' } } }],
    },
  ],
}

import { like } from '../../lib/example.js'
import { roles } from '../roles.js'

export default {
  id: 'keys',
  title: 'API keys',
  intro: `<p>For scripts and CI, send a key in the <code>x-api-key</code> header in place of a token.</p>
<ul>
<li><strong>The server key</strong> is <code>HOMEPORT_API_KEY</code>, made at the first start and kept in <code>secrets.json</code> in the data folder. It is full owner access. Treat it like a root password. <code>homeport rotate-key</code> replaces it.</li>
<li><strong>Your personal key</strong> is one you make yourself, in Settings or with the call below. It can do what you can do, except the calls that <a href="#confirm">ask you to confirm</a> and those about how you sign in. Changing your password or turning on phone codes deletes it.</li>
</ul>
<p>Keys are never asked for a phone code.</p>`,
  calls: [
    {
      id: 'key-create',
      title: 'Create your key',
      method: 'POST',
      path: '/auth/api-key',
      auth: 'token',
      who: 'Any signed-in person',
      text: '<p>Makes a personal key, and replaces the one you had. The key is shown only in this answer. You have to <a href="#confirm-send">confirm</a> every time.</p>',
      params: [['X-Confirm', 'header', true, 'The token from <code>/auth/confirm</code>.']],
      examples: [{ title: 'Created', as: 'owner', setup: 'confirmAgain', headers: { 'X-Confirm': '{{confirm_token}}' }, status: 201, response: { api_key: like('4dd2ef1ff94b1b24...') }, save: { personal_key: 'api_key' } }],
      errors: [
        { status: 403, message: 'A personal API key cannot do this. Sign in and do it yourself.', when: 'You used a personal key.', try: { auth: 'none', headers: { 'x-api-key': '{{personal_key}}' } } },
        { status: 428, message: 'Enter your password to continue', when: 'You did not send a new confirm token.', try: {} },
      ],
    },
    {
      id: 'key-delete',
      title: 'Delete your key',
      method: 'DELETE',
      path: '/auth/api-key',
      auth: 'token',
      who: 'Any signed-in person',
      text: '<p>Scripts that use the key stop working at once.</p>',
      params: [],
      examples: [{ title: 'Deleted', as: 'owner', status: 200, response: { message: 'API key deleted' } }],
      errors: [{ status: 404, message: 'You have no API key', try: {} }],
    },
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

import { like } from '../../lib/example.js'

export default {
  id: 'confirm',
  title: 'Confirm again',
  intro: `<p>Dangerous calls ask for your phone code again, or for your password when phone codes are off. A stolen session alone cannot do them.</p>
<ul>
<li><strong>Once every two hours in each session:</strong> delete an app, export variables, invite or remove people, change roles, rotate the encryption key, change the domain, Cloudflare or GitHub settings, and link the server to a central account service.</li>
<li><strong>Every time:</strong> make somebody an owner, and turn off somebody's phone codes.</li>
</ul>
<p>A personal API key cannot do these calls: it gets status 403. The server key is never asked. See <a href="#keys">API keys</a>.</p>`,
  calls: [
    {
      id: 'confirm-asked',
      title: 'When the server asks',
      method: 'POST',
      path: '/invites',
      auth: 'token',
      who: 'Owner',
      text: '<p>The call is not done. You get status 428 and the <code>method</code> to use: <code>password</code> or <code>code</code>. Inviting an owner is the example here.</p>',
      params: [],
      examples: [{ title: 'Confirm first', as: 'owner', body: { role: 'owner' }, status: 428, response: { code: 'confirm_required', method: 'password', message: 'Enter your password to continue' } }],
      errors: [],
    },
    {
      id: 'confirm-send',
      title: 'Send the password or code',
      method: 'POST',
      path: '/auth/confirm',
      auth: 'token',
      who: 'Any signed-in person',
      text: '<p>This opens the two-hour window for your session. The <code>token</code> in the answer is for calls that ask every time. It works once, within 5 minutes.</p>',
      params: [
        ['password', 'text', false, 'When phone codes are off.'],
        ['code', 'text', false, 'When phone codes are on: a phone code or a backup code.'],
      ],
      examples: [
        { title: 'With a phone code', as: 'owner', setup: 'phoneCodesOnThenCode', body: { code: '{{phone_code}}' }, status: 200, response: { token: like('kV8r2N...') } },
        { title: 'With your password', as: 'owner', setup: 'phoneCodesOff', body: { password: '{{password}}' }, status: 200, response: { token: like('kV8r2N...') }, save: { confirm_token: 'token' } },
      ],
      errors: [
        { status: 400, message: 'Your password is not right', try: { body: { password: 'not-the-password' } } },
        { status: 400, message: 'An API key cannot confirm. Sign in with your own account.', try: { auth: 'key', body: { password: '{{password}}' } } },
        { status: 403, message: 'That code is not right, or it was already used. Wait for a new one on your phone and try again.', when: 'Phone codes are on and the code is wrong.', unchecked: 'the same check as at sign-in, tested there' },
        { status: 429, message: 'Too many wrong passwords. Wait 15 minutes and try again.', unchecked: 'needs 50 wrong passwords' },
      ],
    },
    {
      id: 'confirm-repeat',
      title: 'Send the first call again',
      method: 'POST',
      path: '/invites',
      auth: 'token',
      who: 'Owner',
      text: '<p>Put the token in the <code>X-Confirm</code> header. Calls that ask once every two hours do not need the header: just send them again.</p>',
      params: [['X-Confirm', 'header', true, 'The token from <code>/auth/confirm</code>.']],
      examples: [{
        title: 'Done',
        as: 'owner',
        headers: { 'X-Confirm': '{{confirm_token}}' },
        body: { role: 'owner' },
        status: 201,
        response: { id: 1, role: 'owner', apps: [], team_id: null, expires_at: like('2026-12-25 10:00:00'), token: like('INVITE_TOKEN'), path: like('/invite/INVITE_TOKEN'), url: null },
      }],
      errors: [{ status: 428, message: 'Enter your password to continue', when: 'The token was already used or is older than 5 minutes.', try: { headers: { 'X-Confirm': '{{confirm_token}}' }, body: { role: 'owner' } } }],
    },
  ],
}

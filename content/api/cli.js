import { like } from '../../lib/example.js'

const GONE = 'This code is not valid any more. Run the login command again.'

export default {
  id: 'cli',
  title: 'Sign in a terminal',
  intro: '<p>This is what <code>homeport login</code> does. The terminal asks for a short code, a signed-in person allows it in the browser, and the terminal gets its own token. The password never passes through the terminal.</p>',
  calls: [
    {
      id: 'cli-start',
      title: 'Ask for a code',
      method: 'POST',
      path: '/auth/cli/start',
      auth: 'none',
      who: 'Anyone',
      text: '<p>Show <code>user_code</code> to the person and send them to <code>/homeport/cli?code=...</code>. Keep <code>device_code</code> to yourself: it collects the token.</p>',
      params: [['device', 'text', false, 'A name for this computer, shown on the Allow page.']],
      examples: [{
        title: 'Code made',
        body: { device: 'mayas-laptop' },
        status: 200,
        response: { device_code: like('3q2f9X...'), user_code: like('BCDF-GHJK'), expires_in: 600, interval: 3 },
        save: { device_code: 'device_code', user_code: 'user_code' },
      }],
      errors: [],
    },
    {
      id: 'cli-look',
      title: 'See who is asking',
      method: 'GET',
      path: '/auth/cli/:user_code',
      auth: 'token',
      who: 'Any signed-in person',
      text: '<p>What the Allow page shows, so you can check that the request comes from your own computer.</p>',
      params: [['user_code', 'path', true, 'The short code. The dash and small letters do not matter.']],
      examples: [{ title: 'Found', as: 'owner', status: 200, response: { device: 'mayas-laptop', ip: like('127.0.0.1') } }],
      errors: [{ status: 404, message: GONE, try: { at: { user_code: 'ZZZZ-ZZZZ' } } }],
    },
    {
      id: 'cli-allow',
      title: 'Allow or deny it',
      method: 'POST',
      path: '/auth/cli/:user_code',
      auth: 'token',
      who: 'Any signed-in person',
      text: '<p>The terminal is signed in as the person who allows it.</p>',
      params: [
        ['user_code', 'path', true, 'The short code.'],
        ['allow', 'true or false', true, 'Anything other than <code>true</code> means no.'],
      ],
      examples: [{ title: 'Allowed', as: 'owner', body: { allow: true }, status: 200, response: { message: 'Allowed' } }],
      errors: [
        { status: 400, message: 'Sign in with your own account to allow this', when: 'You used an API key.', try: { auth: 'key', body: { allow: true } } },
        { status: 404, message: GONE, try: { body: { allow: true } } },
      ],
    },
    {
      id: 'cli-poll',
      title: 'Collect the token',
      method: 'POST',
      path: '/auth/cli/poll',
      auth: 'none',
      who: 'The terminal that asked',
      text: '<p>Ask again every <code>interval</code> seconds. <code>state</code> is <code>pending</code>, <code>allowed</code>, <code>denied</code> or <code>expired</code>. The answer <code>allowed</code> or <code>denied</code> is given once.</p><p>If the person changes their password after pressing Allow, the answer is <code>denied</code>.</p>',
      params: [['device_code', 'text', true, 'From the first call.']],
      cookies: ['save'],
      examples: [
        {
          title: 'Allowed',
          body: { device_code: '{{device_code}}' },
          status: 200,
          response: { state: 'allowed', accessToken: like('eyJhbGciOiJIUzI1NiIs...'), user: { id: 1, username: 'maya', role: 'owner' } },
          save: { owner_token: 'accessToken' },
        },
        { title: 'Still waiting', setup: 'secondCliCode', body: { device_code: '{{device_code}}' }, status: 200, response: { state: 'pending' } },
        { title: 'Too late', body: { device_code: 'an-old-code' }, status: 200, response: { state: 'expired' } },
      ],
      errors: [{ status: 429, message: 'Too many requests', when: 'You asked more than 60 times in a minute.', unchecked: 'needs 60 calls' }],
    },
  ],
}

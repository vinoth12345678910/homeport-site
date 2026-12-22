import { like } from '../../lib/example.js'

const jwt = like('eyJhbGciOiJIUzI1NiIs...')

export default {
  id: 'accounts',
  title: 'Accounts and sign-in',
  intro: '<p>A sign-in gives you an access token that lives for 15 minutes, and a cookie that lives for 7 days. Send the token with each call. When it runs out, use the cookie to get a new one.</p>',
  calls: [
    {
      id: 'create-owner',
      title: 'Create the owner',
      method: 'POST',
      path: '/auth/register',
      auth: 'none',
      who: 'Anyone with the setup code, once',
      text: '<p>The first account on a new server becomes the owner. It needs the setup code, which only somebody on that machine can read. The code stops working once the owner exists.</p><p>The answer also holds your personal API key. It is shown only here.</p>',
      params: [
        ['username', 'text', true, 'The name you sign in with.'],
        ['email', 'text', true, 'Also works at sign-in.'],
        ['password', 'text', true, '8 to 256 characters. Very common passwords are refused.'],
        ['setup_code', 'text', true, 'Printed when the server starts, and kept in <code>setup-code</code> in its data folder.'],
      ],
      cookies: ['save'],
      examples: [{
        title: 'Owner created',
        body: { username: 'maya', email: 'maya@example.com', password: '{{password}}', setup_code: '{{setup_code}}' },
        status: 201,
        response: { accessToken: jwt, apiKey: like('5f0c9a...'), user: { id: 1, username: 'maya', email: 'maya@example.com', role: 'owner' } },
        save: { owner_token: 'accessToken', owner_key: 'apiKey' },
      }],
      errorsFirst: true,
      errors: [
        { status: 400, message: 'username, email, and password are required', try: { body: { username: 'maya' } } },
        { status: 400, message: 'That password is too easy to guess: pick another one', try: { body: { username: 'maya', email: 'maya@example.com', password: 'Password123!', setup_code: '{{setup_code}}' } } },
        { status: 403, message: 'That is not the setup code of this server. It is printed when the server starts, and kept in the file setup-code in its data folder.', try: { body: { username: 'maya', email: 'maya@example.com', password: '{{password}}', setup_code: 'AAAA-AAAA-AAAA' } } },
      ],
    },
    {
      id: 'sign-in',
      title: 'Sign in',
      method: 'POST',
      path: '/auth/login',
      auth: 'none',
      who: 'Anyone with an account',
      text: '<p>With phone codes on, the first call answers <code>two_factor_required</code> and no token. Ask for the code and send all three fields.</p><p>A backup code works in place of a phone code. Each code works once.</p>',
      params: [
        ['username', 'text', true, 'Your username or your email.'],
        ['password', 'text', true, ''],
        ['code', 'text', false, 'The 6-digit phone code, or a backup code. Only when phone codes are on.'],
      ],
      cookies: ['save'],
      examples: [
        {
          title: 'Signed in',
          body: { username: 'maya', password: '{{password}}' },
          status: 200,
          response: { accessToken: jwt, user: { id: 1, username: 'maya', email: 'maya@example.com', role: 'owner' } },
          save: { owner_token: 'accessToken' },
        },
        {
          title: 'A phone code is needed',
          setup: 'phoneCodesOn',
          body: { username: 'maya', password: '{{password}}' },
          status: 200,
          response: { two_factor_required: true, message: 'Enter the 6-digit code from your authenticator app' },
        },
        {
          title: 'Signed in with a phone code',
          setup: 'nextPhoneCode',
          body: { username: 'maya', password: '{{password}}', code: '{{phone_code}}' },
          status: 200,
          response: { accessToken: jwt, user: { id: 1, username: 'maya', email: 'maya@example.com', role: 'owner' } },
          save: { owner_token: 'accessToken' },
        },
      ],
      errors: [
        { status: 401, message: 'Invalid credentials', try: { body: { username: 'maya', password: 'not-the-password' } } },
        { status: 403, message: 'That code is not right, or it was already used. Wait for a new one on your phone and try again.', try: { body: { username: 'maya', password: '{{password}}', code: '{{phone_code}}' } } },
        { status: 429, message: 'Too many failed sign-ins for this account. Wait 15 minutes, or sign in from a place you used before.', unchecked: 'needs 50 wrong passwords' },
      ],
    },
    {
      id: 'refresh',
      title: 'Get a new access token',
      method: 'POST',
      path: '/auth/refresh',
      auth: 'cookie',
      who: 'Anyone who is signed in',
      text: '<p>Send the cookie from sign-in. You get a new access token and a new cookie, and the old cookie stops working. Over HTTPS the cookie is called <code>__Host-refreshToken</code>.</p>',
      params: [['refreshToken', 'cookie', true, 'Set by sign-in.']],
      cookies: ['send', 'save'],
      examples: [{
        title: 'New token',
        setup: 'phoneCodesOff',
        status: 200,
        response: { accessToken: jwt },
        save: { owner_token: 'accessToken' },
      }],
      errors: [
        { status: 401, message: 'No refresh token', try: { noCookies: true } },
        { status: 401, message: 'Invalid or expired refresh token', unchecked: 'needs an old cookie' },
      ],
    },
  ],
}

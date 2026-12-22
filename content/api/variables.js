import { like } from '../../lib/example.js'

const at = like('2026-12-22 10:05:00')

export default {
  id: 'variables',
  title: 'Variables',
  intro: '<p>Variables are encrypted on the server and given to your app when it starts. No call gives a value back, not even to an owner. A change takes effect at the next deploy.</p>',
  calls: [
    {
      id: 'set-variable',
      title: 'Set a variable',
      method: 'POST',
      path: '/apps/:app/env',
      auth: 'token',
      who: 'Owner. Developer: preview variables only',
      text: '<p>Adds the variable, or replaces it when it exists.</p>',
      params: [
        ['app', 'path', true, 'The name of the app.'],
        ['key', 'text', true, 'Letters, digits and <code>_</code>. It cannot start with a digit.'],
        ['value', 'text', true, 'At most 10,000 characters.'],
        ['scope', 'text', false, '<code>production</code>, <code>preview</code> or <code>all</code>. Default: <code>all</code> when you work alone. In a team: <code>production</code> for an owner, <code>preview</code> for a developer.'],
      ],
      examples: [{ title: 'Saved', as: 'owner', body: { key: 'STRIPE_KEY', value: 'sk_test_example' }, status: 200, response: { message: 'Env var set', key: 'STRIPE_KEY', scope: 'all' } }],
      errors: [
        { status: 400, message: 'Invalid env var name', try: { body: { key: '1KEY', value: 'x' } } },
        { status: 400, message: 'key and value must be strings', try: { body: { key: 'PORT', value: 3000 } } },
        { status: 403, message: 'Only an owner can set production variables. Use scope "preview" for your own previews.', when: 'A developer in a team sends another scope.', later: { as: 'developer', body: { key: 'DATABASE_URL', value: 'x', scope: 'production' } } },
      ],
    },
    {
      id: 'list-variables',
      title: 'List variables',
      method: 'GET',
      path: '/apps/:app/env',
      auth: 'token',
      who: 'Owner, developer',
      text: '<p>Names and scopes. The value is always dots.</p>',
      params: [['app', 'path', true, 'The name of the app.']],
      examples: [{
        title: 'Names only',
        as: 'owner',
        status: 200,
        response: [
          { key: 'DATABASE_URL', scope: 'all', value: '••••••••', created_at: at, updated_at: at },
          { key: 'STRIPE_KEY', scope: 'all', value: '••••••••', created_at: at, updated_at: at },
        ],
      }],
      errors: [{ status: 403, message: 'Your role (viewer) cannot do this', later: { as: 'viewer', setup: 'veraJoins' } }],
    },
    {
      id: 'delete-variable',
      title: 'Delete a variable',
      method: 'DELETE',
      path: '/apps/:app/env/:key',
      auth: 'token',
      who: 'Owner. Developer: preview variables only',
      text: '<p>The running app keeps its value until the next deploy. Deleting a name that does not exist gives the same answer.</p>',
      params: [['app', 'path', true, 'The name of the app.'], ['key', 'path', true, 'The name of the variable.']],
      examples: [{ title: 'Deleted', as: 'owner', at: { key: 'STRIPE_KEY' }, status: 200, response: { message: 'Env var deleted' } }],
      errors: [{ status: 403, message: 'Only an owner can delete a production variable', when: 'A developer in a team.', later: { as: 'developer', at: { key: 'DATABASE_URL' } } }],
    },
  ],
}

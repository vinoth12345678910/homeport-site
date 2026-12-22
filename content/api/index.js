import accounts from './accounts.js'
import cli from './cli.js'
import confirm from './confirm.js'
import keys from './keys.js'
import apps from './apps.js'
import variables from './variables.js'
import deploys from './deploys.js'
import logs from './logs.js'
import rollback from './rollback.js'
import teams from './teams.js'
import { invites, members } from './people.js'
import approvals from './approvals.js'

export { samples } from './samples.js'

// The order a person meets them. The checker runs them in this order too.
export const groups = [accounts, cli, confirm, keys, apps, variables, deploys, logs, rollback, teams, invites, members, approvals]

// Answers any call can give.
export const commonErrors = [
  { status: 400, message: 'The request body is not valid JSON', try: { method: 'POST', path: '/auth/login', auth: 'none', raw: '{oops' } },
  { status: 401, message: 'Authentication required', when: 'No token and no key.', try: { method: 'GET', path: '/apps', auth: 'none' } },
  { status: 401, message: 'Invalid or expired token', when: 'Get a new token with <a href="#refresh">refresh</a>.', try: { method: 'GET', path: '/apps', auth: 'none', headers: { Authorization: 'Bearer old' } } },
  { status: 403, message: 'Your role (viewer) cannot do this' },
  { status: 404, message: 'App not found', when: 'Also when the app exists but you cannot reach it.' },
  { status: 428, message: 'Enter your password to continue', when: 'See <a href="#confirm">Confirm again</a>.' },
  { status: 429, message: 'Too many requests', when: 'More than 300 calls in a minute. Before sign-in: 60 from one address.' },
]

import { like } from '../../lib/example.js'

const day = like('2026-12-25 11:10:00')
const EXPIRED = 'This invite is invalid or has expired'

const invites = {
  id: 'invites',
  title: 'Invites',
  intro: '<p>An invite is a link you send yourself. Homeport sends no email. Each link works once. The first invite turns a solo server into a team: from then on production deploys by developers need an owner, and variables you saved before go to production only.</p>',
  calls: [
    {
      id: 'create-invite',
      title: 'Create an invite',
      method: 'POST',
      path: '/invites',
      auth: 'token',
      who: 'Owner',
      text: '<p>The token is shown only here. Send the person your dashboard address followed by <code>path</code>, for example <code>http://localhost:3000/homeport/invite/INVITE_TOKEN</code>. With a domain connected, <code>url</code> is the full link.</p><p>It asks you to <a href="#confirm">confirm again</a>.</p>',
      params: [
        ['role', 'text', true, '<code>owner</code>, <code>developer</code> or <code>viewer</code>.'],
        ['apps', 'list', false, 'Names of apps they can reach from the first day.'],
        ['team_id', 'number', false, 'A team they join.'],
        ['note', 'text', false, 'Only owners see it. At most 120 characters.'],
        ['expires_in_hours', 'number', false, 'Default <code>72</code>, at most <code>720</code>.'],
      ],
      examples: [{
        title: 'Created',
        as: 'owner',
        body: { role: 'developer', team_id: 1, note: 'Frontend' },
        status: 201,
        response: { id: like(4), role: 'developer', apps: [], team_id: 1, expires_at: day, token: like('INVITE_TOKEN'), path: like('/invite/INVITE_TOKEN'), url: null },
        save: { invite_token: 'token', invite: 'id' },
      }],
      errors: [
        { status: 400, message: 'role must be owner, developer or viewer', try: { body: { role: 'boss' } } },
        { status: 400, message: 'Unknown app: no-such-app', try: { body: { role: 'viewer', apps: ['no-such-app'] } } },
        { status: 428, message: 'Enter your password to continue', unchecked: 'shown under Confirm again' },
      ],
    },
    {
      id: 'read-invite',
      title: 'Read an invite',
      method: 'GET',
      path: '/invites/:invite_token',
      auth: 'none',
      who: 'Anyone with the link',
      text: '<p>What the sign-up page shows. <code>apps</code> is a number, not a list of names.</p>',
      params: [['invite_token', 'path', true, 'The token in the link.']],
      examples: [{ title: 'Valid', status: 200, response: { role: 'developer', org_name: 'My Organization', expires_at: day, apps: 0, team: 'Storefront' } }],
      errors: [{ status: 404, message: EXPIRED, try: { at: { invite_token: 'not-a-real-invite-token' } } }],
    },
    {
      id: 'join',
      title: 'Join with an invite',
      method: 'POST',
      path: '/auth/register',
      auth: 'none',
      who: 'The person you invited',
      text: '<p>The same call that creates the owner, with <code>invite</code> in place of the setup code. The role comes from the invite.</p>',
      params: [
        ['username', 'text', true, ''],
        ['email', 'text', true, ''],
        ['password', 'text', true, '8 to 256 characters.'],
        ['invite', 'text', true, 'The token in the link.'],
      ],
      cookies: ['save'],
      examples: [{
        title: 'Joined',
        body: { username: 'dana', email: 'dana@example.com', password: '{{password}}', invite: '{{invite_token}}' },
        status: 201,
        response: { accessToken: like('eyJhbGciOiJIUzI1NiIs...'), apiKey: like('c41d7e...'), user: { id: 3, username: 'dana', email: 'dana@example.com', role: 'developer' } },
        save: { developer_token: 'accessToken', dana: 'user.id' },
      }],
      errors: [
        { status: 403, message: 'This invite is invalid, already used or has expired. Ask your owner for a new one.', try: { body: { username: 'someone', email: 'someone@example.com', password: '{{password}}', invite: '{{invite_token}}' } } },
        { status: 403, message: 'Sign-up is by invitation. Ask your organization owner for an invite link.', when: 'There is no invite.', try: { body: { username: 'someone', email: 'someone@example.com', password: '{{password}}' } } },
      ],
    },
    {
      id: 'list-invites',
      title: 'List invites',
      method: 'GET',
      path: '/invites',
      auth: 'token',
      who: 'Owner',
      text: '<p>The newest 200. <code>status</code> is <code>pending</code>, <code>used</code>, <code>revoked</code> or <code>expired</code>. The token is not in the list.</p>',
      params: [],
      examples: [{
        title: 'Invites',
        as: 'owner',
        only: 1,
        status: 200,
        response: [{ id: like(4), role: 'developer', apps: [], team: 'Storefront', note: 'Frontend', created_at: day, expires_at: day, created_by: 'maya', status: 'used', used_by: 'dana' }],
      }],
      errors: [],
    },
    {
      id: 'revoke-invite',
      title: 'Take an invite back',
      method: 'DELETE',
      path: '/invites/:invite',
      auth: 'token',
      who: 'Owner',
      text: '<p>The link stops working. This is not asked to confirm.</p>',
      params: [['invite', 'path', true, 'The id of the invite, not its token.']],
      examples: [{ title: 'Revoked', as: 'owner', setup: 'anotherInvite', status: 200, response: { message: 'Invite revoked' } }],
      errors: [{ status: 404, message: 'Invite not found or already used', try: {} }],
    },
  ],
}

const memberId = ['member', 'path', true, 'The id of the person.']
const members = {
  id: 'members',
  title: 'Members',
  intro: '<p>Everyone with an account on this server. A new role or a removal takes effect at once, also for people who are signed in.</p>',
  calls: [
    {
      id: 'list-members',
      title: 'List members',
      method: 'GET',
      path: '/members',
      auth: 'token',
      who: 'Owner',
      text: '<p><code>apps</code> says how each person reaches an app: they created it (<code>owned</code>), somebody gave it to them (<code>granted</code>), or a team did (<code>via_team</code>).</p>',
      params: [],
      examples: [{
        title: 'Members',
        as: 'owner',
        status: 200,
        response: [
          { id: 1, username: 'maya', email: 'maya@example.com', role: 'owner', created_at: day, two_factor: false, apps: { owned: ['my-shop'], granted: [], via_team: [] } },
          { id: 2, username: 'vik', email: 'vik@example.com', role: 'viewer', created_at: day, two_factor: false, apps: { owned: [], granted: [], via_team: [] } },
          { id: 3, username: 'dana', email: 'dana@example.com', role: 'developer', created_at: day, two_factor: false, apps: { owned: [], granted: [], via_team: ['my-shop'] } },
        ],
      }],
      errors: [{ status: 403, message: 'Your role (developer) cannot do this', try: { as: 'developer' } }],
    },
    {
      id: 'change-role',
      title: 'Change a role',
      method: 'PATCH',
      path: '/members/:member',
      auth: 'token',
      who: 'Owner',
      text: '<p>It asks you to <a href="#confirm">confirm again</a>. To make somebody an owner, it asks every time.</p>',
      params: [memberId, ['role', 'text', true, '<code>owner</code>, <code>developer</code> or <code>viewer</code>.']],
      examples: [{ title: 'Changed', as: 'owner', at: { member: '{{vik}}' }, body: { role: 'developer' }, status: 200, response: { id: 2, username: 'vik', role: 'developer' } }],
      errors: [
        { status: 404, message: 'Member not found', try: { at: { member: '99' }, body: { role: 'viewer' } } },
        { status: 409, message: 'There must always be at least one owner', try: { at: { member: '1' }, body: { role: 'viewer' } } },
      ],
    },
    {
      id: 'remove-member',
      title: 'Remove a person',
      method: 'DELETE',
      path: '/members/:member',
      auth: 'token',
      who: 'Owner',
      text: '<p>Their sessions and personal key stop at once. Apps they created move to you. It asks you to <a href="#confirm">confirm again</a>.</p>',
      params: [memberId],
      examples: [{ title: 'Removed', as: 'owner', at: { member: '{{vik}}' }, status: 200, response: { message: 'Member removed', apps_moved_to: 1 } }],
      errors: [{ status: 400, message: 'You cannot remove yourself', try: { at: { member: '1' } } }],
    },
  ],
}

export { invites, members }

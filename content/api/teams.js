import { like } from '../../lib/example.js'

const stamp = like('2026-12-22 11:00:00')
const team = { id: 1, name: 'Storefront', description: 'The people who run the shop', created_at: stamp, updated_at: stamp }
const NO_TEAM = 'Team not found'
const teamId = ['team', 'path', true, 'The id of the team.']

export default {
  id: 'teams',
  title: 'Teams',
  intro: '<p>A team is a group of people and the apps they can all reach. The role of a person decides what they may do there. When somebody leaves a team, the access it gave ends at once.</p>',
  calls: [
    {
      id: 'create-team',
      title: 'Create a team',
      method: 'POST',
      path: '/teams',
      auth: 'token',
      who: 'Owner',
      text: '',
      params: [['name', 'text', true, 'At most 100 characters. No two teams share a name.'], ['description', 'text', false, 'At most 500 characters.']],
      examples: [{ title: 'Created', as: 'owner', body: { name: 'Storefront', description: 'The people who run the shop' }, status: 201, response: team, save: { team: 'id' } }],
      errors: [
        { status: 400, message: 'Team name is required', try: { body: { name: ' ' } } },
        { status: 409, message: 'Team already exists', try: { body: { name: 'Storefront' } } },
      ],
    },
    {
      id: 'team-add-app',
      title: 'Give a team an app',
      method: 'POST',
      path: '/teams/:team/apps',
      auth: 'token',
      who: 'Owner',
      text: '<p>Everyone in the team can reach the app from now on. To take it away: <code>DELETE /teams/:team/apps/:app</code>.</p>',
      params: [teamId, ['repo_name', 'text', true, 'The name of the app.']],
      examples: [{ title: 'Added', as: 'owner', body: { repo_name: '{{app}}' }, status: 201, response: { message: 'App added' } }],
      errors: [
        { status: 404, message: 'App not found', try: { body: { repo_name: 'no-such-app' } } },
        { status: 404, message: NO_TEAM, try: { at: { team: '99' }, body: { repo_name: '{{app}}' } } },
      ],
    },
    {
      id: 'team-add-member',
      title: 'Add a person to a team',
      method: 'POST',
      path: '/teams/:team/members',
      auth: 'token',
      who: 'Owner',
      text: '<p>For people who already have an account. New people can join a team through their <a href="#invites">invite</a>.</p>',
      params: [teamId, ['username', 'text', false, 'Send this or <code>user_id</code>.'], ['user_id', 'number', false, '']],
      examples: [{ title: 'Added', as: 'owner', setup: 'vikJoins', body: { username: 'vik' }, status: 201, response: { message: 'Member added' } }],
      errors: [{ status: 404, message: 'User not found', try: { body: { username: 'nobody' } } }],
    },
    {
      id: 'list-teams',
      title: 'List teams',
      method: 'GET',
      path: '/teams',
      auth: 'token',
      who: 'Owners see every team. Others see their own',
      text: '',
      params: [],
      examples: [{ title: 'Teams', as: 'owner', status: 200, response: [{ ...team, member_count: 1, app_count: 1 }] }],
      errors: [],
    },
    {
      id: 'get-team',
      title: 'Get one team',
      method: 'GET',
      path: '/teams/:team',
      auth: 'token',
      who: 'Owners, and the people in the team',
      text: '<p>The people in it and the apps they reach.</p>',
      params: [teamId],
      examples: [{
        title: 'The team',
        as: 'owner',
        status: 200,
        response: { ...team, members: [{ id: 2, username: 'vik', email: 'vik@example.com', role: 'viewer', team_role: 'member' }], apps: ['my-shop'], projects: [] },
      }],
      errors: [{ status: 404, message: NO_TEAM, when: 'It does not exist, or you are not in it.', try: { at: { team: '99' } } }],
    },
    {
      id: 'team-remove-member',
      title: 'Take a person out of a team',
      method: 'DELETE',
      path: '/teams/:team/members/:user',
      auth: 'token',
      who: 'Owner',
      text: '<p>They keep their account, and the apps they reach in another way.</p>',
      params: [teamId, ['user', 'path', true, 'The id of the person.']],
      examples: [{ title: 'Removed', as: 'owner', at: { user: '{{vik}}' }, status: 200, response: { message: 'Member removed' } }],
      errors: [{ status: 404, message: 'Team member not found', try: { at: { user: '99' } } }],
    },
  ],
}

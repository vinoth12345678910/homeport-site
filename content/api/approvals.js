import { like } from '../../lib/example.js'

const time = like('2026-12-22T11:20:00.000Z')
const request = like('deploy-my-shop-1766401440000')
const DECIDED = 'This request was already decided (REJECTED)'

export default {
  id: 'approvals',
  title: 'Approvals',
  intro: '<p>A developer can deploy previews alone. A deploy of the production branch waits until an owner says yes. Nothing is built before that.</p>',
  calls: [
    {
      id: 'ask-production',
      title: 'Ask for production',
      method: 'POST',
      path: '/apps/:app/deploy',
      auth: 'token',
      who: 'Developer',
      text: '<p>The normal deploy call. The server sees that you are a developer and that this is the production branch, so it answers 202.</p>',
      params: [['app', 'path', true, 'The name of the app.'], ['branch', 'text', false, 'Default <code>main</code>.']],
      examples: [{
        title: 'Waiting',
        as: 'developer',
        body: { branch: 'main' },
        status: 202,
        response: { deployment_id: request, state: 'AWAITING_APPROVAL', branch: 'main', message: 'Production needs an owner: your request is waiting for approval' },
        save: { request: 'deployment_id' },
      }],
      errors: [],
    },
    {
      id: 'list-requests',
      title: 'List requests',
      method: 'GET',
      path: '/apps/:app/requests',
      auth: 'token',
      who: 'Everyone who can reach the app',
      text: '<p>Waiting requests come first.</p>',
      params: [['app', 'path', true, 'The name of the app.']],
      examples: [{
        title: 'One is waiting',
        as: 'owner',
        status: 200,
        response: [{ deployment_id: request, repository: 'you/my-shop', branch: 'main', commit_hash: 'HEAD', state: 'AWAITING_APPROVAL', requested_by: 'dana', requested_at: time, decision: null, decided_by: null, decided_at: null, reason: null }],
      }],
      errors: [],
    },
    {
      id: 'approve',
      title: 'Approve',
      method: 'POST',
      path: '/apps/:app/deployments/:request/approve',
      auth: 'token',
      who: 'Owner',
      text: '<p>The deploy starts at once. Follow it like any other deploy.</p>',
      params: [['app', 'path', true, 'The name of the app.'], ['request', 'path', true, 'The <code>deployment_id</code> of the request.']],
      examples: [{ title: 'Approved', as: 'owner', status: 200, response: { deployment_id: request, state: 'PENDING', message: 'Approved: the deployment is starting' } }],
      errors: [
        { status: 403, message: 'Your role (developer) cannot do this', try: { as: 'developer' } },
        { status: 404, message: 'Request not found', try: { at: { request: 'deploy-my-shop-1' } } },
      ],
    },
    {
      id: 'reject',
      title: 'Reject',
      method: 'POST',
      path: '/apps/:app/deployments/:request/reject',
      auth: 'token',
      who: 'Owner',
      text: '<p>The developer sees your reason in the list of requests.</p>',
      params: [['app', 'path', true, 'The name of the app.'], ['request', 'path', true, 'The <code>deployment_id</code> of the request.'], ['reason', 'text', false, 'At most 200 characters.']],
      examples: [{ title: 'Rejected', as: 'owner', setup: 'danaAsksAgain', body: { reason: 'Wait until Monday' }, status: 200, response: { deployment_id: request, state: 'REJECTED', message: 'Rejected' } }],
      errors: [{ status: 409, message: DECIDED, try: {} }],
    },
  ],
}

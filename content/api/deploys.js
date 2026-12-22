import { like } from '../../lib/example.js'

const time = like('2026-12-22T10:04:00.000Z')

export default {
  id: 'deploys',
  title: 'Deploys',
  intro: `<p>A deploy goes through these states: <code>PENDING</code>, <code>STARTED</code>, <code>CLONED</code>, <code>BUILT</code>, <code>DEPLOYED</code>, <code>VERIFYING</code>, <code>HEALTHY</code>, <code>SUCCESS</code>.</p>
<p>When a step fails, the state names it: <code>FAILED_AT_CLONE</code>, <code>FAILED_AT_PREFLIGHT</code>, <code>FAILED_AT_BUILD</code>, <code>FAILED_AT_DEPLOY</code>, <code>FAILED_AT_VERIFY</code>. A deploy that waits for an owner is <code>AWAITING_APPROVAL</code>.</p>`,
  calls: [
    {
      id: 'deploy',
      title: 'Start a deploy',
      method: 'POST',
      path: '/apps/:app/deploy',
      auth: 'token',
      who: 'Owner, developer',
      text: '<p>The production branch replaces the live version. Any other branch becomes a preview with its own container and port.</p><p>The answer comes at once. Ask for the status until it ends.</p><p>When a developer deploys the production branch, the answer is 202 and the deploy waits for an owner. See <a href="#approvals">Approvals</a>.</p>',
      params: [
        ['app', 'path', true, 'The name of the app.'],
        ['branch', 'text', false, 'Default <code>main</code>.'],
        ['commit_hash', 'text', false, 'A commit to deploy. Default: the newest one of the branch.'],
      ],
      examples: [{
        title: 'Started',
        as: 'owner',
        body: { branch: 'main' },
        status: 201,
        response: { deployment_id: like('deploy-my-shop-1766397840000'), state: 'PENDING', branch: 'main', message: 'Deployment initiated' },
        save: { deployment: 'deployment_id' },
      }],
      errors: [
        { status: 400, message: 'Invalid branch name', try: { body: { branch: '../main' } } },
        { status: 403, message: 'You may only deploy these branches of this app: dana/*', when: 'An owner limited your branches.', later: { as: 'developer', setup: 'limitDanasBranches', body: { branch: 'redesign' } } },
      ],
    },
    {
      id: 'deploy-status',
      title: 'Get the status',
      method: 'GET',
      path: '/deployments/:deployment',
      auth: 'token',
      who: 'Everyone who can reach the app',
      text: '<p>When it failed, <code>failure_reason</code> says why in plain words.</p>',
      params: [['deployment', 'path', true, 'The <code>deployment_id</code>.']],
      examples: [{
        title: 'Live',
        as: 'owner',
        setup: 'finishDeploy',
        status: 200,
        response: { deployment_id: like('deploy-my-shop-1766397840000'), repo_name: 'my-shop', branch: 'main', commit_hash: '9f2c4e1b7a6d5c3f8e0a1b2c3d4e5f6071829304', pusher: 'maya', state: 'SUCCESS', created_at: time, updated_at: time, failure_reason: null, preview: false },
      }],
      errors: [{ status: 404, message: 'Deployment not found', try: { at: { deployment: 'deploy-my-shop-1' } } }],
    },
    {
      id: 'deploy-logs',
      title: 'Get the build log',
      method: 'GET',
      path: '/deployments/:deployment/logs',
      auth: 'token',
      who: 'Everyone who can reach the app',
      text: '<p>The last 500 lines. The values of your variables are blanked out. To follow it live, open <code>/deployments/:deployment/logs/stream</code>, a stream of server-sent events.</p>',
      params: [['deployment', 'path', true, 'The <code>deployment_id</code>.']],
      examples: [{
        title: 'Log lines',
        as: 'owner',
        status: 200,
        response: {
          deployment_id: like('deploy-my-shop-1766397840000'),
          logs: like([
            '[2026-12-22 10:04:00] [INFO]  [deploy-my-shop-1766397840000] Stage 1: Cloning/pulling repository',
            '[2026-12-22 10:04:00] [INFO]  [deploy-my-shop-1766397840000] Step: Clone/Pull',
          ]),
        },
      }],
      errors: [],
    },
  ],
}

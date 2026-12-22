import { like } from '../../lib/example.js'

const version = {
  branch: 'main',
  commit_hash: '9f2c4e1b7a6d5c3f8e0a1b2c3d4e5f6071829304',
  deployed_at: like('2026-12-22T10:04:30.000Z'),
  image: like('my-shop:deploy-my-shop-1766397840000'),
  image_available: true,
}

export default {
  id: 'rollback',
  title: 'Rollback',
  intro: '<p>A rollback starts an earlier image again. Nothing is built. You can only go back to a version that was live in production, never to a preview.</p>',
  calls: [
    {
      id: 'versions',
      title: 'List versions',
      method: 'GET',
      path: '/apps/:app/versions',
      auth: 'token',
      who: 'Everyone who can reach the app',
      text: '<p>Successful production deploys, newest first. You can go back to any version whose <code>image_available</code> is <code>true</code>.</p>',
      params: [['app', 'path', true, 'The name of the app.']],
      examples: [{
        title: 'Two versions',
        as: 'owner',
        status: 200,
        response: [
          { deployment_id: like('deploy-my-shop-1766397840000'), ...version, active: true, previous: false },
          { deployment_id: like('deploy-my-shop-1766397600000'), ...version, active: false, previous: true },
        ],
        save: { deployment: '1.deployment_id' },
      }],
      errors: [],
    },
    {
      id: 'rollback-previous',
      title: 'Go back one version',
      method: 'POST',
      path: '/apps/:app/rollback',
      auth: 'token',
      who: 'Owner',
      text: '<p>Goes back to the version that was live before this one. The answer comes at once. Ask for the status of the new <code>deployment_id</code>: it ends as <code>ROLLED_BACK</code>.</p>',
      params: [['app', 'path', true, 'The name of the app.']],
      examples: [{ title: 'Started', as: 'owner', status: 200, response: { deployment_id: like('deploy-my-shop-1766398200000'), message: 'Rollback initiated' }, save: { rollback: 'deployment_id' } }],
      errors: [
        { status: 403, message: 'Your role (developer) cannot do this', later: { as: 'developer' } },
        { status: 409, message: 'The previous version is a preview build, so it cannot become production. Pick a production version to roll back to.', unchecked: 'needs data from an old version' },
      ],
    },
    {
      id: 'rollback-to',
      title: 'Go back to one version',
      method: 'POST',
      path: '/apps/:app/deployments/:deployment/rollback',
      auth: 'token',
      who: 'Owner',
      text: '<p>Pick the <code>deployment_id</code> from the list of versions.</p>',
      params: [['app', 'path', true, 'The name of the app.'], ['deployment', 'path', true, 'The version to go back to.']],
      examples: [{ title: 'Started', as: 'owner', status: 200, response: { deployment_id: like('deploy-my-shop-1766398200000'), target_deployment: like('deploy-my-shop-1766397600000'), message: 'Rollback initiated' } }],
      errors: [
        { status: 400, message: 'Can only roll back to a successful deployment', try: { at: { deployment: '{{rollback}}' } } },
        { status: 404, message: 'Target deployment not found', try: { at: { deployment: 'deploy-my-shop-1' } } },
      ],
    },
  ],
}

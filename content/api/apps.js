import { like } from '../../lib/example.js'

const NOT_FOUND = 'App not found'

export const app = {
  repo_name: 'my-shop',
  repo_url: 'https://github.com/you/my-shop.git',
  health_path: '/health',
  container_port: 3000,
  host_port: like(3101),
  is_sentinel: false,
  project_id: null,
  user_id: 1,
  domain: null,
  subdomain: null,
  root_dir: null,
  ssl: false,
  custom_domains: {},
  previews: {},
  registered_at: like('2026-12-22T10:00:00.000Z'),
  updated_at: like('2026-12-22T10:00:00.000Z'),
}

const live = {
  ...app,
  status: 'SUCCESS',
  container_state: { container: 'my-shop', running: true, restarting: false, exit_code: 0, oom_killed: false, health: 'running' },
}

export default {
  id: 'apps',
  title: 'Apps',
  intro: '<p>An app is one GitHub repository, or one folder of it, that Homeport builds and runs. You only see the apps you can reach. An app you cannot reach answers 404, as if it did not exist.</p>',
  calls: [
    {
      id: 'import-app',
      title: 'Import an app',
      method: 'POST',
      path: '/apps/import',
      auth: 'token',
      who: 'Owner, developer',
      text: '<p>Registers the repository and starts the first deploy. Variables you send in <code>env</code> are saved first, so the first deploy already has them.</p><p>When a developer imports an app, the first production deploy waits for an owner and <code>pending_approval</code> is <code>true</code>.</p>',
      params: [
        ['repo_name', 'text', true, 'The name of the app: letters, digits, <code>-</code> and <code>_</code>.'],
        ['repo_url', 'text', true, 'A link like <code>https://github.com/owner/repo</code>.'],
        ['branch', 'text', false, "The production branch. Without it: the repository's default branch when your GitHub is connected, else <code>main</code>."],
        ['container_port', 'number', false, 'The port your app listens on. Default <code>3000</code>.'],
        ['health_path', 'text', false, 'A page that answers 200 when the app is well. Default <code>/health</code>.'],
        ['env', 'object', false, 'Variables as <code>{ "NAME": "value" }</code>, at most 100.'],
        ['root_dir', 'text', false, 'The folder to build, when the app is not at the top of the repository.'],
      ],
      examples: [{
        title: 'Imported, first deploy started',
        as: 'owner',
        body: { repo_name: '{{app}}', repo_url: 'https://github.com/you/my-shop.git', container_port: 3000, env: { DATABASE_URL: 'postgres://db.example.com/shop' } },
        status: 201,
        response: {
          message: 'App imported',
          app: { ...app, deployment_id: like('deploy-my-shop-1766397840000') },
          webhook: { registered: false, reason: 'no_public_url', message: 'GitHub cannot reach this server yet, so pushes will not deploy by themselves. Connect a domain (Admin, Domain) or set PUBLIC_URL.' },
          pending_approval: false,
        },
        save: { deployment: 'app.deployment_id' },
      }],
      errors: [
        { status: 400, message: 'The repository URL must be a link like https://github.com/owner/repo', try: { body: { repo_name: 'my-shop', repo_url: 'https://example.com/shop' } } },
        { status: 400, message: 'Invalid variable name: MY-KEY', try: { body: { repo_name: 'other', repo_url: 'https://github.com/you/other', env: { 'MY-KEY': '1' } } } },
        { status: 409, message: 'App already registered', try: { body: { repo_name: 'my-shop', repo_url: 'https://github.com/you/my-shop' } } },
      ],
    },
    {
      id: 'list-apps',
      title: 'List apps',
      method: 'GET',
      path: '/apps',
      auth: 'token',
      who: 'Everyone, for the apps they can reach',
      text: '<p><code>status</code> is the state of the newest deploy, or <code>crashing</code> or <code>down</code> when the container is not well. <code>host_port</code> is the port on the server where the app answers.</p>',
      params: [],
      examples: [{ title: 'Your apps', as: 'owner', setup: 'finishDeploy', status: 200, response: [live] }],
      errors: [],
    },
    {
      id: 'get-app',
      title: 'Get one app',
      method: 'GET',
      path: '/apps/:app',
      auth: 'token',
      who: 'Everyone who can reach the app',
      text: '<p>The same object as in the list.</p>',
      params: [['app', 'path', true, 'The name of the app.']],
      examples: [{ title: 'The app', as: 'owner', status: 200, response: live }],
      errors: [{ status: 404, message: NOT_FOUND, when: 'It does not exist, or you cannot reach it.', try: { at: { app: 'no-such-app' } } }],
    },
    {
      id: 'delete-app',
      title: 'Delete an app',
      method: 'DELETE',
      path: '/apps/:app',
      auth: 'token',
      who: 'Owner, or the developer who created it',
      text: '<p>Removes the container, its previews, images, variables, history and files on the server. The GitHub repository is not touched. This cannot be undone.</p><p>It asks you to <a href="#confirm">confirm again</a>. The dashboard and the CLI have no button for this yet, so this call is the way to do it.</p>',
      params: [['app', 'path', true, 'The name of the app.']],
      examples: [{ title: 'Deleted', as: 'owner', setup: 'importOldShop', at: { app: 'old-shop' }, status: 200, response: { message: 'App deleted', repo_name: 'old-shop' } }],
      errors: [
        { status: 404, message: NOT_FOUND, try: { at: { app: 'no-such-app' } } },
        { status: 428, message: 'Enter your password to continue', unchecked: 'shown under Confirm again' },
      ],
    },
  ],
}

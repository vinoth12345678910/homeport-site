// What each role may do. `permissions` is what the server itself reports (GET /orgs/me); check:api compares them.
export const roles = {
  owner: { permissions: ['app.view', 'app.create', 'app.deploy', 'app.deploy.production', 'app.env.read', 'app.env.write', 'app.manage', 'app.admin', 'members.manage', 'trail.view', 'node.view', 'keys.manage', 'settings.manage'] },
  developer: { permissions: ['app.view', 'app.create', 'app.deploy', 'app.env.read', 'app.env.write', 'app.manage'] },
  viewer: { permissions: ['app.view'] },
}

const mine = 'Their apps'
const created = 'Apps they created'

// [what, permission, owner, developer, viewer]
export const roleTable = [
  ['See status, deployments, logs and crash reports', 'app.view', 'Every app', mine, mine],
  ['Import a new app', 'app.create', 'Yes', 'Yes', 'No'],
  ['Deploy a preview from a branch', 'app.deploy', 'Every app', `${mine}, on the branches an owner allows`, 'No'],
  ['Deploy to production', 'app.deploy.production', 'Yes', 'Asks an owner', 'No'],
  ['Approve or reject a production deploy', 'app.deploy.production', 'Yes', 'No', 'No'],
  ['Roll back, promote or stop a canary', 'app.deploy.production', 'Yes', 'No', 'No'],
  ['See variable names (values are never shown again)', 'app.env.read', 'Yes', mine, 'No'],
  ['Set or delete variables', 'app.env.write', 'All', 'Preview variables', 'No'],
  ['Change alerts, previews and the public URL', 'app.manage', 'Every app', mine, 'No'],
  ['Delete or quarantine an app', 'app.admin', 'Every app', created, 'No'],
  ['Invite and remove people, change roles, run teams', 'members.manage', 'Yes', 'No', 'No'],
  ['Read the activity log', 'trail.view', 'Yes', 'No', 'No'],
  ['Server logs, monitoring and security audit', 'node.view', 'Yes', 'No', 'No'],
  ['Domain, Cloudflare and GitHub settings, keys', 'settings.manage', 'Yes', 'No', 'No'],
]

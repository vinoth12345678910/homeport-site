export default {
  // The npm package. The command it installs is always `homeport`.
  packageName: 'homeport-cloud',

  // What `npm install -g` gets. Once the package is on npm, this can be the package name.
  installFrom: 'https://github.com/vinoth12345678910/Homeport/releases/latest/download/homeport-cloud.tgz',

  // Where a new Homeport answers on the machine it runs on.
  serverUrl: 'http://localhost:3000',

  // The folder the site is served from: '/' for its own domain, '/homeport-site/' for a project page.
  base: '/homeport-site/',

  // The source repository. Leave it empty and no link is shown.
  repositoryUrl: 'https://github.com/vinoth12345678910/Homeport',

  // Pictures of the real dashboard for the front page, each in dark and light: screenshots/<name>-dark.webp and
  // screenshots/<name>-light.webp. While the list is empty, the front page has no pictures section.
  screenshots: [
    { name: 'app', width: 1920, height: 1200, alt: 'The page of the app my-shop. A production deploy by dana waits, with the buttons Approve and Reject. Below it: the live version, the last deploy, crashes and the address.', caption: 'One app. A developer asked for production, and the owner decides.' },
    { name: 'crash', width: 1920, height: 1200, alt: 'A crash report of orders-api: exit code 1, the files that changed, the automatic rollback, and two likely causes: database unreachable and a missing variable.', caption: 'A crash report, with what changed and the likely cause.' },
    { name: 'logs', width: 1920, height: 1200, alt: 'The Logs tab of my-shop with the lines the running app prints.', caption: 'What the running app prints, live.' },
    { name: 'members', width: 1920, height: 1200, alt: 'The Members page with an owner, a developer and a viewer, and one invite that is not used yet.', caption: 'People, roles and invite links.' },
  ],
}

export default {
  // The npm package. The command it installs is always `homeport`.
  packageName: 'homeport-cloud',

  // Where a new Homeport answers on the machine it runs on.
  serverUrl: 'http://localhost:3000',

  // The folder the site is served from: '/' for its own domain, '/homeport-site/' for a project page.
  base: '/',

  // The source repository. Leave it empty and no link is shown.
  repositoryUrl: '',

  // Pictures of the real dashboard for the front page, each in dark and light: screenshots/<name>-dark.webp and
  // screenshots/<name>-light.webp. While the list is empty, the front page has no pictures section.
  screenshots: [],
}

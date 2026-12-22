# homeport-site

The public website of Homeport: front page, guide and API reference. A small Node script writes static files. There is
no framework, and the pages work without JavaScript.

```bash
npm install          # only the fonts
npm run dev          # preview on http://localhost:4321
npm run build        # writes dist/, ready for any static host
npm run check:links  # after a build: every link, picture and #part
```

## Where things are

| Path | What |
|---|---|
| `site.config.js` | The npm package name, the example address, the folder it is served from, the screenshots |
| `content/home.js` | Front page |
| `content/guide/` | The guide, one object per page. `index.js` has the order |
| `content/api/` | The API calls as data. `index.js` has the order |
| `content/roles.js` | What each role may do |
| `lib/`, `assets/` | Page frame, helpers, styles, browser script |

## The API examples are tested

The curl commands and answers on the API page come from `content/api`. The checker runs the same commands and compares
the status and every value. A value marked `like(...)` differs per server, so only its type is compared.

```bash
npm run test-server -- /path/to/homeport     # terminal 1: a throwaway server on port 3994
npm run check:api -- http://localhost:3994   # terminal 2
```

The test server uses fake `docker` and `git` programs, so it touches no container and fetches nothing. A deploy, an
approval and a rollback are therefore checked up to the "accepted" answer. Start the test server again before each run:
the checker refuses a server that already has an owner.

## Screenshots

Put `<name>-dark.webp` and `<name>-light.webp` in `screenshots/` and list the name in `site.config.js`.

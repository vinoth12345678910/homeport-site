// Starts a throwaway Homeport server for `npm run check:api`.
//
//   npm run test-server -- /path/to/homeport
//
// Its data lives in .test-server (or TEST_DIR) and is erased at each start. Small fake `docker`, `git` and
// `cloudflared` programs come first on PATH, so no container is touched and nothing is fetched from GitHub.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const source = process.argv[2] && path.resolve(process.argv[2])
if (!source || !fs.existsSync(path.join(source, 'server.js'))) {
  console.error('Usage: npm run test-server -- <folder with the Homeport source>')
  process.exit(1)
}

const port = process.env.PORT || '3994'
if (port === '3000') throw new Error('Port 3000 may be a real Homeport. Pick another one.')

const root = path.resolve(process.env.TEST_DIR || '.test-server')
for (const folder of ['data', 'repos', 'bin']) {
  fs.rmSync(path.join(root, folder), { recursive: true, force: true })
  fs.mkdirSync(path.join(root, folder), { recursive: true })
}

const FAKES = {
  docker: `case "$1" in
  inspect) echo "true|false|0|false" ;;
  images) for f in "$REPOS_BASE_PATH/$4/deployments"/*.json; do [ -f "$f" ] && echo "$4:$(basename "$f" .json)"; done; exit 0 ;;
  logs)
    echo "2026-12-22T10:04:11.120000000Z my-shop listening on port 3000"
    echo "2026-12-22T10:04:12.480000000Z GET /health 200" ;;
  *) exit 1 ;;
esac`,
  git: '[ "$1" = check-ref-format ] && exit 0\necho "fatal: this is the fake git of the test server" >&2\nexit 1',
  cloudflared: 'exit 1',
}
for (const [name, body] of Object.entries(FAKES)) {
  fs.writeFileSync(path.join(root, 'bin', name), `#!/bin/sh\n${body}\n`, { mode: 0o755 })
}

const { HOMEPORT_HOST, HOMEPORT_API_KEY, ...inherited } = process.env
const server = spawn(process.execPath, ['server.js'], {
  cwd: source,
  stdio: 'inherit',
  env: {
    ...inherited,
    PATH: `${path.join(root, 'bin')}:${process.env.PATH}`,
    PORT: port,
    BACKEND_URL: `http://127.0.0.1:${port}`, // the deploy scripts report here; the default is port 3000
    DATA_PATH: path.join(root, 'data'),
    REPOS_BASE_PATH: path.join(root, 'repos'),
    ENABLE_MONITORS: '0',
    GITHUB_WEBHOOK_SECRET: 'x',
    API_RATE_LIMIT_MAX: '100000',
  },
})
console.log(`Test server pid ${server.pid}, data in ${root}`)
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal))
server.on('exit', (code) => process.exit(code ?? 0))

// Turns the calls in content/api into the curl commands shown on the site. The checker runs these same commands.

class Like { constructor(value) { this.value = value } }

/** Marks a value that differs on every server (an id, a date, a token). Only its type is checked. */
export const like = (value) => new Like(value)
export const isLike = (value) => value instanceof Like

/** The plain value, without the marks. */
export function plain(value) {
  if (isLike(value)) return plain(value.value)
  if (Array.isArray(value)) return value.map(plain)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plain(v)]))
  return value
}

/** Replaces {{name}} in every string. */
export function fill(value, vars) {
  if (typeof value === 'string') {
    return value.replace(/\{\{(\w+)\}\}/g, (_, name) => {
      if (vars[name] === undefined) throw new Error(`No value for {{${name}}}`)
      return vars[name]
    })
  }
  if (isLike(value)) return like(fill(value.value, vars))
  if (Array.isArray(value)) return value.map((v) => fill(v, vars))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v, vars)]))
  return value
}

/** "/apps/:app" with the values of one example. */
export function pathOf(call, example, vars) {
  const at = { ...vars, ...fill(example.at || {}, vars) }
  const path = call.path.replace(/:(\w+)/g, (_, name) => encodeURIComponent(at[name] ?? `{{${name}}}`))
  return path + fill(example.query || '', vars)
}

function bodyText(body) {
  const short = JSON.stringify(body)
  return short.length <= 56 ? short : JSON.stringify(body, null, 2)
}

export function curl(call, example, { base, vars }) {
  const auth = example.auth || call.auth
  const parts = []
  if (call.method !== 'GET') parts.push(`-X ${call.method}`)
  if (call.stream) parts.push('-N')
  if (auth === 'token') parts.push('-H "Authorization: Bearer $TOKEN"')
  if (auth === 'key') parts.push('-H "x-api-key: $HOMEPORT_API_KEY"')
  for (const [name, value] of Object.entries(fill(example.headers || {}, vars))) parts.push(`-H "${name}: ${value}"`)
  if (call.cookies?.includes('send') && !example.noCookies) parts.push('-b cookies.txt')
  if (call.cookies?.includes('save')) parts.push('-c cookies.txt')
  if (example.body || example.raw) {
    parts.push('-H "Content-Type: application/json"')
    parts.push(`-d '${example.raw || bodyText(fill(example.body, vars))}'`)
  }
  return [`curl "${base}${pathOf(call, example, vars)}"`, ...parts].join(' \\\n  ')
}

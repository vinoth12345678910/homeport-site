// The container mark, drawn as in the dashboard (frontend/components/brand/Logo.js), so both look the same.
const OUTLINE = '#14324F'
const TEAL = { top: '#5FC5BA', door: '#5FC5BA', side: '#17897F', rib: '#12686A' }
const TEAL_BACK = { ...TEAL, door: '#3DB5A8' }
const CORAL = { top: '#FF8280', door: '#FF6967', side: '#F25A5E', rib: '#B93A4A' }
const RIBS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => +(0.08 + i * 0.113).toFixed(3))

function container(x, y, tone, simple) {
  const ribs = (y1, w, h) => RIBS.map((r) => `<rect x="${r}" y="${y1}" width="${w}" height="${h}"/>`).join('')
  const detail = `
    <g fill="${tone.side}" transform="matrix(30.4 -17.4 14.2 7.7 -14.2 -7.7)">${ribs('.17', '.05', '.66')}</g>
    <g fill="${tone.rib}" transform="matrix(30.4 -17.4 0 17.7 0 0)">${ribs('.13', '.045', '.7')}</g>
    <g fill="${OUTLINE}" transform="matrix(14.2 7.7 0 17.7 -14.2 -7.7)"><rect x=".3" y=".42" width=".08" height=".19"/><rect x=".62" y=".42" width=".08" height=".19"/></g>`
  return `<g transform="translate(${x} ${y})">
    <g stroke="${OUTLINE}" stroke-width="${simple ? 2.4 : 1.3}" stroke-linejoin="round">
      <path fill="${tone.top}" d="M0 0 30.4-17.4 16.2-25.1-14.2-7.7Z"/>
      <path fill="${tone.door}" d="M0 0-14.2-7.7V10L0 17.7Z"/>
      <path fill="${tone.side}" d="M0 0 30.4-17.4V.3L0 17.7Z"/>
      ${simple ? '' : '<path d="M-7.1-3.85v17.7"/>'}
    </g>${simple ? '' : detail}
  </g>`
}

export function mark({ simple = false, className = 'mark' } = {}) {
  return `<svg class="${className}" viewBox="-1 -1 71 71" aria-hidden="true">
    ${container(16.9, 39.3, TEAL_BACK, simple)}${container(37.2, 50.7, CORAL, simple)}${container(26.2, 25.9, TEAL, simple)}
  </svg>`
}

export const logo = `<span class="logo"><span class="logo-tile">${mark({ simple: true })}</span><span class="wordmark">Homeport<span class="period">.</span></span></span>`

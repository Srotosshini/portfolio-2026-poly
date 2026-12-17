// The dock along the bottom: every box on the shelf, one press away, from the
// shelf or from inside another box. live.js says when it shows.
import { boxes, site } from '../data/projects.js'
import { icons } from './icons.js'

export function makeDock(open) {
  const nav = Object.assign(document.createElement('nav'), { id: 'dock', className: 'hand', hidden: true })
  nav.setAttribute('aria-label', site.ui.rooms)
  const keys = Object.entries(site.ui.dock).map(([id, name]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', innerHTML: `${icons[id] ?? ''}<span>${name}</span>` })
    b.dataset.room = id
    b.setAttribute('aria-label', boxes.find((x) => x.id === id)?.label ?? name)
    b.addEventListener('click', () => open(id))
    nav.append(b)
    return b
  })
  document.body.append(nav)
  let at
  return (shown, id) => {
    if (nav.hidden === !!shown) nav.hidden = !shown
    if (at === id) return
    at = id
    for (const b of keys) b.dataset.room === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')
  }
}

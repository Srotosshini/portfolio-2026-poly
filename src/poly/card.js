// The paper card over the scene, the live site's own (styled in site.css): a
// page slides in from the right, and the tape button or Escape puts it away.
// Only the browser uses this; scenes get it handed to them (built.open), so the
// light baker never loads it.
import files from 'virtual:public-files'
import { renderProject } from '../lib/pages.js'
import { site } from '../data/projects.js'

const base = import.meta.env.BASE_URL
const card = Object.assign(document.createElement('article'), { id: 'card', hidden: true })
const back = Object.assign(document.createElement('button'), { id: 'back', type: 'button', className: 'tape-button hand', hidden: true })
back.textContent = site.ui?.toRoom ?? 'back to the box'
document.body.append(back, card)
let opener = null, timer = 0

function show(html) {
  if (card.hidden) opener = document.activeElement
  clearTimeout(timer)
  card.innerHTML = `<div class="card-paper">${html}</div>`
  card.hidden = back.hidden = false
  void card.offsetWidth // so the slide-in runs
  card.classList.add('is-in')
  timer = setTimeout(() => card.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true }), 430)
}

export function close() {
  if (card.hidden) return
  card.classList.remove('is-in')
  back.hidden = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    card.hidden = true
    card.innerHTML = ''
  }, 340)
  opener?.focus?.({ preventScroll: true })
}
back.addEventListener('click', close)
addEventListener('keydown', (e) => e.key === 'Escape' && close())

// a project, or anything shaped like one (a title, and whatever else it has)
export const project = (p) => show(renderProject(p, { files, base }))

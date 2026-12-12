// The paper card over the scene, the live site's own (styled in site.css): a
// page slides in from the right, and the tape button or Escape puts it away.
// Only the browser uses this; scenes get it handed to them (built.open), so the
// light baker never loads it.
import files from 'virtual:public-files'
import { photoList, renderPhoto, renderProject } from '../lib/pages.js'
import { site } from '../data/projects.js'
import { words as market } from '../data/design.js'

export const base = import.meta.env.BASE_URL
// the photos for the reel room: what is in public/photos, or stand-ins
export const photos = photoList(files)

const card = Object.assign(document.createElement('article'), { id: 'card', hidden: true })
const back = Object.assign(document.createElement('button'), { id: 'back', type: 'button', className: 'tape-button hand', hidden: true })
back.textContent = site.ui?.toRoom ?? 'back to the box'
document.body.append(back, card)
let opener = null, timer = 0
// what the page that is open wants told: when it is put away (onClose), and
// when its previous / next links or the arrow keys turn it (turn(-1 or 1))
let wants = {}

function show(html, o = {}) {
  if (card.hidden) opener = document.activeElement
  wants = o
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
  const done = wants.onClose
  wants = {}
  done?.()
}
export const isOpen = () => !card.hidden

back.addEventListener('click', close)
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return close()
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (dir && !card.hidden && wants.turn) {
    e.preventDefault()
    wants.turn(dir)
  }
})
// the page's own previous / next links (addresses the live site has, this page not)
card.addEventListener('click', (e) => {
  const a = e.target.closest('a[rel="prev"], a[rel="next"]')
  if (!a || !wants.turn) return
  e.preventDefault()
  wants.turn(a.rel === 'next' ? 1 : -1)
})

// a project, or anything shaped like one (a title, and whatever else it has)
export const project = (p) => show(renderProject(p, { files, base }))
// one photo of the reel: `o` as for show()
export const photo = (p, o) => show(renderPhoto(p, { list: photos, base }), o)
// one stall of the Christmas market: `o` as for show()
export const stall = (s, o) => show(renderStall(s), o)

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const todo = (t) => typeof t === 'string' && t.startsWith('TODO')
const say = (t) => (!t || (todo(t) && !site.placeholders) ? '' : esc(t))
function picture(file, alt = '') {
  if (file && files.includes(file)) return `<img src="${base}${esc(file)}" alt="${esc(todo(alt) ? '' : alt)}" loading="lazy" decoding="async">`
  return site.placeholders && file ? `<p class="todo slot">${esc(alt || 'a picture')} <code>public/${esc(file)}</code></p>` : ''
}
function renderStall(s) {
  const out = [`<h2 class="hand title" id="title-${esc(s.slug)}" tabindex="-1">${esc(s.title)}</h2>`]
  if (say(s.oneLiner)) out.push(`<p class="pitch">${say(s.oneLiner)}</p>`)
  if (s.module) out.push(`<p><b>${say(s.module.title)}</b> ${say(s.module.goal)}</p>`)
  const items = (s.items || []).map((it) => {
    const words = [say(it.title) && `<b>${say(it.title)}</b>`, say(it.note)].filter(Boolean).join(' ')
    const shots = (it.process || []).map((p) => picture(p.image, p.alt)).join('')
    return `<li>${picture(it.image, it.title)}${words ? `<p>${words}</p>` : ''}${shots}</li>`
  })
  if (items.length) out.push(`<ul class="shots">${items.join('')}</ul>`)
  const notes = (s.hotspots || []).map((h) => [say(h.title), say(h.note)]).filter(([a, b]) => a || b)
  if (notes.length) out.push(`<ol>${notes.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ol>`)
  const more = [...(s.pages || []), ...(s.wall || [])].map((p) => picture(p.image, p.alt)).filter(Boolean)
  if (more.length) out.push(`<div class="shots">${more.join('')}</div>`)
  const cs = s.caseStudy || {}
  const parts = [['problem', cs.problem], ['made', cs.made], ['how', cs.how], ['learned', cs.learned]].filter(([, t]) => say(t))
  if (parts.length) out.push(`<h3 class="hand">${esc(market.caseStudy)}</h3><dl class="facts">${parts.map(([k, t]) => `<div><dt>${esc(market[k])}</dt><dd>${say(t)}</dd></div>`).join('')}</dl>`)
  return out.join('\n')
}

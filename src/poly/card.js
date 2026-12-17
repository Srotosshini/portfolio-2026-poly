// The paper card over the scene, the live site's own (styled in site.css): a
// page slides in from the right, and the tape button or Escape puts it away.
// Only the browser uses this; scenes get it handed to them (built.open), so the
// light baker never loads it.
import files from 'virtual:public-files'
import { photoList, renderAbout, renderPhoto, renderProject } from '../lib/pages.js'
import { about as me, site } from '../data/projects.js'
import { words as market } from '../data/design.js'
import { words as cards } from '../data/sketches.js'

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

// one of her sketches, a card out of a pack: `o` as for show(), and whether it
// is the first or last of its pack, or the chase card
export const sketch = (s, o) => show(renderSketch(s, o), o)

// a city off the pinboard, and the rest of what the About room opens: 'me' (the
// bio, CV, contact), 'school', 'mail', 'card' (LinkedIn) or 'music'
export const place = (p, o) => {
  show(renderPlace(p), o)
  // (says which of the photos is in view, as she is scrolled through)
  const shots = [...card.querySelectorAll('.shots figure')]
  if (shots.length < 2 || !o?.onPhoto) return
  const middle = () => {
    if (wants !== o) return card.removeEventListener('scroll', middle, true)
    const box = card.getBoundingClientRect(), y = box.top + box.height * 0.45
    const far = shots.map((f) => { const r = f.getBoundingClientRect(); return Math.max(r.top - y, y - r.bottom, 0) })
    o.onPhoto(far.indexOf(Math.min(...far)))
  }
  card.addEventListener('scroll', middle, true)
}
export const about = (which, o) => show((pages[which] ?? pages.me)(), o)

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const todo = (t) => typeof t === 'string' && t.startsWith('TODO')
const say = (t) => (!t || (todo(t) && !site.placeholders) ? '' : esc(t))
function picture(file, alt = '') {
  if (file && files.includes(file)) return `<img src="${base}${esc(file)}" alt="${esc(todo(alt) ? '' : alt)}" loading="lazy" decoding="async">`
  return site.placeholders && file ? `<p class="todo slot">${esc(alt || 'a picture')} <code>public/${esc(file)}</code></p>` : ''
}
function renderSketch(s, { first, last, chase } = {}) {
  const L = site.labels
  const out = [`<h2 class="hand title" id="title-${esc(s.slug)}" tabindex="-1">${esc(s.title)}</h2>`]
  out.push(`<p class="sketch-date">${esc(s.date)}${chase ? ` · ${esc(cards.chase)}` : ''}</p>`)
  if (say(s.oneLiner)) out.push(`<p class="pitch">${say(s.oneLiner)}</p>`)
  if (files.includes(s.video)) out.push(`<video class="sketch-loop" src="${base}${esc(s.video)}" ${files.includes(s.poster) ? `poster="${base}${esc(s.poster)}"` : ''} controls muted loop playsinline preload="metadata"></video>`)
  else out.push(picture(s.poster, s.title))
  const facts = [[cards.vibe, say(s.vibe)], [cards.uses, s.uses.map((u) => esc(cards.names[u] ?? u)).join(', ')], [cards.learned, say(s.learned)]].filter(([, t]) => t)
  if (facts.length) out.push(`<dl class="facts">${facts.map(([k, t]) => `<div><dt>${esc(k)}</dt><dd>${t}</dd></div>`).join('')}</dl>`)
  for (const p of s.process) out.push(picture(p.src, p.alt))
  const needs = s.uses.map((u) => cards.needs[u]).find(Boolean)
  if (s.editorUrl) out.push(`<p><a class="button hand" href="${esc(s.editorUrl)}" target="_blank" rel="noopener">${esc(cards.tryIt)}</a>${needs ? ` <span class="note">${esc(needs)}</span>` : ''}</p>`)
  const turn = [!first && `<a class="button hand" rel="prev" href="#">${esc(L.previous)}</a>`, !last && `<a class="button hand" rel="next" href="#">${esc(L.next)}</a>`].filter(Boolean)
  if (turn.length) out.push(`<p class="turn">${turn.join(' ')}</p>`)
  return out.join('\n')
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

function renderPlace(p) {
  const photos = files.filter((f) => f.startsWith(`about/places/${p.slug}/`) && /\.(jpe?g|png|webp|avif)$/i.test(f)).sort()
  const L = site.labels
  return [
    heading(p.slug, p.city),
    `<p class="sketch-date">${[p.country, p.date].filter(Boolean).map(esc).join(' · ')}</p>`,
    !p.shots && say(p.caption) && `<p class="pitch">${say(p.caption)}</p>`,
    photos.length
      ? `<div class="shots">${photos.map((f, i) => `<figure>${picture(f, `${p.city}: ${p.shots?.[i] ?? `photo ${i + 1} of ${photos.length}`}`)}${p.shots?.[i] ? `<figcaption class="hand">${esc(p.shots[i])}</figcaption>` : ''}</figure>`).join('')}</div>`
      : `<p class="note">${esc(w.noPhotos.replace('{city}', p.city))}</p>`,
    `<p class="turn"><a class="button hand" rel="prev" href="#">${esc(L.previous)}</a> <a class="button hand" rel="next" href="#">${esc(L.next)}</a></p>`,
  ].filter(Boolean).join('\n')
}

const w = me.words
const link = (label) => me.contact.find((c) => c.label === label)
const heading = (id, text) => `<h2 class="hand title" id="title-${esc(id)}" tabindex="-1">${esc(text)}</h2>`
const pages = {
  me: () => renderAbout({ files, base }),
  school: () => `${heading('school', w.schoolTitle)}<dl class="facts">${me.education.map((e) => `<div><dt>${esc(e.school)}</dt><dd>${[e.what, e.when].filter((t) => !todo(t)).map(say).join(' · ')}</dd></div>`).join('')}</dl>`,
  mail: () => `${heading('mail', w.mailTitle)}<p class="pitch">${esc(link('Email').value)}</p><p><button type="button" class="button hand" data-copy="${esc(link('Email').value)}">${esc(w.copy)}</button> <a class="button hand" href="${esc(link('Email').href)}">${esc(w.sendMail)}</a></p>`,
  card: () => `${heading('card', w.cardTitle)}<p class="pitch">${esc(link('LinkedIn').value)}</p><p><a class="button hand" href="${esc(link('LinkedIn').href)}" target="_blank" rel="noopener">${esc(w.openCard)}</a></p>`,
  music: () => heading('music', w.musicTitle) + me.music.map((m) => `<h3 class="hand">${esc(m.label)}</h3>${files.includes(m.video) ? `<video class="sketch-loop" src="${base}${esc(m.video)}" controls playsinline preload="metadata" aria-label="${esc(m.label)}"></video>` : `<p class="note">${esc(w.soon)}</p>`}`).join(''),
}
card.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]')
  if (!b) return
  try {
    await navigator.clipboard.writeText(b.dataset.copy)
    b.textContent = w.copied
  } catch {
    // (not allowed here: select it instead, to be copied by hand)
    const p = card.querySelector('.pitch')
    if (p) getSelection().selectAllChildren(p)
  }
})

// the CV: straight down, if it is there
export function cv() {
  if (!files.includes(me.cv)) return toast(w.noCv)
  Object.assign(document.createElement('a'), { href: base + me.cv, download: `${site.name}-CV.pdf` }).click()
}

// a few words at the bottom for a moment
const note = Object.assign(document.createElement('p'), { id: 'say', className: 'about-toast hand', hidden: true })
note.setAttribute('role', 'status')
document.body.append(note)
let noteTimer = 0
export function toast(text) {
  note.textContent = text
  note.hidden = false
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => (note.hidden = true), 2600)
}

// and the links in plain words, along the bottom of the About room
const strip = Object.assign(document.createElement('nav'), { id: 'room-links', className: 'about-links hand', hidden: true })
strip.setAttribute('aria-label', 'links')
strip.innerHTML = [
  ...me.contact.filter((c) => c.href && !todo(c.value)).map((c) => `<a href="${esc(c.href)}"${c.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(c.label.toLowerCase())}</a>`),
  ...(files.includes(me.cv) ? [`<a href="${base}${esc(me.cv)}" download="${esc(site.name)}-CV.pdf">cv</a>`] : []),
].join('<span aria-hidden="true"> · </span>')
document.body.append(strip)
export const links = (on) => {
  if (strip.hidden === !!on) strip.hidden = !on
}

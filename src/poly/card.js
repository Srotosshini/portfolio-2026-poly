// The paper card over the scene, the live site's own (styled in site.css): a
// page slides in from the right, and the tape button or Escape puts it away.
// Only the browser uses this; scenes get it handed to them (built.open), so the
// light baker never loads it.
import files from 'virtual:public-files'
import { photoList, renderAbout, renderEntry, renderPhoto, renderProject } from '../lib/pages.js'
import { about as me, site } from '../data/projects.js'
import { words as market } from '../data/design.js'
import { words as cards } from '../data/sketches.js'
import { trips } from './trips.js'
import { icons } from './icons.js'
import { sfx } from './sound.js'
export { loop } from './loops.js'

export const base = import.meta.env.BASE_URL
// the photos for the reel room: what is in public/photos, or stand-ins
export const photos = photoList(files)

const card = Object.assign(document.createElement('article'), { id: 'card', hidden: true })
const back = Object.assign(document.createElement('button'), { id: 'back', type: 'button', className: 'way-back hand', hidden: true })
back.textContent = site.ui?.toRoom ?? 'back to the box'
document.body.append(back, card)
let opener = null, timer = 0
// what the page that is open wants told: when it is put away (onClose), and
// when its previous / next links or the arrow keys turn it (turn(-1 or 1))
let wants = {}

function show(html, o = {}) {
  if (card.hidden) (opener = document.activeElement), sfx.paper(1)
  wants = o
  clearTimeout(timer)
  delete document.body.dataset.paused
  card.className = o.kind ?? ''
  card.innerHTML = `<div class="card-paper">${html}</div><button type="button" class="round" data-close aria-label="${esc(site.ui?.close ?? 'close')}">${icons.close}</button>`
  card.hidden = back.hidden = false
  document.body.classList.add('has-card')
  void card.offsetWidth // so the slide-in runs
  card.classList.add('is-in')
  timer = setTimeout(() => card.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true }), 430)
}

export function close() {
  if (card.hidden) return
  card.classList.remove('is-in')
  document.body.classList.remove('has-card')
  delete document.body.dataset.paused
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
  if (e.target.closest('[data-close]')) return close()
  const a = e.target.closest('a[rel="prev"], a[rel="next"]')
  if (!a || !wants.turn) return
  e.preventDefault()
  wants.turn(a.rel === 'next' ? 1 : -1)
})

// a project, or anything shaped like one (a title, and whatever else it has)
export const project = (p) => show(renderProject(p, { files, base, loop: gif }))
// one photo of the reel: `o` as for show()
export const photo = (p, o) => show(renderPhoto(p, { list: photos, base }), o)
// one entry of the library: an exhibition, a talk, a publication or a work (a
// work's photo is left off: it is up big in its frame already). `o` as for show()
export const entry = (e, o) => show(renderEntry(e, { files, base, picture: false }), o)
// one stall of the Christmas market: `o` as for show()
export const stall = (s, o) => show(renderStall(s), o)

// one of her sketches, a card out of a pack: `o` as for show(), and whether it
// is the first or last of its pack, or the chase card
export const sketch = (s, o) => show(renderSketch(s, o), o)

// a city off the pinboard, and the rest of what the About room opens: 'me' (the
// bio, CV, contact), 'school', 'mail', 'card' (LinkedIn) or 'music'
// (an album: one photo at a time, side by side, so a swipe turns them too. The
// arrow keys go through the photos, and then on to the next city)
export const place = (p, o = {}) => {
  let n = 0
  const mine = { ...o, kind: 'is-album', turn: (d) => (n + d >= 0 && n + d < photos.length ? go(n + d) : o.turn?.(d)) }
  const photos = photosOf(p)
  show(renderPlace(p, photos, o.names ?? []), mine)
  const roll = card.querySelector('.album-roll'), slides = [...roll.children]
  const [before, after] = card.querySelectorAll('.album-turn')
  const thumbs = [...card.querySelectorAll('.album-thumbs button')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const go = (i) => roll.scrollTo({ left: slides[i].offsetLeft - roll.offsetLeft, behavior: calm ? 'auto' : 'smooth' })
  const told = () => {
    if (before) (before.disabled = n === 0), (after.disabled = n === photos.length - 1)
    thumbs.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')))
    slides.forEach((f, i) => (f.inert = i !== n))
  }
  roll.addEventListener('scroll', () => {
    const i = Math.max(0, Math.min(slides.length - 1, Math.round(roll.scrollLeft / roll.clientWidth)))
    if (i === n) return
    n = i
    told()
    o.onPhoto?.(n)
  })
  before?.addEventListener('click', () => go(Math.max(0, n - 1)))
  after?.addEventListener('click', () => go(Math.min(slides.length - 1, n + 1)))
  thumbs.forEach((b, i) => b.addEventListener('click', () => go(i)))
  for (const b of card.querySelectorAll('[data-city]')) b.addEventListener('click', () => o.turn?.(Number(b.dataset.city)))
  card.querySelector('[data-lucky]')?.addEventListener('click', () => o.lucky?.())
  // (where the paper covers the polaroid, the 3D picture sits on the photo's corner: press it and they swap)
  for (const b of card.querySelectorAll('.album-toon')) {
    b.addEventListener('click', () => {
      const [big, small] = [b.closest('figure').querySelector('.album-photo'), b.querySelector('img')]
      ;[big.src, small.src] = [small.src, big.src]
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))
    })
  }
  const blank = card.querySelector('.album-photo[width]')
  if (blank?.getContext) o.draw?.(blank.getContext('2d'), blank.width)
  told()
}
export const about = (which, o) => show((pages[which] ?? pages.me)(), o)

// a clip that plays by itself, over and over, with one button to stop it
function gif(file, poster, label) {
  const shut = matchMedia('(prefers-reduced-motion: reduce)').matches
  return `<div class="gif${shut ? ' is-still' : ''}"><video src="${base}${esc(file)}"${files.includes(poster) ? ` poster="${base}${esc(poster)}"` : ''} aria-label="${esc(label)}" muted loop playsinline ${shut ? 'preload="none"' : 'autoplay'}></video><button type="button" class="round" data-still aria-label="${esc(shut ? site.labels.playClip : site.labels.stopClip)}">${icons.pause}${icons.play}</button></div>`
}
card.addEventListener('click', (e) => {
  const box = e.target.closest('.gif')
  if (!box) return
  const v = box.querySelector('video'), stop = !v.paused
  stop ? v.pause() : v.play().catch(() => {})
  box.classList.toggle('is-still', stop)
  // (the one on the card in your hand stops with it)
  stop ? (document.body.dataset.paused = 1) : delete document.body.dataset.paused
  box.querySelector('button').setAttribute('aria-label', stop ? site.labels.playClip : site.labels.stopClip)
})

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const todo = (t) => typeof t === 'string' && t.startsWith('TODO')
const bare = (t) => String(t ?? '').replace(/^TODO:\s*/, '')
const say = (t) => (!t || (todo(t) && !site.placeholders) ? '' : todo(t) ? `<span class="todo">${esc(bare(t))}</span>` : esc(t))
function picture(file, alt = '') {
  if (file && files.includes(file)) return `<img src="${base}${esc(file)}" alt="${esc(todo(alt) ? '' : alt)}" loading="lazy" decoding="async">`
  return site.placeholders && file ? `<p class="todo slot">${esc(bare(alt) || 'a picture')} <code>public/${esc(file)}</code></p>` : ''
}
function renderSketch(s, { first, last, chase } = {}) {
  const L = site.labels
  const out = [`<h2 class="hand title" id="title-${esc(s.slug)}" tabindex="-1">${esc(s.title)}</h2>`]
  out.push(`<p class="sketch-date">${esc(s.date)}${chase ? ` · ${esc(cards.chase)}` : ''}</p>`)
  if (say(s.oneLiner)) out.push(`<p class="pitch">${say(s.oneLiner)}</p>`)
  if (files.includes(s.video)) out.push(gif(s.video, s.poster, s.title))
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

const photosOf = (p) => files.filter((f) => f.startsWith(`about/places/${p.slug}/`) && /\.(jpe?g|png|webp|avif)$/i.test(f)).sort()
function renderPlace(p, photos, [before, after]) {
  const of = (i) => w.photoOf.replace('{n}', i + 1).replace('{all}', photos.length)
  const says = (i) => p.shots?.[i] ?? ''
  const many = photos.length > 1
  const slides = photos.map((f, i) => {
    const toon = i < (trips[p.slug] ?? 0) ? `<button type="button" class="album-toon" aria-pressed="false" aria-label="${esc(w.swap)}"><img src="${base}about/cards/${p.slug}-${i + 1}.webp" alt="" loading="lazy"></button>` : ''
    return `<figure><div class="album-print"><img class="album-photo" src="${base}${esc(f)}" alt="${esc(`${p.city}: ${says(i) || of(i)}`)}" ${i ? 'loading="lazy" ' : ''}decoding="async">${toon}</div>${says(i) ? `<figcaption class="hand">${esc(says(i))}</figcaption>` : ''}</figure>`
  })
  if (!photos.length) slides.push(`<figure><div class="album-print"><canvas class="album-photo" width="600" height="600" role="img" aria-label="${esc(p.caption)}"></canvas></div><figcaption class="hand">${say(p.caption)}<small>${esc(w.noPhotos.replace('{city}', p.city))}</small></figcaption></figure>`)
  return [
    `<header class="album-head">${heading(p.slug, p.city)}<p class="hand">${[p.country, p.date].filter(Boolean).map(esc).join(' · ')}</p></header>`,
    `<div class="album-stage"><div class="album-roll">${slides.join('')}</div>`,
    many ? `<button type="button" class="round album-turn" aria-label="${esc(w.earlier)}">${icons.left}</button><button type="button" class="round album-turn" aria-label="${esc(w.later)}">${icons.right}</button>` : '',
    '</div>',
    many ? `<div class="album-thumbs">${photos.map((f, i) => `<button type="button" aria-label="${esc(of(i))}"><img src="${base}${esc(f)}" alt=""></button>`).join('')}</div>` : '',
    `<nav class="album-cities hand"><button type="button" class="chunky" data-city="-1" aria-label="${esc(`${w.cityBefore}: ${before}`)}">${icons.left}<span>${esc(before)}</span></button>`,
    `<button type="button" class="chunky is-fun" data-lucky aria-label="${esc(w.lucky)}" title="${esc(w.lucky)}">${icons.dice}</button>`,
    `<button type="button" class="chunky" data-city="1" aria-label="${esc(`${w.cityNext}: ${after}`)}"><span>${esc(after)}</span>${icons.right}</button></nav>`,
  ].join('')
}

// what can be picked while the board is close: every polaroid again in a row
// (on an upright screen, where those on the board are small), and any one at all
const trayBox = Object.assign(document.createElement('div'), { id: 'tray', className: 'hand', hidden: true })
document.body.append(trayBox)
export function tray(on, o) {
  if (trayBox.hidden === !on) return
  trayBox.hidden = !on
  if (!on || trayBox.childElementCount) return
  const row = Object.assign(document.createElement('div'), { className: 'tray-row' })
  o.list.forEach((c, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', innerHTML: `<canvas width="160" height="160" aria-hidden="true"></canvas><span>${esc(c.city)}</span>` })
    o.draw(b.firstChild.getContext('2d'), 160, c)
    b.addEventListener('click', () => o.pick(i))
    row.append(b)
  })
  const any = Object.assign(document.createElement('button'), { type: 'button', className: 'chunky is-fun', innerHTML: `${icons.dice}<span>${esc(w.lucky)}</span>` })
  any.addEventListener('click', o.lucky)
  const hint = Object.assign(document.createElement('p'), { className: 'tray-hint', textContent: w.pickOne })
  trayBox.append(hint, row, any)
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

// and the links, in the top corner of every box
const strip = Object.assign(document.createElement('nav'), { id: 'room-links', className: 'hand' })
strip.setAttribute('aria-label', 'links')
strip.innerHTML = me.contact
  .filter((c) => c.href && !todo(c.value))
  .map((c) => `<a href="${esc(c.href)}"${c.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} aria-label="${esc(c.label)}">${icons[c.label] ?? ''}<span>${esc(c.label.toLowerCase())}</span></a>`)
  .join('')
document.body.append(strip)

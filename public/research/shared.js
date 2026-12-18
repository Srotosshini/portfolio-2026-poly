// What the research pages share: things rise in as they come into view, and
// anything with data-grow (a bar) grows to its --w when it does.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export function rise() {
  const show = (el) => {
    el.classList.add('in')
    el.querySelectorAll('[data-grow]').forEach((b) => (b.style.transform = `scaleX(${b.dataset.grow})`))
  }
  const all = document.querySelectorAll('.rise')
  if (calm || !('IntersectionObserver' in window)) return all.forEach(show)
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (show(e.target), io.unobserve(e.target))), { threshold: 0.12 })
  all.forEach((el) => io.observe(el))
}

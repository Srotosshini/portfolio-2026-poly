// The low-poly try-out (poly.html). Everything moves; ?only=girl shows one thing
// by itself, for modelling.
import(new URLSearchParams(location.search).has('only') ? './studio.js' : './live.js').then(() => sessionStorage.removeItem('poly-tries'), again)

// A piece of the page may not be there for a moment, just after the site is
// updated. Then the page loads itself again, up to three times.
function again(error) {
  const n = Number(sessionStorage.getItem('poly-tries') ?? 0)
  if (/import|module/i.test(error.message) && n < 3) {
    sessionStorage.setItem('poly-tries', n + 1)
    setTimeout(() => location.reload(), 1500 * (n + 1))
  }
  throw error
}

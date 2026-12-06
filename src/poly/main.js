// The low-poly try-out (poly.html). Everything moves; ?only=girl shows one thing
// by itself, for modelling.
import(new URLSearchParams(location.search).has('only') ? './studio.js' : './live.js')

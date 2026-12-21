// The little drawings on the buttons: one thick line, like a sticker.
const svg = (inside, box = 24) => `<svg viewBox="0 0 ${box} ${box}" width="1em" height="1em" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${inside}</svg>`
export const icons = {
  photography: svg('<path d="M3 8.5h4L8.8 5.6h6.4L17 8.5h4v10.9H3z"/><circle cx="12" cy="13.6" r="3.4"/>'),
  'creative-coding': svg('<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.3 5.5l-2.6 13"/>'),
  games: svg('<path d="M7.5 7.5h9a4.5 4.5 0 0 1 4.4 3.7l.8 4.6a2.5 2.5 0 0 1-4.4 1.9L15.6 15.5H8.4l-1.7 2.2a2.5 2.5 0 0 1-4.4-1.9l.8-4.6A4.5 4.5 0 0 1 7.5 7.5z"/><path d="M8.3 10v3M6.8 11.5h3M15.2 11.5h.01M17.4 11.5h.01"/>'),
  about: svg('<circle cx="12" cy="12" r="8.8"/><path d="M8.3 14.2c1 1.6 2.2 2.3 3.7 2.3s2.7-.7 3.7-2.3M9 9.6v.6M15 9.6v.6"/>'),
  design: svg('<path d="m4 20 1.2-4.7L16 4.5a2.3 2.3 0 0 1 3.3 0l.2.2a2.3 2.3 0 0 1 0 3.3L8.7 18.8z"/><path d="m14 6.5 3.5 3.5"/>'),
  research: svg('<path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.5.2 8.5 1.8 2-1.6 5-2.1 8.5-1.8V4.8C17 4.5 14 5 12 6.5zM12 6.5V20"/>'),
  left: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
  right: svg('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
  close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  pause: svg('<path d="M8.5 6v12M15.5 6v12"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4.2"/><path d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.2 1.2M17.2 17.2l1.2 1.2M18.4 5.6l-1.2 1.2M6.8 17.2l-1.2 1.2"/>'),
  moon: svg('<path d="M19.6 14.6A8.2 8.2 0 0 1 9.4 4.4a8.2 8.2 0 1 0 10.2 10.2z"/>'),
  sound: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.4a7.6 7.6 0 0 1 0 11.2"/>'),
  quiet: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m15.8 9.6 4.8 4.8M20.6 9.6l-4.8 4.8"/>'),
  dice: svg('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.7 8.7h.01M15.3 15.3h.01M15.3 8.7h.01M8.7 15.3h.01M12 12h.01"/>'),
  Email: svg('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>'),
  GitHub: '<svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
  LinkedIn: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 11v5.5M8 7.7h.01M12 16.5V11M12 13.5c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6v3"/>'),
}

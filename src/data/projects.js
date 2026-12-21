// Everything a visitor reads lives in this one file.
//
// Anything that starts with "TODO:" is a placeholder waiting for your own
// words. It shows up on the site in grey pencil so it is easy to spot, and the
// build prints how many are left. Replace the whole string, including "TODO:".
//
// Files (clips, process shots, the CV) are looked for in /public at the paths
// written here. If a file is not there yet, the site shows a note with the
// path it expects instead of breaking.

export const site = {
  name: 'Srotosshini',
  description: 'TODO: one sentence about you, for search results and link previews',
  intro: 'TODO: one or two sentences that open the list view, in your own voice',

  // true: show pencil placeholders and "file goes here" notes.
  // false: hide anything unfinished (flip this before sending the link out).
  placeholders: true,

  // A sticky note on the wall by the shelf, and at the top of the list view.
  // A visitor can peel it off; it stays off for them until these words change.
  // To take it down for everyone, write `note: null`.
  note: {
    hello: 'hello!',
    text: "this site isn't fully developed or updated yet because it's finals season. please check back in 2 weeks~",
    sign: 'srotosshini',
    label: 'a note from Srotosshini', // what a screen reader calls it
    peel: 'peel this note off', // the little × in its corner
  },

  // Small pieces of interface text. Rewrite any of them.
  ui: {
    list: 'list of all work',
    toShelf: 'back to the shelf',
    toRoom: 'back to the box',
    close: 'close',
    // the dock along the bottom: every box by a short name
    dock: { photography: 'photos', 'creative-coding': 'code', games: 'games', about: 'about', design: 'design', research: 'library' },
    rooms: 'the boxes on the shelf',
    unbuilt: 'still cutting this one out',
    seeInBox: 'see it in its box',
    stopMotion: 'hold still',
    startMotion: 'let it move',
    soundIsOn: 'sound on',
    soundIsOff: 'sound off',
    claw: 'claw machine',
    tickets: 'tickets', // on the arcade's ticket counter
    funPass: 'fun pass',
    ticketCounter: 'ticket counter',
    windBack: 'wind the film back',
    windOn: 'wind the film on',
    noscript: 'The shelf needs JavaScript. Everything is also in the',
  },

  // Headings used on every project page.
  labels: {
    credit: 'Project by',
    role: 'Role',
    tools: 'Tools',
    process: 'Process',
    learned: 'What I learned',
    play: 'Play it',
    stopClip: 'Pause the clip',
    playClip: 'Play the clip',
    clipSlot: 'clip goes here',
    cv: 'CV (PDF)',
    contact: 'Contact',
    photo: 'Photograph',
    photoSlot: 'photo goes here',
    fullSize: 'see it full size',
    previous: 'previous',
    next: 'next',
  },
}

// The six boxes on the shelf, in keyboard order. `built: false` shows the
// "still cutting this one out" tape and keeps the box closed.
export const boxes = [
  { id: 'games', label: 'Games', built: true },
  { id: 'photography', label: 'Photography', built: true },
  { id: 'creative-coding', label: 'Creative coding', built: true },
  { id: 'design', label: 'Design', built: true },
  { id: 'research', label: 'Art and research', built: true },
  { id: 'about', label: 'About', built: true },
]

// One entry per project. Arcade cabinets appear left to right in this order.
//   kind: 'cabinet'  a cereal-box cabinet with a screen
//         'cutout'   a quiet standing cutout, no cabinet
//   clip:  20 to 40 seconds of gameplay, landscape (mp4)
//   build: web address of a playable build; if set, it runs in the cabinet
//          screen instead of the clip
//   play:  web address of a game to open in its own tab, when it is too slow to
//          start for the cabinet screen; playNote is what to say beside it
//   coin:  where the coin slot is on the cabinet drawing, as fractions of its
//          width (from the left) and height (from the bottom)
export const projects = [
  {
    id: 'snikisnak',
    box: 'games',
    kind: 'cabinet',
    title: 'SnikiSnak',
    pitch: 'TODO: one-line pitch for SnikiSnak',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/snikisnak.mp4',
    poster: 'clips/snikisnak.jpg',
    build: '',
    play: 'https://snikisnak.onrender.com/',
    playNote: '3 players, 1 cat. The game naps too, so give it up to a minute to wake up.',
    coin: { x: 0.5, y: 0.18 },
    // from the final presentation (CGDD, Fall 2026), then screenshots from the build
    process: [
      { src: 'process/snikisnak-01-ideas.jpg', caption: 'It took five bad ideas to find this one.', alt: 'Slide: five game ideas that were turned down, and the first sketch of SnikiSnak, Nov 10.' },
      { src: 'process/snikisnak-02-story.jpg', caption: 'The Queen is peckish.', alt: 'Slide: Queen Corvina, the crow who sends three tiny smugglers down the drainpipe into a sleeping house, with a reference photo and sketches.' },
      { src: 'process/snikisnak-03-why-a-story.jpg', caption: 'The story ended up writing half the rules.', alt: 'Slide: the shopping list became the levels, a jar instead of a death, a cat with moods, and a croissant to chase.' },
      { src: 'process/snikisnak-04-guard.jpg', caption: 'Sir Crumbs hears everything.', alt: 'Slide: the cat goes from asleep to patrol, investigate, chase and pounce, and how many tiles each noise carries.' },
      { src: 'process/snikisnak-05-playtest-look.jpg', caption: 'Playtest 1: from above, the house never felt giant. Redone in third person.', alt: 'Slide: the top-down view from Nov 24 next to the third-person view from Dec 1.' },
      { src: 'process/snikisnak-06-playtest-kiwi.jpg', caption: 'Playtest 2: "Super hard to understand and not helpful." Kiwi, redesigned.', alt: 'Slide: Kiwi before, matching rugs, and after, invisible when still and hiding friends in a circle.' },
      { src: 'process/snikisnak-07-playtest-hud.jpg', caption: 'Playtest 3: "Needs better HUD." Fixed.', alt: 'Slide: the old screen next to the new one, with a job card, a pink marker and a spotting meter.' },
      { src: 'process/snikisnak-08-rethinks.jpg', caption: 'Smaller rethinks, same rule: nobody does it alone.', alt: 'Slide: changes to levels 2 and 3, eight levels cut to seven, a shorter cutscene, and the cat redrawn.' },
      { src: 'process/snikisnak-09-plans-vs-reality.jpg', caption: 'What I planned, and what actually shipped.', alt: 'Slide: a list of planned features next to what shipped instead.' },
      { src: 'process/snikisnak-10-under-the-hood.jpg', caption: 'Built from scratch, for the browser.', alt: 'Slide: three laptops joined to one game server, and the numbers: 22k lines of JS, 256 automated AI tests, 0 sound files, 7 levels drawn as text maps, 58 commits.' },
      { src: 'process/snikisnak-11-four-weeks.jpg', caption: 'Four weeks, one very long receipt.', alt: 'Slide: a receipt-style timeline from the first playable on Nov 23 to the presentation on Dec 8.' },
      { src: 'process/snikisnak-12-first-third-person.jpg', caption: 'The first try at a third-person camera.', alt: 'Kiwi the chameleon on a wooden floor by a brick wall, seen from behind.' },
      { src: 'process/snikisnak-13-cat-sheet.jpg', caption: 'Sir Crumbs "was a sausage", so the cat got redrawn.', alt: 'A sheet of nine poses of the new orange cat.' },
      { src: 'process/snikisnak-14-crew.jpg', caption: 'The crew: Kiwi, Mochi and Pip.', alt: 'A chameleon, a hamster and a raccoon standing side by side on a rug.' },
      { src: 'process/snikisnak-15-jar-rescue.jpg', caption: 'Caught? Two friends free you from the jar.', alt: 'Kiwi trapped in a glass jar while Mochi and Pip stand on either side.' },
      { src: 'process/snikisnak-16-queen-cutscene.jpg', caption: 'Queen Corvina in an early cutscene.', alt: 'A crow in a crown on a red chimney, on a rooftop at night.' },
      { src: 'process/snikisnak-17-ring-the-bell.jpg', caption: 'Level 3: Mochi rings the counter bell...', alt: 'Mochi on a bakery counter next to a bell, with the cat on patrol.' },
      { src: 'process/snikisnak-18-cat-comes.jpg', caption: '...and the cat comes to where she is standing.', alt: 'The cat, now chasing, has come to the counter where Mochi rang the bell.' },
      { src: 'process/snikisnak-19-start-screen.jpg', caption: "The start screen. Rule one: don't wake the cat.", alt: 'The start screen: the three smugglers on a sleeping orange cat, with join, host and settings signs.' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'patchwork',
    box: 'games',
    kind: 'cabinet',
    title: 'PATCHWORK',
    pitch: 'TODO: one-line pitch for PATCHWORK',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/patchwork.mp4',
    poster: 'clips/patchwork.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/patchwork-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/patchwork-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/patchwork-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'duckie',
    box: 'games',
    kind: 'cabinet',
    title: 'Duckie Goes Home',
    pitch: 'TODO: one-line pitch for Duckie Goes Home',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/duckie.mp4',
    poster: 'clips/duckie.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/duckie-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/duckie-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/duckie-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'park',
    box: 'games',
    kind: 'cabinet',
    title: 'A Day at the Park',
    pitch: 'TODO: one-line pitch for A Day at the Park',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/park.mp4',
    poster: 'clips/park.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/park-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/park-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/park-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'jam',
    box: 'games',
    kind: 'cabinet',
    title: 'Game jam entry',
    pitch: 'TODO: one-line pitch for the game jam entry (and swap the title above for its name)',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/jam.mp4',
    poster: 'clips/jam.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/jam-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/jam-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/jam-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    // Runs live inside its cabinet screen, straight from its own site.
    // (A pitch was suggested for it: "You are a laser pointer leading a crowd
    // of kittens to safety before a storm." Use it, or write your own.)
    id: 'red-dot-rescue',
    box: 'games',
    kind: 'cabinet',
    title: 'Red Dot Rescue',
    pitch: 'TODO: one-line pitch for Red Dot Rescue',
    role: 'TODO: what you did on it',
    tools: ['Three.js', 'JavaScript', 'Vite', 'Web Audio API'],
    clip: 'clips/red-dot-rescue.mp4',
    poster: 'clips/red-dot-rescue.jpg',
    build: 'https://srotosshini.github.io/red-dot-rescue/',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/red-dot-rescue-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/red-dot-rescue-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/red-dot-rescue-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Srotosshini/red-dot-rescue' }],
  },
  {
    // Not a cabinet: this project belongs to your supervisor, so it gets a
    // quiet cutout and the credit line comes first.
    id: 'spatial-equity',
    box: 'games',
    kind: 'cutout',
    title: 'Spatial Equity: A Room for Many',
    credit: 'TODO: your supervisor’s name (this is their project)',
    pitch: 'TODO: one line on what the project is',
    role: 'Unity development, shaders, documentation',
    tools: ['Unity'],
    clip: 'clips/spatial-equity.mp4',
    poster: 'clips/spatial-equity.jpg',
    build: '',
    process: [
      { src: 'process/spatial-equity-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/spatial-equity-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/spatial-equity-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
]

// The plush toys in the claw machine on the games box: which character each
// one is and which game it comes from (while the claw holds it up, the
// machine's little screen plays that game's clip and shows its title).
// A drawing of her own goes in drawings/plush-<id>.png.
// Mini game collections: the game cases on the spinning rack in the games box.
// TODO: give each its real name and colours, and add or remove as many as you
// like (the rack fills its shelves by repeating them, like copies in a shop).
// Pressing the rack opens a collection's page, made like a project's: it can
// have a pitch, tools, a clip, a build to play, process pictures and links too.
//   look: [cover, lettering]
export const minis = [
  { id: 'minis-1', title: 'Mini games vol. 1', look: ['#ff7aa8', '#2b2f6b'], pitch: 'TODO: what is in this collection' },
  { id: 'minis-2', title: 'Mini games vol. 2', look: ['#3fd1c1', '#1d2a4a'], pitch: 'TODO: what is in this collection' },
  { id: 'minis-3', title: 'Mini games vol. 3', look: ['#ffd24a', '#3a2a5a'], pitch: 'TODO: what is in this collection' },
  { id: 'minis-4', title: 'Mini games vol. 4', look: ['#8b97e8', '#fff3e2'], pitch: 'TODO: what is in this collection' },
]

export const plushies = [
  { id: 'raccoon', game: 'snikisnak' },
  { id: 'chameleon', game: 'snikisnak' },
  { id: 'hamster', game: 'snikisnak' },
  { id: 'blob', game: 'patchwork' },
  { id: 'duck', game: 'duckie' },
  { id: 'kitten', game: 'red-dot-rescue' },
]

// Photography. There is no list to keep: every image in public/photos/ goes
// onto the reel, in file-name order (01.jpg, 02.jpg, …). If a smaller copy
// with the same name is in public/photos/thumbs/, the reel uses that and only
// loads the big one when it is projected.
//
// Words are optional. Add an entry under the file's name (without .jpg) to
// give a photo a caption, and `alt` to describe it for people who cannot see it.
export const photos = {
  // '01': { caption: 'where and when, or whatever you want to say', alt: 'what is in the picture' },
}

export const about = {
  title: 'About',
  // Her bio: written in the open notebook on her desk, and in the list view.
  bio: [
    "hi, i'm srotosshini! i study interactive media at nyu abu dhabi, minoring in design & engineering, and i'm spending this semester at nyu shanghai. i make games, creative code and things you can touch: cosy co-op heists, p5.js sketches that listen to your voice, resin and jewelry. i'm from dhaka, i take photos everywhere i go, and i'm looking for a game industry internship for summer 2027.",
  ],
  cv: 'cv.pdf', // the folder on her desk downloads it: public/cv.pdf
  // Her links. On her desk: the laptop (GitHub), the business card holder
  // (LinkedIn), the envelope (email).
  contact: [
    { label: 'Email', value: 'mns9929@nyu.edu', href: 'mailto:mns9929@nyu.edu' },
    { label: 'GitHub', value: 'github.com/Srotosshini', href: 'https://github.com/Srotosshini' },
    { label: 'LinkedIn', value: 'linkedin.com/in/nahiyan-srotosshini', href: 'https://www.linkedin.com/in/nahiyan-srotosshini/' },
    { label: 'Itch.io', value: 'TODO: your itch.io page', href: '' },
  ],
  // Her schools: the felt pennants on the wall, and the report card they pull
  // down. `colours`: the pennant's felt, and its lettering.
  education: [
    { school: 'NYU Abu Dhabi', short: 'NYU Abu Dhabi', what: 'Interactive Media, minor in Design & Engineering', when: 'TODO: expected graduation year', colours: ['#57068c', '#ffffff'] },
    { school: 'NYU Shanghai (Qiantan)', short: 'NYU Shanghai', what: 'study away', when: 'fall 2026', colours: ['#6b2a9e', '#f4c95d'] },
  ],
  // what comes out of the violin case: her performances (muted unless the sound is on)
  music: [
    { label: 'piano', video: 'about/piano.mp4' },
    { label: 'violin', video: 'about/violin.mp4' },
  ],
  // her cat, asleep on the rug (a photo of it in public/about/cat.jpg, to draw it from)
  cat: { name: 'Pieni' },
  // What the things in the room are called (a screen reader says them), and the
  // few words on the pages they open.
  words: {
    rug: 'the rug: play with the red dot',
    board: 'the travel pinboard: look closer',
    cities: 'cities and counting',
    countries: 'countries',
    note: 'a note on the wall: poke around, everything does something',
    lantern: 'paper lantern',
    goo: 'a little goo from PATCHWORK',
    plant: 'a plant',
    school: 'school pennants: education',
    window: 'window: look out at another city',
    duck: 'a tiny duck',
    lamp: 'desk lamp: lights out, or back on',
    cv: 'folder: CV',
    laptop: 'laptop: GitHub (opens a new tab)',
    notebook: 'notebook: about me',
    mail: 'envelope: email me',
    card: 'card holder: LinkedIn',
    chair: 'a chair with cat ears',
    gamepad: 'a game controller',
    violin: 'violin: play it',
    camera: 'camera: take a photo',
    suitcase: 'suitcase: where I have been',
    girl: 'me: say hi',
    cat: '{name} the cat: give a little stroke',
    mailTitle: 'write to me!',
    copy: 'copy my email',
    copied: 'copied!',
    sendMail: 'send an email',
    cardTitle: 'LinkedIn',
    openCard: 'open LinkedIn',
    schoolTitle: 'Education',
    musicTitle: 'Music',
    soon: 'video coming soon',
    noPhotos: 'my photos from {city} are coming soon',
    lucky: 'surprise me',
    pickOne: 'pick a polaroid',
    earlier: 'photo before',
    later: 'next photo',
    photoOf: 'photo {n} of {all}',
    swap: 'swap the photo and the 3D me',
    cityBefore: 'city before',
    cityNext: 'next city',
    noCv: 'my CV is coming soon',
  },
  // the note taped to the wall the first time you come in
  hello: 'poke around, everything does something',
}

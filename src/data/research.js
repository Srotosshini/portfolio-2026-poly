// Art and research: the index. A little library in a shoebox.
//   exhibitions and talks  index cards in the card catalogue: open a drawer,
//                          pick a card
//   publications           books standing face out, each with a library pocket
//                          on its cover; the card in the pocket comes up
//   works                  framed on the wall, each with a typed museum label
// Click any of them and it comes up big, with its page beside it (and in the
// list view). Adding one is adding an entry; they appear in this order.
//
// slug     its address (#/research/<slug>); its files go in public/research/
// kind     'exhibition', 'talk', 'publication' or 'work'
// title    what it is called
// where    exhibition: the gallery and city; talk: the event; publication: the
//          journal, conference or book; work: where it has been shown (optional)
// when     a month and year, or just a year
// what     exhibition or talk: what you showed or did there
// authors  publication: everyone on it, in order (you included)
// medium   work: what it is made of ('ink and gouache on paper')
// size     work: how big it is ('30 × 40 cm')
// image    work: a photo of it, straight on and cropped to the edges of the
//          work (public/research/<slug>.jpg); it hangs in its frame
// frame    work: 'gold', 'black', 'oak' or 'white' (the drawn frame round it)
// pdf      publication: the paper itself (public/research/<slug>.pdf)
// cover    publication: a shorter title for its cover, if the real one is long (optional)
// blurb    a short paragraph in your own words
// images   photos: install shots, pages, details: [{ src, alt }]
// links    anywhere else it lives: [{ label, href }]

export const words = {
  kinds: { exhibition: 'Exhibition', talk: 'Talk', publication: 'Publication', work: 'Work' },
  // the headings in the list view
  headings: { exhibition: 'Exhibitions', talk: 'Talks', publication: 'Publications', work: 'Works' },
  // typed on the drawer labels of the card catalogue (the rest are A to Z)
  drawers: { exhibition: 'EXHIBITIONS', talk: 'TALKS' },
  facts: { where: 'Where', when: 'When', what: 'What I did', authors: 'Authors', medium: 'Medium', size: 'Size', shown: 'Shown at' },
  pdf: 'read it (PDF)',
  pdfSlot: 'the PDF goes here',
  imageSlot: 'a photo of it goes here',
  dateDue: 'DATE DUE', // printed on the library pockets
  quiet: 'quiet please', // the sign on the wall
}

const TODO = {
  blurb: 'TODO: a short paragraph about it, in your own words',
}

const shot = (slug, n, what) => ({ src: `research/${slug}-${n}.jpg`, alt: `TODO: describe ${what} ${n}` })

export const entries = [
  {
    slug: 'exhibition-1',
    kind: 'exhibition',
    title: 'TODO: the show’s title',
    where: 'TODO: the gallery, city',
    when: 'TODO: month year',
    what: 'TODO: what you showed',
    blurb: TODO.blurb,
    images: [shot('exhibition-1', 1, 'install shot'), shot('exhibition-1', 2, 'install shot')],
    links: [],
  },
  {
    slug: 'exhibition-2',
    kind: 'exhibition',
    title: 'TODO: the show’s title',
    where: 'TODO: the gallery, city',
    when: 'TODO: month year',
    what: 'TODO: what you showed',
    blurb: TODO.blurb,
    images: [shot('exhibition-2', 1, 'install shot')],
    links: [],
  },
  {
    slug: 'exhibition-3',
    kind: 'exhibition',
    title: 'TODO: the show’s title',
    where: 'TODO: the gallery, city',
    when: 'TODO: month year',
    what: 'TODO: what you showed',
    blurb: TODO.blurb,
    images: [shot('exhibition-3', 1, 'install shot')],
    links: [],
  },
  {
    slug: 'happypower-power-report',
    kind: 'publication',
    cover: 'Blooming Navigation', // (the shorter title typed on its cover)
    title: 'Blooming Navigation: Feasibility and Power-Response Report',
    where: 'Design Thinking, for HappyPower',
    when: 'Spring 2026',
    authors: 'Maliha Nahiyan Srotosshini',
    pdf: 'research/happypower-power-report.pdf',
    blurb:
      'HappyPower’s owners worried that a pedal-powered road projector would need minutes of pedalling before its laser came on. I worked the question through with real parts, spec sheets and patents. A supercapacitor buffer gets the laser on in 2 to 5 seconds, and a hub dynamo makes more power than the laser needs even at walking pace. The report also covers eye safety, a bill of materials, the products already out there (like Beryl Laserlight) and a way to market at 300 to 700 RMB.',
    images: [],
    links: [{ label: 'see the whole project', href: './research/happypower-power-report/index.html' }],
  },
  {
    slug: 'bloompath',
    kind: 'publication',
    cover: 'BloomPath', // (the shorter title typed on its cover)
    title: 'BloomPath: Making Short Urban Rides Less Tense',
    where: 'Design Thinking, TAKE x HappyPower',
    when: 'Spring 2026',
    authors: 'Ellis, Kevin, Amelie, Tosshi',
    pdf: 'research/bloompath.pdf',
    blurb:
      'Our team took HappyPower’s Biking and Blooming, a light you power by pedalling, and asked how it could make short city rides feel better. We talked to students and young riders on shared bikes. Short rides wore them out (“I was just managing it”), and they wanted to understand where they were going, not to be tracked or given points. That became BloomPath: it draws the next turn on the road ahead, and a soft bloom rewards a calm ride.',
    images: [],
    links: [{ label: 'see the whole project', href: './research/bloompath/index.html' }],
  },
  {
    slug: 'transmission-by-copying',
    kind: 'publication',
    title: 'Transmission by Copying',
    where: 'Machine learning class',
    when: 'Fall 2026',
    authors: 'Maliha Nahiyan Srotosshini',
    pdf: 'research/transmission-by-copying.pdf',
    blurb:
      'When a model trains on my photographs, how much of me is in what it makes? I gathered 77 sources on AI copying and protecting art: court cases like Getty Images v. Stability AI, papers that pull training images back out of diffusion models, and tools like Glaze. Then I built a meter that scores how close a generated image is to my photos, and trained four “apprentice” models on them (one clean, one on duplicated photos, one on glazed ones, one on washed ones) to see which of them copy.',
    images: [],
    links: [{ label: 'see the whole project', href: './research/transmission-by-copying/index.html' }],
  },
  {
    slug: 'wildchina-pop-mart',
    kind: 'publication',
    title: 'Pop Mart: an Experiential Learning Journey',
    where: 'WildChina Education',
    when: 'March 2026',
    authors: 'Tosshi, Jia Yi',
    pdf: 'research/wildchina-pop-mart.pdf',
    blurb:
      'A booklet for a WildChina Education trip, made with Jia Yi. Students go into Pop Mart in Shanghai as researchers, not shoppers. They watch what customers do, how the store is laid out and branded, and how the blind box keeps people coming back. Then they design a collectible character of their own, with a backstory, and look at how Pop Mart content spreads on social media.',
    images: [],
    links: [{ label: 'see the whole project', href: './research/wildchina-pop-mart/index.html' }],
  },
  {
    slug: 'work-1',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-1.jpg',
    frame: 'gold',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-2',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-2.jpg',
    frame: 'black',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-3',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-3.jpg',
    frame: 'oak',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-4',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-4.jpg',
    frame: 'white',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
]

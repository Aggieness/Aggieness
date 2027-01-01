'use strict';
/* =====================================================================
   AGGIENESS, A FIELD GUIDE

   PART 1  EDIT ME        text, coordinates, connections, books, route
   PART 2  PLACEHOLDER ART  the built-in SVG drawings (PNG files replace them)
   PART 3  ENGINE         sky, tree, camera, links, drawer, maze...

   You should rarely need to go below Part 1.

   FINDING COORDINATES
   The canvas is 2400 wide and 1800 tall, with 0,0 at the top left.
   Point the mouse at the spot you want and read X and Y in the title
   block (bottom right). Type those two numbers into the node below.
   The branch, its leaves, the dashed links and the Field Guide all
   follow the node, so there is nothing else to update.
   ===================================================================== */


/* =====================================================================
   PART 1: EDIT ME
   ===================================================================== */

const SETTINGS = {
  canvas: { width: 2400, height: 1800 },   // if you change this, change --sheet-w/--sheet-h in styles.css too
  startAt: { x: 1200, y: 900 },            // what the screen is centered on when the page loads
  acornsForBonus: 3,
  rememberAcorns: false,                   // true = visited nodes are remembered between visits
  lookForArtwork: true,                    // true = try every file listed in assets/README.txt
  hop: { speed: 250, height: 18, stride: 46 },  // chipmunk: pixels per second, hop height, hop length
  lineDrawMs: 1100,                        // how long a dashed line takes to draw itself
};

/* ---------------------------------------------------------------------
   NODES
   id      short name. Also the artwork filename: assets/node-<id>.png
   title   text on the cutout
   guide   optional, different wording for the Field Guide list
   x, y    center of the label on the canvas
   w, h    size of the cut-paper label
   art     size of the illustration above the label, in pixels
   overlap how far the illustration sits down over the label
   paper   paper color (a name from the "papers" list in styles.css)
   links   which LINKS (by id) draw themselves on hover
   extra   optional extra drawer section:
           'maze', 'books', 'route', 'kitchen' or 'scale'
   story   "Surface story", one string per paragraph
   notes   margin notes: { pill: button text, text: the handwritten aside }
   work    optional "Fieldwork" entries: { role, place, when, what }
           Only role is required, leave out any of the others.
   --------------------------------------------------------------------- */
const NODES = [
  {
    id: 'roots',
    title: 'Child Development & Nostalgia',
    x: 1200, y: 1545, w: 290, h: 104, art: 124, overlap: 26,
    paper: 'loam',
    links: ['play-planning', 'children-ai'],
    story: [
      'Locking my feet on the bookshelf, I climbed higher, reaching for the next… aaaand fell, a stack of parenting books collapsing around me. Instead of scolding me, my parents explained what the books were about and gave me even more to read. I read every parenting book in the house.',
      'Now I’m curious about how technology shapes kids, and about the other way around: what could parenting and teaching do for technology? AI is basically an extremely intelligent child that only understands exact instructions.',
    ],
    notes: [
      { pill: 'Patience, Agnes', text: 'paaaatieeennncccce. we hid behind the redwoods, waited for the perfect moment, grabbed the acorns and RAN, past some very confused parents. (5th grade camping trip)' },
      { pill: 'I still wanna be a kid', text: 'play on the playground, use acorns as currency, play cops and robbers, argue about who should be cops, beat the boys in the mile run' },
      { pill: 'Tomatoes', text: 'i went to the garden and helped harvest tomatoes and it brought back memories i didnt know i had' },
      { pill: 'STOP SIDEWALK SURFING', text: 'yelled for what felt like the hundredth time. what actually worked: telling a kid’s parents when their kid did something awesome' },
    ],
    work: [
      { role: 'Head Coach', place: 'Wheel Kids Bicycle Club', when: 'Summer 2026, after three summers as assistant coach',
        what: 'Led 8 to 10 kids, ages 5 to 12, on rides around Palo Alto and Menlo Park.' },
    ],
  },
  {
    id: 'trunk',
    title: 'Policy, Logistics & Leadership',
    x: 1200, y: 985, w: 290, h: 104, art: 124, overlap: 26,
    paper: 'teal',
    links: ['play-planning', 'policy-principles'],
    extra: 'kitchen',
    story: [
      'I love organizing things that bring people together. For Homecoming that has meant selling over 1,000 tickets the day of the dance, climbing the redwood next to the field house to hang lights, and somehow convincing student council to approve 500 spam musubis.',
      'I plan the way I draw mazes, with a loose blueprint and a few checkpoints. It isn’t possible to plan every detail, so I decide which parts need structure and let the rest wander.',
    ],
    notes: [
      { pill: 'The storage closet', text: 'old amps, scrap wood, ceiling drapes, snowcone AND cotton candy machines. we kept buying things we already had. so: spreadsheet. and i relabeled every single shelf' },
      { pill: 'I love kitchen appliances', text: 'the lid of my favorite smoothie maker doubles as the blade. did i mention all the parts are dishwasher safe?? i still love going to home depot to see the new fridges' },
      { pill: 'Annoying problem, good solution', text: 'duct-taped my whiteboard eraser to a retractable keychain on the wall so i can’t lose it' },
    ],
    work: [
      { role: 'Class of 2030 Program Director', place: 'Bowdoin Student Government', when: 'August 2026 to now',
        what: 'Plan school-wide events as an elected rep, and help manage an $11,000 budget.' },
      { role: 'Green Aproner, team lead', place: 'Hope’s Corner', when: 'April 2025 to August 2026',
        what: 'Led volunteers across every station for about 400 meals each Saturday.' },
      { role: 'Social Events Manager', place: 'Homestead High School', when: '2024 to 2026' },
    ],
  },
  {
    id: 'cs',
    title: 'CS & Bypassing the Maze',
    x: 680, y: 840, w: 270, h: 100, art: 124, overlap: 26,
    paper: 'fern',
    links: ['systems-ethics', 'children-ai'],
    extra: 'maze',
    story: [
      'Before high school I resented my parents’ strict limits on screens, so I loved “hacking” the filters and parental controls. Then I got curious about why the limits were there, started researching, and read about how screens shrink attention spans. Fine, my parents were right…',
      'I see code as a big tree in my mind, with the main class at its roots and each object as a branch. You’re sort of standing in it.',
    ],
    notes: [
      { pill: 'How I draw a maze', text: 'start with a box. never erase. never draw a dead end. every path splits in two and eventually loops back into another' },
      { pill: 'The garage sale', text: 'couldn’t resist the detour. ended up removing a virus from the seller’s phone while learning about the beatles and the “golden age of posters”' },
      { pill: 'Finals', text: 'were actually fun if i take away the grades part. grateful for my cs project for bringing me close friends :>' },
    ],
    work: [
      { role: 'Student Technical Support Rep', place: 'Bowdoin Information Technology', when: 'August 2026 to now',
        what: '15 to 20 tickets a shift, explained in words that make sense.' },
      { role: 'Studying computer science and philosophy', place: 'Bowdoin College, class of 2030', when: 'with a physics minor (that’s the plan)',
        what: 'First up: Accelerated Data Structures and Advanced Programming I. I write Java and Python.' },
    ],
  },
  {
    id: 'philosophy',
    title: 'Philosophy, Politics & What ‘Good’ Means',
    x: 1440, y: 615, w: 310, h: 106, art: 128, overlap: 26,
    paper: 'goldenrod',
    links: ['systems-ethics', 'brain-mind'],
    extra: 'scale',
    story: [
      'I once bought an expensive dress that turned out to be a scam: thin fabric, messy seams. I told my mom they probably needed that money more than me anyway. She laughed, because my dad had said the same thing when his bike was stolen. Twice.',
      'But does my generosity really help? Volunteering can feel like a band-aid we slap on to ignore the deeper issue. I’m still figuring out what the common good really means.',
    ],
    notes: [
      { pill: 'Trying to be “right”', text: 'i limit my own opportunities. and oftentimes probably am annoying and a hypocrite. then again i do try to live by what i think is right' },
      { pill: 'Why do you care so much?', text: 'because who else will?' },
      { pill: 'East coast vs. west coast', text: 'california kinda wealth signals with food rather than clothing but i could be wrong (idrc)' },
    ],
    work: [
      { role: 'Minds and Machines', place: 'Philosophy of cognitive science, Bowdoin' },
      { role: 'Philosophy and the Internet', place: 'Bowdoin' },
      { role: 'Reading around', what: 'Ontology, philosophy of mind, knowledge representation.' },
    ],
  },
  {
    id: 'body',
    title: 'The Human Body, Sleep & Movement',
    x: 1800, y: 830, w: 300, h: 104, art: 128, overlap: 26,
    paper: 'rosehip',
    links: ['brain-mind', 'medicine-mortality'],
    story: [
      'I got a concussion and my drawing suddenly got better. Even after I “recovered,” I could still visualize and draw better than before. What had changed in my brain? Why couldn’t the doctors tell me how?',
      'So I ran small tests on myself, changing how much I slept and how loud the room was. After this many concussions I’ve seen what sleep does, and I really value it now.',
    ],
    notes: [
      { pill: 'Sleep update', text: 'i quit rowing !!!!! and i fixed (?) my sleep schedule :D' },
      { pill: 'Test results', text: 'to be least stressed i need complete silence or a decent amount of noise' },
      { pill: 'Letting go of diving', text: 'i loved the tiny burst of adrenaline the instant my body hit the water. then i hit the platform. life is one big process of letting go' },
    ],
    work: [
      { role: 'Swim Instructor', place: 'SwimZone', when: 'Summers 2024 to 2026',
        what: 'Private lessons for kids and adults. For adults, it’s mostly head position and center of mass.' },
      { role: 'Red Cross Lifeguard', place: 'Adult and pediatric CPR/AED' },
      { role: 'For fun', what: 'Gravel and road biking, climbing, swimming.' },
    ],
  },
  {
    id: 'books',
    title: 'Little Bookshelf',
    x: 1203, y: 1262, w: 172, h: 50, art: 132, overlap: 16,
    paper: 'bark',
    links: ['medicine-mortality', 'houses-wonder'],
    extra: 'books',
    small: true,
    story: [
      'Parenting books started it all. Lately I’ve been thinking a lot about Piranesi and When Breath Becomes Air, and I recommend them both.',
    ],
    notes: [
      { pill: 'In defense of the bookshelf', text: 'yes i fell off it. but it was bolted to the wall with a low center of mass. someone had thought of this EXACT situation' },
    ],
  },
  {
    id: 'bike',
    title: 'The Bike',
    guide: 'Something parked off to the side',   // keeps the easter egg a surprise
    x: 2090, y: 1385, w: 138, h: 50, art: 138, overlap: 14,
    paper: 'slate',
    links: ['detours-thinking'],
    extra: 'route',
    small: true,
    story: [
      'If I could teach a class on any one thing, it would be learning to bike, for people who didn’t get the chance as kids. At Wheel Kids I learned to skip the hold-and-let-go method, because it breaks trust.',
      'I’m still there to catch falls, but watching it click independently makes me so happy.',
    ],
    notes: [
      { pill: 'Biking home one day', text: 'i caught myself thinking, what am i doing? took a couple detours to think. wrote down everything i was involved in and kept what i actually enjoyed' },
      { pill: 'Cars', text: 'i didnt realize how much i missed sitting in a car until i sat in a car' },
    ],
  },
];

/* ---------------------------------------------------------------------
   LINKS: the dashed lines
   from, to   node ids
   label      blueprint lettering on the callout
   why        one short line explaining the connection
   bend       how far the line bows sideways (negative = the other way)
   labelAt    where the callout sits along the line, 0 = from, 1 = to
   nudge      moves the callout off the line, [right, down] in pixels
   To add one: copy a block, then put its id in the "links" of each node
   that should draw it.
   --------------------------------------------------------------------- */
const LINKS = [
  { id: 'systems-ethics', from: 'cs', to: 'philosophy', bend: 150, labelAt: 0.42, nudge: [0, -58],
    label: 'LINK 01: SYSTEMS & ETHICS', why: 'How they work, but also why they matter.' },

  { id: 'play-planning', from: 'roots', to: 'trunk', bend: 330, labelAt: 0.5, nudge: [150, 0],
    label: 'LINK 02: KIDS & LEADERSHIP', why: 'I can’t steer someone else’s bike.' },

  { id: 'brain-mind', from: 'body', to: 'philosophy', bend: 130, labelAt: 0.5, nudge: [165, -72],
    label: 'LINK 03: BRAIN & MIND', why: 'What had changed in my brain?' },

  { id: 'medicine-mortality', from: 'body', to: 'books', bend: -190, labelAt: 0.48, nudge: [110, 52],
    label: 'LINK 04: MEDICINE & MORTALITY', why: 'When Breath Becomes Air.' },

  { id: 'children-ai', from: 'cs', to: 'roots', bend: 430, labelAt: 0.66, nudge: [-60, 70],
    label: 'LINK 05: CHILDREN & AI', why: 'Both learn from tiny repeated tweaks.' },

  { id: 'houses-wonder', from: 'books', to: 'philosophy', bend: 260, labelAt: 0.27, nudge: [-160, -28],
    label: 'LINK 06: HOUSES & WONDER', why: 'Piranesi, still on my mind.' },

  { id: 'policy-principles', from: 'trunk', to: 'philosophy', bend: -70, labelAt: 0.5, nudge: [-150, -14],
    label: 'LINK 07: POLICY & PRINCIPLES', why: 'Why was there even a limit on clubs?' },

  { id: 'detours-thinking', from: 'bike', to: 'body', bend: 110, labelAt: 0.5, nudge: [60, 0],
    label: 'LINK 08: DETOURS & THINKING', why: 'I took a couple detours to think.' },
];

/* ---------------------------------------------------------------------
   BOOKS: the Little Bookshelf
   To add a book, copy one { ... } block and change the text. The tree
   hollow draws a new spine by itself (it shows the first six).
   cover   optional image in assets/. Portrait, about 400 x 600.
   paper   spine and bookmark color, same names as above
   note    handwritten aside that opens when the bookmark is clicked
   --------------------------------------------------------------------- */
const BOOKS = [
  {
    title: 'Piranesi',
    author: 'Susanna Clarke',
    paper: 'slate',
    cover: 'book-piranesi.png',
    note: 'read this recently. i recommend it',
  },
  {
    title: 'When Breath Becomes Air',
    author: 'Paul Kalanithi',
    paper: 'goldenrod',
    cover: 'book-when-breath-becomes-air.png',
    note: 'been thinking alot about this one',
  },
  {
    title: 'How to Talk So Kids Will Listen & Listen So Kids Will Talk',
    author: 'Adele Faber and Elaine Mazlish',
    paper: 'rosehip',
    cover: 'book-how-to-talk.png',
    note: 'so many of the examples mirrored my own upbringing. i discussed it with my teachers. in elementary school',
  },
  {
    title: 'The Whole-Brain Child',
    author: 'Daniel J. Siegel and Tina Payne Bryson',
    paper: 'fern',
    cover: 'book-whole-brain-child.png',
    note: '3rd grade me was fascinated by how nurture and environment shape personality',
  },
  {
    title: 'Hunt, Gather, Parent',
    author: 'Michaeleen Doucleff',
    paper: 'teal',
    cover: 'book-hunt-gather-parent.png',
    note: 'a recent favorite. i love seeing these ideas come to life in myself and the people around me!',
  },
];

/* ---------------------------------------------------------------------
   ROUTE: the map the bike opens, drawn straight onto the grid
   The line starts and ends at the bike and passes through every stop.
   Right now it maps how to teach someone to ride. To show favorite
   rides instead, change title, intro and the stop names.
   side    which side of the dot its label sits on: 'left' or 'right'
   Leave out "name" for a point that only shapes the line.
   --------------------------------------------------------------------- */
const ROUTE = {
  title: 'How to teach someone to ride',
  intro: 'Follow the route on the map.',
  focus: { x: 1790, y: 1180 },             // what the screen centers on while the map is open
  stops: [
    { x: 1960, y: 1235, name: 'Glide, no pedals', side: 'right' },
    { x: 1810, y: 1290 },
    { x: 1640, y: 1355, name: 'One pedal, to practice starting', side: 'left' },
    { x: 1520, y: 1215 },
    { x: 1560, y: 1060, name: 'Both pedals', side: 'left' },
    { x: 1720, y: 1010 },
    { x: 1850, y: 1085, name: 'Catch yourself', side: 'left' },
    { x: 2010, y: 1010 },
    { x: 2150, y: 1120, name: 'Take the detour', side: 'left' },
  ],
};

/* ---------------------------------------------------------------------
   KITCHEN: the slider in the trunk drawer
   Each setting says what piles up at the four spots, from 0 to 6, and
   what happens. Add or remove settings freely; the slider adjusts.
   --------------------------------------------------------------------- */
const KITCHEN = {
  title: 'Try running the line',
  intro: 'Saturday at Hope’s Corner, about 400 meals to serve. How fast should the hot food station go?',
  spots: ['Line', 'Cold food', 'Dishes', 'Seats'],
  startAt: 0,
  settings: [
    { piles: [6, 1, 1, 1], says: 'Too slow. The line drags, and people are left waiting.' },
    { piles: [4, 1, 1, 2], says: 'Still slow. The line is moving, barely.' },
    { piles: [2, 2, 2, 2], says: 'There it is. Every station flows into the next. Honestly, this is what makes it fun.' },
    { piles: [1, 4, 4, 4], says: 'A little fast. Cold food is starting to fall behind.' },
    { piles: [0, 6, 6, 6], says: 'Too fast. Cold gets swamped, dishes can’t keep up, and the seats are full.' },
  ],
};

/* ---------------------------------------------------------------------
   SCALE: the thought weighing in the philosophy drawer
   Each click adds the next thought, and the scale tips to its side.
   --------------------------------------------------------------------- */
const SCALE = {
  title: 'Weigh it with me',
  intro: 'Someone told me he calculates the ROI on everyone in his life, and that I definitely do it too, at least subconsciously. no- no-',
  thoughts: [
    { side: 'left',  text: 'i act out of genuine empathy' },
    { side: 'right', text: 'i swear i do. i hope. maybe' },
    { side: 'left',  text: 'i don’t expect anything back' },
    { side: 'right', text: 'do i?' },
    { side: 'left',  text: 'i mean i think i don’t feel bitter' },
    { side: 'right', text: 'do you really not feel bitter though?' },
  ],
  ending: 'thats enough thinking though i should go read or sleep or bike or walk or live my life and be present',
};

/* The mini maze and the timelapse box that hang from the CS branch. */
const MAZE = {
  x: 905, y: 1122, w: 290, h: 340,
  title: 'A maze, no dead ends',
  cols: 7, rows: 5,                        // size of the walled part
};
const TIMELAPSE = {
  x: 592, y: 1068, w: 236, h: 216,
  title: 'Draw a maze with me',
  video: 'maze-timelapse.mp4',
  poster: 'maze-timelapse-poster.png',
  caption: 'Timelapse video goes here',
};

/* The reward for collecting acorns. The first video file that exists is used. */
const BONUS = {
  title: 'Draw a maze with me',
  text: 'You found enough acorns, which is excellent currency. This is where the real-life maze drawing goes: one pen, no erasing, no dead ends.',
  videos: ['bonus-artifact.mp4', 'maze-timelapse.mp4'],
};

/* Shown at the bottom of the Field Guide. Anything left as '' stays hidden.
   Once the site is online, anyone can read what you put here. */
const CONTACT = {
  email: '',                               // for example 'you@bowdoin.edu'
  linkedin: '',                            // the full address of your profile
};

/* Lines for the title block. The first one shows when nothing is going on. */
const STATUS = {
  idle:    'SCALE: 1 ACORN = 1 CURRENCY',
  hover:   n     => `SURVEY: ${n} LINK${n === 1 ? '' : 'S'} ON FILE`,
  acorn:   n     => `DEPOSIT RECEIVED: ${n} ACORN${n === 1 ? '' : 'S'}`,
  bonus:   'ACCOUNT STATUS: SQUIRREL RICH',
  route:   'ALL ROADS LEAD TO MAINE',
  solved:  'SOLVED. DEAD ENDS HIT: 0',
  bypass:  'PARENTAL CONTROLS BYPASSED',
};

/* ---------------------------------------------------------------------
   TREE SHAPE
   Each limb grows from the trunk to a node, so moving a node moves its
   branch. "via" bends the limb; "width" is [at the trunk, at the tip].
   Leaf clusters are placed relative to a node: dx, dy from its center.
   --------------------------------------------------------------------- */
const TREE = {
  seed: 11,                                // change for a different arrangement of leaves
  groundY: 1400,
  trunk: { points: [[1200, 1440], [1188, 1290], [1206, 1120], [1198, 940], [1216, 770]], widths: [300, 196, 176, 168, 96] },
  limbs: [
    { to: 'cs',         start: [1190, 1010], via: [[1060, 950], [880, 905]],  width: [104, 26] },
    { to: 'body',       start: [1212, 960],  via: [[1370, 905], [1580, 900]], width: [96, 26] },
    { to: 'philosophy', start: [1206, 860],  via: [[1250, 740], [1350, 690]], width: [104, 30] },
  ],
  twigs: [                                 // small bare branches: a list of points, then widths
    { points: [[1000, 930], [930, 820], [905, 745]], width: [30, 7] },
    { points: [[1560, 900], [1620, 1000], [1700, 1040]], width: [26, 7] },
    { points: [[1213, 800], [1180, 660], [1205, 540]], width: [52, 9] },
    { points: [[1660, 880], [1690, 760], [1670, 680]], width: [26, 7] },
  ],
  roots: [
    { points: [[1150, 1400], [1030, 1490], [860, 1530], [700, 1620]], width: [96, 8] },
    { points: [[1160, 1420], [1060, 1590], [930, 1680]], width: [74, 8] },
    { points: [[1205, 1420], [1190, 1600], [1230, 1745]], width: [90, 8] },
    { points: [[1245, 1420], [1370, 1580], [1480, 1700]], width: [78, 8] },
    { points: [[1260, 1400], [1400, 1480], [1580, 1510], [1730, 1600]], width: [96, 8] },
  ],
  leaves: [
    { near: 'cs', dx: -20, dy: -42, rx: 240, ry: 108, count: 44 },
    { near: 'cs', dx: -210, dy: 10, rx: 120, ry: 80, count: 16 },
    { near: 'philosophy', dx: 10, dy: -110, rx: 330, ry: 175, count: 70 },
    { near: 'philosophy', dx: -190, dy: -95, rx: 140, ry: 110, count: 22 },
    { near: 'body', dx: 20, dy: -85, rx: 270, ry: 130, count: 50 },
    { near: 'body', dx: 230, dy: 20, rx: 120, ry: 84, count: 16 },
  ],
};


/* =====================================================================
   PART 2: PLACEHOLDER ART
   Simple paper-cut drawings. Each one disappears as soon as a PNG with
   the matching name exists in assets/ (see assets/README.txt).
   class="p" on a shape gives it its own little paper shadow.
   ===================================================================== */

const ART = {
  // An acorn that has started to grow
  roots: `<svg viewBox="0 0 120 120">
    <path class="p" fill="none" stroke="#7fa35f" stroke-width="5.5" stroke-linecap="round" d="M61 62c-3-15 2-27-1-41"/>
    <path class="p" fill="#a3c07f" d="M60 40c-10-20-29-23-45-17 6 20 27 28 45 17z"/>
    <path class="p" fill="#7fa35f" d="M60 28c5-22 24-30 43-25-2 21-22 34-43 25z"/>
    <path fill="none" stroke="#f2efdf" stroke-width="1.6" stroke-linecap="round" opacity=".7" d="M57 38c-11-3-21-7-32-12M63 25c10-4 19-10 30-18"/>
    <path class="p" fill="#c98d3d" d="M36 77l49-1c2 21-10 33-23 42-15-8-27-20-26-41z"/>
    <path fill="#e3b467" d="M43 82l8-.5c-1 12 1 20 5 27-9-6-14-15-13-26.5z"/>
    <path class="p" fill="#6b4527" d="M29 79c-2-18 15-25 32-25s34 6 32 24c-20 7-45 7-64 1z"/>
    <path fill="none" stroke="#4d2f19" stroke-width="1.8" opacity=".6" d="M38 65l9 15M48 59l11 22M61 56l9 24M75 58l7 20M84 64l-11 17M73 57L55 81M58 55L40 80"/>
  </svg>`,

  // Signpost
  trunk: `<svg viewBox="0 0 120 120">
    <path class="p" fill="#c79a5f" d="M55 10l10-1 2 107-13 1z"/>
    <path class="p" fill="#f2efdf" d="M22 20l66-3 14 11-13 12-66 1z"/>
    <path class="p" fill="#dda83a" d="M98 46l-67 1-14 12 13 10 69 1z"/>
    <path class="p" fill="#8fb070" d="M30 76l56-2 13 10-12 11-58 1z"/>
    <path fill="none" stroke="#12383a" stroke-width="2.6" stroke-linecap="round" d="M36 29l40-2M42 58l38-1M42 86l32-1" opacity=".55"/>
    <circle cx="61" cy="14" r="1.6" fill="#3a271a"/>
  </svg>`,

  // A locked gate, and the path that goes around it
  cs: `<svg viewBox="0 0 120 120">
    <path class="p" fill="#dfe6cd" d="M22 112l1-60c1-24 16-38 37-38s36 15 37 38l1 60-17 1-1-58c-1-14-8-23-20-23s-19 9-20 23l-1 57z"/>
    <path class="p" fill="#9a7350" d="M41 112l1-54 7-1v55zM54 112V47l7-4 1 69zM67 112V46l7 5 1 61z"/>
    <path class="p" fill="#7d5a3c" d="M39 70l39-1v7l-39 1zM39 96l39-1v7l-39 1z"/>
    <path fill="none" stroke="#7c6a2c" stroke-width="4" d="M52 76c-1-11 15-12 15 0"/>
    <path class="p" fill="#dda83a" d="M47 76l25-1 1 20-26 1z"/>
    <path fill="#12383a" d="M57 82c0-4 6-4 6 0 0 2-1 3-1 3l1 6h-6l1-6s-1-1-1-3z"/>
    <path fill="none" stroke="#f2efdf" stroke-width="3.4" stroke-dasharray="6 5" d="M12 114c-10-34-8-104 48-106 56 2 58 70 49 104"/>
    <path fill="#f2efdf" d="M102 106l15-1-9 14z"/>
  </svg>`,

  // A balance weighing a leaf against a stone
  philosophy: `<svg viewBox="0 0 120 120">
    <path class="p emblem-fill" d="M57 20l6-1 2 84-10 1zM40 104l41-2 4 11-50 1z"/>
    <path class="p emblem-fill" d="M14 38l92-16 1 6-92 17z"/>
    <circle class="p" cx="60" cy="20" r="7" fill="#a8434c"/>
    <path fill="none" class="emblem-line" stroke-width="1.6" d="M19 42L6 74M19 42l15 32M101 27L88 58M101 27l14 31"/>
    <path class="p" fill="#8f9fa0" d="M9 74c-1-11 6-16 13-15 8 0 12 7 10 16z"/>
    <path class="p" fill="#f2efdf" d="M2 73l36 1c-2 10-9 15-18 15S4 83 2 73z"/>
    <path class="p" fill="#5f8a4c" d="M90 56c0-13 9-21 22-22 3 12-4 23-18 24z"/>
    <path class="p" fill="#f2efdf" d="M84 57l35 1c-2 10-8 15-17 15s-16-6-18-16z"/>
  </svg>`,

  // Lungs made of leaves, in front of a moon
  body: `<svg viewBox="0 0 120 120">
    <path class="p" fill="#e9dfae" d="M74 4C50 4 30 24 31 50s20 44 44 44c9 0 17-3 24-8-26 2-44-14-45-38C53 28 62 12 74 4z"/>
    <path class="p" fill="#f2efdf" d="M57 20l7-1 1 34 10 12-5 5-10-10-10 11-5-5 11-13z"/>
    <path class="p" fill="#cf6c6a" d="M49 52c-20 2-34 28-33 58 16 6 36-2 38-16 1-12 2-32-5-42z"/>
    <path class="p" fill="#cf6c6a" d="M73 51c20 1 35 26 35 57-16 7-36 0-38-15-2-12-4-31 3-42z"/>
    <path fill="none" stroke="#8d333c" stroke-width="2.2" stroke-linecap="round" d="M47 62c-8 12-16 27-20 42M41 72l-9 1M36 82l-10 3M42 71l5 9M37 82l6 9M75 62c8 11 17 26 21 41M82 72l9 0M87 82l10 2M81 71l-5 9M86 82l-5 10"/>
  </svg>`,

  // Parked bicycle with a leaf in the basket
  bike: `<svg viewBox="0 0 140 110">
    <g fill="none" stroke-width="6" class="p emblem-line"><circle cx="34" cy="76" r="25"/><circle cx="106" cy="76" r="25"/></g>
    <g class="emblem-line" stroke-width="1.2" opacity=".7"><path d="M34 51v50M9 76h50M16 58l36 36M52 58L16 94M106 51v50M81 76h50M88 58l36 36M124 58L88 94"/></g>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round" class="p" stroke="#a8434c" stroke-width="6"><path d="M34 76l18-36h40L66 76H34M52 40l14 36M92 40l14 36"/></g>
    <path class="p" fill="none" stroke="#8a6343" stroke-width="5" stroke-linecap="round" d="M50 40l-3-10M92 40l-4-16 12-4"/>
    <path class="p" fill="#8a6343" d="M34 24l26 1c2 7-4 8-12 8s-15-2-14-9z"/>
    <path class="p" fill="#8fb070" d="M104 26c0-14 9-20 20-20 1 12-6 21-18 22z"/>
    <path class="p" fill="#c79a5f" d="M96 26l34-1-5 22-24 1z"/>
    <path stroke="#8a6343" stroke-width="1.8" d="M99 33l29-1M100 40l26-1M108 26l2 21M118 26l-1 21"/>
    <circle class="p" cx="66" cy="76" r="6.5" fill="#dda83a"/>
  </svg>`,

  // Chipmunk, facing right, feet on the bottom edge
  chipmunk: `<svg viewBox="0 0 84 64">
    <path class="p" fill="#7d4e2c" d="M22 50C4 50-2 30 6 15 12 3 28 0 32 10c3 9-9 11-9 20 0 8 6 11 12 13z"/>
    <path fill="none" stroke="#e8c999" stroke-width="2.6" stroke-linecap="round" d="M14 38C8 28 11 15 22 10"/>
    <path class="p" fill="#b9793f" d="M19 50c-2-16 12-25 29-24 13 0 19 8 18 20-1 9-10 12-24 12-13 0-22-1-23-8z"/>
    <path fill="#f0dfc0" d="M33 55c4-7 17-11 32-8-2 8-11 11-23 11-4 0-8-1-9-3z"/>
    <path fill="none" stroke="#43291a" stroke-width="2.6" stroke-linecap="round" d="M22 42c5-8 14-12 25-12"/>
    <path fill="none" stroke="#f0dfc0" stroke-width="2.4" stroke-linecap="round" d="M23 46c5-8 13-11 23-12"/>
    <path fill="none" stroke="#43291a" stroke-width="2.2" stroke-linecap="round" d="M25 49c5-7 11-10 19-11"/>
    <path class="p" fill="#9a5f31" d="M53 14c-3-8 3-12 7-9 3 2 3 6 2 9z"/>
    <path class="p" fill="#b9793f" d="M50 24c0-9 8-14 17-12 7 1 11 6 15 11 1 3-1 5-4 6-4 4-9 6-15 6-8 0-13-4-13-11z"/>
    <path fill="#f0dfc0" d="M62 30c4-4 10-5 16-1-3 4-8 6-14 6-3-1-4-3-2-5z"/>
    <path fill="none" stroke="#43291a" stroke-width="2" stroke-linecap="round" d="M56 20c5-4 11-4 17-1"/>
    <circle cx="68" cy="22.5" r="2.5" fill="#1c1410"/><circle cx="68.9" cy="21.6" r=".8" fill="#fff"/>
    <circle cx="81.5" cy="23.5" r="1.8" fill="#43291a"/>
    <path class="p" fill="#9a5f31" d="M26 52c6-3 15-1 17 4l-1 6-15 0c-4-3-4-8-1-10zM57 49c5 0 8 4 7 8l5 3-1 3h-10c-4-4-5-11-1-14z"/>
  </svg>`,

  acorn: `<svg viewBox="0 0 40 48">
    <path class="p" fill="#c98d3d" d="M7 19l27-1c1 14-6 21-13 28C13 40 6 33 7 19z"/>
    <path fill="#e3b467" d="M12 22l5-.5c-1 8 0 13 2 18-5-4-8-10-7-17.5z"/>
    <path class="p" fill="#6b4527" d="M3 20C2 9 11 5 19 5l-1-4 5-1 0 5c8 0 15 5 14 14-10 4-24 4-34 1z"/>
    <path fill="none" stroke="#4d2f19" stroke-width="1.3" d="M9 12l5 7M16 8l6 12M24 7l5 11M32 11l-6 8M24 7l-8 12M15 8l-7 9" opacity=".6"/>
  </svg>`,

  // The working balance in the philosophy drawer. Leaves on the left, stones on the right.
  balance: `<svg viewBox="0 0 320 150">
    <path class="p emblem-fill" d="M156 24l8-1 3 112-14 1zM122 134l77-2 5 13-87 1z"/>
    <g class="beam"><path class="p emblem-fill" d="M50 27l219-3 1 8-220 3z"/></g>
    <g class="pan pan--left">
      <path fill="none" class="emblem-line" stroke-width="1.8" d="M56 31L26 92M56 31l32 61"/>
      <path class="weight p" fill="#6f9457" d="M58 92c-10-18-4-32 10-38 8 14 5 30-10 38z"/>
      <path class="weight p" fill="#8fb070" d="M50 92c-17-6-22-19-17-32 15 4 22 17 17 32z"/>
      <path class="weight p" fill="#47683a" d="M54 92c-5-17 0-31 2-40 8 10 8 27-2 40z"/>
      <path class="p" fill="#f2efdf" d="M18 91l78-1c-3 15-17 22-39 22S22 105 18 91z"/>
    </g>
    <g class="pan pan--right">
      <path fill="none" class="emblem-line" stroke-width="1.8" d="M264 28l-31 64M264 28l31 64"/>
      <path class="weight p" fill="#8f9fa0" d="M238 92c-2-13 7-18 15-17 9 1 12 8 10 17z"/>
      <path class="weight p" fill="#6d8086" d="M263 92c-1-10 6-15 13-14 8 1 11 7 10 14z"/>
      <path class="weight p" fill="#b3bfba" d="M247 77c0-10 8-15 16-14 9 1 13 8 10 16z"/>
      <path class="p" fill="#f2efdf" d="M225 91l78-1c-3 15-17 22-39 22s-35-7-39-21z"/>
    </g>
    <circle class="p" cx="160" cy="26" r="9" fill="#a8434c"/>
  </svg>`,

  // Little doodles that sit in the margin-note pills, used in turn
  doodles: [
    '<svg viewBox="0 0 24 24"><path d="M4 15c3-8 6-8 7-3s4 4 9-4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 3l2 6 7 .5-5 4 2 7-6-4-6 4 2-7-5-4 7-.5z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 20C2 13 4 5 9 6c2 0 3 2 3 3 0-1 2-3 4-3 5 0 5 8-4 14z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 12c0-2 3-2 3 0s-4 4-6 1 1-7 5-6 6 6 3 9-10 3-12-2"/></svg>',
  ],

  // The tree hollow. Spines come from BOOKS, so new books appear by themselves.
  hollow(books) {
    const shown = books.slice(0, 6);
    const width = Math.min(15, 72 / shown.length);
    const left = 75 - (shown.length * width) / 2;
    const spines = shown.map((book, i) => {
      const height = 40 + ((i * 7) % 12);
      const x = left + i * width;
      const lean = i % 3 === 2 ? 5 : 0;
      return `<g transform="rotate(${lean} ${x} 84)">
        <rect class="p" x="${x.toFixed(1)}" y="${84 - height}" width="${(width - 1.5).toFixed(1)}" height="${height}" rx="1.5" style="fill:var(--paper-${book.paper})"/>
        <path d="M${(x + 2).toFixed(1)} ${92 - height}h${(width - 5.5).toFixed(1)}M${(x + 2).toFixed(1)} ${76}h${(width - 5.5).toFixed(1)}" stroke="#f2efdf" stroke-width="1.5" opacity=".7"/>
      </g>`;
    }).join('');
    const ribbons = shown.slice(0, 3).map((book, i) => {
      const x = left + i * width + width / 2 - 3;
      return `<path class="p" d="M${x} 86l6-.5 1 ${16 + i * 5}-4-4-3 5z" style="fill:var(--paper-${book.paper})"/>`;
    }).join('');
    return `<svg viewBox="0 0 150 120">
      <path class="p" fill="#8a6343" d="M75 4c34-2 58 22 60 54 1 32-22 58-58 59-36 0-62-24-62-57C15 28 40 5 75 4z"/>
      <path fill="#a9805a" d="M76 11c29-1 50 20 51 47 1 28-20 50-50 51-31 0-54-20-54-49C23 32 46 12 76 11z"/>
      <path fill="#2a1a12" d="M76 18c25-1 43 18 43 41 1 24-17 42-42 43-27 0-47-18-46-43 0-24 19-40 45-41z"/>
      ${spines}
      <path class="p" fill="#9a7350" d="M33 84l84-1-3 7-77 1z"/>
      ${ribbons}
    </svg>`;
  },
};


/* =====================================================================
   PART 3: ENGINE
   Sections: helpers, paper, sky, tree, artwork, camera, title block,
   nodes, dashed lines, critters, links, route, mazes, drawer, acorns,
   field guide, theme, start.

   Notes on cost (n = nodes, k = links, b = books):
   - Looking up a node, link or book section is a Map, so O(1).
   - Every dashed line is measured once at load into a table of points.
     Moving the chipmunk is then O(1) per frame, however long the line is.
   - Panning moves one layer with a transform, at most once per frame.
     Nothing on the canvas is redrawn.
   - The sky is painted once per theme, and the night one only when the
     visitor first switches to it.
   - Animation loops stop completely when nothing is moving.
   ===================================================================== */

/* ---------- helpers ------------------------------------------------ */

const $ = selector => document.querySelector(selector);
const SVG_NS = 'http://www.w3.org/2000/svg';
const nodeById = new Map(NODES.map(node => [node.id, node]));
const linkById = new Map(LINKS.map(link => [link.id, link]));
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');

const lerp  = (a, b, t) => a + (b - a) * t;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const round1 = value => Math.round(value * 10) / 10;

/** Repeatable random numbers, so the tree looks the same on every visit. */
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** el('button', { class: 'x', onclick: fn }, 'text', childNode) */
function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'html') node.innerHTML = value;          // only ever used with the drawings in Part 2
    else if (key.startsWith('--')) node.style.setProperty(key, value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.filter(child => child !== null && child !== undefined));
  return node;
}

function svgEl(tag, attributes = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

/* ---------- paper: hand-cut outlines ------------------------------- */

/** Joins points with very slightly bowed cuts, the way scissors turn corners. */
function cutPath(points, random, bow = 2) {
  let d = `M${round1(points[0][0])} ${round1(points[0][1])}`;
  for (let i = 1; i <= points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i % points.length];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const push = (random() - 0.35) * bow;
    const cx = (ax + bx) / 2 + ((by - ay) / length) * push;
    const cy = (ay + by) / 2 - ((bx - ax) / length) * push;
    d += `Q${round1(cx)} ${round1(cy)} ${round1(bx)} ${round1(by)}`;
  }
  return d + 'Z';
}

/** An uneven rounded rectangle for node labels and cards. */
function cutLabel(width, height, random, corner = 16) {
  const wobble = amount => (random() - 0.5) * 2 * amount;
  const pad = 5, r = corner;
  const left = pad, top = pad, right = width - pad, bottom = height - pad;
  return cutPath([
    [left + r + wobble(4), top + wobble(3)],
    [lerp(left, right, 0.35 + random() * 0.3), top + wobble(4)],
    [right - r + wobble(4), top + wobble(3)],
    [right - r * 0.28, top + r * 0.3],
    [right + wobble(3), top + r + wobble(4)],
    [right + wobble(3), bottom - r + wobble(4)],
    [right - r * 0.32, bottom - r * 0.26],
    [right - r + wobble(4), bottom + wobble(3)],
    [lerp(left, right, 0.35 + random() * 0.3), bottom + wobble(4)],
    [left + r + wobble(4), bottom + wobble(3)],
    [left + r * 0.28, bottom - r * 0.3],
    [left + wobble(3), bottom - r + wobble(4)],
    [left + wobble(3), top + r + wobble(4)],
    [left + r * 0.3, top + r * 0.28],
  ], random, 4);
}

/* ---------- noise: shared by the sky and the paper texture --------- */

/** Smooth random field that repeats every `period` units. */
function makeNoise(seed, period = 256) {
  const random = seededRandom(seed);
  const table = new Float32Array(period * period);
  for (let i = 0; i < table.length; i++) table[i] = random();
  const wrap = value => ((value % period) + period) % period;
  return (x, y) => {
    const fx0 = Math.floor(x), fy0 = Math.floor(y);
    let fx = x - fx0, fy = y - fy0;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const x0 = wrap(fx0), y0 = wrap(fy0) * period;
    const x1 = x0 + 1 === period ? 0 : x0 + 1;
    const y1 = y0 + period === table.length ? 0 : y0 + period;
    const a = table[y0 + x0] + (table[y0 + x1] - table[y0 + x0]) * fx;
    const b = table[y1 + x0] + (table[y1 + x1] - table[y1 + x0]) * fx;
    return a + (b - a) * fy;
  };
}

/** Cold-press watercolor paper as a repeating height map (0 valley, 1 peak). */
const PaperTexture = (() => {
  const size = 512;
  const height = new Float32Array(size * size);
  const coarse = makeNoise(3, 64), medium = makeNoise(4, 128), fine = makeNoise(5, 256);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      height[y * size + x] =
        coarse(x / 8, y / 8) * 0.14 + medium(x / 4, y / 4) * 0.4 + fine(x / 2, y / 2) * 0.46;
    }
  }

  /** The same bumps as a see-through tile, laid over every cut-paper shape. */
  function asTile() {
    const canvas = el('canvas', { width: size, height: size });
    const context = canvas.getContext('2d');
    const image = context.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const slope = height[y * size + x] - height[((y + 1) % size) * size + ((x + 1) % size)];
        const i = (y * size + x) * 4;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = slope > 0 ? 255 : 0;
        image.data[i + 3] = Math.min(34, Math.abs(slope) * 62);
      }
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  return { size, height, asTile };
})();

/* ---------- sky: watercolor painted onto that paper ---------------- */

const Sky = (() => {
  const FIELD_W = 800, FIELD_H = 600;      // where the washes are worked out
  const OUT_W = 1600, OUT_H = 1200;        // what is actually painted (CSS stretches it to the sheet)
  let fields = null;
  const painted = new Set();

  /* Pigments say how much red, green and blue they soak up. Washes are
     mixed by subtracting light, as real paint does. */
  const PALETTES = {
    day: {
      paper: [246, 249, 240], base: [0, 0, 0],
      sky: [0.46, 0.175, 0.1], warm: [0.03, 0.055, 0.15], earth: [0.3, 0.3, 0.5],
    },
    night: {
      paper: [226, 240, 236], base: [2.95, 1.5, 0.96],
      sky: [0.75, 0.42, 0.26], warm: [-0.35, -0.24, -0.08], earth: [0.5, 0.36, 0.34],
    },
  };

  /** Works out where pigment pools, where it dries hard-edged and where paper stays bare. */
  function mixWashes() {
    const noise = makeNoise(21);
    const fbm = (x, y, octaves) => {
      let sum = 0, strength = 0.5, total = 0;
      for (let i = 0; i < octaves; i++) {
        sum += noise(x, y) * strength;
        total += strength;
        x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; strength *= 0.5;
      }
      return sum / total;
    };
    const rim = (value, edge, width) => { const t = (value - edge) / width; return Math.exp(-t * t); };

    const sky = new Float32Array(FIELD_W * FIELD_H);
    const warm = new Float32Array(sky.length);
    const earth = new Float32Array(sky.length);
    const ground = TREE.groundY / SETTINGS.canvas.height;
    const blooms = [[0.13, 0.2, 0.085], [0.9, 0.3, 0.07], [0.6, 0.08, 0.06], [0.28, 0.66, 0.05]];   // x, y, radius

    for (let j = 0, i = 0; j < FIELD_H; j++) {
      const v = j / FIELD_H;
      for (let c = 0; c < FIELD_W; c++, i++) {
        const u = c / FIELD_W;
        const x = u * 6, y = v * 4.5;
        const pullX = fbm(x * 0.9 + 7, y * 0.9 + 3, 3) - 0.5;
        const pullY = fbm(x * 0.9 + 31, y * 0.9 + 15, 3) - 0.5;
        const clouds = fbm(x * 0.75 + pullX * 2, y * 1.25 + pullY * 2, 5);
        const glaze  = fbm(x * 1.5 + 50 + pullX, y * 1.8 + 20 + pullY, 4);
        const height = clamp(1 - v / ground, 0, 1);

        // two overlapping glazes of sky color, each with a darker dried edge
        const first  = smoothstep(0.415, 0.475, clouds);
        const second = smoothstep(0.5, 0.53, glaze);
        let blue = (0.16 + 0.62 * Math.pow(height, 0.75)) * (0.22 + 0.78 * first) * (0.55 + 0.8 * glaze);
        blue += rim(clouds, 0.455, 0.011) * 0.13 * (0.4 + height);
        blue += second * 0.13 * (0.35 + height) + rim(glaze, 0.522, 0.006) * 0.1;

        // blooms: water dropped into a damp wash pushes pigment into a crinkled ring
        for (const [bx, by, radius] of blooms) {
          const dx = u - bx, dy = (v - by) * 0.75;
          const distance = Math.hypot(dx, dy) / radius;
          if (distance > 1.7) continue;
          const ragged = distance + (fbm(x * 5, y * 5, 3) - 0.5) * 0.75;
          blue *= 1 - 0.5 * (1 - smoothstep(0.55, 1, ragged));
          blue += rim(ragged, 1, 0.045) * 0.2;
        }

        // warm light near the horizon, then an earth wash below the ground line
        const nearGround = (v - ground) / 0.2;
        warm[i] = Math.exp(-nearGround * nearGround) * (0.35 + 0.9 * glaze) + 0.1 * (1 - first);
        const shore = v - ground - (fbm(u * 9, 4, 3) - 0.5) * 0.028;
        const soil = smoothstep(0, 0.006, shore);
        earth[i] = soil * (0.26 + 0.5 * clouds + 0.16 * second) + rim(shore, 0.006, 0.0035) * 0.22
                 + soil * rim(glaze, 0.522, 0.006) * 0.1;
        sky[i] = blue * (1 - soil * 0.85);
      }
    }
    return { sky, warm, earth };
  }

  /** Paints one theme. Runs once per theme. */
  function paint(theme) {
    if (painted.has(theme)) return;
    painted.add(theme);
    fields = fields || mixWashes();

    const canvas = $(`#sky-${theme}`);
    if (!canvas) return;                    // a scanned PNG has already taken its place
    canvas.width = OUT_W; canvas.height = OUT_H;
    const context = canvas.getContext('2d');
    const image = context.createImageData(OUT_W, OUT_H);
    const pixels = new Uint32Array(image.data.buffer);
    const { paper, base, sky, warm, earth } = PALETTES[theme];
    const { size, height } = PaperTexture;
    const grit = theme === 'day' ? 0.95 : 0.5;            // how strongly pigment settles into the paper

    for (let y = 0, p = 0; y < OUT_H; y++) {
      const fy = Math.min(y * 0.5, FIELD_H - 1.001), y0 = fy | 0, ty = fy - y0;
      const row = y0 * FIELD_W, paperRow = (y % size) * size, nextRow = ((y + 1) % size) * size;
      for (let x = 0; x < OUT_W; x++, p++) {
        const fx = Math.min(x * 0.5, FIELD_W - 1.001), x0 = fx | 0, tx = fx - x0;
        const a = row + x0, b = a + 1, c = a + FIELD_W, d = c + 1;
        const wa = (1 - tx) * (1 - ty), wb = tx * (1 - ty), wc = (1 - tx) * ty, wd = tx * ty;
        const bump = height[paperRow + (x % size)];
        const settle = 1 + (0.5 - bump) * grit;
        const s = (fields.sky[a] * wa + fields.sky[b] * wb + fields.sky[c] * wc + fields.sky[d] * wd) * settle;
        const w = (fields.warm[a] * wa + fields.warm[b] * wb + fields.warm[c] * wc + fields.warm[d] * wd) * settle;
        const e = (fields.earth[a] * wa + fields.earth[b] * wb + fields.earth[c] * wc + fields.earth[d] * wd) * settle;
        const light = 1 + (bump - height[nextRow + ((x + 1) % size)]) * 0.1;
        const red   = paper[0] * light * Math.exp(-(base[0] + s * sky[0] + w * warm[0] + e * earth[0]));
        const green = paper[1] * light * Math.exp(-(base[1] + s * sky[1] + w * warm[1] + e * earth[1]));
        const blue  = paper[2] * light * Math.exp(-(base[2] + s * sky[2] + w * warm[2] + e * earth[2]));
        pixels[p] = 0xff000000
          | ((blue > 255 ? 255 : blue) << 16) | ((green > 255 ? 255 : green) << 8) | (red > 255 ? 255 : red);
      }
    }
    context.putImageData(image, 0, 0);
    if (theme === 'night') saltStars(context);
  }

  /** Stars made the watercolor way: salt and flicked white gouache. */
  function saltStars(context) {
    const random = seededRandom(8);
    const horizon = OUT_H * (TREE.groundY / SETTINGS.canvas.height) - 120;
    for (let i = 0; i < 150; i++) {
      const x = random() * OUT_W, y = Math.pow(random(), 1.35) * horizon;
      const radius = 0.5 + Math.pow(random(), 5) * 2.3;
      if (radius > 1.3) {
        const halo = context.createRadialGradient(x, y, 0, x, y, radius * 7);
        halo.addColorStop(0, 'rgba(190,232,222,.3)');
        halo.addColorStop(1, 'rgba(190,232,222,0)');
        context.fillStyle = halo;
        context.fillRect(x - radius * 7, y - radius * 7, radius * 14, radius * 14);
      }
      context.fillStyle = `rgba(232,246,238,${0.45 + random() * 0.45})`;
      context.beginPath();
      context.ellipse(x, y, radius, radius * (0.8 + random() * 0.4), random() * 3, 0, 7);
      context.fill();
    }
  }

  return { paint };
})();

/* ---------- tree ---------------------------------------------------- */

const Tree = (() => {
  const limbPoints = new Map();            // node id -> points along its limb, used to hang the cards

  /** Smooth curve through a handful of points, as evenly spread samples. */
  function smoothCurve(points, steps = 7) {
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i - 1] || points[i], b = points[i], c = points[i + 1], d = points[i + 2] || c;
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(axis => 0.5 * (2 * b[axis] + (c[axis] - a[axis]) * t
          + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t2
          + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t3)));
      }
    }
    out.push(points[points.length - 1]);
    return out;
  }

  /** A tapering strip of bark along a curve. */
  function bark(points, widths, random) {
    const curve = smoothCurve(points);
    const leftSide = [], rightSide = [];
    curve.forEach(([x, y], i) => {
      const before = curve[Math.max(0, i - 1)], after = curve[Math.min(curve.length - 1, i + 1)];
      const dx = after[0] - before[0], dy = after[1] - before[1], length = Math.hypot(dx, dy) || 1;
      const along = (i / (curve.length - 1)) * (widths.length - 1);
      const slot = Math.min(widths.length - 2, Math.floor(along));
      const half = lerp(widths[slot], widths[slot + 1], along - slot) / 2;
      const l = half * (0.9 + random() * 0.2), r = half * (0.9 + random() * 0.2);
      leftSide.push([x - (dy / length) * l, y + (dx / length) * l]);
      rightSide.push([x + (dy / length) * r, y - (dx / length) * r]);
    });
    return { d: cutPath([...leftSide, ...rightSide.reverse()], random, 5), curve };
  }

  /** A scalloped clump of foliage. */
  function clump(cx, cy, rx, ry, random) {
    const count = Math.max(9, Math.round((rx + ry) / 26));
    const points = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + random() * 0.2, reach = 0.84 + random() * 0.22;
      return [cx + Math.cos(angle) * rx * reach, cy + Math.sin(angle) * ry * reach];
    });
    let d = `M${round1(points[0][0])} ${round1(points[0][1])}`;
    points.forEach((a, i) => {
      const b = points[(i + 1) % count], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const push = 1.2 + random() * 0.14;
      d += `Q${round1(cx + (mx - cx) * push)} ${round1(cy + (my - cy) * push)} ${round1(b[0])} ${round1(b[1])}`;
    });
    return d + 'Z';
  }

  // Leaf outlines, 100 long, growing to the right from 0,0. Mostly oak, since this tree drops acorns.
  const LEAVES = {
    oak: ['M0 0C8-9 12-23 26-20 30-35 47-37 53-24 62-37 79-31 79-16 91-17 101-8 101 0 101 8 91 17 79 16 79 31 62 37 53 24 47 37 30 35 26 20 12 23 8 9 0 0Z',
          'M0 0C8-9 12-23 26-20 30-35 47-37 53-24 62-37 79-31 79-16 91-17 101-8 101 0Z'],
    plain: ['M0 0C22-33 68-32 100-2 70 30 24 33 0 0Z', 'M0 0C22-33 68-32 100-2Z'],
  };

  function leaf(x, y, angle, size, tint, kind) {
    const scale = round1(size) / 100, turn = Math.round(angle * 57.3);
    const place = (dx, dy) => `transform="translate(${round1(x + dx)} ${round1(y + dy)}) rotate(${turn}) scale(${scale.toFixed(2)})"`;
    return `<path class="leaf-shadow" d="${LEAVES[kind][0]}" ${place(2.5, 4)}/>`
      + `<g ${place(0, 0)}><path class="leaf leaf-${tint}" d="${LEAVES[kind][0]}"/>`
      + `<path class="leaf-fold" d="${LEAVES[kind][1]}"/><path class="leaf-vein" d="M3 0L86 0"/></g>`;
  }

  function build() {
    const random = seededRandom(TREE.seed);
    const { width, height } = SETTINGS.canvas;
    const back = [], front = [], limbs = [], roots = [], strings = [];

    for (const limb of TREE.limbs) {
      const target = nodeById.get(limb.to);
      const shape = bark([limb.start, ...limb.via, [target.x, target.y]], limb.width, random);
      limbPoints.set(limb.to, shape.curve);
      limbs.push(shape.d);
    }
    for (const twig of TREE.twigs) limbs.push(bark(twig.points, twig.width, random).d);
    for (const root of TREE.roots) roots.push(bark(root.points, root.width, random).d);
    const trunk = bark(TREE.trunk.points, TREE.trunk.widths, random).d;

    for (const cluster of TREE.leaves) {
      const node = nodeById.get(cluster.near);
      const cx = node.x + cluster.dx, cy = node.y + cluster.dy;
      back.push(`<path class="clump clump-1" d="${clump(cx - 8, cy - 10, cluster.rx * 1.06, cluster.ry * 1.1, random)}"/>`);
      back.push(`<path class="clump clump-2" d="${clump(cx + 14, cy + 6, cluster.rx * 0.82, cluster.ry * 0.82, random)}"/>`);
      for (let i = 0; i < cluster.count; i++) {
        // spread evenly around the clump, pointing outward and a little down
        const angle = i * 2.39996 + random() * 0.5;
        const reach = Math.sqrt((i + 0.5) / cluster.count) * (0.86 + random() * 0.2);
        const x = cx + Math.cos(angle) * cluster.rx * reach, y = cy + Math.sin(angle) * cluster.ry * reach;
        const heading = Math.atan2(Math.sin(angle) * 0.8 + 0.25, Math.cos(angle)) + (random() - 0.5) * 0.9;
        const tint = 1 + Math.floor(Math.pow(random(), 1.1) * 5);
        front.push(leaf(x, y, heading, 40 + random() * 30, tint, random() < 0.72 ? 'oak' : 'plain'));
      }
    }

    // Cards hang on strings from the nearest point of the CS limb.
    for (const card of [MAZE, TIMELAPSE]) {
      const from = limbPoints.get('cs').reduce((best, point) =>
        Math.abs(point[0] - card.x) < Math.abs(best[0] - card.x) ? point : best);
      strings.push(`<path class="string" d="M${round1(from[0])} ${round1(from[1])}L${card.x} ${card.y - card.h / 2 + 15}"/>`);
    }

    const slits = Array.from({ length: 9 }, (_, i) => {
      const x = 1150 + random() * 104, y = 1080 + i * 34 + random() * 16, length = 26 + random() * 34;
      return `M${round1(x)} ${round1(y)}q5 ${round1(length / 2)} 0 ${round1(length)}q-5 ${round1(-length / 2)} 0 ${round1(-length)}z`;
    }).join('');

    const hatch = Array.from({ length: Math.ceil(width / 200) }, (_, i) =>
      [0, 11, 22].map(step => `M${i * 200 + 40 + step} ${TREE.groundY}l-14 16`).join('')).join('');

    const grain = `url(#grain)`;
    const all = [...roots, ...limbs, trunk].join('');
    $('#tree').innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
        <defs><pattern id="grain" width="${PaperTexture.size}" height="${PaperTexture.size}" patternUnits="userSpaceOnUse">
          <image href="${grainTile}" width="${PaperTexture.size}" height="${PaperTexture.size}"/></pattern></defs>
        <path class="ground" d="M0 ${TREE.groundY}H${width}${hatch}"/>
                <g class="layer">${back.join('')}</g>
        ${strings.join('')}
        <g class="layer">${limbs.map(d => `<path class="bark bark-limb" d="${d}"/>`).join('')}</g>
        <g class="layer">${[...roots, trunk].map(d => `<path class="bark bark-trunk" d="${d}"/>`).join('')}</g>
        <path class="bark-slits" d="${slits}"/>
        <path fill="${grain}" d="${all}"/>
        <g>${front.join('')}</g>
      </svg>`;
  }

  return { build };
})();

/* ---------- artwork: swaps PNG and MP4 files in when they exist ---- */

const Artwork = (() => {
  const seen = new Map();                  // file name -> Promise<boolean>, so each file is only looked for once

  function imageExists(file) {
    if (!SETTINGS.lookForArtwork || !file) return Promise.resolve(false);
    if (!seen.has(file)) {
      seen.set(file, new Promise(resolve => {
        const image = new Image();
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = `assets/${file}`;
      }));
    }
    return seen.get(file);
  }

  /** Shows a placeholder drawing now and replaces it if the file turns up. */
  function fill(target, placeholder, file) {
    target.innerHTML = placeholder;
    imageExists(file).then(found => {
      if (found) target.replaceChildren(el('img', { src: `assets/${file}`, alt: '', draggable: 'false' }));
    });
    return target;
  }

  /** Tries video files in order. Resolves to a ready <video>, or null. */
  async function findVideo(files, poster) {
    if (!SETTINGS.lookForArtwork) return null;
    const posterFound = await imageExists(poster);
    for (const file of files) {
      const video = el('video', {
        controls: true, loop: true, playsinline: true, preload: 'metadata',
        poster: posterFound ? `assets/${poster}` : null,
      });
      video.muted = true;
      const found = await new Promise(resolve => {
        video.onloadedmetadata = () => resolve(true);
        video.onerror = () => resolve(false);
        video.src = `assets/${file}`;
      });
      if (found) return video;
    }
    return null;
  }

  return { imageExists, fill, findVideo };
})();

/* ---------- camera: pan, glide, clamp ------------------------------ */

const Camera = (() => {
  const viewport = $('#viewport'), sheet = $('#sheet');
  const { width, height } = SETTINGS.canvas;
  const EDGE = 70;                          // how much drafting table shows past the paper
  let x = 0, y = 0, queued = false, animation = 0;
  let dragging = false;
  let covered = { right: 0, bottom: 0 };    // screen space the drawer is sitting on

  /** Keeps one axis on the sheet, or centers it if the screen is bigger than the sheet. */
  const keep = (value, screen, sheetSize) => screen >= sheetSize + EDGE * 2
    ? (screen - sheetSize) / 2
    : clamp(value, screen - sheetSize - EDGE, EDGE);

  function moveTo(nextX, nextY) {
    x = keep(nextX, innerWidth - covered.right, width);
    y = keep(nextY, innerHeight - covered.bottom, height);
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }

  function draw() {
    queued = false;
    sheet.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    TitleBlock.refresh();
  }

  const dismissHint = () => $('#hint').classList.add('is-gone');

  const stop = () => { cancelAnimationFrame(animation); animation = 0; };

  /** Glides until canvas point (cx, cy) is in the middle of the visible area. */
  function panTo(cx, cy, instant = false) {
    stop();
    const goalX = keep((innerWidth - covered.right) / 2 - cx, innerWidth - covered.right, width);
    const goalY = keep((innerHeight - covered.bottom) / 2 - cy, innerHeight - covered.bottom, height);
    if (!instant) dismissHint();
    if (instant || calmMotion.matches) return moveTo(goalX, goalY);
    const fromX = x, fromY = y, start = performance.now();
    const duration = clamp(Math.hypot(goalX - x, goalY - y) * 0.9, 380, 1100);
    const step = now => {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      moveTo(lerp(fromX, goalX, eased), lerp(fromY, goalY, eased));
      animation = t < 1 ? requestAnimationFrame(step) : 0;
    };
    animation = requestAnimationFrame(step);
  }

  /** Slides back onto the sheet if the view has ended up past its edge. */
  const settle = () => panTo(innerWidth / 2 - x, innerHeight / 2 - y);

  /** After a flick the sheet keeps sliding and slows down. */
  function glide(speedX, speedY) {
    let last = performance.now();
    const step = now => {
      const elapsed = Math.min(now - last, 40); last = now;
      moveTo(x + speedX * elapsed, y + speedY * elapsed);
      const drag = Math.exp(-elapsed / 260);
      speedX *= drag; speedY *= drag;
      animation = Math.hypot(speedX, speedY) > 0.02 ? requestAnimationFrame(step) : 0;
    };
    animation = requestAnimationFrame(step);
  }

  function listen() {
    let pointer = null, startX = 0, startY = 0, lastX = 0, lastY = 0, lastTime = 0, speedX = 0, speedY = 0;

    viewport.addEventListener('pointerdown', event => {
      dragging = false;
      if (pointer !== null || event.button !== 0 || event.target.closest('[data-no-pan]')) return;
      stop();
      pointer = event.pointerId;
      startX = lastX = event.clientX; startY = lastY = event.clientY;
      lastTime = event.timeStamp; speedX = speedY = 0;
    });

    viewport.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer) return;
      if (!dragging) {
        if (Math.hypot(event.clientX - startX, event.clientY - startY) < 6) return;   // still a click
        dragging = true;
        viewport.setPointerCapture(pointer);
        viewport.classList.add('is-dragging');
        Links.hide();
        dismissHint();
      }
      const elapsed = Math.max(1, event.timeStamp - lastTime);
      const dx = event.clientX - lastX, dy = event.clientY - lastY;
      speedX = lerp(speedX, dx / elapsed, 0.35); speedY = lerp(speedY, dy / elapsed, 0.35);
      lastX = event.clientX; lastY = event.clientY; lastTime = event.timeStamp;
      moveTo(x + dx, y + dy);
    });

    const release = event => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      viewport.classList.remove('is-dragging');
      if (dragging && event.timeStamp - lastTime < 60 && !calmMotion.matches) glide(speedX, speedY);
    };
    viewport.addEventListener('pointerup', release);
    viewport.addEventListener('pointercancel', release);

    // Letting go after a drag should not also count as clicking a node.
    viewport.addEventListener('click', event => {
      if (dragging) { event.stopPropagation(); event.preventDefault(); dragging = false; }
    }, true);

    viewport.addEventListener('wheel', event => {
      if (event.ctrlKey) return;            // leave pinch and browser zoom alone
      event.preventDefault();
      stop();
      const unit = event.deltaMode === 1 ? 32 : 1;
      moveTo(x - event.deltaX * unit, y - event.deltaY * unit);
      dismissHint();
    }, { passive: false });

    addEventListener('keydown', event => {
      const move = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
      if (!move || event.defaultPrevented || event.target.closest?.('.drawer, dialog, .guide, [data-no-pan]')) return;
      event.preventDefault();
      panTo(toSheet(0, 0).x + innerWidth / 2 - move[0] * 220, toSheet(0, 0).y + innerHeight / 2 - move[1] * 220);
    });

    setTimeout(dismissHint, 8000);
    addEventListener('resize', () => moveTo(x, y));
    // Browsers scroll focused things into view on their own, which would shift the sheet.
    viewport.addEventListener('scroll', () => viewport.scrollTo(0, 0));
  }

  const toSheet = (screenX, screenY) => ({ x: screenX - x, y: screenY - y });

  return {
    listen, panTo, settle, toSheet,
    get isDragging() { return dragging; },
    setCovered(right, bottom) { covered = { right, bottom }; },
  };
})();

/* ---------- title block: live coordinates and status line ---------- */

const TitleBlock = (() => {
  const outX = $('#coord-x'), outY = $('#coord-y'), status = $('#status');
  const { width, height } = SETTINGS.canvas;
  let mouseX = innerWidth / 2, mouseY = innerHeight / 2, queued = false, timer = 0;
  const digits = value => String(Math.round(value)).padStart(4, '0');

  function refresh() {
    queued = false;
    const point = Camera.toSheet(mouseX, mouseY);
    outX.textContent = digits(clamp(point.x, 0, width));
    outY.textContent = digits(clamp(point.y, 0, height));
  }

  function listen() {
    addEventListener('pointermove', event => {
      mouseX = event.clientX; mouseY = event.clientY;
      if (!queued) { queued = true; requestAnimationFrame(refresh); }
    }, { passive: true });
    say(STATUS.idle);
  }

  /** Shows a line. With `hold`, it goes back to the idle line after that many ms. */
  function say(text, hold = 0) {
    clearTimeout(timer);
    status.textContent = text;
    if (hold) timer = setTimeout(() => { status.textContent = STATUS.idle; }, hold);
  }

  return { listen, refresh, say, rest: () => say(STATUS.idle) };
})();

/* ---------- nodes --------------------------------------------------- */

const Nodes = (() => {
  const elements = new Map();

  const placeholderFor = node => node.id === 'books' ? ART.hollow(BOOKS) : ART[node.id] || ART.acorn;

  function build() {
    const layer = $('#nodes');
    NODES.forEach((node, index) => {
      const random = seededRandom(index * 97 + 5);
      const art = el('span', { class: 'node__art' });
      Artwork.fill(art, placeholderFor(node), `node-${node.id}.png`);

      const button = el('button', {
        class: `node${node.small ? ' node--small' : ''}`, type: 'button', 'data-id': node.id,
        '--x': `${node.x}px`, '--y': `${node.y}px`, '--w': `${node.w}px`, '--h': `${node.h}px`,
        '--art': `${node.art}px`, '--overlap': `${node.overlap}px`,
        '--paper': `var(--paper-${node.paper})`, '--ink': `var(--ink-on-${node.paper}, var(--ink-on-paper))`,
        '--tilt': `${round1((random() - 0.5) * 2.4)}deg`,
      },
        el('span', { class: 'node__cut' },
          el('span', { class: 'node__under', style: `clip-path:path("${cutLabel(node.w + 12, node.h + 12, random, 20)}")` }),
          el('span', { class: 'node__sheet', style: `clip-path:path("${cutLabel(node.w, node.h, random, 16)}")` })),
        art,
        el('span', { class: 'node__title' }, node.title));

      elements.set(node.id, button);
      layer.append(button);
    });

    // One set of listeners for the whole layer.
    layer.addEventListener('pointerover', event => {
      const button = event.target.closest('.node');
      if (!button || event.pointerType === 'touch' || Camera.isDragging) return;
      if (button.contains(event.relatedTarget)) return;
      lookAt(button.dataset.id);
    });
    layer.addEventListener('pointerout', event => {
      const button = event.target.closest('.node');
      if (button && !button.contains(event.relatedTarget)) lookAway();
    });
    layer.addEventListener('focusin', event => {
      const button = event.target.closest('.node');
      if (!button?.matches(':focus-visible')) return;
      const node = nodeById.get(button.dataset.id);
      Camera.panTo(node.x, node.y);
      lookAt(node.id);
    });
    layer.addEventListener('focusout', lookAway);
    layer.addEventListener('click', event => {
      const button = event.target.closest('.node');
      if (button) open(button.dataset.id);
    });
  }

  function lookAt(id) {
    if (RouteMap.isOpen) return;
    Links.show(id);
    TitleBlock.say(STATUS.hover(nodeById.get(id).links.length));
  }
  function lookAway() {
    if (RouteMap.isOpen) return;
    // While a node is open, its own connections stay on the paper.
    if (Drawer.openId) Links.show(Drawer.openId); else Links.hide();
    TitleBlock.rest();
  }

  function open(id) {
    Drawer.open(nodeById.get(id));
    Acorns.award(id);
  }

  return { build, open, elements, placeholderFor };
})();

/* ---------- dashed lines that draw themselves ---------------------- */

let lineCount = 0;

/**
 * Puts a dashed line on the grid and measures it once.
 * The dashes never move. A solid line in a mask slides along them with
 * stroke-dashoffset, so they stay crisp while the line appears.
 */
function makeDashedLine(pathData, className = '') {
  const wires = $('#wires');
  const id = `reveal-${++lineCount}`;
  const group = svgEl('g', { class: `wire ${className}` });
  const mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse' });
  const reveal = svgEl('path', { d: pathData, class: 'wire__reveal', pathLength: 1 });
  const inked = svgEl('g', { mask: `url(#${id})` });
  const line = svgEl('path', { d: pathData, class: 'wire__line' });
  mask.append(reveal);
  inked.append(svgEl('path', { d: pathData, class: 'wire__halo' }), line);
  group.append(mask, inked);
  wires.append(group);

  const box = line.getBBox();
  for (const [key, value] of Object.entries({ x: box.x - 20, y: box.y - 20, width: box.width + 40, height: box.height + 40 })) {
    mask.setAttribute(key, value);
  }

  // The lookup table: evenly spaced points along the line.
  const length = line.getTotalLength(), COUNT = 160;
  const table = new Float32Array((COUNT + 1) * 2);
  for (let i = 0; i <= COUNT; i++) {
    const point = line.getPointAtLength((i / COUNT) * length);
    table[i * 2] = point.x; table[i * 2 + 1] = point.y;
  }

  /** Position at a distance along the line. O(1). */
  function at(distance) {
    const f = clamp(distance / length, 0, 1) * COUNT;
    const i = Math.min(COUNT - 1, f | 0), t = f - i;
    return [lerp(table[i * 2], table[i * 2 + 2], t), lerp(table[i * 2 + 1], table[i * 2 + 3], t)];
  }

  /** Draws from the start, or from the far end when `backwards`. */
  function draw(duration, backwards = false) {
    group.classList.add('is-drawn');
    reveal.getAnimations().forEach(animation => animation.cancel());
    if (calmMotion.matches) return;
    reveal.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: backwards ? 2 : 0 }],
      { duration, easing: 'cubic-bezier(.45,.05,.35,1)' });
  }

  return { group, length, at, draw, erase: () => group.classList.remove('is-drawn') };
}

/* ---------- critters: anything that travels along a line ----------- */

const Critters = (() => {
  const running = new Set();
  let frame = 0, last = 0;

  /**
   * options: element, line, from, to (distances), speed,
   *          hop, stride, loop (go round and round instead of back and forth), delay
   */
  function start(options) {
    const span = Math.abs(options.to - options.from);
    const runner = {
      hop: 0, loop: false, ...options,
      travelled: 0, span, forward: 1, wait: options.delay || 0, facing: 1,
      // stretch the hops a little so the last one lands exactly at the end
      stride: options.stride ? span / Math.max(1, Math.round(span / options.stride)) : 0,
    };
    runner.direction = options.to >= options.from ? 1 : -1;
    if (calmMotion.matches) runner.travelled = options.loop ? 0 : span;
    place(runner);
    runner.element.classList.add('is-out');
    if (calmMotion.matches) return () => runner.element.classList.remove('is-out');
    running.add(runner);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    return () => { running.delete(runner); runner.element.classList.remove('is-out'); };
  }

  function tick(now) {
    const elapsed = Math.min(now - last, 50); last = now;
    for (const runner of running) {
      if (runner.wait > 0) { runner.wait -= elapsed; continue; }
      runner.travelled += runner.forward * runner.speed * elapsed / 1000;
      if (runner.loop) runner.travelled %= runner.span;
      else if (runner.travelled >= runner.span || runner.travelled <= 0) {
        runner.travelled = clamp(runner.travelled, 0, runner.span);
        runner.forward *= -1;
        runner.wait = 900;                  // a breather at each end
      }
      place(runner);
    }
    frame = running.size ? requestAnimationFrame(tick) : 0;
  }

  function place(runner) {
    const distance = runner.from + runner.direction * runner.travelled;
    const [x, y] = runner.line.at(distance);
    const [aheadX] = runner.line.at(distance + runner.direction * runner.forward * 6);
    if (Math.abs(aheadX - x) > 0.4) runner.facing = aheadX > x ? 1 : -1;
    const phase = runner.stride ? (runner.travelled / runner.stride) % 1 : 0;
    const lift = Math.sin(phase * Math.PI) * runner.hop;
    const tip = runner.hop ? -Math.cos(phase * Math.PI) * 11 * (lift > 0.5 ? 1 : 0) * runner.forward : 0;
    runner.element.style.transform =
      `translate3d(${x.toFixed(1)}px, ${(y - lift).toFixed(1)}px, 0) scaleX(${runner.facing}) rotate(${tip.toFixed(1)}deg)`;
  }

  return { start };
})();

/* ---------- links between nodes ------------------------------------ */

const Links = (() => {
  const drawn = new Map();                 // link id -> { line, near, far, callout, chipmunk }
  let current = null, cleanups = [];

  /** Distance along the line at which it leaves a node's label. */
  function edgeOf(line, node, fromEnd) {
    for (let d = 0; d < line.length / 2; d += 6) {
      const [x, y] = line.at(fromEnd ? line.length - d : d);
      // keep the chipmunk clear of the lettering (from below) and the illustration (from above)
      const overArt = Math.abs(x - node.x) < node.art / 2 ? node.art - node.overlap : 0;
      const reach = node.h / 2 + (y > node.y ? 50 : 6 + overArt);
      if (Math.abs(x - node.x) > node.w / 2 + 16 || Math.abs(y - node.y) > reach) return fromEnd ? line.length - d : d;
    }
    return fromEnd ? line.length : 0;
  }

  function build() {
    for (const link of LINKS) {
      const a = nodeById.get(link.from), b = nodeById.get(link.to);
      if (!a || !b) { console.warn(`LINKS: "${link.id}" points at a node that does not exist.`); continue; }
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const controlX = (a.x + b.x) / 2 - ((b.y - a.y) / length) * link.bend;
      const controlY = (a.y + b.y) / 2 + ((b.x - a.x) / length) * link.bend;
      const line = makeDashedLine(`M${a.x} ${a.y}Q${round1(controlX)} ${round1(controlY)} ${b.x} ${b.y}`);

      // callout and the thin leader line that ties it to the link
      const [px, py] = line.at(line.length * link.labelAt);
      const cx = px + link.nudge[0], cy = py + link.nudge[1];
      line.group.append(
        svgEl('path', { class: 'wire__leader', d: `M${round1(px)} ${round1(py)}L${round1(cx)} ${round1(cy)}` }),
        svgEl('circle', { class: 'wire__dot', cx: round1(px), cy: round1(py), r: 4.5 }));
      const callout = el('div', { class: 'callout', '--x': `${round1(cx)}px`, '--y': `${round1(cy)}px` },
        el('strong', {}, link.label), el('span', {}, link.why));
      $('#callouts').append(callout);

      const chipmunk = Artwork.fill(el('div', { class: 'critter critter--chipmunk' }), ART.chipmunk, 'chipmunk.png');
      $('#critters').append(chipmunk);

      drawn.set(link.id, { line, callout, chipmunk, near: edgeOf(line, a, false), far: edgeOf(line, b, true) });
    }
  }

  function show(nodeId) {
    if (current === nodeId) return;
    hide();
    current = nodeId;
    const node = nodeById.get(nodeId);
    document.body.classList.add('is-tracing');
    node.links.forEach((linkId, order) => {
      const entry = drawn.get(linkId), link = linkById.get(linkId);
      if (!entry) return;
      const backwards = link.to === nodeId;
      const otherId = backwards ? link.from : link.to;
      const pause = order * 160;
      const timer = setTimeout(() => {
        entry.line.draw(SETTINGS.lineDrawMs, backwards);
        entry.callout.classList.add('is-shown');
        cleanups.push(Critters.start({
          element: entry.chipmunk, line: entry.line, delay: 320,
          from: backwards ? entry.far : entry.near, to: backwards ? entry.near : entry.far,
          speed: SETTINGS.hop.speed, hop: SETTINGS.hop.height, stride: SETTINGS.hop.stride,
        }));
      }, pause);
      const other = Nodes.elements.get(otherId);
      other?.classList.add('is-linked');
      cleanups.push(() => {
        clearTimeout(timer);
        entry.line.erase();
        entry.callout.classList.remove('is-shown');
        other?.classList.remove('is-linked');
      });
    });
  }

  function hide() {
    if (current === null) return;
    current = null;
    document.body.classList.remove('is-tracing');
    cleanups.forEach(cleanup => cleanup());
    cleanups = [];
  }

  return { build, show, hide };
})();

/* ---------- route map (the bike) ----------------------------------- */

const RouteMap = (() => {
  let line = null, stops = null, rider = null, stopRider = null, isOpen = false;

  function build() {
    const bike = nodeById.get('bike');
    const start = [bike.x - 60, bike.y - 70];
    const points = [start, ...ROUTE.stops.map(stop => [stop.x, stop.y])];
    // closed smooth curve through every point
    const n = points.length;
    let d = `M${points[0].join(' ')}`;
    for (let i = 0; i < n; i++) {
      const p = points[(i - 1 + n) % n], a = points[i], b = points[(i + 1) % n], q = points[(i + 2) % n];
      d += `C${round1(a[0] + (b[0] - p[0]) / 6)} ${round1(a[1] + (b[1] - p[1]) / 6)} `
         + `${round1(b[0] - (q[0] - a[0]) / 6)} ${round1(b[1] - (q[1] - a[1]) / 6)} ${b[0]} ${b[1]}`;
    }
    line = makeDashedLine(d, 'wire--route');

    stops = svgEl('g', { class: 'route-stops' });
    ROUTE.stops.filter(stop => stop.name).forEach((stop, i) => {
      const left = stop.side === 'left';
      const group = svgEl('g', { transform: `translate(${stop.x} ${stop.y})`, style: `transition-delay:${400 + i * 260}ms` });
      const name = svgEl('text', { x: left ? -26 : 26, y: 6, 'text-anchor': left ? 'end' : 'start' });
      name.textContent = stop.name;
      const number = svgEl('text', { class: 'route-number', x: 0, y: 6, 'text-anchor': 'middle' });
      number.textContent = i + 1;
      group.append(svgEl('circle', { r: 16 }), number, name);
      stops.append(group);
    });
    $('#wires').append(stops);

    rider = Artwork.fill(el('div', { class: 'critter critter--rider' }), ART.bike, 'node-bike.png');
    $('#critters').append(rider);
  }

  function open() {
    if (isOpen) return;
    Links.hide();
    isOpen = true;
    if (!line) build();                     // drawn the first time someone finds the bike
    document.body.classList.add('is-routing');
    line.draw(2400);
    stops.classList.add('is-shown');
    stopRider = Critters.start({ element: rider, line, from: 0, to: line.length, speed: 190, loop: true, delay: 1500 });
    TitleBlock.say(STATUS.route);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    document.body.classList.remove('is-routing');
    line.erase();
    stops.classList.remove('is-shown');
    stopRider();
    TitleBlock.rest();
  }

  return { open, close, get isOpen() { return isOpen; } };
})();

/* ---------- mazes --------------------------------------------------- */

const NORTH = 1, EAST = 2, SOUTH = 4, WEST = 8;
const STEPS = [[NORTH, 0, -1, SOUTH], [EAST, 1, 0, WEST], [SOUTH, 0, 1, NORTH], [WEST, -1, 0, EAST]];

/** Carves a maze with one path between any two cells. O(cells). Each cell stores its open sides. */
function carveMaze(cols, rows, random = Math.random) {
  const open = new Uint8Array(cols * rows);
  const visited = new Uint8Array(cols * rows);
  const trail = [Math.floor(random() * open.length)];
  visited[trail[0]] = 1;
  while (trail.length) {
    const cell = trail[trail.length - 1], x = cell % cols, y = (cell / cols) | 0;
    const choices = STEPS.filter(([, dx, dy]) => {
      const nx = x + dx, ny = y + dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !visited[ny * cols + nx];
    });
    if (!choices.length) { trail.pop(); continue; }
    const [side, dx, dy, opposite] = choices[Math.floor(random() * choices.length)];
    const next = (y + dy) * cols + x + dx;
    open[cell] |= side; open[next] |= opposite; visited[next] = 1;
    trail.push(next);
  }
  return open;
}

/**
 * Opens a second way out of every dead end, so each path loops back into
 * another. `inside` limits it to part of the grid. O(cells).
 */
function removeDeadEnds(open, cols, rows, random = Math.random, inside = () => true) {
  const exits = sides => STEPS.filter(([side]) => sides & side).length;
  for (let cell = 0; cell < open.length; cell++) {
    const x = cell % cols, y = (cell / cols) | 0;
    if (!inside(x, y) || exits(open[cell]) > 1) continue;
    const walls = STEPS.filter(([side, dx, dy]) => {
      const nx = x + dx, ny = y + dy;
      return !(open[cell] & side) && nx >= 0 && ny >= 0 && nx < cols && ny < rows && inside(nx, ny);
    });
    // joining two dead ends keeps the most walls standing
    const best = walls.filter(([, dx, dy]) => exits(open[cell + dx + dy * cols]) === 1);
    const from = best.length ? best : walls;
    const [side, dx, dy, opposite] = from[Math.floor(random() * from.length)];
    open[cell] |= side;
    open[cell + dx + dy * cols] |= opposite;
  }
  return open;
}

/** Turns cells into as few straight walls as possible: [x1, y1, x2, y2] in cell units. */
function mazeWalls(open, cols, rows) {
  const walls = [];
  for (let y = 1; y < rows; y++) {
    for (let x = 0, from = -1; x <= cols; x++) {
      const solid = x < cols && !(open[y * cols + x] & NORTH);
      if (solid && from < 0) from = x;
      if (!solid && from >= 0) { walls.push([from, y, x, y]); from = -1; }
    }
  }
  for (let x = 1; x < cols; x++) {
    for (let y = 0, from = -1; y <= rows; y++) {
      const solid = y < rows && !(open[y * cols + x] & WEST);
      if (solid && from < 0) from = y;
      if (!solid && from >= 0) { walls.push([x, from, x, y]); from = -1; }
    }
  }
  return walls;
}

/** The stand-in for the timelapse: a maze whose walls draw themselves. */
function timelapsePlaceholder(caption, seed = 4) {
  const cols = 16, rows = 9, unit = 20;
  const random = seededRandom(seed);
  const walls = mazeWalls(removeDeadEnds(carveMaze(cols, rows, random), cols, rows, random), cols, rows);
  walls.sort((a, b) => (a[0] + a[1] * 0.6) - (b[0] + b[1] * 0.6));
  // the box comes first, then the paths
  walls.unshift([0, 0, cols, 0], [cols, 0, cols, rows - 1], [cols, rows, 0, rows], [0, rows, 0, 1]);
  const strokes = walls.map(([x1, y1, x2, y2], i) =>
    `<path pathLength="1" style="--i:${i}" d="M${x1 * unit} ${y1 * unit}L${x2 * unit} ${y2 * unit}"/>`).join('');
  return `<svg viewBox="-12 -12 ${cols * unit + 24} ${rows * unit + 24}" aria-hidden="true"><g class="drawing">${strokes}</g></svg>
    <span class="timelapse__caption">${caption}</span>`;
}

/**
 * The playable mini maze. The maze proper sits inside a ring of open
 * cells, so there are two honest ways to reach the acorn: through the
 * walls, or around the outside.
 */
const MiniMaze = (() => {
  const cols = MAZE.cols + 2, rows = MAZE.rows + 2, unit = 28;
  let open, cell, goal, start, startedAt, wentInside, finished, trail, timer = 0;
  let board, wallPath, trailPath, token, prize, message, clock;

  function newMaze() {
    const inner = carveMaze(MAZE.cols, MAZE.rows);
    open = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const inside = x > 0 && y > 0 && x < cols - 1 && y < rows - 1;
        if (inside) { open[i] = inner[(y - 1) * MAZE.cols + x - 1]; continue; }
        // the outer ring is one open path
        if (y === 0 || y === rows - 1) { if (x > 0) open[i] |= WEST; if (x < cols - 1) open[i] |= EAST; }
        if (x === 0 || x === cols - 1) { if (y > 0) open[i] |= NORTH; if (y < rows - 1) open[i] |= SOUTH; }
      }
    }
    const door = () => 1 + Math.floor(Math.random() * MAZE.rows);
    const inRow = door(), outRow = door();
    start = inRow * cols;
    goal = outRow * cols + cols - 1;
    open[start] |= EAST; open[start + 1] |= WEST;
    open[goal] |= WEST; open[goal - 1] |= EAST;
    removeDeadEnds(open, cols, rows, Math.random, (x, y) => x > 0 && y > 0 && x < cols - 1 && y < rows - 1);

    cell = start; trail = [start]; startedAt = 0; wentInside = false; finished = false;
    clearInterval(timer);
    clock.textContent = '0.0 s';
    message.textContent = 'Every path loops back. Drag the chipmunk to the acorn.';
    wallPath.setAttribute('d', mazeWalls(open, cols, rows)
      .map(([x1, y1, x2, y2]) => `M${x1 * unit} ${y1 * unit}L${x2 * unit} ${y2 * unit}`).join(''));
    place(prize, goal);
    prize.classList.remove('is-taken');
    redraw();
  }

  const center = i => [(i % cols + 0.5) * unit, (((i / cols) | 0) + 0.5) * unit];
  const place = (element, i) => { const [x, y] = center(i); element.setAttribute('transform', `translate(${x} ${y})`); };

  function redraw() {
    place(token, cell);
    trailPath.setAttribute('d', 'M' + trail.map(i => center(i).join(' ')).join('L'));
  }

  /** One step in a direction, if there is no wall. */
  function step(dx, dy) {
    const move = STEPS.find(([, sx, sy]) => sx === dx && sy === dy);
    if (finished || !move || !(open[cell] & move[0])) return false;
    if (!startedAt) {
      startedAt = performance.now();
      timer = setInterval(() => { clock.textContent = `${seconds()} s`; }, 100);
    }
    cell += dx + dy * cols;
    const x = cell % cols, y = (cell / cols) | 0;
    if (x > 0 && y > 0 && x < cols - 1 && y < rows - 1) wentInside = true;
    // stepping back along the trail erases it
    if (trail[trail.length - 2] === cell) trail.pop(); else trail.push(cell);
    if (cell === goal) finish();
    return true;
  }

  const seconds = () => ((performance.now() - startedAt) / 1000).toFixed(1);

  function finish() {
    finished = true;
    clearInterval(timer);
    const time = seconds();
    clock.textContent = `${time} s`;
    prize.classList.add('is-taken');
    message.textContent = wentInside
      ? `Solved in ${time} seconds, and not one dead end.`
      : `You went around it in ${time} seconds. Same.`;
    TitleBlock.say(wentInside ? STATUS.solved : STATUS.bypass, 5000);
  }

  /** Walks toward the pointer until a wall stops it. Every step gets closer, so this always ends. */
  function walkToward(event) {
    const box = board.getBoundingClientRect();
    const tx = clamp(Math.floor((event.clientX - box.left) / box.width * cols), 0, cols - 1);
    const ty = clamp(Math.floor((event.clientY - box.top) / box.height * rows), 0, rows - 1);
    for (;;) {
      const dx = tx - cell % cols, dy = ty - ((cell / cols) | 0);
      const across = [Math.sign(dx), 0], down = [0, Math.sign(dy)];
      const [first, second] = Math.abs(dx) >= Math.abs(dy) ? [across, down] : [down, across];
      if (!((first[0] || first[1]) && step(...first)) && !((second[0] || second[1]) && step(...second))) break;
    }
    redraw();
  }

  function build() {
    const random = seededRandom(64);
    clock = el('span', { class: 'maze__clock' });
    message = el('p', { class: 'maze__message', 'aria-live': 'polite' });
    board = svgEl('svg', {
      viewBox: `0 0 ${cols * unit} ${rows * unit}`, class: 'maze__board', tabindex: 0, role: 'group',
      'aria-label': 'Mini maze. Use the arrow keys to move the chipmunk to the acorn.',
    });
    wallPath = svgEl('path', { class: 'maze__walls' });
    trailPath = svgEl('path', { class: 'maze__trail' });
    prize = svgEl('g', { class: 'maze__prize' });
    prize.innerHTML = `<g transform="translate(-10 -12) scale(.5)">${ART.acorn.replace(/<\/?svg[^>]*>/g, '')}</g>`;
    token = svgEl('g', { class: 'maze__token' });
    token.innerHTML = `<g transform="translate(-15 -12) scale(.36)">${ART.chipmunk.replace(/<\/?svg[^>]*>/g, '')}</g>`;
    board.append(trailPath, wallPath, prize, token);

    board.addEventListener('pointerdown', event => { board.setPointerCapture(event.pointerId); walkToward(event); });
    board.addEventListener('pointermove', event => { if (event.buttons) walkToward(event); });
    board.addEventListener('keydown', event => {
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!move) return;
      event.preventDefault();
      step(...move); redraw();
    });

    $('#hangers').append(hanger(MAZE, random, 'maze',
      el('div', { class: 'hanger__head' }, el('h2', {}, MAZE.title), clock),
      board, message,
      el('button', { class: 'button button--teal', type: 'button', onclick: newMaze }, 'New maze')));
    newMaze();
  }

  function visit() {
    Camera.panTo(MAZE.x, MAZE.y);
    board.focus({ preventScroll: true });
  }

  return { build, visit };
})();

/** A cut-paper card hanging from the branch on a string. */
function hanger(place, random, name, ...children) {
  return el('section', {
    class: `hanger hanger--${name}`, 'data-no-pan': true, 'aria-label': place.title,
    '--x': `${place.x}px`, '--y': `${place.y}px`, '--w': `${place.w}px`, '--h': `${place.h}px`,
  },
    el('div', { class: 'hanger__cut' },
      el('div', { class: 'hanger__sheet', style: `clip-path:path("${cutLabel(place.w, place.h, random, 14)}")` })),
    el('div', { class: 'hanger__body' }, ...children));
}

const Timelapse = (() => {
  /** Puts the video in `stage` if a file exists, otherwise the self-drawing maze. */
  async function mount(stage, files, caption) {
    stage.innerHTML = timelapsePlaceholder(caption);
    const video = await Artwork.findVideo(files, TIMELAPSE.poster);
    if (video) { stage.replaceChildren(video); stage.classList.add('has-video'); }
    return video;
  }
  /** Restarts the drawing (or the video). */
  function replay(stage) {
    const video = stage.querySelector('video');
    if (video) { video.currentTime = 0; video.play().catch(() => {}); return; }
    stage.classList.remove('is-drawing');
    void stage.offsetWidth;
    stage.classList.add('is-drawing');
  }
  function build() {
    const stage = el('div', { class: 'timelapse' });
    $('#hangers').append(hanger(TIMELAPSE, seededRandom(31), 'timelapse',
      el('div', { class: 'hanger__head' }, el('h2', {}, TIMELAPSE.title)), stage));
    mount(stage, [TIMELAPSE.video], TIMELAPSE.caption);
    stage.addEventListener('pointerenter', () => { if (!stage.classList.contains('has-video')) replay(stage); });
  }
  return { build, mount, replay };
})();

/* ---------- drawer: two-layer reading ------------------------------ */

const Drawer = (() => {
  const drawer = $('#drawer'), body = $('#drawer-body');
  let openId = null, noteCount = 0;

  /* Extra sections, chosen with "extra" on a node. Add your own here:
     a function that returns an element (or null). */
  const EXTRAS = {
    books: () => el('section', { class: 'drawer__section' },
      el('h3', {}, 'Bookmarks'),
      el('ul', { class: 'bookmarks' }, ...BOOKS.map(bookmark))),

    maze: () => el('section', { class: 'drawer__section' },
      el('h3', {}, 'On this branch'),
      el('p', {}, 'A small maze hangs below, made the way I draw them. Or you could bypass it.'),
      el('button', { class: 'button button--teal', type: 'button', onclick: () => { close(false); MiniMaze.visit(); } }, 'Play the maze')),

    route: () => el('section', { class: 'drawer__section' },
      el('h3', {}, ROUTE.title),
      ROUTE.intro ? el('p', {}, ROUTE.intro) : null,
      el('ol', { class: 'stops' }, ...ROUTE.stops.filter(stop => stop.name).map(stop => el('li', {}, stop.name)))),

    kitchen: kitchenLine,
    scale: thinkingScale,
  };

  /** A slider that sets one station's speed and shows what piles up elsewhere. */
  function kitchenLine() {
    const piles = KITCHEN.spots.map(() => el('div', { class: 'pile__stack' }));
    const says = el('p', { class: 'kitchen__says', 'aria-live': 'polite' });
    const slider = el('input', {
      type: 'range', min: 0, max: KITCHEN.settings.length - 1, step: 1, value: KITCHEN.startAt,
      'aria-label': 'Speed of the hot food station', oninput: () => update(),
    });
    function update() {
      const setting = KITCHEN.settings[slider.value];
      setting.piles.forEach((count, i) => {
        const stack = piles[i];
        while (stack.children.length < count) stack.prepend(el('span', { class: 'plate' }));
        while (stack.children.length > count) stack.firstChild.remove();
        stack.classList.toggle('is-swamped', count > 3);
      });
      says.textContent = setting.says;
      slider.setAttribute('aria-valuetext', setting.says);
    }
    update();
    return el('section', { class: 'drawer__section kitchen' },
      el('h3', {}, KITCHEN.title), el('p', {}, KITCHEN.intro),
      el('div', { class: 'piles', 'aria-hidden': 'true' },
        ...KITCHEN.spots.map((spot, i) => el('div', { class: 'pile' }, piles[i], el('span', {}, spot)))),
      el('div', { class: 'kitchen__speed' }, el('span', {}, 'slower'), slider, el('span', {}, 'faster')),
      says);
  }

  /** A balance that tips toward whichever thought came last, and levels out at the end. */
  function thinkingScale() {
    let next = 0;
    const counts = { left: 0, right: 0 };
    const drawing = el('div', { class: 'scale__drawing', 'aria-hidden': 'true', html: ART.balance });
    const list = el('ul', { class: 'scale__thoughts', 'aria-live': 'polite' });
    const button = el('button', { class: 'button button--teal', type: 'button', onclick: add }, 'Add a thought');

    function add() {
      if (next > SCALE.thoughts.length) return reset();
      if (next === SCALE.thoughts.length) {
        list.append(el('li', { class: 'handwritten is-ending' }, SCALE.ending));
        drawing.dataset.tips = 'level';
        button.textContent = 'Start over';
      } else {
        const { side, text } = SCALE.thoughts[next];
        list.append(el('li', { class: `handwritten is-${side}` }, text));
        drawing.dataset.tips = side;
        drawing.querySelectorAll(`.pan--${side} .weight`)[counts[side]++]?.classList.add('is-on');
        if (next === SCALE.thoughts.length - 1) button.textContent = 'Okay, enough';
      }
      next++;
      button.scrollIntoView({ block: 'nearest', behavior: calmMotion.matches ? 'auto' : 'smooth' });
    }

    function reset() {
      next = counts.left = counts.right = 0;
      list.replaceChildren();
      drawing.dataset.tips = 'level';
      drawing.querySelectorAll('.weight').forEach(weight => weight.classList.remove('is-on'));
      button.textContent = 'Add a thought';
    }

    return el('section', { class: 'drawer__section' },
      el('h3', {}, SCALE.title), el('p', {}, SCALE.intro), drawing, list, button);
  }

  const fieldwork = entry => el('li', {},
    el('strong', {}, entry.role),
    entry.place || entry.when ? el('span', { class: 'fieldwork__where' }, [entry.place, entry.when].filter(Boolean).join(', ')) : null,
    entry.what ? el('p', {}, entry.what) : null);

  /** A button that opens the element after it. Used by margin notes and bookmarks. */
  function disclosure(button, panelContent) {
    const id = `note-${++noteCount}`;
    const panel = el('div', { class: 'aside', id }, el('div', { class: 'aside__inner' }, ...panelContent));
    panel.inert = true;
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id);
    button.addEventListener('click', () => {
      const opening = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(opening));
      panel.classList.toggle('is-open', opening);
      panel.inert = !opening;
    });
    return [button, panel];
  }

  function bookmark(book) {
    const cover = Artwork.fill(el('span', { class: 'bookmark__cover' }), '', book.cover);
    return el('li', { '--paper': `var(--paper-${book.paper})`, '--ink': `var(--ink-on-${book.paper}, var(--ink-on-paper))` },
      ...disclosure(
        el('button', { class: 'bookmark', type: 'button' }, cover,
          el('span', { class: 'bookmark__text' }, el('strong', {}, book.title), el('span', {}, book.author))),
        [el('p', { class: 'handwritten' }, book.note)]));
  }

  const marginNote = (note, i) => el('li', {}, ...disclosure(
    el('button', { class: 'pill', type: 'button' },
      el('span', { class: 'pill__doodle', html: ART.doodles[i % ART.doodles.length] }), note.pill),
    [el('p', { class: 'handwritten' }, note.text)]));

  function render(node) {
    const art = Artwork.fill(el('div', { class: 'drawer__art' }), Nodes.placeholderFor(node), `node-${node.id}.png`);
    drawer.style.setProperty('--paper', `var(--paper-${node.paper})`);
    drawer.style.setProperty('--ink', `var(--ink-on-${node.paper}, var(--ink-on-paper))`);
    body.replaceChildren(...[
      el('header', { class: 'drawer__head' }, el('h2', { id: 'drawer-title', tabindex: '-1' }, node.title), art),
      el('section', { class: 'drawer__section' },
        el('h3', {}, 'Surface story'), ...node.story.map(text => el('p', {}, text))),
      EXTRAS[node.extra]?.(),
      node.notes?.length ? el('section', { class: 'drawer__section' },
        el('h3', {}, 'Margin notes'), el('ul', { class: 'notes' }, ...node.notes.map(marginNote))) : null,
      node.work?.length ? el('section', { class: 'drawer__section' },
        el('h3', {}, 'Fieldwork'), el('ul', { class: 'fieldwork' }, ...node.work.map(fieldwork))) : null,
    ].filter(Boolean));
    body.scrollTop = 0;
  }

  function open(node) {
    openId = node.id;
    render(node);
    drawer.inert = false;
    drawer.classList.add('is-open');
    document.body.classList.add('has-drawer');
    FieldGuide.close();

    // Slide the map so the node is not hidden behind the drawer.
    const sheetStyle = matchMedia('(max-width: 720px)').matches;
    Camera.setCovered(sheetStyle ? 0 : drawer.offsetWidth, sheetStyle ? drawer.offsetHeight : 0);
    if (node.extra === 'route') { RouteMap.open(); Camera.panTo(ROUTE.focus.x, ROUTE.focus.y); }
    else { RouteMap.close(); Links.show(node.id); Camera.panTo(node.x, node.y - 30); }
    $('#drawer-title').focus({ preventScroll: true });
  }

  function close(returnFocus = true) {
    if (!openId) return;
    const button = Nodes.elements.get(openId);
    openId = null;
    drawer.classList.remove('is-open');
    drawer.inert = true;
    document.body.classList.remove('has-drawer');
    Camera.setCovered(0, 0);
    Camera.settle();
    RouteMap.close();
    Links.hide();
    if (returnFocus) button.focus({ preventScroll: true });
  }

  function listen() {
    $('#drawer-close').addEventListener('click', () => close());
    addEventListener('keydown', event => {
      if (event.key !== 'Escape' || $('#bonus').open) return;
      if (openId) close(); else FieldGuide.close();
    });
  }

  return { open, close, listen, get openId() { return openId; } };
})();

/* ---------- acorns and the bonus artifact -------------------------- */

const Acorns = (() => {
  const KEY = 'aggieness-visited';
  const panel = $('#acorns'), slots = $('#acorn-slots'), count = $('#acorn-count'), hint = $('#acorn-hint');
  const bonusButton = $('#bonus-open'), bonus = $('#bonus'), stage = $('#bonus-stage');
  let visited = new Set(), stageReady = false;

  function load() {
    if (!SETTINGS.rememberAcorns) return;
    try { visited = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter(id => nodeById.has(id))); } catch { /* private mode */ }
  }
  function save() {
    if (!SETTINGS.rememberAcorns) return;
    try { localStorage.setItem(KEY, JSON.stringify([...visited])); } catch { /* private mode */ }
  }

  function render() {
    const total = visited.size, needed = SETTINGS.acornsForBonus;
    [...slots.children].forEach((slot, i) => slot.classList.toggle('is-full', i < total));
    count.textContent = `${total} acorn${total === 1 ? '' : 's'}`;
    const left = needed - total;
    hint.textContent = left > 0
      ? `Visit ${left} more ${left === 1 ? 'spot' : 'spots'} to unlock a bonus.`
      : total < NODES.length ? 'Bonus unlocked. There are more to find.' : 'That is every acorn on the tree.';
    bonusButton.hidden = left > 0;
  }

  /** One acorn per node, first visit only. */
  function award(id) {
    if (visited.has(id)) return;
    visited.add(id);
    save();
    FieldGuide.markVisited(id);
    const total = visited.size;
    fly(Nodes.elements.get(id)).then(() => {
      render();
      panel.classList.remove('is-bumped'); void panel.offsetWidth; panel.classList.add('is-bumped');
      if (!RouteMap.isOpen) TitleBlock.say(total === SETTINGS.acornsForBonus ? STATUS.bonus : STATUS.acorn(total), 3500);
      $('#announcer').textContent = `${total} acorn${total === 1 ? '' : 's'} collected.`
        + (total === SETTINGS.acornsForBonus ? ' Bonus artifact unlocked.' : '');
    });
  }

  /** Tosses an acorn from the node to the counter. */
  async function fly(from) {
    if (calmMotion.matches) return;
    const a = from.getBoundingClientRect(), b = slots.getBoundingClientRect();
    const acorn = Artwork.fill(el('div', { class: 'flying-acorn', 'aria-hidden': 'true' }), ART.acorn, 'acorn.png');
    document.body.append(acorn);
    const x0 = clamp(a.left + a.width / 2, 20, innerWidth - 20), y0 = clamp(a.top, 20, innerHeight - 20);
    const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const at = (x, y, turn, scale) => ({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}deg) scale(${scale})` });
    await acorn.animate([
      { ...at(x0, y0, 0, 0.4), easing: 'ease-out' },
      { ...at(lerp(x0, x1, 0.3), Math.min(y0, y1) - 90, -140, 1.35), offset: 0.42, easing: 'ease-in' },
      at(x1, y1, -350, 0.7),
    ], { duration: 950, fill: 'forwards' }).finished.catch(() => {});
    acorn.remove();
  }

  async function openBonus() {
    bonus.showModal();
    if (!stageReady) {
      stageReady = true;
      const video = await Timelapse.mount(stage, BONUS.videos, TIMELAPSE.caption);
      if (video) $('#bonus-replay').textContent = 'Play from the start';
    }
    Timelapse.replay(stage);
  }

  function build() {
    load();
    for (let i = 0; i < SETTINGS.acornsForBonus; i++) {
      slots.append(Artwork.fill(el('span', { class: 'acorn-slot' }), ART.acorn, 'acorn.png'));
    }
    $('#bonus-title').textContent = BONUS.title;
    $('#bonus-text').textContent = BONUS.text;
    bonusButton.addEventListener('click', openBonus);
    $('#bonus-replay').addEventListener('click', () => Timelapse.replay(stage));
    $('#bonus-close').addEventListener('click', () => bonus.close());
    bonus.addEventListener('click', event => { if (event.target === bonus) bonus.close(); });
    bonus.addEventListener('close', () => stage.querySelector('video')?.pause());
    visited.forEach(FieldGuide.markVisited);
    render();
  }

  return { build, award };
})();

/* ---------- field guide -------------------------------------------- */

const FieldGuide = (() => {
  const toggle = $('#guide-toggle'), panel = $('#guide-panel'), list = $('#guide-list');
  const marks = new Map();

  function build() {
    NODES.forEach(node => {
      const mark = el('span', { class: 'guide__mark', html: ART.acorn });
      marks.set(node.id, mark);
      list.append(el('li', {}, el('button', {
        type: 'button', class: 'guide__item', '--paper': `var(--paper-${node.paper})`,
        onclick: () => visit(node),
      }, el('span', { class: 'guide__chip' }), el('span', {}, node.guide || node.title), mark)));
    });
    const contact = [
      CONTACT.email && el('a', { href: `mailto:${CONTACT.email}` }, CONTACT.email),
      CONTACT.linkedin && el('a', { href: CONTACT.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn'),
    ].filter(Boolean);
    if (contact.length) panel.append(el('p', { class: 'guide__contact' }, ...contact));

    toggle.addEventListener('click', () => panel.hidden ? open() : close());
    document.addEventListener('pointerdown', event => { if (!event.target.closest('.guide')) close(); });
  }

  /** Glides to a node and draws its links, without opening it. */
  function visit(node) {
    Drawer.close(false);
    close();
    Camera.panTo(node.x, node.y);
    Nodes.elements.get(node.id).focus({ preventScroll: true });
    Links.show(node.id);
  }

  const open  = () => { panel.hidden = false; toggle.setAttribute('aria-expanded', 'true'); };
  const close = () => { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
  const markVisited = id => marks.get(id)?.classList.add('is-found');

  return { build, close, markVisited };
})();

/* ---------- theme --------------------------------------------------- */

const Theme = (() => {
  const KEY = 'aggieness-theme';
  const button = $('#theme-toggle'), root = document.documentElement;

  function set(theme) {
    Sky.paint(theme);
    root.dataset.theme = theme;
    button.setAttribute('aria-label', theme === 'day' ? 'Switch to Night Blueprint' : 'Switch to Daylight Sketchbook');
    button.title = theme === 'day' ? 'Night Blueprint' : 'Daylight Sketchbook';
    try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
  }

  function build() {
    let saved = 'day';
    try { saved = localStorage.getItem(KEY) === 'night' ? 'night' : 'day'; } catch { /* private mode */ }
    set(saved);
    button.addEventListener('click', () => set(root.dataset.theme === 'day' ? 'night' : 'day'));
    // scanned backgrounds replace the painted ones
    for (const theme of ['day', 'night']) {
      Artwork.imageExists(`sky-${theme}.png`).then(found => {
        if (found) $(`#sky-${theme}`).replaceWith(el('img', { class: `sky sky--${theme}`, src: `assets/sky-${theme}.png`, alt: '', draggable: 'false' }));
      });
    }
  }

  return { build };
})();

/* ---------- start --------------------------------------------------- */

const grainTile = PaperTexture.asTile();
document.documentElement.style.setProperty('--grain', `url(${grainTile})`);
$('#wires').setAttribute('viewBox', `0 0 ${SETTINGS.canvas.width} ${SETTINGS.canvas.height}`);

Tree.build();
Artwork.imageExists('tree.png').then(found => {
  if (found) $('#tree').replaceChildren(el('img', { src: 'assets/tree.png', alt: '', draggable: 'false' }));
});
Nodes.build();
Links.build();
MiniMaze.build();
Timelapse.build();
FieldGuide.build();
Acorns.build();
Drawer.listen();
TitleBlock.listen();
Camera.listen();
Camera.panTo(SETTINGS.startAt.x, SETTINGS.startAt.y, true);

// Let the tree appear first, then paint the sky behind it.
requestAnimationFrame(() => setTimeout(Theme.build, 0));

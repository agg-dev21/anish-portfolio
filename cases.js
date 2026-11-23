/* Each project page, in the order a hiring manager reads one.
   hook: the one line. sub: a sentence or two under it.
   reel: what fills the first screen (video, youtube or an image); nothing is ever cropped. full: true makes an image fill the whole window.
   part: the facts about my part. did: what I did, in short lines.
   beats: the case, one point at a time. Each: tag (where it sits in the process), claim (short, set big), desc (a sentence or two),
     and one of img (+ phone, cap) | cards [[title, text, img?]] | pairs [[label, img]] | list [] | phones [] | nums [[number, label]].
   widget: 'name' swaps the picture for an interactive piece (strife.js).
   outcome: the last word. more: pictures not used above. */
const CASES = {
  demortuis: {
    kind: 'game',
    hook: 'You died at 2:07 a.m. A voice sends you back one week.',
    sub: 'Keep Iris and Naomi alive. A visual novel I wrote and built in Twine, with six endings.',
    reel: { video: 'demortuis/play-session.mp4', poster: 'demortuis/room-iris.jpg', label: 'Watch a play session' },
    part: [['Role', 'Writer, designer and developer'], ['Built in', 'Twine'], ['Team', 'Me, with character art by Ishan Iyer'], ['Year', '2026']],
    did: ['Wrote the story.', 'Designed the systems: two meters and timed texts.', 'Built it in Twine.', 'Shot all 31 backgrounds on my own campus.'],
    beats: [
      { tag: 'The design problem', claim: 'Worried every day. Never unfair.', desc: 'Two meters drain mid-week, so every day asks who you spend it on.', img: 'demortuis/bench-night.jpg' },
      { tag: 'Playtesting', claim: 'Playtesting changed three things.', cards: [
        ['A daily cap on recovery', 'So one good day can\'t undo a bad week.'],
        ['A shorter second run', 'It keeps what you already learned.'],
        ['One loudness', 'Every sound was remastered to match.'] ] },
      { tag: 'Pressure', claim: 'Answer in 14 seconds.', desc: 'Texts arrive with a timer. Three big choices lead to six endings.', img: 'demortuis/vending.jpg' },
      { tag: 'Characters', claim: 'Drawn by Ishan Iyer.', desc: 'Iris, Naomi and Maeve.', cards: [['Iris', '', 'demortuis/iris-normal.png'], ['Naomi', '', 'demortuis/naomi-normal.png'], ['Maeve', '', 'demortuis/maeve-normal.png']], tall: true },
      { tag: 'Places', claim: 'Every background is my campus.', desc: 'All 31 of them, shot by me.', pairs: [['', 'demortuis/room-iris.jpg'], ['', 'demortuis/room-iris-bw.jpg'], ['', 'demortuis/gallery.jpg'], ['', 'demortuis/library.jpg']] },
    ],
    outcome: 'Finished, with six endings. Free to play in the browser.',
    more: ['demortuis/naomi-sheet.jpg', 'demortuis/title.webp'],
  },

  hooker: {
    kind: 'game',
    hook: 'Four pirates. One of them is your father.',
    sub: 'Hook your way across the seven seas to find out which. A 2D action platformer in Unity, by a team of four.',
    reel: { youtube: 'no_r6m2u-24', poster: 'hooker/itch-bg.png', label: 'Watch the trailer' },
    part: [['Role', 'Game developer and designer'], ['Engine', 'Unity, C#'], ['Team', '4 people'], ['Play', 'Free on itch.io']],
    did: ['Built the seven-room tutorial.', 'Built the ship level.', 'Wrote Unity editor tools that build rooms from code.'],
    beats: [
      { tag: 'Level design', claim: 'One move per room.', desc: 'Seven tutorial rooms teach one move each, and only let you out once you have used it. So the first boss tests what you already know.',
        pairs: [['1. Move', 'hooker/room-move.png'], ['2. Jump', 'hooker/room-jump.png'], ['3. Dash', 'hooker/room-dash.png'], ['4. Punch', 'hooker/room-punch.png'], ['5. Hook', 'hooker/room-hook.png'], ['6. Dash through bullets', 'hooker/room-bullets.png'], ['7. Dock, and set sail', 'hooker/room-dock.png']] },
      { tag: 'Tools', claim: 'Rooms built from code.', desc: 'Those plans are drawn by Unity editor tools I wrote. A layout changes in one line and rebuilds, instead of being redrawn by hand.', img: 'hooker/itch-shot-1.jpg' },
      { tag: 'Story', claim: 'Hook first. Ask about Dad later.', desc: 'Raphael\'s mother left when he was a boy. Four men are left who might be his father.', img: 'hooker/itch-shot-2.jpg' },
      { tag: 'Levels', claim: 'Four levels. Four bosses.', desc: 'I built the ship level.', img: 'hooker/shipyard-2.png' },
    ],
    outcome: 'Finished: a tutorial, four levels, four bosses and an ending. Free to play on itch.io.',
    more: ['hooker/itch-shot-3.jpg', 'hooker/itch-banner.png', 'hooker/shipyard-1.png', 'hooker/shipyard-3.png', 'hooker/ocean.png'],
  },

  marlowe: {
    kind: 'game',
    hook: 'Lord Marlowe has been poisoned. Then the lights go out.',
    sub: 'A point-and-click horror mystery I designed and programmed in Processing. Everything you see is drawn with code. Play it right here.',
    reel: { game: 'play/marlowe/index.html', poster: 'marlowe/art-cover.jpg', label: 'Play it here' },
    part: [['Role', 'Designer and programmer'], ['Built in', 'Processing (Java)'], ['Course', 'GAME 220, SCAD'], ['Year', '2026']],
    did: ['Wrote the mystery and its four endings.', 'Programmed every screen and system.', 'Drew all six rooms and four suspects in code, no image files.', 'Built a lantern that lights the dark rooms from the mouse.'],
    beats: [
      { tag: 'The case', claim: 'Six rooms. Four suspects. Fourteen clues.', desc: 'You play Inspector Vale in 1926. Search the rooms, question everyone, confront them with evidence and accuse the killer.', img: 'marlowe/art-suspects.jpg' },
      { tag: 'The turn', claim: 'Halfway through, it becomes a horror game.', desc: 'After five clues the lights die. Your lantern follows the mouse, two new rooms open, and someone starts moving through the dark.', img: 'marlowe/art-dark.jpg' },
      { tag: 'Confronting', claim: 'Evidence wears them down.', desc: 'Put clues in front of a suspect. Strong evidence breaks their composure until they confess.', img: 'marlowe/confront.jpg' },
      { tag: 'Code', claim: 'No images. No sound files.', nums: [['14', 'clues, each a class that unlocks new dialogue'], ['4', 'endings, from case closed to lost your nerve'], ['0', 'image or sound files: every room is drawn with shapes']] },
    ],
    outcome: 'Finished: two acts, four endings, and it runs in the browser.',
    more: ['marlowe/study.jpg', 'marlowe/study-inspect.jpg', 'marlowe/cellar.jpg', 'marlowe/cellar-dark.jpg'],
  },
  strife: {
    kind: 'game',
    hook: 'Four kingdoms. One crown.',
    sub: 'A board game of crowns, gold and ruin for 2 to 4 players. Designed, printed and boxed by a team of four.',
    reel: { img: 'strife/box-top.jpg', bg: '#111111', full: true },
    part: [['Role', 'Game design, rulebook, cards and box'], ['Team', '4 people'], ['Context', 'GAME 121 at SCAD'], ['Year', '2026']],
    did: ['Designed the rules with the team.', 'Wrote the 16-page rulebook.', 'Designed all 73 cards and the box.', 'Set up every print file.'],
    beats: [
      { tag: 'The design problem', claim: 'Tense to the very end.', desc: 'Conquest games crown the leader too early. Here nobody is knocked out at once, big empires are easier to break, and the underdog wins ties.', img: 'strife/setup.jpg' },
      { tag: 'The board', claim: 'A diamond that comes apart.', desc: 'Four kingdom boards lock together around a crater. When you conquer a kingdom, you take its board.', widget: 'strife-board' },
      { tag: 'Play it', claim: 'Can you survive eight turns?', desc: 'One kingdom, the real cards and the real numbers from the rulebook. Hit zero on any token and you have one turn to recover. Two crises at once and you fall.', widget: 'strife-reign' },
      { tag: 'Cards', claim: '73 cards. Every one a small story.', desc: 'Actions you hold, events that hit at once, and situations with two paths. Each type has its own back, so you know what you are drawing.', widget: 'strife-hand' },
      { tag: 'Process', claim: 'Sketched, playtested, rewritten.', desc: 'The sovereigns started in my sketchbook, the card frames were drawn before a single rule was final, and every playtest sent us back to the numbers.',
        pairs: [['The four sovereigns, first sketches', 'strife/sketch-sovereigns.jpg'], ['Coloured in', 'strife/sketch-colour.jpg'], ['Card frames', 'strife/card-frames.jpg'], ['Planning the board', 'strife/sketch-board.jpg'], ['Playtesting with the team', 'strife/playtest.jpg'], ['Every token, counted out', 'strife/tokens.jpg']] },
      { tag: 'Print', claim: 'Printed, cut and boxed.', desc: 'A 16-page illustrated rulebook, a token tray and a box with art on every side.', img: 'strife/rulebook.jpg' },
    ],
    outcome: 'A finished board game, printed and boxed for the final presentation.',
    more: ['strife/keyart.jpg', 'strife/emblem.jpg', 'strife/box.jpg', 'strife/tray.jpg', 'strife/board.jpg'],
  },

  myon: {
    kind: 'ux',
    hook: 'See which muscle is really doing the work.',
    sub: 'A muscle-activation app, designed in Figma and shipped as a working front end in 48 hours at Figbuild 2026.',
    reel: { img: 'myon/myon-product-mockup.png', bg: '#000' },
    part: [['Role', 'UI and UX, front end, visual identity'], ['Team', '2 people'], ['Time', '48 hours'], ['Tools', 'Figma, Figma Make, TypeScript, Tailwind']],
    did: ['Mapped the flow in Figma.', 'Prototyped it in Figma Make.', 'Built it in TypeScript and Tailwind.', 'Designed the identity.'],
    beats: [
      { tag: 'Problem', claim: 'My forearm was doing the work.', desc: 'For months I thought I was training my biceps. Your nervous system picks the strongest muscle, not the one you mean to train.', img: 'myon/upmockup-apple-iphone17air-myon.png' },
      { tag: 'Insight', claim: 'You can\'t focus on what you can\'t feel.', desc: 'Conscious focus raises activation by up to 40%. Fitness trackers only see the whole body.', nums: [['60%+', 'of experienced lifters train the wrong muscle without knowing'], ['40%', 'more activation from conscious focus']] },
      { tag: 'Solution', claim: 'Patches read it. The app shows it.', desc: 'EMG sensor patches pair with a live dashboard: which muscle is firing, which is compensating, and what to fix between sets.', img: 'myon/myon-patch-mockup.png' },
      { tag: 'Solution', claim: 'Live, during the set.', desc: 'Train shows activation as it happens.', img: 'myon/screenshot-2026-04-25-194746.jpg', phone: true },
      { tag: 'Solution', claim: 'A score after every set.', desc: 'Each session scores your mind-muscle connection, until you don\'t need the patches.', img: 'myon/screenshot-2026-04-25-194738.jpg', phone: true },
      { tag: 'Process', claim: 'Figma to a live app in 48 hours.', cards: [
        ['Flow, in Figma', 'Four core screens and the identity, before any code.'],
        ['Prototype, in Figma Make', 'Real interactions, to check the flow and the feel.'],
        ['Build, in TypeScript', 'A working app, shipped under the deadline.'],
        ['Pitch', 'A video for the judges, with the app live on Vercel.'] ] },
      { tag: 'The app', claim: 'Home, Train, Squad, Progress.', phones: ['myon/screenshot-2026-04-25-194654.jpg', 'myon/screenshot-2026-04-25-194702.jpg', 'myon/screenshot-2026-04-25-194712.jpg', 'myon/screenshot-2026-04-25-194804.jpg', 'myon/screenshot-2026-04-25-194809.jpg', 'myon/screenshot-2026-04-25-194819.jpg'] },
    ],
    outcome: 'A working app live on Vercel, and 52 likes on Devpost.',
    more: [],
  },

  heard: {
    kind: 'ux',
    hook: 'A delivery tracker for being listened to.',
    sub: 'Find the noise, warn first, then watch it get quiet. A solo app design for the Civic by Design Figma challenge.',
    reel: { img: 'heard/cover-phones.jpg', bg: '#1a1513' },
    part: [['Role', 'UX and UI designer'], ['Team', 'Solo'], ['Context', 'Civic by Design 2026, product track'], ['Tools', 'Figma']],
    did: ['Designed the whole app in Figma.', 'Tested it on real phones.', 'Cut what testing said to cut.'],
    beats: [
      { tag: 'Problem', claim: 'Most people never find out what happened.', desc: 'Noise is New York City\'s most common 311 complaint. Under 1% of closed NYPD noise cases led to a summons.', img: 'heard/heard-1.png' },
      { tag: 'Solution', claim: 'Find it.', desc: 'Point your phone and it leads you to the noise.', img: 'heard/screen-ar.png', phone: true },
      { tag: 'Solution', claim: 'Warn first.', desc: 'An anonymous, friendly note goes to the source before anyone calls 311.', img: 'heard/screen-note.png', phone: true },
      { tag: 'Solution', claim: 'Track it like a delivery.', desc: 'If it goes to 311, the report tracks like a food delivery.', img: 'heard/screen-tracker.png', phone: true },
      { tag: 'Solution', claim: 'Watch it get quiet.', desc: 'The sound wave flattens when the noise stops. Then you say whether it stayed quiet.', img: 'heard/screen-quiet.png', phone: true },
      { tag: 'Testing', claim: 'Testing cut 80% of the map.', desc: 'Tested with friends on their own phones.', img: 'heard/heard-5.png',
        list: ['Cut the music feature. It repeated the rest of the app.', 'Explained every permission before asking.', 'Rebuilt the motion.', 'Cut 80% of the map\'s layers.'] },
      { tag: 'The app', claim: 'The rest of the screens.', phones: ['heard/screen-welcome.png', 'heard/screen-home.png', 'heard/screen-map.png', 'heard/screen-block.png'] },
    ],
    outcome: 'Entered in Civic by Design 2026, product track.',
    more: ['heard/cover.jpg', 'heard/heard-2.png', 'heard/heard-3.png', 'heard/heard-4.png'],
  },

  dishcover: {
    kind: 'ux',
    hook: 'From dorm to dish.',
    sub: 'A recipe and community app for students who want to cook food from other cultures. The redesign won the 2026 European Product Design Awards.',
    reel: { img: 'dishcover/redesign/cover-image-1.jpg', bg: '#3a2a20' },
    part: [['Role', 'UI designer'], ['Team', '5 people'], ['Context', 'UXDG 101 at SCAD'], ['Tools', 'Figma']],
    did: ['Designed UI across all four sections.', 'Cleaned up screens and fixed inconsistencies.', 'Refined the visual design with the team for the award version.'],
    beats: [
      { tag: 'Research', claim: '72% of students eat alone.', desc: 'Surveys and shadowing across five SCAD dining halls. No single place held recipes, communities and events.',
        nums: [['84%', 'wanted to try food from other cultures'], ['75%', 'didn\'t know where to start'], ['36+', 'surveys, plus 10+ contextual inquiries']] },
      { tag: 'Structure', claim: 'Students sorted it into four.', desc: '10+ participants card-sorted the features. Home, Community, Recipe and Profile became the navigation.', img: 'dishcover/redesign/categories.jpg', phone: true },
      { tag: 'Process', claim: 'Sketch, greyscale, color, test.', cards: [
        ['Lo-fi', 'Paper sketches of browsing, booking and the recipe globe.'],
        ['Mid-fi', 'Greyscale Figma frames. Feedback led to the tab bar and a simpler onboarding.'],
        ['Hi-fi', 'A warm palette, cultural photography and the full brand.'],
        ['Testing', 'Two rounds of moderated testing.'] ] },
      { tag: 'Testing', claim: 'Testing moved the numbers.', nums: [['20 → 83', 'Net Promoter Score'], ['77.5 → 90', 'System Usability Scale'], ['8 / 10', 'Expert heuristic evaluation']] },
      { tag: 'Solution', claim: 'Recipes from every culture.', desc: 'Instructions, videos and a cookbook of your own.', img: 'dishcover/redesign/aa-correct-cookbook-page.jpg', phone: true },
      { tag: 'Outcome', claim: 'Then it won.', desc: 'After the class, the team refined it and entered the 2026 European Product Design Awards. It was named a winner.', img: 'dishcover/epda-2026-winner.jpg' },
      { tag: 'The app', claim: 'The award version.', phones: ['dishcover/redesign/aacorrect-homepage.jpg', 'dishcover/redesign/aacorrect-profile-page.jpg', 'dishcover/redesign/aa-correct-cookbook-page-1.jpg', 'dishcover/redesign/categories-1.jpg'] },
      { tag: 'Before', claim: 'The first version.', phones: ['dishcover/home.png', 'dishcover/cookbook.png', 'dishcover/profile.png', 'dishcover/taco-page.png', 'dishcover/globe-to-track-what-all-recpies-u-have-made.png', 'dishcover/badges-earned-page.png'] },
    ],
    outcome: 'Winner, European Product Design Awards 2026.',
    more: ['dishcover/redesign/project-images1-1.jpg', 'dishcover/redesign/slide-4-3-1-1.jpg'],
  },

  cogniva: {
    kind: 'ux',
    hook: 'A robot that helps residents find each other.',
    sub: 'An AI companion for nursing homes that learns a resident\'s interests, memories and routines. Our team of four won a $2,000 scholarship.',
    reel: { img: 'cogniva/4.jpg', bg: '#4b4b4b' },
    part: [['Role', 'UI design, identity, prototype, pitch'], ['Team', '4 people'], ['Context', 'SCAD StartUp competition'], ['Tools', 'Figma, Canva']],
    did: ['Designed the product UI in Figma.', 'Named it and built its identity.', 'Built a cardboard prototype for the judges.', 'Pitched it.'],
    beats: [
      { tag: 'Problem', claim: 'Staff don\'t have time for company.', desc: 'One in three seniors feel chronically lonely, and isolation harms mental and physical health.', img: 'cogniva/5.jpg',
        nums: [['1 in 4', 'seniors feel isolated in nursing homes'], ['3 in 4', 'homes report critical staff shortages']] },
      { tag: 'Solution', claim: 'Three ways to connect.', cards: [
        ['Life Link', 'Personal engagement from the resident\'s interests and memories.', 'cogniva/7.jpg'],
        ['Bridge Mode', 'Connects residents who share interests.', 'cogniva/8.jpg'],
        ['Circle Connection', 'Group sessions, led by the robot.', 'cogniva/9.jpg'] ] },
      { tag: 'UI', claim: 'The screens on its chest.', desc: 'The daily screen, Bridge Mode pairing and the Circle Connection flows.', img: 'cogniva/2.jpg' },
      { tag: 'Identity', claim: 'Warm, but clinical enough.', desc: 'The name, the palette and the type, for healthcare.', img: 'cogniva/10.jpg' },
    ],
    outcome: 'An honorary $2,000 scholarship from the SCAD StartUp judges.',
    more: ['cogniva/1.jpg', 'cogniva/11.jpg', 'cogniva/6.jpg'],
  },

  ecgc: {
    kind: 'film',
    hook: 'I voice the lead.',
    sub: 'Kavir Acharya, the main character of Extra Credit Ghost Club, an animated show now in production.',
    part: [['Role', 'Voice actor'], ['Character', 'Kavir Acharya, the lead'], ['Status', 'In production']],
    did: ['Built Kavir\'s voice, tone and range.', 'Recorded the lead across episodes.', 'Worked with the team on direction and delivery.'],
    beats: [],
    outcome: 'In production, and listed on IMDb.',
    more: [],
  },

  zeal: {
    kind: 'brand',
    hook: 'Brand for a Gen Z non-profit.',
    sub: 'I joined ZEAL as a designer and was running its design team within the year.',
    reel: { img: 'zeal/zeal-logo.jpg', bg: '#0c182e' },
    part: [['Role', 'Head of graphic design'], ['When', 'Nov 2023 to Nov 2024'], ['Team', 'Me and two junior designers'], ['Tools', 'Canva Pro']],
    did: ['Built the identity.', 'Ran the campaigns.', 'Mentored two junior designers.'],
    beats: [
      { tag: 'Brief', claim: 'It had to feel real.', desc: 'Gen Z has grown up being marketed to. Everything had to feel authentic, raw and on purpose.', img: 'zeal/post-4.jpg' },
      { tag: 'Campaigns', claim: 'One look, five pillars.', desc: 'Mental health, communication, self-presentation, academia and Gen Z taboos.', cards: [['Mental health', '', 'zeal/post-1.jpg'], ['Self-presentation', '', 'zeal/post-2.jpg'], ['Academia', '', 'zeal/post-3.jpg']] },
    ],
    outcome: 'Head of graphic design within a year of joining.',
    more: [],
  },

  rov: {
    kind: 'brand',
    hook: 'The studio\'s site, and everything with its name on it.',
    sub: 'I design and maintain Range of View Studios\' website, and make its graphics for screen and print.',
    reel: { img: 'rov/rov-logo.png', bg: '#0b0f11' },
    part: [['Role', 'Web and graphic designer'], ['Status', 'Ongoing'], ['Where', 'Savannah, GA'], ['Tools', 'Figma']],
    did: ['Build and maintain the site.', 'Make the visual assets.', 'Keep the brand consistent.', 'Help set the creative direction.'],
    beats: [],
    outcome: 'Ongoing, at rovstudios.com.',
    more: [],
  },

  revelation: {
    kind: 'brand',
    hook: 'Seeing through it.',
    sub: 'A collage about government oppression, and the moment you notice what was hidden. Made for Design Thinking at SCAD.',
    reel: { img: 'design thinking project/revelation.jpg', bg: '#14110c' },
    part: [['Made for', 'Design Thinking, SCAD'], ['When', 'Fall 2025'], ['Medium', 'Digital collage'], ['Tools', 'Photoshop']],
    did: ['Picked the theme and the imagery.', 'Built every layer and mask by hand.', 'Set the type to carry the idea.'],
    beats: [
      { tag: 'Idea', claim: 'Control hides in plain sight.', desc: 'Found imagery is stacked and torn so the system covers the picture, then a tear lets you see through it. That tear is the revelation.' },
      { tag: 'Craft', claim: 'No templates. No presets.', desc: 'Every layer, mask, blend mode and type treatment was made from scratch in Photoshop. Each piece is there to carry meaning, not just to fill space.' },
    ],
    outcome: 'Revelation: becoming aware of something long hidden.',
    more: [],
  },
};

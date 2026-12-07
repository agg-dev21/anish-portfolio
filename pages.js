/* what each project page says beyond the short version in work.js.
   meta: facts under the cover. stats: the numbers. sections: before the pictures. after: after them.
   A section can hold: big, p[], terms[[name, text]], steps[[name, text]], list[], people[[name, role, linkedin]], tools[], shots[].
   The third item of a person is their LinkedIn address; leave it out and the name shows without a link. */
const PAGES = {
  demortuis: {
    meta: [['Role', 'Writer, designer and developer'], ['Built in', 'Twine'], ['Character art', 'Ishan Iyer']],
    stats: [['6', 'endings, from three big choices'], ['31', 'backgrounds, all shot on my own campus'], ['14 s', 'to answer a text before it answers itself']],
    sections: [
      { h: 'The story', big: 'You died at 2:07 a.m., the night after Iris\'s funeral. A voice sends you back one week to keep Iris and Naomi alive.' },
      { h: 'How it plays', list: [
        'Two meters that drain mid-week, so every day asks who you spend it on.',
        'Texts with a 14-second timer.',
        'Three big choices that lead to six endings.',
        'A shorter second run that remembers what you learned.' ] },
      { h: 'What playtesting changed', list: [
        'A daily cap on recovery, so one good day can\'t undo a bad week.',
        'The second run got shorter and keeps what you already know.',
        'Every sound was remastered to one loudness.' ] },
    ],
    gallery: ['demortuis/title.webp', 'demortuis/iris-normal.png', 'demortuis/naomi-normal.png', 'demortuis/maeve-normal.png', 'demortuis/naomi-sheet.jpg', 'demortuis/gallery.jpg', 'demortuis/room-iris.jpg', 'demortuis/room-iris-bw.jpg', 'demortuis/bench-night.jpg', 'demortuis/vending.jpg', 'demortuis/library.jpg'],
    galleryTitle: 'Characters and places',
    after: [
      { h: 'Who made it', people: [['Anish Goel', 'Writing, design, build and photography'], ['Ishan Iyer', 'Character art', 'https://www.linkedin.com/in/ishan-iyer-8291052bb/']] },
      { h: 'Made with', tools: ['Twine', 'Interactive fiction', 'Photography', 'Sound editing', 'Playtesting'] },
    ],
  },

  strife: {
    meta: [['Role', 'Game design, rulebook, cards and box'], ['Context', 'GAME 121 at SCAD'], ['Team', '4 people']],
    stats: [['4', 'kingdoms on a diamond board that comes apart'], ['73', 'action, event and situation cards'], ['20–30', 'minutes a game, for 2 to 4 players']],
    sections: [
      { h: 'The story', big: 'Four kingdoms share one land. Peace has never lasted here. When the strife is over, only one sovereign will still wear a crown.',
        p: ['Humans hold the West, dwarves stoke steam and brass in the South, cyborg cities hum in the East, and elves wait behind walls of ice in the North.'] },
      { h: 'How it plays', terms: [
        ['Three tokens', 'Gold, Population and Defence. Run out of any one and your kingdom falls into crisis. You get one turn to recover.'],
        ['Tax or feed', 'Raise taxes for more Gold and your people grow restless. Every turn is a ruler\'s dilemma.'],
        ['The merchant', 'He travels the ring at the centre and only sells to the kingdom beside him, so you plan your Gold ahead.'],
        ['Trust no one', 'Trade anything at the table. Deals are not binding.'] ] },
      { h: 'Keeping it tense', list: [
        'Nobody is knocked out at once: a crisis gives you a turn to recover.',
        'Big empires are easier to ambush, and lose one kingdom at a time.',
        'In a last stand, the lone underdog wins every tied roll.' ] },
    ],
    gallery: ['strife/box-top.jpg', 'strife/keyart.jpg', 'strife/board.jpg', 'strife/setup.jpg', 'strife/box.jpg', 'strife/tray.jpg', 'strife/card-ambush.png', 'strife/card-dragon.png', 'strife/card-caravan.png', 'strife/card-back.png', 'strife/rulebook.jpg'],
    galleryTitle: 'Board, box and cards',
    after: [
      { h: 'Who made it', people: [['Anish Goel', 'Game design, rulebook, cards and box'], ['Leila Cummins', ''], ['Nicholas Latham', ''], ['Owen Karls', '']] },
      { h: 'Made with', tools: ['Game design', 'Playtesting', 'Figma', 'Print production', 'Rulebook writing'] },
    ],
  },

  myon: {
    award: 'Designed and shipped in 48 hours at Figbuild 2026',
    meta: [['Role', 'UI and UX, front end, visual identity'], ['Context', 'Figbuild 2026 hackathon'], ['Team', '2 people']],
    stats: [['60%+', 'of experienced lifters show compensation patterns, training the wrong muscle without knowing it'], ['$96B', 'global gym and fitness market, with no consumer tool for activation at the muscle level'], ['52', 'likes on Devpost, for a working app shipped inside the hackathon window']],
    sections: [
      { h: 'Where it came from', big: 'For months I thought I was training my biceps. My forearm was doing most of the work. MYON is what I wish I had on day one.',
        p: ['EMG research shows that conscious muscle focus raises activation by up to 40%, but you can\'t focus on what you can\'t feel. Fitness trackers work at the level of the whole body, not the muscle.'] },
      { h: 'The idea', terms: [
        ['The problem', 'Your nervous system picks the strongest available muscle, not the one you mean to train. It is called synergist dominance, and you can\'t see it.'],
        ['The answer', 'EMG sensor patches paired with a live mobile dashboard that shows which muscle is firing, which is compensating, and what to correct between sets.'],
        ['The goal', 'MYON isn\'t meant to be permanent. Each session scores your mind-muscle connection, until the day you no longer need the patches.'] ] },
      { h: 'How it got built', steps: [
        ['Concept and flow, in Figma', 'Mapped the full flow before writing a line of code, and settled the four core screens and the visual identity.'],
        ['Interactive prototype, in Figma Make', 'Brought the static designs to life with real interactions to check the flow and the feel.'],
        ['Production build, in TypeScript and Tailwind', 'Shipped a working app under the hackathon deadline.'],
        ['Pitch and submission', 'A video presentation to the Figbuild judges, with the working app live on Vercel.'] ] },
      { h: 'The app', terms: [
        ['Home', 'A daily briefing: how your muscles did last session, and your next one a tap away.'],
        ['Train', 'Live muscle activation. See which muscle is firing and which is compensating, as it happens.'],
        ['Squad', 'Compare activation scores with friends and challenge them to beat yours.'],
        ['Progress', 'Activation quality for each muscle across your history.'] ] },
    ],
    gallery: ['myon/myon-product-mockup.png', 'myon/myon-patch-mockup.png', 'myon/upmockup-apple-iphone17air-myon.png', 'myon/screenshot-2026-04-25-194645.jpg', 'myon/screenshot-2026-04-25-194654.jpg', 'myon/screenshot-2026-04-25-194702.jpg', 'myon/screenshot-2026-04-25-194712.jpg', 'myon/screenshot-2026-04-25-194738.jpg', 'myon/screenshot-2026-04-25-194746.jpg', 'myon/screenshot-2026-04-25-194751.jpg', 'myon/screenshot-2026-04-25-194804.jpg', 'myon/screenshot-2026-04-25-194809.jpg', 'myon/screenshot-2026-04-25-194819.jpg', 'myon/screenshot-2026-04-25-194824.jpg'],
    galleryTitle: 'Product and screens',
    after: [
      { h: 'Who made it', people: [['Anish Goel', 'UI and UX, front end, visual identity'], ['Kishal Mumadi', '', 'https://www.linkedin.com/in/kishalmumadi/']] },
      { h: 'Made with', tools: ['Figma', 'Figma Make', 'TypeScript', 'Tailwind CSS', 'GitHub', 'Vercel'] },
    ],
    links: [{ label: 'Try the app', href: 'https://myon-five.vercel.app/' }, { label: 'View it on Devpost', href: 'https://devpost.com/software/myon' }],
  },

  heard: {
    award: 'Entry, Civic by Design 2026, product track',
    meta: [['Role', 'UX and UI designer'], ['Context', 'Civic by Design, a Figma challenge'], ['Built in', 'Figma'], ['Team', 'Solo']],
    stats: [['610,000', 'noise complaints are filed in New York City every year, the most common 311 complaint'], ['Under 1%', 'of closed NYPD noise cases led to a summons'], ['80%', 'of the map\'s layers cut after testing']],
    sections: [
      { h: 'The gap', big: 'Most people who file a noise complaint never find out what happened.' },
      { h: 'How it works', steps: [
        ['Find it', 'Point your phone and it leads you to where the noise is coming from.'],
        ['Warn first', 'An anonymous, friendly note goes to the source before anyone calls 311.'],
        ['Track it', 'If it goes to 311, the report tracks like a food delivery.'],
        ['It gets quiet', 'The sound wave flattens when the noise stops, and you say whether it stayed that way.'] ] },
      { h: 'What testing changed', p: ['Tested with friends on their own phones.'], list: [
        'Cut the music feature, which repeated what the rest of the app already did.',
        'Explained every permission before asking for it.',
        'Rebuilt the motion.',
        'Cut 80% of the map\'s layers.' ] },
      { h: 'The screens', phones: true, shots: ['heard/screen-welcome.png', 'heard/screen-home.png', 'heard/screen-ar.png', 'heard/screen-note.png', 'heard/screen-tracker.png', 'heard/screen-quiet.png', 'heard/screen-map.png', 'heard/screen-block.png'] },
    ],
    gallery: ['heard/cover.jpg', 'heard/heard-1.png', 'heard/heard-2.png', 'heard/heard-3.png', 'heard/heard-4.png', 'heard/heard-5.png', 'heard/street.jpg'],
    galleryTitle: 'The pitch',
  },

  hooker: {
    hero: 'hooker/itch-bg.png',
    meta: [['Role', 'Game developer and designer'], ['Engine', 'Unity'], ['Team', '4 people'], ['Play', 'Free, in the browser']],
    stats: [['4', 'levels, each ending in a boss'], ['7', 'tutorial rooms, one new move in each'], ['4', 'pirates who might be your father']],
    sections: [
      { h: 'The story', big: 'Raphael\'s mother left when he was a boy. Four men are left who might be his father. Hook first, ask about Dad later.' },
      { h: 'The tutorial I built', p: ['Seven rooms, in this order. Each one teaches a single move and only lets you out once you have used it.'],
        steps: [['Move'], ['Jump'], ['Dash'], ['Punch'], ['Hook'], ['Dash through bullets'], ['Dock, and set sail']] },
      { h: 'Rooms from code', p: ['I wrote Unity editor tools that build each room from code, so a layout can be changed in a line and rebuilt, instead of being redrawn by hand. These are the plans those tools draw.'],
        shots: ['hooker/room-move.png', 'hooker/room-jump.png', 'hooker/room-dash.png', 'hooker/room-punch.png', 'hooker/room-hook.png', 'hooker/room-bullets.png', 'hooker/room-dock.png'] },
    ],
    youtube: 'no_r6m2u-24', youtubeTitle: 'Trailer',
    gallery: ['hooker/itch-shot-2.jpg', 'hooker/itch-shot-1.jpg', 'hooker/itch-shot-3.jpg', 'hooker/itch-banner.png', 'hooker/shipyard-1.png', 'hooker/shipyard-2.png', 'hooker/shipyard-3.png', 'hooker/ocean.png'],
    galleryTitle: 'In the game',
    after: [
      { h: 'Who made it', people: [['Anish Goel', 'Game developer and designer'], ['Kishal Mumadi', 'Game developer and designer', 'https://www.linkedin.com/in/kishalmumadi/'], ['Ishan Iyer', 'Art and narrative design', 'https://www.linkedin.com/in/ishan-iyer-8291052bb/'], ['Grant Middlebrooks', 'Art and narrative design', 'https://www.linkedin.com/in/grant-l-middlebrooks/']] },
      { h: 'Made with', tools: ['Unity', 'C#', 'Editor tooling', 'Level design', 'Game feel'] },
    ],
  },

  dishcover: {
    award: 'Winner, European Product Design Awards 2026',
    meta: [['Role', 'UI designer'], ['Context', 'UXDG 101 at SCAD'], ['Team', '5 people']],
    stats: [['NPS 83', 'up from 20, after rounds of testing'], ['SUS 90', 'up from 77.5 on the system usability scale'], ['36+', 'surveys, 5 dining halls and 10+ contextual inquiry participants']],
    sections: [
      { h: 'What we found', big: '72% of students regularly eat alone. 84% wanted to try foods from other cultures, and 75% didn\'t know how or where to start.',
        p: ['Contextual inquiry with AKIS and CSA club members, plus shadowing across five SCAD dining halls, showed how students find food now and what is missing: no single place for recipes, communities and events.'] },
      { h: 'The app', terms: [
        ['Home', 'A personal recipe feed, categories and upcoming events.'],
        ['Community', 'Browse and book cultural potluck events, and chat with members.'],
        ['Recipe', 'Cultural dishes with instructions, videos and ways to share.'],
        ['Profile', 'A recipe globe, badges and your own cookbook.'] ] },
      { h: 'How we got there', steps: [
        ['Card sorting', '10+ participants sorted feature cards. The results shaped the four sections of the navigation.'],
        ['Site map', 'Home, Community, Recipe and Profile became the four pillars.'],
        ['Lo-fi wireframes', 'Paper sketches of recipe browsing, event booking and the recipe globe.'],
        ['Mid-fi prototypes', 'Greyscale Figma frames. Feedback here led to the tab bar and a simpler onboarding.'],
        ['Hi-fi design', 'A warm palette, cultural photography and the recipe globe, with the full brand applied.'],
        ['User testing', 'Two rounds of moderated testing. NPS and SUS both rose each round.'] ] },
      { h: 'Testing results', terms: [['Net Promoter Score', '20 to 83'], ['System Usability Scale', '77.5 to 90'], ['Expert heuristic evaluation', '8 out of 10']] },
      { h: 'The first version', phones: true, shots: ['dishcover/logo-with-tagline.png', 'dishcover/home.png', 'dishcover/all-events-pages.png', 'dishcover/cookbook.png', 'dishcover/profile.png', 'dishcover/taco-page.png', 'dishcover/recipe-explorer-by-dish.png', 'dishcover/recipe-explorer-by-cuisine.png', 'dishcover/add-new-recipe-page.png', 'dishcover/blender-random-recipe-generator.png', 'dishcover/one-fo-the-event-pages.png', 'dishcover/event-history-page.png', 'dishcover/chat.png', 'dishcover/globe-to-track-what-all-recpies-u-have-made.png', 'dishcover/badges-earned-page.png', 'dishcover/edit-profile.png'] },
      { h: 'The redesign', p: ['This project exists in two versions. The first was built for UXDG 101 at SCAD: researched, tested and iterated through a full UX process. After the class ended, the team went back to it together, refined the visual system and tightened the interactions, and submitted that version to the 2026 European Product Design Awards, where it was named a winner.'] },
    ],
    gallery: ['dishcover/epda-2026-winner.jpg', 'dishcover/redesign/cover-image-1.jpg', 'dishcover/redesign/aacorrect-homepage.jpg', 'dishcover/redesign/categories.jpg', 'dishcover/redesign/aa-correct-cookbook-page.jpg', 'dishcover/redesign/aacorrect-profile-page.jpg', 'dishcover/redesign/project-images1-1.jpg', 'dishcover/redesign/slide-4-3-1-1.jpg'],
    galleryTitle: 'The award-winning version',
    after: [
      { h: 'What I did', p: ['I worked on the UI of the app: cleaning up screens, improving the visual design, fixing inconsistencies and refining the interface across all four sections. My official title was Physical Prototype Lead, but most of my work was making the app look and feel right.'] },
      { h: 'The team', people: [['Ellie Henley', 'UI and visual design lead', 'https://www.linkedin.com/in/elisabeth-henley-ab0609337/'], ['Mahi Sabhlok', 'User research lead', 'https://www.linkedin.com/in/mahi-sabhlok-a028203a0/'], ['Melody Li', 'Project lead', 'https://www.linkedin.com/in/yutong-li-b03113395/'], ['Ari Aristodemo', 'Contents lead'], ['Anish Goel', 'UI designer']] },
      { h: 'Made with', tools: ['Figma', 'UX research', 'Prototyping', 'User testing', 'Information architecture'] },
    ],
    links: [
      { label: 'Try the award version', href: 'https://www.figma.com/proto/SFfzhCbhUe9Ike49q1TsKs/DishCover-New?node-id=21-1819&p=f&viewport=358%2C-116%2C0.03&t=nzxsuP0LKsEHR4OD-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=1%3A2892&page-id=0%3A1' },
      { label: 'Try the first version', href: 'https://www.figma.com/proto/kXkUL9ZfPQ0dhJomZfV1L4/Dishcover?node-id=1-1760&p=f&viewport=282%2C391%2C0.04&t=hB9AXJs3REF2uAIn-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=1%3A1760&show-proto-sidebar=1&page-id=0%3A1' },
      { label: 'See it on the EPDA site', href: 'https://www.productdesignaward.eu/winners/epda/2026/13228/' },
    ],
  },

  cogniva: {
    award: 'Honorary $2,000 scholarship, SCAD StartUp',
    meta: [['Role', 'UI design, visual identity, prototype, pitch'], ['Context', 'SCAD StartUp competition'], ['Team', '4 people']],
    stats: [['1 in 4', 'seniors feel socially isolated in nursing homes'], ['3 in 4', 'nursing homes report critical staffing shortages'], ['$2,000', 'honorary scholarship awarded by the judges']],
    sections: [
      { h: 'The gap', big: 'Staff don\'t have the time to give residents consistent, meaningful companionship.',
        p: ['One in three seniors experience chronic loneliness. Limited human contact leads to emotional isolation, and isolation measurably harms mental and physical health. The technology to help existed, but nothing had made it feel personal, safe or social.'] },
      { h: 'The product', p: ['Cogniva is an AI-powered social companion robot that learns a resident\'s interests, memories and routines, and uses them to help real connection happen.'],
        terms: [
          ['Life Link', 'Personal engagement based on the resident\'s interests, memories and routines.'],
          ['Bridge Mode', 'Connects residents who share interests, so they meet each other.'],
          ['Circle Connection', 'Group sessions led by the robot, building community inside the home.'] ] },
      { h: 'What I did', steps: [
        ['UI design in Figma', 'The full product UI: the companion\'s daily screen, Bridge Mode pairing and the Circle Connection flows.'],
        ['Visual identity', 'Named the product and built its palette and typography, warm but clinical enough for healthcare.'],
        ['Physical prototype', 'Built a cardboard robot so the judges could see and hold the form.'],
        ['Pitch', 'Presented to the SCAD StartUp judges. The team was awarded an honorary $2,000 scholarship.'] ] },
    ],
    gallery: ['cogniva/4.jpg', 'cogniva/1.jpg', 'cogniva/7.jpg', 'cogniva/8.jpg', 'cogniva/9.jpg', 'cogniva/10.jpg', 'cogniva/11.jpg', 'cogniva/12.jpg', 'cogniva/2.jpg', 'cogniva/3.jpg', 'cogniva/5.jpg', 'cogniva/6.jpg'],
    after: [
      { h: 'The team', people: [['Anish Goel', ''], ['Hridya Chopra', '', 'https://www.linkedin.com/in/hridyachopra/'], ['Mudit Manocha', '', 'https://www.linkedin.com/in/muditmanocha007/'], ['Aishwarya Sulakhe', '', 'https://www.linkedin.com/in/aishwarya-sulakhe-aab859278/']] },
      { h: 'Made with', tools: ['Figma', 'UI design', 'Visual identity', 'Prototyping', 'Presentation', 'Canva'] },
    ],
  },

  ecgc: {
    meta: [['Role', 'Voice actor, Kavir Acharya'], ['Character', 'The lead'], ['Status', 'In production']],
    sections: [
      { h: 'The role', big: 'I voice Kavir Acharya, the main character of Extra Credit Ghost Club, an animated show now in production.' },
      { h: 'What goes into it', list: [
        'Voicing the lead across episodes.',
        'Building Kavir\'s voice, tone and emotional range.',
        'Recording and performance sessions.',
        'Working with the production team on direction and delivery.' ] },
    ],
    after: [{ h: 'Skills', tools: ['Voice acting', 'Character performance', 'Audio production'] }],
    links: [{ label: 'See it on IMDb', href: 'https://www.imdb.com/title/tt39928509/' }, { label: 'See it on Instagram', href: 'https://www.instagram.com/p/DWRDce3ADoU/' }],
  },

  zeal: {
    meta: [['Role', 'Head of graphic design'], ['When', 'November 2023 to November 2024'], ['Context', 'A non-profit for Gen Z']],
    sections: [
      { h: 'The work', big: 'ZEAL raises awareness of the issues facing Gen Z: mental health, communication, self-presentation and academia. I joined as a designer and became head of graphic design within the year.',
        p: ['It needed more than good looks. It had to land with an audience that has grown up being marketed to, so everything had to feel authentic, raw and on purpose.'] },
      { h: 'What I did', list: [
        'Led and mentored two junior designers, teaching design basics and reviewing their work.',
        'Designed logos, social content and brand assets around ZEAL\'s five pillars.',
        'Made campaigns on Gen Z taboos, academia, communication, self-presentation and mental health.',
        'Kept the content consistent and the direction clear across every platform.',
        'Taught myself Canva Pro and digital design through YouTube and experiment.' ] },
    ],
    gallery: ['zeal/zeal-logo.jpg', 'zeal/post-1.jpg', 'zeal/post-2.jpg', 'zeal/post-3.jpg', 'zeal/post-4.jpg'],
    galleryTitle: 'Identity and campaigns',
    after: [{ h: 'Made with', tools: ['Canva Pro', 'Brand identity', 'Social media design', 'Team leadership', 'Content strategy'] }],
  },

  rov: {
    meta: [['Role', 'Web and graphic designer'], ['Status', 'Ongoing'], ['Where', 'Savannah, GA']],
    sections: [
      { h: 'The work', big: 'At Range of View Studios I turn the studio\'s ideas into clear visual communication, across its website and everything that carries its brand.' },
      { h: 'What I work on', list: [
        'Web design: building and maintaining the studio\'s site.',
        'Graphic design: visual assets for screen and print.',
        'Brand collateral that holds together across touchpoints.',
        'Design strategy: contributing to creative direction and positioning.' ] },
    ],
    after: [{ h: 'Made with', tools: ['Figma', 'Web design', 'Graphic design', 'Brand collateral', 'Design strategy'] }],
  },

  revelation: {
    meta: [['Made for', 'Design Thinking, SCAD'], ['When', 'Fall 2025'], ['Medium', 'Digital collage, Photoshop']],
    sections: [],
    after: [{ h: 'Made with', tools: ['Photoshop', 'Collage', 'Concept development', 'Visual communication'] }],
  },
  lyricwave: {
    after: [{ h: 'Made with', tools: ['Electron', 'Capacitor', 'JavaScript', 'Spotify Web API', 'LRCLIB', 'Web Audio'] }],
  },
};

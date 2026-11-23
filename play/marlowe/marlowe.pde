// Midnight at Marlowe Manor, browser build. Made from the Processing sketch (GAME 220 final).
// MIDNIGHT AT MARLOWE MANOR  -  a horror mystery for Processing (Java mode)
// No external assets. Everything is drawn with shapes.
//
// Tabs: MarloweManor (game logic, screens, input), People (suspect drawings),
//       Rooms (Act 1 rooms) and Rooms2 (Act 2 rooms and the ghost).
//
// How to play:
//   Click objects to inspect them. Click people to question them.
//   C (or the Confront button) shows a clue to the person in the room.
//   1-6 switch rooms, N opens the notebook, H gives a hint.
//   When the lights fail, your lantern follows the mouse. Keep your nerve,
//   and listen for footsteps: someone is moving through the dark.

// ---------- Game states and rules ----------
final int TITLE = 0, INTRO = 1, PLAY = 2, NOTEBOOK = 3, ACCUSE = 4, ENDING = 5, CONFRONT = 6;
final int GW = 900, GH = 600;  // size of the game area (scaled up to fill the screen)
float viewScale = 1, viewX = 0, viewY = 0;   // fullscreen scale and offset, set in fitToScreen()
final int SCENE_H = 440;       // height of the room picture (the caption box and buttons sit below)
final int CLUES_NEEDED = 9;    // out of 14, for a case that stands up in court
final int KILLER = 1;          // Clara
final float LANTERN_R = 275;   // radius of the lantern's light in Act 2
final int CLARA_MOVE_TIME = 600;       // Act 2: Clara changes room every 10 seconds (600 frames)
final float CLARA_DRAIN = 0.012;       // nerve lost per frame while Clara shares your room (about 7 per visit)
final float CLARA_ARRIVE_SCARE = 3;    // nerve lost when she walks in on you

// clue ids (order matches resetGame)
final int C_CLOCK = 0, C_TEA = 1, C_LETTER = 2, C_COAT = 3, C_TIN = 4, C_LOG = 5, C_FOX = 6, C_GLOVE = 7;
final int C_BODY = 8, C_SCRAP = 9, C_NOTE = 10, C_HERBAL = 11, C_DIARY = 12, C_DRESS = 13;
final int ACT1_CLUES = 8;      // clues below this id belong to Act 1

// ---------- Look: cream paper, black ink, one blood-red accent ----------
// (hex colours, because color() can't be called before setup runs)
color INK = #1A1412;
color PAPER = #E8DCBE;
color PAPER_LIGHT = #F6EEDA;
color PAPER_DARK = #C4B694;
color BLOOD = #961E22;
color DARK = #060405;          // the colour of the dark in Act 2

// ---------- Story data ----------
String[] roomNames = {"Study", "Hall", "Kitchen", "Garden", "Cellar", "Bedroom"};
String[] suspectNames = {"Mr. Finch", "Clara Marlowe", "Rosa", "Tom"};
String[] suspectRoles = {"the butler", "the niece", "the cook", "the gardener"};
final float PERSON_Y = 230;              // every person stands at the same height
float[] startX = {830, 610, 720, 720};   // where each person stands in their own room
// where Clara stands in each room once she starts moving in Act 2, chosen so she never covers a clue
float[] claraSpotX = {520, 610, 610, 610, 660, 610};
Hotspot[] people = new Hotspot[4];      // each person's click area (Hotspot objects); room -1 means gone
boolean[] unlocked = new boolean[6];
int[] talkCount = new int[4];
int[] STRONG = {C_LETTER, C_COAT, C_TIN, C_FOX, C_GLOVE, C_SCRAP, C_NOTE, C_DIARY, C_DRESS};   // evidence that rattles Clara

// ---------- Game progress ----------
int state = TITLE;
int room = 0;
int act = 1;
int ending = 0;                // 0 win, 1 right person weak case, 2 wrong person, 3 lost your nerve
int accused = -1;
int introPage = 0;
float composure = 100;         // Clara's composure: strong evidence lowers it, at 0 she confesses
boolean confessed = false;
boolean[][] presented;         // presented[suspect][clue] = already shown to them
int confrontTarget = -1;
float sanity = 100;            // the player's "Nerve"
int claraMoveT = 0;            // frames until Clara moves to another room

// ---------- Dialogue box ----------
String speaker = "";
int speakerIdx = -1;           // which suspect's portrait to show, -1 for none
String message = "";
float typed = 0;               // typewriter effect: how many letters are showing

// ---------- Effects ----------
boolean darkMode = false;
float lightX = 450, lightY = 200;   // lantern position (eases toward the mouse)
float shake = 0;
float lightning = 0;
float fade = 255;
float flash = 0;
String toast = "";
int toastT = 0;
int hintT = 0;
float ghostT = 0, ghostX = 400;
int lastGhost = -9999;
boolean ghostSeen = false;
String whisper = "";
int whisperT = 0;
float whisperX = 300, whisperY = 200;
boolean wantHand = false, handShown = false;   // mouse cursor state

// ---------- Images made once in setup ----------
PImage vignette, glowImg, roomShade, lanternImg, titleImg;
PImage[] roomImg = new PImage[6];
PFont gameFont;
float[] dustX = new float[45], dustY = new float[45], dustS = new float[45];
float[] rainX = new float[140], rainY = new float[140], rainS = new float[140];

// ---------- Lists of objects ----------
ArrayList<Clue> clues;
ArrayList<Line> lines;
ArrayList<String> notes;
ArrayList<Spark> sparks = new ArrayList<Spark>();
ArrayList<String[]> queue = new ArrayList<String[]>();   // lines waiting to be shown in the caption box

// ---------- Classes ----------

// BASE CLASS: anything in a room the player can click (a rectangle in one room).
class Hotspot {
  int room;
  float x, y, w, h;
  String name;

  Hotspot(int room, float x, float y, float w, float h, String name) {
    this.room = room;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.name = name;
  }

  // true when the mouse is over this hotspot
  boolean hovered() {
    return over(x, y, w, h);
  }

  // the middle of the hotspot from left to right (a person is drawn standing here)
  float centerX() {
    return x + w / 2;
  }

  // slides the hotspot so it is centred on a new x position
  void moveTo(float cx) {
    x = cx - w / 2;
  }
}

// EXTENDED CLASS: a hotspot that holds evidence and a notebook entry.
class Clue extends Hotspot {
  String text, note;
  boolean found = false;

  Clue(int room, float x, float y, float w, float h, String name, String text, String note) {
    super(room, x, y, w, h, name);
    this.text = text;
    this.note = note;
  }
}

// One thing a suspect can say. "needs" is the clue that unlocks it (-1 = always available).
class Line {
  int suspect;
  int needs;
  String text;
  String note;
  boolean said = false;

  Line(int suspect, int needs, String text, String note) {
    this.suspect = suspect;
    this.needs = needs;
    this.text = text;
    this.note = note;
  }
}

// BASE CLASS: a moving dot with a limited lifetime.
class Particle {
  float x, y, vx, vy, life;

  Particle(float x, float y, float vx, float vy, float life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
  }

  void step() {
    x += vx;
    y += vy;
    life--;
  }
}

// EXTENDED CLASS: a golden spark that bursts out when a clue is found.
class Spark extends Particle {
  Spark(float x, float y) {
    super(x, y, 0, 0, random(30, 55));
    float angle = random(TWO_PI);
    float speed = random(1, 4);
    vx = cos(angle) * speed;
    vy = sin(angle) * speed - 1;
  }

  // adds gravity and drag on top of the basic movement
  void step() {
    super.step();
    vy += 0.08;
    vx *= 0.97;
  }
}

// ---------- Setup ----------


void setup() {
  size(900, 600);
  fitToScreen();
  gameFont = createFont("Georgia", 64, true);
  textFont(gameFont);

  // floating dust and falling rain start at random spots
  for (int i = 0; i < dustX.length; i++) {
    dustX[i] = random(GW);
    dustY[i] = random(SCENE_H);
    dustS[i] = random(0.2, 0.8);
  }
  for (int i = 0; i < rainX.length; i++) {
    rainX[i] = random(GW);
    rainY[i] = random(GH);
    rainS[i] = random(9, 16);
  }

  makeImages();
  bakeBackgrounds();
  resetGame();
}

// ---------- Fullscreen ----------
// The whole game is drawn on a GW x GH (900 x 600) area. In fullscreen that area is scaled up
// as far as it fits and centred, with black bars on the sides that are left over.

// Works out how much to scale the game and where to put it on the screen.
void fitToScreen() {
  viewScale = min(width / (float) GW, height / (float) GH);
  viewX = (width - GW * viewScale) / 2;
  viewY = (height - GH * viewScale) / 2;
}

// Processing calls this for every mouse event. It turns the screen position into a position
// on the 900 x 600 game area, so mouseX and mouseY work everywhere exactly as before.

// Black bars over anything drawn outside the game area (screen shake, rain, the lantern's edges).
void drawLetterbox() {
  noStroke();
  fill(0);
  rect(0, 0, viewX, height);                            // left
  rect(width - viewX, 0, viewX + 1, height);            // right
  rect(0, 0, width, viewY);                             // top
  rect(0, height - viewY, width, viewY + 1);            // bottom
}

// Builds the soft gradient images used for lighting, pixel by pixel.
void makeImages() {
  // burnt-paper edge around every room
  vignette = createImage(GW, GH, ARGB);
  vignette.loadPixels();
  for (int y = 0; y < GH; y++) {
    for (int x = 0; x < GW; x++) {
      float d = dist(x, y, GW / 2, GH / 2) / 540.0;
      vignette.pixels[y * GW + x] = color(70, 40, 12, constrain(pow(d, 2.4) * 255, 0, 190));
    }
  }
  vignette.updatePixels();

  // soft white glow used for every light source
  glowImg = createImage(256, 256, ARGB);
  glowImg.loadPixels();
  for (int y = 0; y < 256; y++) {
    for (int x = 0; x < 256; x++) {
      float d = constrain(dist(x, y, 128, 128) / 128.0, 0, 1);
      glowImg.pixels[y * 256 + x] = color(255, 255, 255, pow(1 - d, 2.2) * 255);
    }
  }
  glowImg.updatePixels();

  // shading: darker under the ceiling, on the floor and toward the sides
  roomShade = createImage(GW, SCENE_H, ARGB);
  roomShade.loadPixels();
  for (int y = 0; y < SCENE_H; y++) {
    for (int x = 0; x < GW; x++) {
      float dark = 0;
      if (y < 170) dark += 140 * pow(1 - y / 170.0, 2);
      if (y > 340) dark += 70 * (y - 340) / 100.0;
      dark += 120 * pow(abs(x - 450) / 450.0, 3);
      roomShade.pixels[y * GW + x] = color(26, 20, 18, constrain(dark, 0, 170));
    }
  }
  roomShade.updatePixels();

  // lantern: a square of darkness with a clear, soft hole in the middle
  int size = round(LANTERN_R * 2);
  lanternImg = createImage(size, size, ARGB);
  lanternImg.loadPixels();
  for (int y = 0; y < size; y++) {
    for (int x = 0; x < size; x++) {
      float d = min(1, dist(x, y, LANTERN_R, LANTERN_R) / LANTERN_R);
      lanternImg.pixels[y * size + x] = color(red(DARK), green(DARK), blue(DARK), pow(d, 1.7) * 255);
    }
  }
  lanternImg.updatePixels();
}

// Rooms never change, so each one is drawn once here and saved as a picture.
// Redrawing hundreds of shapes and glows every frame made the game lag.
// They are drawn at the fullscreen scale, so the saved pictures stay sharp instead of being stretched.
void bakeBackgrounds() {
  pushMatrix();
  scale(viewScale);
  int sw = ceil(GW * viewScale), sh = ceil(SCENE_H * viewScale);
  for (int r = 0; r < 6; r++) {
    drawRoom(r);                  // the room shapes, with ink outlines
    noStroke();
    strokeWeight(1);
    fill(120, 100, 70, 46);       // aged-print sepia wash
    rect(0, 0, GW, SCENE_H);
    drawAmbient(r);               // shading and light sources
    image(vignette, 0, 0);
    roomImg[r] = get(0, 0, sw, sh);
  }
  drawTitleStill();
  titleImg = get(0, 0, sw, ceil(GH * viewScale));
  popMatrix();
}

void resetGame() {
  clues = new ArrayList<Clue>();
  lines = new ArrayList<Line>();
  notes = new ArrayList<String>();
  sparks.clear();
  queue.clear();
  talkCount = new int[4];
  // each person starts in their own room (Finch 0, Clara 1, Rosa 2, Tom 3) with a 76 x 226 click area
  for (int i = 0; i < 4; i++) {
    people[i] = new Hotspot(i, startX[i] - 38, PERSON_Y - 34, 76, 226, suspectNames[i]);
  }
  unlocked = new boolean[] {true, true, true, true, false, false};
  room = 0;
  act = 1;
  accused = -1;
  introPage = 0;
  composure = 100;
  confessed = false;
  sanity = 100;
  claraMoveT = 0;
  darkMode = false;
  shake = 0;
  lightning = 0;
  ghostT = 0;
  ghostSeen = false;
  lastGhost = -9999;
  whisperT = 0;
  hintT = 0;
  toast = "";
  toastT = 0;
  speaker = "";
  speakerIdx = -1;
  message = "";
  typed = 0;
  setState(TITLE);

  // ACT 1: study, hall, kitchen, garden
  clues.add(new Clue(0, 140, 118, 70, 44, "Mantel clock",
    "The mantel clock lies on its side, hands frozen at 11:40. Whatever happened to Lord Marlowe, it happened then, and it was not quiet.",
    "Clock in the study stopped at 11:40 pm."));
  clues.add(new Clue(0, 338, 288, 54, 34, "Teacup",
    "A half empty cup. Under the bergamot there is something bitter and green. A smell like a wet churchyard. This was no ordinary tea.",
    "The victim's tea smells bitter. Likely poisoned."));
  clues.add(new Clue(0, 630, 276, 70, 28, "Unfinished letter",
    "A letter to his solicitor, the ink still glossy: 'On Monday I intend to remove my niece Clara from my will entirely.' The last word ends in a long, shaking streak.",
    "Letter: Lord Marlowe planned to cut Clara from his will on Monday."));
  clues.add(new Clue(1, 140, 130, 90, 180, "Lady's coat",
    "A lady's coat, damp and cold, fresh mud along the hem. Someone was out in the garden tonight, in this storm, and came back quietly.",
    "A lady's coat in the hall is damp with fresh garden mud."));
  clues.add(new Clue(2, 244, 106, 56, 46, "Tea tin",
    "The tea tin. Shredded green leaves are hidden among the black. They do not belong. Someone wanted them to look like they did.",
    "Strange green leaves were mixed into the tea tin."));
  clues.add(new Clue(2, 132, 256, 76, 28, "Kitchen log",
    "Rosa's kitchen log. The last entry: '10:00 pm. Cleaned down, all done. Caught the last tram home.' The ink is smeared by something wet.",
    "Kitchen log: Rosa left on the 10 pm tram."));
  clues.add(new Clue(3, 320, 290, 220, 110, "Foxglove bed",
    "The foxglove bed. Three stalks cut clean at the base, the stubs still weeping. Beautiful flowers. Their leaves can stop a heart.",
    "Three foxglove stalks were freshly cut tonight. Foxglove is poisonous."));
  clues.add(new Clue(3, 572, 386, 48, 32, "Small glove",
    "A small gardening glove in the wet grass, far too small for a man. Stitched inside the cuff in red thread: C.M.",
    "Small glove by the foxgloves, marked C.M."));

  // ACT 2: cellar and Clara's bedroom
  clues.add(new Clue(4, 330, 346, 210, 56, "Finch's body",
    "Mr. Finch lies on the flagstones, eyes wide, lips blue. No wound. His keyring is still on his belt, and among the keys is one marked BEDROOM. Whatever he saw, it was the last thing he saw.",
    "Finch is dead in the cellar. Blue lips: poisoned. His keyring has a bedroom key."));
  clues.add(new Clue(4, 536, 388, 40, 28, "Scrap of silk",
    "A scrap of plum silk is clenched in his dead fist. He fought someone in the dark and tore a piece of her away.",
    "Plum silk scrap in Finch's fist."));
  clues.add(new Clue(4, 118, 224, 56, 34, "Finch's note",
    "A page torn from Finch's pocketbook, left beside a candle stub. The handwriting is a panicked scrawl: 'I saw her put something in his cup. She knows I saw. If I do not come up - F.'",
    "Finch's note: he saw 'her' put something in the cup."));
  clues.add(new Clue(5, 736, 262, 70, 40, "Herbal",
    "A cracked leather herbal, one page pressed flat. DIGITALIS PURPUREA. Foxglove. A neat hand has underlined: 'ten minutes to act, twenty to die'.",
    "Herbal with the foxglove page marked in a neat hand."));
  clues.add(new Clue(5, 252, 296, 66, 26, "Hidden diary",
    "A diary tucked into the dressing table drawer. Two thousand pounds of gambling debts. 'Uncle will not help me. If Monday comes, I am ruined. If Monday does not come...' The entry stops there.",
    "Diary: Clara owes 2000 pounds and dreaded Monday."));
  clues.add(new Clue(5, 78, 128, 126, 214, "Wardrobe",
    "Inside hangs a plum dress, the hem torn, smelling of cellar damp. The silk matches the scrap in Finch's hand thread for thread.",
    "Clara's plum dress has a torn hem and smells of the cellar. It matches the scrap."));

  // Dialogue: suspect, unlocking clue (-1 = always), text, notebook entry
  lines.add(new Line(0, -1, "I brought his Lordship his tea at a quarter past eleven, as I do every night. I found him at midnight when I came for the tray. Inspector, this house has not been right since the mistress died.",
    "Finch served the tea at 11:15 and found the body at midnight."));
  lines.add(new Line(0, C_TEA, "The tea? I did not brew it tonight, Inspector. Miss Clara insisted on preparing it herself. Unusually kind of her, I thought.",
    "Finch: Clara prepared the tea herself tonight."));
  lines.add(new Line(0, C_LETTER, "His Lordship and Miss Clara argued at dinner. Something about money. He told her Monday would settle the matter.", null));

  lines.add(new Line(1, -1, "Poor Uncle Edmund. I went up to bed at ten and did not hear a thing. Do you hear that? The house is... breathing tonight.",
    "Clara claims she was in bed from 10 pm."));
  lines.add(new Line(1, C_COAT, "My coat is damp? I took a short walk before dinner, that is all. It must not have dried.", null));
  lines.add(new Line(1, C_LETTER, "The will? Nonsense. Uncle adored me. He would never have gone through with it.", null));
  lines.add(new Line(1, C_GLOVE, "That glove could be anybody's. Plenty of names begin with C, Inspector.", null));
  lines.add(new Line(1, C_BODY, "Finch? Dead? In the cellar? Oh, how dreadful. He was always creeping about this house at night. Listening at doors.", null));
  lines.add(new Line(1, C_DIARY, "You read my diary?! Those debts are my own affair, and nothing to do with Uncle's death.", null));

  lines.add(new Line(2, -1, "I cooked dinner, scrubbed the kitchen and left on the ten o'clock tram. Ask the conductor, he knows me. I would not stay in this house after dark for a hundred pounds.", null));
  lines.add(new Line(2, C_TIN, "Those leaves are not mine! I would never. Mind you, Miss Clara was in here this afternoon asking where I keep the tea.",
    "Rosa: Clara asked where the tea was kept."));
  lines.add(new Line(2, C_BODY, "Mr. Finch, dead? Lord have mercy. I heard banging beneath the floor tonight and told myself it was rats. It was not rats.",
    "Rosa heard banging from below the floor."));

  lines.add(new Line(3, -1, "Locked the shed at nine and went down to the Red Lion. Half the village saw me there till closing.", null));
  lines.add(new Line(3, C_FOX, "Somebody has hacked at my foxgloves! I warned the family they are poison. Miss Clara was asking me all about them only last week.",
    "Tom: Clara asked about the foxgloves last week."));
  lines.add(new Line(3, C_GLOVE, "That is not mine, look at the size of my hands. I gave Miss Clara a pair just like it in the spring.",
    "Tom: the small glove matches a pair he gave Clara."));
  lines.add(new Line(3, C_BODY, "The cellar key hangs in my shed. It was gone when I looked tonight. Not me, Inspector. Somebody walked out into that storm and took it.",
    "Tom: the cellar key was stolen from his shed tonight."));

  presented = new boolean[4][clues.size()];
}

// ---------- Helpers ----------

// true when the mouse is inside the rectangle
boolean over(float x, float y, float w, float h) {
  return mouseX >= x && mouseX <= x + w && mouseY >= y && mouseY <= y + h;
}

int cluesFound() {
  int n = 0;
  for (Clue c : clues) {
    if (c.found) n++;
  }
  return n;
}

// which suspect is in room r (-1 if nobody)
int suspectIn(int r) {
  for (int i = 0; i < 4; i++) {
    if (people[i].room == r) return i;
  }
  return -1;
}

// Puts a line in the caption box. If the speaker is a suspect, their portrait is shown too.
void say(String who, String what) {
  speaker = who;
  speakerIdx = -1;
  for (int i = 0; i < 4; i++) {
    if (who.startsWith(suspectNames[i])) speakerIdx = i;
  }
  message = what;
  typed = 0;
}

// Adds a line to show after the current one (the player clicks to move on).
void queueSay(String who, String what) {
  queue.add(new String[] {who, what});
}

void setState(int s) {
  state = s;
  fade = 255;
  // only the story pages restart their typing; coming back from the notebook or the confront
  // screen keeps the caption as it was instead of typing the last line out again
  if (s == INTRO) typed = 0;
}

// Shows a big red word floating over the scene for a moment.
void showWhisper(String words, float x, float y) {
  whisper = words;
  whisperT = 70;
  whisperX = x;
  whisperY = y;
}

void star(float cx, float cy, float r, boolean on) {
  noStroke();
  fill(on ? color(200, 170, 90) : color(55, 50, 50));
  beginShape();
  for (int i = 0; i < 10; i++) {
    float a = -HALF_PI + i * PI / 5;
    float rr = (i % 2 == 0) ? r : r * 0.45;
    vertex(cx + cos(a) * rr, cy + sin(a) * rr);
  }
  endShape(CLOSE);
}

// Flat comic-panel button: ink outline, solid offset shadow, lifts when hovered.
void button(String label, float x, float y, float w, float h, color base, color hover, color txt) {
  boolean hot = over(x, y, w, h) && hover != base;   // locked / current-room buttons do not react
  if (hot) wantHand = true;
  float lift = hot ? 2 : 0;
  strokeWeight(2);
  stroke(INK);
  fill(INK);
  rect(x + 3, y + 3, w, h);
  fill(hot ? hover : base);
  rect(x - lift, y - lift, w, h);
  noStroke();
  fill(txt);
  textAlign(CENTER, CENTER);
  text(label, x + w / 2 - lift, y + h / 2 - 1 - lift);
}

// Black overlay that fades out after every screen change.
void drawFade() {
  if (fade > 0) {
    noStroke();
    fill(0, fade);
    rect(0, 0, GW, GH);
    fade = max(0, fade - 8);
  }
}

// One soft light source, added on top of the scene.
void glow(float x, float y, float radius, color c, float strength) {
  tint(red(c), green(c), blue(c), strength * 0.45);
  image(glowImg, x - radius, y - radius, radius * 2, radius * 2);
  noTint();
}

// ---------- Main loop ----------

void draw() {
  wantHand = false;
  background(0);
  pushMatrix();
  translate(viewX, viewY);     // fullscreen: move the game to the middle of the screen...
  scale(viewScale);            // ...and scale it up to fit
  pushMatrix();

  // screen shake: smooth noise instead of random jumps
  float amount = 0;
  if (shake > 0) {
    amount = min(shake, 6);
    shake--;
  } else if (state == PLAY && act == 2 && sanity < 30) {
    amount = 1.5;                // a slow, uneasy sway when your nerve is almost gone
  }
  float t = frameCount * 0.3;
  translate((noise(t) - 0.5) * 2 * amount, (noise(t + 50) - 0.5) * 2 * amount);

  if (state == TITLE) drawTitle();
  else if (state == INTRO) drawIntro();
  else if (state == PLAY) drawPlay();
  else if (state == NOTEBOOK) drawNotebook();
  else if (state == ACCUSE) drawAccuse();
  else if (state == ENDING) drawEnding();
  else if (state == CONFRONT) drawConfront();
  popMatrix();
  drawFade();
  popMatrix();
  drawLetterbox();

  // set the cursor once per frame, and only when it changes (switching it twice a frame made it flicker)
  if (wantHand != handShown) {
    cursor(wantHand ? HAND : ARROW);
    handShown = wantHand;
  }

  if (state == PLAY && sanity <= 0) {
    ending = 3;
    setState(ENDING);
  }
}

// ---------- Screens ----------

// Title screen: an ink-and-paper cover. Night sky, a gaunt manor, a figure in the lit window.
void drawTitle() {
  image(titleImg, 0, 0, GW, GH);       // sky, moon, manor, trees: drawn once in setup
  // the lit window, with a figure that appears now and then
  stroke(INK);
  strokeWeight(3);
  float flick = random(1) < 0.012 ? 0.2 : 1;
  fill(lerpColor(PAPER_DARK, #FFE9A0, flick * (0.8 + 0.2 * noise(frameCount * 0.1))));
  rect(404, 360, 46, 66);
  if (frameCount % 700 > 480) {
    fill(INK);
    ellipse(427, 382, 14, 17);
    rect(419, 390, 16, 36);
  }
  strokeWeight(2);
  line(427, 360, 427, 426);
  line(404, 393, 450, 393);
  glow(427, 395, 150, color(255, 200, 100), 110 * flick);
  drawTitleTop();
}

// The still part of the title scene (saved as a picture in bakeBackgrounds).
void drawTitleStill() {
  background(0);
  noStroke();
  fill(40, 34, 40);
  rect(0, 0, 900, 570);
  fill(26, 20, 18, 90);                  // darken the night sky
  rect(0, 0, 900, 570);
  // moon, set low and to the right so the title card does not cover it
  glow(815, 260, 220, color(255, 240, 200), 90);
  stroke(INK);
  strokeWeight(3);
  fill(PAPER_LIGHT);
  ellipse(815, 260, 82, 82);
  fill(PAPER_DARK);
  ellipse(800, 248, 16, 16);
  ellipse(830, 274, 12, 12);

  // the manor: tall, thin, crooked
  fill(INK);
  rect(270, 300, 360, 300);
  triangle(250, 300, 450, 190, 650, 300);
  rect(310, 220, 38, 90);
  rect(552, 220, 38, 90);
  triangle(304, 220, 329, 180, 354, 220);
  triangle(546, 220, 571, 180, 596, 220);
  // pale windows
  fill(PAPER_DARK);
  rect(310, 360, 36, 56);
  rect(554, 360, 36, 56);
  rect(510, 360, 36, 56);
  // front door
  strokeWeight(2);
  rect(412, 480, 76, 120);
  line(450, 480, 450, 600);

  // ground and bare trees
  noStroke();
  fill(INK);
  rect(0, 565, 900, 40);
  stroke(INK);
  strokeWeight(7);
  line(110, 566, 110, 340);
  line(110, 440, 60, 380);
  line(110, 410, 160, 350);
  line(60, 380, 40, 350);
  line(790, 566, 790, 360);
  line(790, 450, 840, 400);
  line(790, 420, 745, 370);
}

// The moving part of the title screen: rain, lightning and the title card.
void drawTitleTop() {
  // rain
  stroke(PAPER_LIGHT, 120);
  strokeWeight(1.2);
  for (int i = 0; i < rainX.length; i++) {
    line(rainX[i], rainY[i], rainX[i] - 3, rainY[i] + rainS[i]);
    rainY[i] += rainS[i];
    rainX[i] -= 1.2;
    if (rainY[i] > GH) {
      rainY[i] = -20;
      rainX[i] = random(950);
    }
  }
  noStroke();

  // lightning flash
  if (random(1) < 0.004) flash = 220;
  if (flash > 0) {
    fill(255, 250, 230, flash * 0.7);
    rect(0, 0, 900, 600);
    flash -= 14;
  }

  // title card
  stroke(INK);
  strokeWeight(3);
  fill(PAPER);
  rect(120, 36, 660, 150);
  strokeWeight(1);
  noFill();
  rect(128, 44, 644, 134);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(18);
  fill(INK);
  text("~  A  H O R R O R  M Y S T E R Y  ~", 450, 66);
  textSize(52);
  boolean glitch = random(1) < 0.025;
  fill(glitch ? BLOOD : INK);
  text("MIDNIGHT AT", 450 + (glitch ? random(-5, 5) : 0), 106);
  text("MARLOWE MANOR", 450, 156);
  fill(PAPER_LIGHT, 255 * (0.35 + 0.65 * sin(frameCount * 0.06)));
  textSize(20);
  text("click to begin", 450, 214);
}

String[] introPages = {
  "November 1926. Thunder rolls over Marlowe Manor. Lord Edmund Marlowe lies dead in his study, a cup of cold tea at his elbow, and the doctor mutters one word: poison.\n\nThe telephone line is down. The road is flooded. Nobody leaves tonight.",
  "Four people are trapped under this roof with you. Finch the butler. Clara the niece. Rosa the cook. Tom the gardener. One of them is a killer.\n\nThe servants whisper that the house has been restless since the mistress died. You do not believe in ghosts, Inspector Vale. Not yet.",
  "Search every room. Question everyone. Put what you find in front of them and watch their faces.\n\nAnd if the lights go out, keep your nerve. Evidence steadies you. The dark does not.\n\nClick = inspect / talk    C = confront    1-6 = rooms\nN = notebook    H = hint"
};

// Story pages: a storybook page with a bordered frame and typed-out text.
void drawIntro() {
  background(PAPER);
  stroke(INK);
  strokeWeight(4);
  noFill();
  rect(40, 40, 820, 520);
  strokeWeight(1.5);
  rect(52, 52, 796, 496);
  noStroke();
  fill(BLOOD);
  textAlign(CENTER, TOP);
  textSize(24);
  text("The Case  -  " + (introPage + 1) + " of " + introPages.length, 450, 110);
  stroke(INK);
  strokeWeight(2);
  line(330, 148, 570, 148);
  noStroke();
  String full = introPages[introPage];
  typed += 1.4;
  int n = min(full.length(), (int) typed);
  fill(INK);
  textSize(19);
  textAlign(LEFT, TOP);
  textLeading(30);
  text(full.substring(0, n), 130, 180, 640, 320);
  if (n >= full.length()) {
    fill(BLOOD, 255 * (0.45 + 0.55 * sin(frameCount * 0.07)));
    textAlign(CENTER, CENTER);
    textSize(17);
    text(introPage < introPages.length - 1 ? "click to turn the page" : "click to enter the manor", 450, 520);
  }
}

void drawPlay() {
  image(roomImg[room], 0, 0, GW, SCENE_H);
  int occ = suspectIn(room);

  drawStorm();
  drawMoving(room);
  if (occ >= 0) drawSuspect(occ, people[occ].centerX(), PERSON_Y);
  drawDust();
  drawClueMarkers();
  drawSparks();

  // hover: highlight whatever the mouse is over and remember a label for it
  String label = null;
  if (mouseY < SCENE_H) {
    if (occ >= 0 && people[occ].hovered()) {
      Hotspot p = people[occ];
      highlight(p.x, p.y, p.w, p.h);
      label = "Question " + suspectNames[occ];
    } else {
      for (Clue c : clues) {
        if (c.room == room && c.hovered()) {
          highlight(c.x, c.y, c.w, c.h);
          label = c.found ? "Examine again" : "Inspect";
          break;
        }
      }
    }
  }

  if (darkMode) {
    // the lantern eases toward the mouse
    lightX += (mouseX - lightX) * 0.22;
    lightY += (mouseY - lightY) * 0.22;
    drawDarkness();
  }

  // ghost and whispers appear over the dark
  if (ghostT > 0) {
    drawGhost(ghostX, 170, 200 * abs(sin(ghostT * 0.45)));
    ghostT--;
  }
  if (act == 2) updateAct2();
  if (whisperT > 0) {
    whisperT--;
    fill(160, 20, 24, min(whisperT * 5, 130));
    textAlign(CENTER, CENTER);
    textSize(44);
    text(whisper, whisperX, whisperY);
  }

  drawHud();
  drawToast();
  if (label != null) drawLabel(label);

  textSize(14);
  button("Confront (C)", 10, 44, 130, 30, BLOOD, #B83036, PAPER_LIGHT);
  drawTextBox();
  drawNav();
}

// Red wax seals on found clues; pulsing rings on unfound ones while a hint is active.
void drawClueMarkers() {
  for (Clue c : clues) {
    if (c.room != room) continue;
    if (c.found) {
      float p = 1 + 0.25 * sin(frameCount * 0.1);
      stroke(INK);
      strokeWeight(1.5);
      fill(BLOOD);
      ellipse(c.x + c.w, c.y, 11 * p, 11 * p);
    } else if (hintT > 0) {
      float p = 0.5 + 0.5 * sin(frameCount * 0.2);
      noFill();
      stroke(255, 240, 160, 90 + 120 * p);
      strokeWeight(2);
      float d = max(c.w, c.h) + 16 + 8 * p;
      ellipse(c.x + c.w / 2, c.y + c.h / 2, d, d);
    }
  }
  noStroke();
  if (hintT > 0) hintT--;
}

// Moves and draws the clue sparks, removing them when they burn out.
void drawSparks() {
  noStroke();
  for (int i = sparks.size() - 1; i >= 0; i--) {
    Spark s = sparks.get(i);
    s.step();
    fill(255, 215, 120, constrain(s.life * 6, 0, 255));
    ellipse(s.x, s.y, 4, 4);
    if (s.life <= 0) sparks.remove(i);
  }
}

// Act 2 runs every frame: nerve slowly drains, whispers appear, and Clara prowls the house.
void updateAct2() {
  sanity = max(0, sanity - 0.007);
  if (sanity < 55 && whisperT <= 0 && random(1) < 0.004) {
    String[] w = {"behind you", "she knows", "the tea", "DRINK", "not alone", "turn back", "he is cold"};
    showWhisper(w[(int) random(w.length)], random(160, 740), random(80, 360));
  }
  if (confessed) return;          // once she confesses, Clara stops hunting you

  // being in the same dark room as the killer is frightening
  if (people[KILLER].room == room) sanity = max(0, sanity - CLARA_DRAIN);

  claraMoveT--;
  if (claraMoveT <= 0) {
    claraMoveT = CLARA_MOVE_TIME;
    moveClara();
  }
}

// Sends Clara to a random open room that nobody else is in.
void moveClara() {
  ArrayList<Integer> free = new ArrayList<Integer>();
  for (int r = 0; r < 6; r++) {
    if (unlocked[r] && suspectIn(r) < 0) free.add(r);
  }
  if (free.size() == 0) return;
  Hotspot clara = people[KILLER];
  clara.room = free.get((int) random(free.size()));
  clara.moveTo(claraSpotX[clara.room]);   // stand somewhere that does not cover a clue
  if (clara.room == room) {
    // she has just walked into the player's room
    showWhisper("footsteps", 450, 200);
    // only update the caption if the player is not still reading something
    if (queue.isEmpty() && typed >= message.length()) {
      say("Inspector Vale", "Footsteps behind me. Someone just came into the room.");
    }
    shake = 10;
    sanity = max(0, sanity - CLARA_ARRIVE_SCARE);
  }
}

void drawHud() {
  // paper labels with ink borders
  strokeWeight(2);
  stroke(INK);
  fill(PAPER);
  rect(-4, -4, 194, 38);
  rect(686, -4, 218, 52);
  noStroke();
  fill(INK);
  textAlign(LEFT, CENTER);
  textSize(18);
  text("The " + roomNames[room], 12, 15);
  textAlign(RIGHT, CENTER);
  textSize(14);
  text("Clues " + cluesFound() + " / " + clues.size(), 888, 14);
  // nerve gauge: an ink box that fills with red as nerve drops
  stroke(INK);
  strokeWeight(1.5);
  fill(PAPER_LIGHT);
  rect(768, 27, 120, 10);
  noStroke();
  fill(lerpColor(BLOOD, #3C5A3C, sanity / 100.0));        // green when calm, red when afraid
  rect(769, 28, 1.18 * sanity, 8);
  fill(INK);
  textSize(13);
  textAlign(LEFT, CENTER);
  text("Nerve", 702, 32);
}

// "New clue" banner that slides down from the top and back up.
void drawToast() {
  if (toastT <= 0) return;
  toastT--;
  float slide = min(1, min(toastT, 200 - toastT) / 12.0);
  textSize(16);
  float tw = textWidth(toast) + 40;
  stroke(INK, 255 * slide);
  strokeWeight(2);
  fill(PAPER_LIGHT, 255 * slide);
  rect(450 - tw / 2, -40 + 80 * slide, tw, 34);
  noStroke();
  fill(BLOOD, 255 * slide);
  textAlign(CENTER, CENTER);
  text(toast, 450, -23 + 80 * slide);
}

// Small paper tag next to the mouse ("Inspect", "Question Rosa"...).
void drawLabel(String label) {
  wantHand = true;
  textSize(14);
  float tw = textWidth(label) + 14;
  float lx = constrain(mouseX + 14, 0, GW - tw);
  float ly = constrain(mouseY - 26, 36, SCENE_H - 24);
  stroke(INK);
  strokeWeight(1.5);
  fill(PAPER_LIGHT);
  rect(lx, ly, tw, 22);
  noStroke();
  fill(INK);
  textAlign(LEFT, CENTER);
  text(label, lx + 7, ly + 10);
}

void highlight(float x, float y, float w, float h) {
  noFill();
  stroke(BLOOD);
  strokeWeight(3);
  rect(x, y, w, h);
  noStroke();
}

void drawStorm() {
  noStroke();
  if (random(1) < 0.0025) {
    lightning = 255;
    shake = max(shake, 5);
  }
  if (lightning > 0) {
    fill(190, 205, 255, lightning * 0.35);
    rect(0, 0, 900, SCENE_H);
    lightning -= 14;
    if (lightning < 150 && lightning > 100 && random(1) < 0.25) lightning = 210;   // double flash
  }
}

// The one thing in a room that moves: the cellar drip.
void drawMoving(int r) {
  noStroke();
  if (r == 4) {
    float dy = (frameCount * 4) % 240;
    fill(110, 140, 170, 160);
    ellipse(300, 100 + dy, 4, 7);
  }
}

// Every room gets its own light sources: fire, lamps, candles and moonlight.
void drawAmbient(int r) {
  noStroke();
  image(roomShade, 0, 0);
  if (r == 0) {
    glow(180, 290, 360, color(255, 110, 30), 132);       // fireplace
    glow(180, 300, 120, color(255, 190, 90), 114);
    glow(738, 285, 190, color(255, 220, 140), 90);       // desk lamp
    glow(435, 150, 260, color(90, 130, 220), 70);        // moonlit window
  } else if (r == 1) {
    glow(300, 150, 230, color(255, 180, 100), 70);       // wall lamps
    glow(620, 150, 230, color(255, 180, 100), 70);
    glow(450, 330, 320, color(255, 170, 90), 45);
  } else if (r == 2) {
    glow(505, 310, 260, color(255, 110, 40), 62);        // stove
    glow(695, 125, 280, color(110, 150, 230), 90);       // window
    glow(300, 60, 240, color(255, 210, 130), 53);
  } else if (r == 3) {
    glow(770, 80, 430, color(100, 140, 230), 110);       // moon
    glow(152, 298, 140, color(255, 190, 90), 79);        // shed lantern
    for (int i = 0; i < 4; i++) {
      glow(80 + i * 250, 340 + i * 26, 220, color(150, 170, 200), 30);   // ground fog
    }
  } else if (r == 4) {
    glow(154, 235, 300, color(255, 170, 70), 114);       // candle stub
    glow(154, 235, 80, color(255, 220, 140), 114);
  } else {
    glow(338, 292, 320, color(255, 170, 70), 106);       // candle
    glow(338, 292, 80, color(255, 220, 140), 97);
    glow(610, 110, 260, color(100, 140, 230), 70);       // window
  }
}

void drawDust() {
  noStroke();
  for (int i = 0; i < dustX.length; i++) {
    dustX[i] += sin(frameCount * 0.01 + i) * 0.3;
    dustY[i] -= dustS[i];
    if (dustY[i] < 0) {
      dustY[i] = SCENE_H;
      dustX[i] = random(GW);
    }
    fill(255, 240, 200, 36 + 26 * sin(frameCount * 0.05 + i));
    ellipse(dustX[i], dustY[i], 2.5, 2.5);
  }
}

// The lantern. A soft circle of light around (lightX, lightY); everything else is dark.
void drawDarkness() {
  int lx = round(constrain(lightX, 0, GW));
  int ly = round(constrain(lightY, 0, SCENE_H));
  int r = round(LANTERN_R);
  image(lanternImg, lx - r, ly - r);

  // solid dark rectangles fill the rest of the scene around the lantern square
  noStroke();
  fill(DARK);
  // (each one overlaps the square's solid edge by 2 pixels so screen shake never opens a gap)
  rect(-20, -20, max(0, lx - r + 22), SCENE_H + 20);           // left
  rect(lx + r - 2, -20, max(0, GW + 22 - lx - r), SCENE_H + 20);   // right
  rect(lx - r, -20, 2 * r, max(0, ly - r + 22));               // above
  rect(lx - r, ly + r - 2, 2 * r, max(0, SCENE_H - ly - r + 2));   // below

  // fear: as nerve drops, a blood-red wash creeps over the whole scene
  float fear = constrain((65 - sanity) / 50.0, 0, 1);
  if (fear > 0) {
    fill(BLOOD, fear * 70);
    rect(0, 0, GW, SCENE_H);
  }
}

void drawTextBox() {
  // the caption box: a paper strip with a double ink rule, like a storybook caption
  noStroke();
  fill(PAPER);
  rect(0, SCENE_H, GW, 100);
  fill(INK);
  rect(0, SCENE_H, GW, 4);
  rect(0, SCENE_H + 7, GW, 1);
  int px = 20;
  if (speakerIdx >= 0) {
    // speaker portrait
    stroke(INK);
    strokeWeight(2.5);
    fill(PAPER_DARK);
    rect(12, SCENE_H + 14, 96, 80);
    noStroke();
    clip(12, SCENE_H + 14, 96, 80);
    pushMatrix();
    translate(60, SCENE_H + 58);
    scale(1.25);
    drawSuspect(speakerIdx, 0, 0);
    popMatrix();
    noClip();
    px = 126;
  }
  textAlign(LEFT, TOP);
  textSize(16);
  fill(BLOOD);
  text(speaker, px, SCENE_H + 14);
  fill(INK);
  textLeading(22);
  typed += 1.6;
  int n = min(message.length(), (int) typed);
  text(message.substring(0, n), px, SCENE_H + 36, GW - px - 20, 62);
  if (n < message.length()) {
    fill(BLOOD);
    textAlign(RIGHT, TOP);
    textSize(12);
    text("click to skip", 880, SCENE_H + 14);
  } else if (!queue.isEmpty()) {
    fill(BLOOD, 255 * (0.4 + 0.6 * sin(frameCount * 0.12)));
    textAlign(RIGHT, TOP);
    textSize(14);
    text("click >", 880, SCENE_H + 14);
  }
}

// Bottom bar: one button per room, then Notebook and Accuse.
void drawNav() {
  noStroke();
  fill(PAPER_DARK);
  rect(0, 540, GW, 60);
  fill(INK);
  rect(0, 540, GW, 3);
  textSize(15);
  for (int i = 0; i < 6; i++) {
    float bx = 10 + i * 88;
    color base = PAPER_LIGHT, hov = #FFFFFF, txt = INK;
    String lab = (i + 1) + " " + roomNames[i];
    if (!unlocked[i]) {
      // locked rooms are greyed out
      base = #B4A682;
      hov = base;
      txt = #7A6E54;
    } else if (i == room) {
      // current room is inked in
      base = INK;
      hov = INK;
      txt = PAPER_LIGHT;
    }
    button(lab, bx, 552, 82, 38, base, hov, txt);
  }
  button("Notebook (N)", 548, 552, 170, 38, PAPER_LIGHT, #FFFFFF, INK);
  button("Accuse", 728, 552, 160, 38, BLOOD, #B83036, PAPER_LIGHT);
}

void drawNotebook() {
  background(30, 22, 20);
  noStroke();
  fill(0, 110);
  rect(46, 38, 820, 540, 8);
  fill(224, 212, 184);
  rect(40, 30, 820, 540, 8);
  stroke(196, 204, 210);
  strokeWeight(1);
  for (float ly = 124; ly < 540; ly += 40) {
    line(96, ly, 850, ly);
  }
  stroke(170, 70, 62);
  line(90, 30, 90, 570);
  noStroke();

  fill(46, 36, 30);
  textAlign(LEFT, TOP);
  textSize(26);
  text("Inspector Vale's Notebook", 110, 44);
  textSize(14);
  text("Clues found: " + cluesFound() + " of " + clues.size() + "     Nerve: " + (int) sanity + "%", 110, 84);

  // notes are laid out in three columns of ten
  textSize(12);
  textLeading(14);
  if (notes.size() == 0) text("Nothing yet. Start looking around.", 110, 124);
  for (int i = 0; i < notes.size() && i < 30; i++) {
    float nx = 104 + (i / 10) * 252;
    float ny = 128 + (i % 10) * 40;
    boolean strange = notes.get(i).startsWith("(not");
    fill(strange ? color(150, 20, 24) : color(140, 54, 46));
    ellipse(nx - 2, ny + 6, 5, 5);
    fill(strange ? color(150, 20, 24) : color(46, 36, 30));
    text(notes.get(i), nx + 6, ny, 232, 38);
  }
  fill(110, 90, 80);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("Click anywhere or press N to close", 450, 552);
}

// Position of the n-th evidence button on the confront screen (two columns).
float evidenceX(int n) {
  return 60 + (n % 2) * 420;
}

float evidenceY(int n) {
  return 150 + (n / 2) * 50;
}

void drawConfront() {
  background(PAPER);
  int s = confrontTarget;
  textAlign(CENTER, TOP);
  fill(INK);
  textSize(28);
  text("Confront " + suspectNames[s], 450, 24);
  fill(BLOOD);
  textSize(15);
  text("Choose evidence to put in front of them.", 450, 64);
  if (s == KILLER) {
    // Clara's composure bar
    stroke(INK);
    strokeWeight(2);
    fill(PAPER_LIGHT);
    rect(300, 96, 300, 14);
    noStroke();
    fill(lerpColor(BLOOD, INK, composure / 100.0));
    rect(301, 97, 2.98 * composure, 12);
    fill(INK);
    textSize(13);
    text("Clara's composure", 450, 114);
  }
  textSize(14);
  int n = 0;
  for (int i = 0; i < clues.size(); i++) {
    Clue c = clues.get(i);
    if (!c.found) continue;
    color base = presented[s][i] ? PAPER_DARK : PAPER_LIGHT;     // already-shown evidence is greyed
    button(c.name, evidenceX(n), evidenceY(n), 380, 42, base, #FFFFFF, INK);
    n++;
  }
  if (n == 0) {
    fill(INK);
    textSize(16);
    text("You have no evidence yet. Go and search.", 450, 220);
  }
  textSize(16);
  button("Back", 380, 530, 140, 44, PAPER_LIGHT, #FFFFFF, INK);
}

void drawAccuse() {
  background(PAPER);
  textAlign(CENTER, TOP);
  fill(INK);
  textSize(30);
  text("Who killed Lord Marlowe?", 450, 40);
  fill(BLOOD);
  textSize(16);
  text("Choose carefully. You only get one accusation.", 450, 84);
  for (int i = 0; i < 4; i++) {
    float px = 150 + i * 200, py = 200;
    boolean dead = (i == 0 && act == 2);
    boolean hot = !dead && over(px - 80, py - 60, 160, 330);
    if (hot) wantHand = true;
    // portrait card: ink border, offset shadow, lifts when hovered
    float lift = hot ? 4 : 0;
    stroke(INK);
    strokeWeight(3);
    fill(INK);
    rect(px - 76, py - 56, 160, 330);
    fill(hot ? PAPER_LIGHT : PAPER_DARK);
    rect(px - 80 - lift, py - 60 - lift, 160, 330);
    noStroke();
    drawSuspect(i, px - lift, py - lift);
    if (dead) {
      fill(INK, 190);
      rect(px - 80, py - 60, 160, 330);
    }
    fill(dead ? PAPER_DARK : INK);
    textAlign(CENTER, TOP);
    textSize(17);
    text(suspectNames[i], px, py + 210);
    fill(dead ? PAPER_LIGHT : BLOOD);
    textSize(14);
    text(dead ? "dead in the cellar" : suspectRoles[i], px, py + 234);
  }
  textSize(16);
  button("Not yet", 380, 510, 140, 44, PAPER_LIGHT, #FFFFFF, INK);
  fill(INK);
  textAlign(CENTER, CENTER);
  text("Clues in your notebook: " + cluesFound() + " / " + clues.size(), 450, 488);
}

void drawEnding() {
  String title, body;
  if (ending == 0) {
    background(PAPER);
    title = "CASE CLOSED";
    body = "Faced with the evidence, Clara Marlowe stops fighting. She cut the foxglove, hid it in the tea tin and carried her uncle's last cup to him herself, all to stop Monday's change to the will. "
      + "When Finch saw her, she followed him down to the cellar.\n\n"
      + "Dawn breaks over the flooded road. The house is silent at last. "
      + (confessed ? "She confessed to your face. A perfect case, Inspector." : "Fine work, Inspector.");
  } else if (ending == 1) {
    background(PAPER);
    title = "NOT ENOUGH PROOF";
    body = "You are right, and Clara knows it. But with only " + cluesFound() + " clues in your notebook, "
      + "her lawyer tears the case apart before breakfast. She walks out into the rain, smiling.\n\n"
      + "You need at least " + CLUES_NEEDED + " clues to make it stick. Sometimes, on quiet nights, you still hear the cellar door.";
  } else if (ending == 2) {
    background(PAPER);
    title = "WRONG SUSPECT";
    body = suspectNames[accused] + " is led away protesting. Weeks later, the real killer quietly inherits the Marlowe fortune.\n\n"
      + "And on the night of the first frost, they say a pale figure stands at the study window, pointing at the tea.";
  } else {
    background(INK);
    title = "YOU LOST YOUR NERVE";
    body = "The dark pressed in, and the whispers stopped being whispers. By morning the constables found Inspector Vale sitting in the cellar, lantern dead, "
      + "staring at a plum-coloured scrap of silk and repeating one word.\n\n"
      + "'Behind.'";
    drawGhost(770 + sin(frameCount * 0.05) * 10, 250, 30 + 20 * sin(frameCount * 0.1));   // off to the side, behind no text
  }
  // every ending is a bordered storybook page; the madness ending is inked in black
  boolean madness = (ending == 3);
  color textColor = madness ? PAPER_LIGHT : INK;
  stroke(madness ? PAPER_LIGHT : INK);
  strokeWeight(4);
  noFill();
  rect(40, 30, 820, 540);
  strokeWeight(1.5);
  rect(52, 42, 796, 516);
  noStroke();
  fill(madness ? color(255, 120, 110) : BLOOD);
  textAlign(CENTER, TOP);
  textSize(44);
  text(title, 450, 80);
  fill(textColor);
  textSize(18);
  textLeading(28);
  textAlign(LEFT, TOP);
  text(body, 150, 160, 600, 270);

  // star rating: 3 = confession or every clue, 2 = solved, 1 = right person, 0 = wrong / lost
  int stars = 0;
  if (ending == 0) stars = (confessed || cluesFound() >= clues.size()) ? 3 : 2;
  else if (ending == 1) stars = 1;
  for (int i = 0; i < 3; i++) {
    star(390 + i * 60, 470, 22, i < stars);
  }
  fill(textColor);
  textAlign(CENTER, CENTER);
  textSize(18);
  text("Clues found: " + cluesFound() + " / " + clues.size(), 450, 510);
  fill(madness ? PAPER_LIGHT : BLOOD, 255 * (0.45 + 0.55 * sin(frameCount * 0.07)));
  text("click to play again", 450, 540);
}

// ---------- Input ----------

// Finishes the typing line, or moves on to the next queued line. Returns true if it did either.
boolean advanceText() {
  if (typed < message.length()) {
    typed = message.length();
    return true;
  }
  if (!queue.isEmpty()) {
    String[] m = queue.remove(0);
    say(m[0], m[1]);
    return true;
  }
  return false;
}

void mousePressed() {
  if (state == TITLE) {
    setState(INTRO);
  } else if (state == INTRO) {
    introClick();
  } else if (state == PLAY) {
    boolean inBox = mouseY >= SCENE_H && mouseY < 540;
    if (!queue.isEmpty() || (inBox && typed < message.length())) {
      advanceText();
      return;
    }
    playClick();
  } else if (state == NOTEBOOK) {
    setState(PLAY);
  } else if (state == CONFRONT) {
    confrontClick();
  } else if (state == ACCUSE) {
    accuseClick();
  } else if (state == ENDING) {
    if (fade <= 0) resetGame();   // wait for the fade-in, so a double click cannot skip the ending
  }
}

void introClick() {
  if (typed < introPages[introPage].length()) {
    typed = introPages[introPage].length();
  } else if (introPage < introPages.length - 1) {
    introPage++;
    typed = 0;
  } else {
    setState(PLAY);
    say("Inspector Vale", "The study. Finch found him here, slumped over the desk. Cold tea, cold room, and that feeling of being watched. Let us begin.");
  }
}

void accuseClick() {
  if (over(380, 510, 140, 44)) {
    setState(PLAY);
    return;
  }
  for (int i = 0; i < 4; i++) {
    if (i == 0 && act == 2) continue;     // Finch is dead
    float px = 150 + i * 200, py = 200;
    if (over(px - 80, py - 60, 160, 330)) {
      accused = i;
      if (i != KILLER) ending = 2;
      else if (confessed || cluesFound() >= CLUES_NEEDED) ending = 0;
      else ending = 1;
      setState(ENDING);
    }
  }
}

void keyPressed() {
  if (state == PLAY || state == NOTEBOOK) {
    if (key == 'n' || key == 'N') setState(state == PLAY ? NOTEBOOK : PLAY);
  }
  // while story lines are still waiting in the caption box, the keys do not cut them off
  if (state == PLAY && queue.isEmpty()) {
    if (key >= '1' && key <= '6') goRoom(key - '1');
    if (key == 'h' || key == 'H') giveHint();
    if (key == 'c' || key == 'C') startConfront();
  }
}

void startConfront() {
  int s = suspectIn(room);
  if (s < 0) {
    say("Inspector Vale", "There is no one here to confront. Only the dark, and the sound of the storm.");
    return;
  }
  confrontTarget = s;
  setState(CONFRONT);
}

void goRoom(int i) {
  if (room == i) return;
  if (!unlocked[i]) {
    if (i == 4) say("Inspector Vale", "The cellar door is bolted tight. Not yet.");
    else say("Inspector Vale", "Clara's bedroom. The door is locked and I have no key.");
    return;
  }
  room = i;
  fade = 200;
  int s = suspectIn(i);
  if (act == 2 && s == KILLER && !confessed) say("Inspector Vale", "The " + roomNames[i].toLowerCase() + ". Someone is in here with me. I can hear breathing.");
  else if (s >= 0) say("Inspector Vale", "The " + roomNames[i].toLowerCase() + ". " + suspectNames[s] + " is here.");
  else say("Inspector Vale", "The " + roomNames[i].toLowerCase() + ". Empty. Or it feels empty.");

  // Act 2 scare: the ghost appears the first time, then now and again
  if (act == 2 && (!ghostSeen || (random(1) < 0.4 && frameCount - lastGhost > 900))) {
    ghostSeen = true;
    lastGhost = frameCount;
    ghostT = 42;
    ghostX = random(200, 700);
    shake = 12;
    sanity = max(0, sanity - 9);
    showWhisper("she is here", 450, 200);
  }
}

void giveHint() {
  // 1. an unfound clue in this room
  for (Clue c : clues) {
    if (!c.found && c.room == room) {
      hintT = 180;
      say("Inspector Vale", "Something in this room deserves a closer look...");
      return;
    }
  }
  // 2. an unfound clue in another open room
  for (Clue c : clues) {
    if (!c.found && unlocked[c.room]) {
      say("Inspector Vale", "I have seen all there is to see here. Perhaps the " + roomNames[c.room].toLowerCase() + " holds more.");
      return;
    }
  }
  // 3. the bedroom is still locked
  if (!unlocked[5] && unlocked[4]) {
    say("Inspector Vale", "A locked bedroom somewhere in this house. Whoever carried the keys last will know.");
    return;
  }
  // 4. everything found
  if (act == 2 && !confessed) {
    say("Inspector Vale", "Clara is moving through the dark house. Find her with my lantern, confront her with the evidence (C), then make my accusation.");
    return;
  }
  say("Inspector Vale", "I have every clue I can find. Time to confront the suspects with them (C), then make my accusation.");
}

void playClick() {
  // bottom bar buttons
  if (mouseY >= 540) {
    for (int i = 0; i < 6; i++) {
      if (over(10 + i * 88, 550, 82, 40)) goRoom(i);
    }
    if (over(548, 550, 170, 40)) setState(NOTEBOOK);
    if (over(728, 550, 160, 40)) setState(ACCUSE);
    return;
  }
  if (mouseY >= SCENE_H) return;
  if (over(10, 44, 130, 30)) {
    startConfront();
    return;
  }

  // the person in the room
  int occ = suspectIn(room);
  if (occ >= 0 && people[occ].hovered()) {
    talk(occ);
    return;
  }

  // clues in the room
  for (int i = 0; i < clues.size(); i++) {
    Clue c = clues.get(i);
    if (c.room == room && c.hovered()) {
      say(c.name, c.text);
      if (!c.found) findClue(i);
      return;
    }
  }
  say("Inspector Vale", "Nothing of interest there.");
}

// Marks clue i as found: notebook entry, banner, sparks and a nerve boost.
void findClue(int i) {
  Clue c = clues.get(i);
  c.found = true;
  notes.add(c.note);
  toast = "New clue: " + c.name + "  (" + cluesFound() + "/" + clues.size() + ")";
  toastT = 200;
  sanity = min(100, sanity + 9);
  for (int k = 0; k < 28; k++) {
    sparks.add(new Spark(c.x + c.w / 2, c.y + c.h / 2));
  }
  if (i == C_BODY) {
    unlocked[5] = true;
    shake = 20;
    queueSay("Inspector Vale", "Finch's keys. One of them opens a bedroom on the upper floor. Whoever lives up there has been very quiet tonight.");
  }
  checkEvents();
}

// Starts Act 2 once five Act 1 clues are found: the lights die and Finch disappears.
void checkEvents() {
  if (act != 1) return;
  int n = 0;
  for (int i = 0; i < ACT1_CLUES; i++) {
    if (clues.get(i).found) n++;
  }
  if (n < 5) return;

  act = 2;
  darkMode = true;
  people[0].room = -1;           // Finch is gone
  unlocked[4] = true;
  claraMoveT = CLARA_MOVE_TIME;
  shake = 50;
  lightning = 255;
  lightX = mouseX;
  lightY = mouseY;
  notes.add("The lights died. A scream from below. Finch is missing.");
  notes.add("(not in my handwriting)  HE IS STILL DOWN THERE.");
  queueSay("Inspector Vale", "A scream. From beneath the floor. Then every lamp in the manor dies at once.");
  queueSay("Inspector Vale", "Finch was at my shoulder a moment ago. Now there is only the dark and the storm, and the cellar door standing open that was bolted before.");
  queueSay("Inspector Vale", "My lantern follows my hand. Where I point, there is light. Everywhere else... I do not want to think about everywhere else.");
  queueSay("Inspector Vale", "And somewhere in the house, footsteps. Someone else is walking in the dark. Keep your nerve, Vale.");
}

void confrontClick() {
  if (over(380, 530, 140, 44)) {
    setState(PLAY);
    return;
  }
  int n = 0;
  for (int i = 0; i < clues.size(); i++) {
    if (!clues.get(i).found) continue;
    if (over(evidenceX(n), evidenceY(n), 380, 42)) {
      present(confrontTarget, i);
      return;
    }
    n++;
  }
}

boolean unlockedLine(Line l) {
  return l.needs < 0 || clues.get(l.needs).found;
}

// Questioning: say the first new line this suspect has; if none, repeat old ones in turn.
void talk(int s) {
  Line pick = null;
  ArrayList<Line> avail = new ArrayList<Line>();
  for (Line l : lines) {
    if (l.suspect == s && unlockedLine(l)) {
      avail.add(l);
      if (pick == null && !l.said) pick = l;
    }
  }
  if (pick == null) {
    pick = avail.get(talkCount[s] % avail.size());
    talkCount[s]++;
  } else {
    sanity = min(100, sanity + 4);    // new information steadies your nerve
  }
  pick.said = true;
  say(suspectNames[s] + ", " + suspectRoles[s], pick.text);
  if (pick.note != null && !notes.contains(pick.note)) {
    notes.add(pick.note);
    toast = "Notebook updated";
    toastT = 120;
  }
}

// Shows clue c to suspect s and gets their reaction. Strong evidence wears down Clara.
void present(int s, int c) {
  String who = suspectNames[s] + ", " + suspectRoles[s];
  String r = "I don't see what that has to do with me, Inspector.";
  boolean first = !presented[s][c];
  presented[s][c] = true;

  if (s == 0) {
    if (c == C_TEA) r = "I only carried the tray, Inspector. Miss Clara made the tea.";
    else if (c == C_LETTER) r = "I would never read his Lordship's private letters.";
    else if (c == C_CLOCK) r = "Eleven forty... I was in the pantry then. Alone, I admit.";
  } else if (s == 2) {
    if (c == C_TIN) r = "Not my tea tin's fault! I only ever put black tea in there. Ask Miss Clara.";
    else if (c == C_LOG) r = "That is my log. Ten o'clock tram, just as I told you.";
    else if (c == C_TEA) r = "Poisoned? Not from my kitchen!";
    else if (c == C_BODY) r = "Poor Mr. Finch. He was always kind to me. I want to go home.";
    else if (c == C_NOTE) r = "'Her'? Finch always did listen at keyholes. Look to the family, Inspector.";
  } else if (s == 3) {
    if (c == C_FOX) r = "My foxgloves! Somebody who knew exactly which ones to cut.";
    else if (c == C_GLOVE) r = "Too small for me. That is a lady's glove, plain as day.";
    else if (c == C_COAT) r = "A damp coat? Tell it to Miss Clara, she was in the garden before dinner.";
    else if (c == C_BODY) r = "My cellar key, gone. Whoever has it killed that poor man.";
    else if (c == C_DRESS) r = "That is Miss Clara's plum silk. I have mended that hem before.";
  } else {
    boolean strong = false;
    for (int h : STRONG) {
      if (h == c) strong = true;
    }
    if (c == C_LETTER) r = "The letter... Uncle was angry. He would have calmed down by Monday. He always did.";
    else if (c == C_COAT) r = "I told you, I took a walk. It means nothing!";
    else if (c == C_TIN) r = "Leaves in a tea tin? Anyone could have put them there. Rosa, perhaps.";
    else if (c == C_FOX) r = "Flowers get cut every day. Ask Tom. Ask anyone but me!";
    else if (c == C_GLOVE) r = "That... that is not... Tom gave me a pair like it. Many people could have worn them!";
    else if (c == C_TEA) r = "Finch brings the tea. Do not look at me.";
    else if (c == C_BODY) r = "Poor Finch. I was nowhere near the cellar!";
    else if (c == C_SCRAP) r = "Silk? Plenty of women own silk, Inspector.";
    else if (c == C_NOTE) r = "Finch was a snoop and a liar. Who knows what he scribbled in the dark!";
    else if (c == C_HERBAL) r = "Medicine, Inspector. For Uncle's heart. I used to read to him.";
    else if (c == C_DIARY) r = "You had no right! Those debts are my affair!";
    else if (c == C_DRESS) r = "It tore on a nail! That proves nothing, nothing!";
    if (strong && first) {
      composure = max(0, composure - 15);
      toast = composure > 0 ? "Clara is rattled" : "Clara breaks down";
      toastT = 140;
      shake = max(shake, 4);
      if (composure <= 0 && !confessed) {
        confessed = true;
        r = "ENOUGH! Yes! I cut the foxglove and I brewed his tea. He was going to leave me with nothing! And Finch saw me... I am so sorry. I did it. God help me, I did it.";
        notes.add("Clara CONFESSED when shown the evidence.");
      }
    }
  }
  say(who, r);
  setState(PLAY);
}

// ---------- Drawing: people (Gorey-style gothic figures) ----------
// Every figure is built from thick ink outlines, pale skin and big hollow eyes.
// The hit box used by the game is 76 wide, from y - 34 to y + 192 around (x, y).

void drawSuspect(int i, float x, float y) {
  // floor shadow, then a slow breathing bob
  noStroke();
  fill(0, 60);
  ellipse(x, y + 190, 84, 14);
  y += sin(frameCount * 0.05 + i * 1.7) * 1.5;

  stroke(INK);
  strokeWeight(2.5);
  strokeJoin(ROUND);

  if (i == 0) drawFinch(x, y);
  else if (i == 1) drawClara(x, y);
  else if (i == 2) drawRosa(x, y);
  else drawTom(x, y);

  strokeWeight(1);
  noStroke();
}

// Mr. Finch: a tall thin butler in a tailcoat, with a drooping moustache.
void drawFinch(float x, float y) {
  fill(INK);
  rect(x - 14, y + 140, 11, 46);                       // legs
  rect(x + 3, y + 140, 11, 46);
  ellipse(x - 10, y + 187, 24, 9);                     // shoes
  ellipse(x + 10, y + 187, 24, 9);
  fill(38, 34, 44);
  quad(x - 22, y + 28, x + 22, y + 28, x + 30, y + 160, x - 30, y + 160);   // long coat
  fill(PAPER_LIGHT);
  triangle(x - 11, y + 28, x + 11, y + 28, x, y + 90);                      // shirt front
  fill(INK);
  triangle(x - 9, y + 30, x + 9, y + 30, x, y + 40);                        // bow tie
  line(x, y + 40, x, y + 160);
  drawHead(x, y, 40, 56);
  fill(PAPER_LIGHT);
  arc(x, y - 18, 40, 20, PI, TWO_PI);                  // thin hair above the brow
  drawEyes(x, y, 1.0);
  noFill();
  arc(x - 6, y + 12, 14, 8, 0, PI);                    // drooping moustache
  arc(x + 6, y + 12, 14, 8, 0, PI);
  line(x - 4, y + 22, x + 4, y + 22);                  // grim mouth
}

// Clara: elegant plum dress, dark bob, a smile that is slightly wrong.
void drawClara(float x, float y) {
  fill(INK);
  rect(x - 12, y + 160, 9, 26);
  rect(x + 3, y + 160, 9, 26);
  fill(110, 56, 96);
  quad(x - 20, y + 30, x + 20, y + 30, x + 40, y + 172, x - 40, y + 172);   // bell skirt
  fill(PAPER_LIGHT);
  ellipse(x, y + 36, 30, 10);                          // lace collar
  stroke(INK);
  line(x - 8, y + 70, x - 18, y + 168);                // folds
  line(x + 8, y + 70, x + 18, y + 168);
  line(x, y + 76, x, y + 170);
  drawHead(x, y, 40, 50);
  fill(46, 30, 34);
  arc(x, y - 2, 52, 56, PI, TWO_PI);                   // hair
  rect(x - 26, y - 4, 9, 34, 4);
  rect(x + 17, y - 4, 9, 34, 4);
  drawEyes(x, y, 1.15);
  noFill();
  arc(x, y + 14, 14, 8, 0.2, PI - 0.2);                // thin smile
}

// Rosa: round and floury, in an apron and a tall cook's hat.
void drawRosa(float x, float y) {
  fill(INK);
  rect(x - 16, y + 150, 12, 36);
  rect(x + 4, y + 150, 12, 36);
  ellipse(x - 12, y + 187, 26, 9);
  ellipse(x + 12, y + 187, 26, 9);
  fill(92, 74, 84);
  ellipse(x, y + 100, 84, 130);                        // round dress
  fill(PAPER_LIGHT);
  rect(x - 24, y + 52, 48, 96, 8);                     // apron
  line(x - 24, y + 62, x + 24, y + 62);
  drawHead(x, y, 46, 50);
  fill(PAPER_LIGHT);
  rect(x - 20, y - 34, 40, 18);
  ellipse(x - 12, y - 38, 22, 22);
  ellipse(x + 12, y - 38, 22, 22);
  ellipse(x, y - 46, 26, 26);
  drawEyes(x, y, 1.0);
  noFill();
  ellipse(x, y + 16, 8, 8);                            // small worried "o"
}

// Tom: lanky gardener with a floppy hat, a big beard and muddy overalls.
void drawTom(float x, float y) {
  fill(86, 98, 70);
  rect(x - 22, y + 56, 44, 100);                       // overalls
  rect(x - 22, y + 30, 8, 30);                         // straps
  rect(x + 14, y + 30, 8, 30);
  fill(PAPER_DARK);
  rect(x - 28, y + 26, 56, 36, 8);                     // shirt
  fill(86, 98, 70);
  rect(x - 22, y + 50, 44, 108);
  fill(INK);
  rect(x - 22, y + 150, 17, 36);
  rect(x + 5, y + 150, 17, 36);
  ellipse(x - 14, y + 187, 28, 9);
  ellipse(x + 14, y + 187, 28, 9);
  drawHead(x, y, 44, 54);
  fill(52, 44, 40);
  arc(x, y + 14, 42, 46, 0, PI);                       // beard
  fill(PAPER_DARK);
  ellipse(x, y - 20, 78, 14);                          // hat brim
  arc(x, y - 20, 46, 44, PI, TWO_PI);                  // hat crown
  drawEyes(x, y, 1.0);
}

// Pale oval head. w and h set how long and thin the face is.
void drawHead(float x, float y, float w, float h) {
  fill(PAPER_LIGHT);
  ellipse(x, y, w, h);
}

// Big round eyes with dark rings underneath. scale makes them larger.
void drawEyes(float x, float y, float scale) {
  noStroke();
  fill(58, 50, 66, 150);
  ellipse(x - 9, y + 2, 16 * scale, 14 * scale);       // dark rings
  ellipse(x + 9, y + 2, 16 * scale, 14 * scale);
  stroke(INK);
  strokeWeight(1.8);
  fill(255);
  ellipse(x - 9, y - 1, 13 * scale, 16 * scale);
  ellipse(x + 9, y - 1, 13 * scale, 16 * scale);
  fill(INK);
  float look = sin(frameCount * 0.03) * 1.5;           // pupils drift
  ellipse(x - 9 + look, y, 5, 7);
  ellipse(x + 9 + look, y, 5, 7);
  strokeWeight(2.5);
}

// ---------- Drawing: Act 1 rooms ----------
// Rooms are drawn once in setup (see bakeBackgrounds) and saved as pictures.
// Every shape gets a bold ink outline: ink() turns the outline on, noStroke() turns it off.

// Bold ink outline for room shapes (the hand-drawn storybook look).
void ink() {
  stroke(INK);
  strokeWeight(2.4);
  strokeJoin(ROUND);
}

void drawRoom(int r) {
  ink();
  if (r == 0) drawStudy();
  else if (r == 1) drawHall();
  else if (r == 2) drawKitchen();
  else if (r == 3) drawGarden();
  else if (r == 4) drawCellar();
  else drawBedroom();
}

void drawStudy() {
  fill(48, 70, 60);
  rect(0, 0, 900, 330);
  fill(36, 54, 46);
  rect(0, 300, 900, 30);
  fill(92, 62, 40);
  rect(0, 330, 900, 110);
  // rug
  fill(120, 40, 45);
  ellipse(450, 395, 420, 70);
  fill(150, 60, 55);
  ellipse(450, 395, 340, 46);

  // fireplace
  fill(110, 105, 100);
  rect(80, 170, 200, 160);
  fill(15);
  rect(120, 220, 120, 110);
  fill(220, 110, 40);
  triangle(150, 330, 170, 280, 190, 330);
  fill(240, 180, 60);
  triangle(175, 330, 192, 295, 210, 330);
  fill(70, 45, 30);
  rect(65, 158, 230, 14);
  // knocked over clock
  pushMatrix();
  translate(175, 142);
  rotate(-0.45);
  fill(120, 80, 40);
  rect(-24, -15, 48, 30, 4);
  fill(240, 235, 215);
  ellipse(0, 0, 22, 22);
  stroke(20);
  strokeWeight(2);
  line(0, 0, 0, -8);
  line(0, 0, -6, 4);
  ink();
  popMatrix();

  // window
  fill(70, 45, 30);
  rect(360, 60, 150, 180);
  fill(20, 26, 50);
  rect(370, 70, 130, 160);
  fill(235, 230, 200);
  ellipse(470, 105, 30, 30);
  fill(70, 45, 30);
  rect(432, 70, 6, 160);
  rect(370, 147, 130, 6);

  // side table and teacup
  fill(80, 52, 34);
  rect(326, 320, 78, 8);
  rect(336, 328, 6, 70);
  rect(388, 328, 6, 70);
  fill(245);
  ellipse(365, 318, 40, 8);
  rect(352, 298, 26, 18, 0, 0, 8, 8);
  noFill();
  stroke(245);
  strokeWeight(3);
  arc(380, 306, 12, 12, -HALF_PI, HALF_PI);
  ink();
  fill(120, 90, 50);
  ellipse(365, 300, 22, 5);

  // armchair
  fill(120, 45, 45);
  rect(420, 250, 110, 130, 14);
  fill(145, 60, 58);
  rect(432, 320, 86, 40, 8);
  fill(100, 36, 38);
  rect(410, 300, 22, 80, 8);
  rect(518, 300, 22, 80, 8);

  // desk
  fill(70, 45, 30);
  rect(560, 302, 220, 14);
  fill(85, 55, 36);
  rect(570, 316, 200, 84);
  fill(60, 38, 26);
  rect(590, 330, 70, 26);
  rect(680, 330, 70, 26);
  // letter
  fill(245, 240, 225);
  quad(640, 290, 692, 286, 696, 300, 644, 302);
  stroke(120);
  strokeWeight(1);
  line(650, 293, 686, 291);
  line(651, 297, 687, 295);
  ink();
  // lamp
  fill(40);
  rect(735, 270, 6, 32);
  fill(60, 120, 80);
  arc(738, 272, 50, 40, PI, TWO_PI);
}

void drawHall() {
  fill(74, 44, 52);
  rect(0, 0, 900, 330);
  fill(56, 32, 38);
  rect(0, 300, 900, 30);
  // checker floor
  for (int i = 0; i < 15; i++) {
    for (int j = 0; j < 2; j++) {
      fill((i + j) % 2 == 0 ? color(225, 220, 210) : color(40, 40, 45));
      rect(i * 60, 330 + j * 55, 60, 55);
    }
  }

  // front door
  fill(50, 32, 22);
  rect(370, 100, 160, 230);
  fill(70, 46, 30);
  rect(380, 110, 140, 220);
  fill(56, 36, 24);
  rect(395, 125, 110, 80);
  rect(395, 220, 110, 95);
  fill(210, 180, 90);
  ellipse(505, 225, 12, 12);

  // painting
  fill(170, 140, 70);
  rect(580, 90, 110, 80);
  fill(40, 60, 80);
  rect(588, 98, 94, 64);
  fill(200, 190, 160);
  ellipse(635, 130, 30, 36);

  // coat rack
  fill(60, 40, 28);
  rect(182, 110, 8, 230);
  rect(160, 336, 52, 8);
  rect(160, 122, 52, 6);
  // coat
  fill(70, 85, 110);
  quad(152, 140, 220, 140, 228, 300, 144, 300);
  fill(58, 72, 96);
  rect(178, 140, 16, 160);
  fill(60, 70, 90);
  ellipse(186, 138, 40, 16);
  // mud on hem
  fill(95, 70, 40);
  rect(144, 288, 84, 12);
  ellipse(160, 284, 16, 10);
  ellipse(205, 282, 20, 12);

  // staircase
  for (int i = 0; i < 7; i++) {
    fill(95 - i * 5, 62 - i * 3, 42 - i * 2);
    rect(720 + i * 26, 330 - (i + 1) * 26, 180 - i * 26, 26);
  }
  fill(50, 32, 22);
  rect(716, 250, 10, 80);
  stroke(50, 32, 22);
  strokeWeight(6);
  line(720, 252, 900, 72);
  ink();
}

void drawKitchen() {
  fill(205, 195, 165);
  rect(0, 0, 900, 330);
  // tiles behind the counter
  stroke(185, 175, 150);
  strokeWeight(1);
  for (int x = 0; x <= 900; x += 40) line(x, 190, x, 330);
  for (int y = 190; y <= 330; y += 35) line(0, y, 900, y);
  ink();
  fill(120, 110, 100);
  rect(0, 330, 900, 110);

  // window
  fill(240);
  rect(620, 60, 150, 120);
  fill(20, 26, 50);
  rect(630, 70, 130, 100);
  fill(240);
  rect(692, 70, 6, 100);

  // shelf with jars
  fill(110, 75, 45);
  rect(90, 150, 330, 10);
  fill(180, 200, 190);
  rect(120, 118, 30, 32, 4);
  rect(165, 110, 34, 40, 4);
  fill(200, 170, 110);
  rect(330, 120, 30, 30, 4);
  fill(170, 190, 150);
  rect(375, 114, 28, 36, 4);
  // tea tin
  fill(160, 40, 40);
  rect(250, 112, 44, 38, 3);
  fill(220, 190, 110);
  rect(250, 108, 44, 6, 2);
  fill(245, 235, 200);
  textAlign(CENTER, CENTER);
  textSize(12);
  text("TEA", 272, 130);

  // hanging pans
  fill(60);
  rect(450, 60, 140, 5);
  rect(470, 65, 3, 26);
  rect(520, 65, 3, 20);
  rect(565, 65, 3, 30);
  fill(80);
  ellipse(471, 106, 34, 34);
  fill(150, 90, 50);
  ellipse(521, 100, 36, 36);
  fill(80);
  ellipse(566, 108, 28, 28);

  // counter
  fill(130, 90, 55);
  rect(60, 294, 360, 110);
  fill(100, 68, 42);
  rect(80, 310, 100, 80);
  rect(200, 310, 100, 80);
  rect(320, 310, 80, 80);
  fill(225, 215, 195);
  rect(50, 280, 380, 14);
  // log book
  fill(40, 60, 110);
  rect(140, 266, 60, 14, 2);
  fill(240);
  rect(144, 269, 52, 3);
  // stove
  fill(45, 45, 50);
  rect(430, 280, 150, 124);
  fill(25);
  rect(446, 320, 118, 70, 4);
  fill(70);
  ellipse(470, 284, 40, 8);
  ellipse(540, 284, 40, 8);
  fill(150);
  rect(520, 258, 40, 24, 3);
  rect(560, 264, 22, 5);
}

void drawGarden() {
  fill(15, 20, 45);
  rect(0, 0, 900, 330);
  // stars
  randomSeed(7);
  noStroke();                    // stars are flat dots, no ink outline
  fill(255, 255, 230);
  for (int i = 0; i < 60; i++) ellipse(random(900), random(220), 2, 2);
  randomSeed(millis());
  ink();                         // back to outlined shapes for the rest of the garden
  fill(235, 230, 200);
  ellipse(770, 80, 70, 70);
  fill(15, 20, 45);
  ellipse(752, 72, 60, 60);

  // hedge
  fill(18, 48, 28);
  rect(0, 250, 900, 80);
  for (int x = 0; x < 900; x += 60) ellipse(x + 30, 250, 70, 40);
  // lawn
  fill(25, 62, 36);
  rect(0, 330, 900, 110);

  // shed
  fill(80, 55, 38);
  rect(60, 200, 150, 140);
  fill(55, 38, 28);
  triangle(45, 200, 135, 140, 225, 200);
  fill(50, 34, 24);
  rect(110, 250, 50, 90);
  fill(180, 160, 90);
  ellipse(152, 298, 6, 6);

  // flower bed
  fill(60, 42, 30);
  ellipse(430, 388, 250, 54);
  for (int i = 0; i < 7; i++) {
    float x = 352 + i * 26;
    stroke(50, 110, 50);
    strokeWeight(4);
    if (i == 2 || i == 3 || i == 5) {
      // freshly cut stubs
      line(x, 386, x, 368);
      ink();
      fill(170, 200, 130);
      ellipse(x, 367, 6, 4);
    } else {
      line(x, 386, x, 300);
      ink();
      for (int b = 0; b < 6; b++) {
        fill(210 - b * 8, 90, 160);
        float side = (b % 2 == 0) ? -7 : 7;
        ellipse(x + side, 308 + b * 11, 13, 11);
      }
      fill(50, 110, 50);
      ellipse(x - 8, 380, 16, 8);
      ellipse(x + 8, 378, 16, 8);
    }
  }
  ink();

  // dropped glove
  fill(200, 175, 120);
  rect(580, 398, 26, 14, 5);
  rect(600, 392, 6, 10, 3);
  rect(606, 396, 9, 5, 2);
  rect(606, 402, 9, 5, 2);
  rect(604, 408, 8, 4, 2);
  fill(150, 60, 60);
  rect(580, 398, 6, 14, 2);

  // footprints leading toward the house
  fill(18, 46, 28);
  for (int i = 0; i < 5; i++) {
    ellipse(560 - i * 55, 420 - (i % 2) * 10, 16, 8);
  }
}

// ---------- Act 2 rooms: cellar and Clara's bedroom, plus the ghost ----------

void drawCellar() {
  // stone walls
  fill(38, 40, 44);
  rect(0, 0, 900, 330);
  stroke(26, 28, 32);
  strokeWeight(2);
  for (int y = 0; y < 330; y += 36) {
    line(0, y, 900, y);
    for (int x = (y / 36 % 2) * 40; x < 900; x += 80) line(x, y, x, y + 36);
  }
  ink();
  // flagstone floor
  fill(52, 52, 56);
  rect(0, 330, 900, 110);
  stroke(34, 34, 38);
  strokeWeight(2);
  for (int x = 0; x < 900; x += 90) line(x, 330, x - 30, 440);
  line(0, 385, 900, 385);
  ink();

  // barrels
  for (int i = 0; i < 3; i++) {
    float bx = 60 + i * 70;
    fill(78, 56, 38);
    rect(bx, 240, 62, 90, 10);
    fill(40, 40, 44);
    rect(bx, 258, 62, 5);
    rect(bx, 305, 62, 5);
  }
  // candle stub and scrap of paper on the barrels
  fill(225, 215, 190);
  rect(150, 234, 8, 16);
  fill(255, 200, 90);
  ellipse(154, 230, 8, 12);
  fill(235, 230, 210);
  quad(124, 232, 146, 228, 148, 240, 126, 243);

  // stairs up
  for (int i = 0; i < 6; i++) {
    fill(70 - i * 5, 68 - i * 5, 72 - i * 5);
    rect(740 + i * 18, 330 - (i + 1) * 40, 160 - i * 18, 40);
  }
  fill(8, 8, 12);
  rect(830, 60, 70, 90);

  // hanging chains and a dripping pipe
  stroke(22, 22, 26);
  strokeWeight(3);
  for (int i = 0; i < 6; i++) line(520, 0 + i * 20, 520, 14 + i * 20);
  line(500, 120, 540, 120);
  line(300, 0, 300, 90);
  ink();
  fill(25, 25, 30);
  rect(290, 90, 20, 8);              // the drip itself is animated in drawMoving()

  // the body of Mr. Finch
  noStroke();                        // soft shadow, no ink outline
  fill(0, 90);
  ellipse(430, 392, 250, 30);
  ink();
  fill(24, 24, 30);
  rect(335, 362, 160, 32, 8);       // suit
  fill(236, 238, 238);
  rect(335, 366, 30, 22, 4);        // shirt
  fill(188, 168, 150);
  ellipse(320, 376, 38, 34);        // head
  fill(120, 130, 175);
  ellipse(310, 373, 5, 5);          // blue lips and wide eyes
  fill(236);
  ellipse(316, 366, 6, 6);
  ellipse(328, 366, 6, 6);
  fill(24, 24, 30);
  rect(490, 370, 40, 12, 4);        // legs
  rect(520, 366, 12, 22, 3);        // shoe
  // clenched hand with plum silk
  fill(188, 168, 150);
  ellipse(535, 398, 16, 12);
  fill(110, 50, 100);
  quad(540, 392, 560, 396, 556, 404, 536, 404);
  // blood-dark stain
  noStroke();
  fill(60, 8, 12, 140);
  ellipse(430, 400, 220, 14);
}

void drawBedroom() {
  // wallpaper
  fill(70, 44, 58);
  rect(0, 0, 900, 330);
  stroke(60, 36, 50);
  strokeWeight(2);
  for (int x = 0; x < 900; x += 30) line(x, 0, x, 330);
  ink();
  fill(48, 30, 36);
  rect(0, 300, 900, 30);
  fill(56, 36, 30);
  rect(0, 330, 900, 110);
  fill(86, 30, 40);
  ellipse(450, 395, 460, 64);

  // wardrobe (left)
  fill(66, 44, 32);
  rect(80, 130, 120, 210);
  fill(80, 54, 40);
  rect(88, 140, 50, 190);
  rect(144, 140, 50, 190);
  fill(190, 160, 90);
  ellipse(134, 240, 6, 6);
  ellipse(148, 240, 6, 6);
  // sliver of plum dress hanging out
  fill(110, 50, 100);
  quad(138, 270, 146, 270, 150, 338, 130, 338);

  // dressing table with mirror
  fill(78, 52, 38);
  rect(230, 316, 130, 12);
  rect(238, 328, 8, 70);
  rect(344, 328, 8, 70);
  fill(160, 175, 190);
  ellipse(295, 250, 80, 100);
  noFill();
  stroke(70, 50, 40);
  strokeWeight(5);
  ellipse(295, 250, 80, 100);
  noStroke();                        // mirror shine, no outline
  fill(255, 255, 255, 40);
  ellipse(280, 230, 20, 50);
  ink();
  // diary
  fill(90, 30, 40);
  rect(256, 300, 60, 18, 2);
  fill(230, 210, 150);
  rect(260, 304, 52, 3);

  // bed
  fill(60, 40, 34);
  rect(430, 160, 260, 40);          // headboard
  rect(430, 160, 14, 230);
  rect(676, 160, 14, 230);
  fill(150, 140, 150);
  rect(444, 290, 232, 90, 8);
  fill(190, 185, 195);
  rect(456, 262, 90, 40, 10);
  fill(110, 60, 80);
  rect(444, 318, 232, 62, 6);

  // bedside shelf with the herbal
  fill(66, 44, 32);
  rect(720, 300, 120, 10);
  rect(730, 310, 8, 90);
  rect(822, 310, 8, 90);
  fill(60, 80, 55);
  rect(740, 266, 60, 34, 2);
  fill(210, 190, 130);
  rect(744, 270, 52, 4);
  fill(40, 50, 40);
  rect(806, 276, 14, 24, 2);

  // storm window
  fill(30, 22, 26);
  rect(560, 50, 100, 120);
  fill(18, 22, 40);
  rect(568, 58, 84, 104);
  fill(30, 22, 26);
  rect(608, 58, 5, 104);
  rect(568, 106, 84, 5);
  // candle on the dressing table
  fill(225, 215, 190);
  rect(334, 296, 8, 20);
  fill(255, 200, 90);
  ellipse(338, 291, 8, 13);
}

// Pale figure that flickers into view during Act 2
void drawGhost(float gx, float gy, float a) {
  noStroke();
  float sway = sin(frameCount * 0.3) * 4;
  fill(210, 225, 235, a * 0.18);
  ellipse(gx, gy + 60, 150, 260);
  fill(225, 235, 245, a);
  ellipse(gx + sway * 0.4, gy, 40, 50);                       // head
  quad(gx - 24, gy + 24, gx + 24, gy + 24, gx + 50 + sway, gy + 190, gx - 50 + sway, gy + 190);
  triangle(gx - 24, gy + 40, gx - 70, gy + 120, gx - 40, gy + 120);   // arms
  triangle(gx + 24, gy + 40, gx + 70, gy + 120, gx + 40, gy + 120);
  fill(0, a);
  ellipse(gx - 8 + sway * 0.4, gy - 2, 8, 12);                // hollow eyes
  ellipse(gx + 8 + sway * 0.4, gy - 2, 8, 12);
  ellipse(gx + sway * 0.4, gy + 14, 8, 16);                   // open mouth
}


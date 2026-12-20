import { version } from '../package.json';
import { canDriveAt } from './roads';
import { openSnowball } from './snowball';
import * as ex from 'excalibur';
import { drawConcert, drawShop, drawTown, drawVan, drawTitleArt, drawTitleHunt, drawPixelText, grassDecorations } from './art';
import concertUrl from './holly-jolly-riot.mp3?inline';
import santaHornUrl from './santa-horn.mp3?inline';
import jukeboxUrl from './the-christmas-ukulele.mp3?inline';
const $=(id:string)=>document.getElementById(id)!;
const viewWidth = 1120, viewHeight = 690;
const game = new ex.Engine({
  canvasElementId: 'screen', width: viewWidth, height: viewHeight,
  backgroundColor: ex.Color.fromHex('#527e61'), antialiasing: false,
});
const intro = $('intro') as HTMLDialogElement;
const startForm = $('startForm') as HTMLFormElement;
const snowballDialog = $('snowballGame') as HTMLDialogElement;
const snowmanPrompt = $('snowmanPrompt') as HTMLButtonElement;
const notebook = $('notebook') as HTMLDetailsElement;
const compactProgress = matchMedia('(max-width: 720px), (any-pointer: coarse) and (max-height: 520px)');
function placeProgressSummary() {
  $(compactProgress.matches ? 'mobileProgress' : 'progress').prepend($('progressSummary'));
}
compactProgress.addEventListener('change', placeProgressSummary);
placeProgressSummary();
let snowmanScene: { x: number; y: number } | undefined;
let started = false;
const W = 2000, H = 1500;
// A block needs 190px for both shop offsets, 100px for both roof overhangs,
// and at least 20px of clear space between storefronts.
const layouts = [
  { name: 'Holly Shore', x: [160, 490, 820, 1150, 1480], y: [150, 450, 750, 1050], shift: 0 },
  { name: 'Candy Cane Cove', x: [175, 485, 800, 1115, 1450], y: [110, 365, 700, 1010], shift: 3 },
  { name: 'Mistletoe Marina', x: [200, 510, 835, 1145, 1470], y: [210, 500, 785, 1080], shift: 6 },
  { name: 'Tinsel Point', x: [150, 460, 770, 1080, 1390], y: [135, 475, 760, 1000], shift: 8 },
  { name: 'Peppermint Pier', x: [155, 485, 810, 1120, 1465], y: [120, 395, 660, 1005], shift: 1 },
  { name: 'Sugarplum Sands', x: [175, 495, 805, 1135, 1455], y: [185, 445, 790, 1065], shift: 2 },
  { name: 'Jingle Jetty', x: [160, 470, 780, 1135, 1460], y: [105, 420, 725, 995], shift: 4 },
  { name: 'Gingerbread Bay', x: [190, 505, 815, 1125, 1470], y: [160, 470, 725, 1060], shift: 5 },
  { name: 'Snowglobe Sound', x: [150, 490, 835, 1145, 1460], y: [205, 465, 755, 1015], shift: 7 },
  { name: 'Sleigh Bell Key', x: [180, 500, 825, 1150, 1460], y: [125, 380, 690, 1030], shift: 9 },
];
let layoutIndex = -1;
let layout = layouts[0];
const names=[['Record Shop','Coffee Shop','Pizza Parlor','Barber Shop','Bookstore','Thrift Store','Post Office','Gift Shop','Music Shop','Bakery'],['Surf Shop','Ice Cream','Arcade','Mini Golf','Seafood Cafe','Souvenir Shop','Lifeguard HQ','Tiki Cafe','Beach Rentals','Boardwalk Snacks'],['Dog Park','Community Pool','Playground','Grocery','Laundromat','Hardware','Gas Station','Fire Station','Town Hall','Flower Shop'],['Beach Hotel','Marina','Boat Rentals','Bait Shop','Lighthouse','Skate Park','Holiday Market','Cinema','Garden Center','Toy Shop']];
const riddles=[['spinning vinyl','a cup of morning cheer','a slice of something cheesy','a trim for a beard','shelves of stories','secondhand treasures','letters headed north','wrapped surprises','strings and cymbals','fresh bread'],['catching a wave','a frozen treat','high scores','tiny putting greens','a fishy lunch','keepsakes from the coast','a lookout for swimmers','a tropical cafe','borrowed beach chairs','snacks by the boardwalk'],['four-legged friends','a place to swim laps','swings and slides','a shopping cart full of food','spinning laundry','nuts and bolts','a fuel stop','a red fire truck','the mayor’s office','fresh flowers'],['a room for the night','boats tied to docks','a borrowed boat','bait for a big catch','a beacon for sailors','ramps and skateboards','holiday stalls','a movie screen','plants for the garden','shelves of toys']];
function placeShops() {
  return names.flatMap((district, row) => district.map((name, index) => {
    const slot = (index + layout.shift * (row + 1)) % district.length;
    const road = layout.x[Math.floor(slot / 2)];
    const side = slot % 2 ? 1 : -1;
    const y = layout.y[row] + 100;
    return { name, clue: riddles[row][index], x: road + side * 95, y, px: road + side * 27, py: y };
  }));
}
let stores = placeShops();
let partySeed = 0;

const town = new ex.Actor({ pos: ex.vec(W / 2, H / 2), z: 0 });
const townArt = new ex.Canvas({
  width: W, height: H, cache: true, smoothing: false,
  draw: context => drawTown(context, W, H, layout.x, layout.y, stores, partySeed),
});
town.graphics.use(townArt);
game.add(town);

const van = new ex.Actor({ pos: ex.vec(160, 150), z: 10 });
let vanFrame = 0;
let cargoCount = -1;
const vanArt = new ex.Canvas({
  width: 52, height: 76, cache: true, smoothing: false,
  draw: context => drawVan(context, vanFrame * 170, found),
});
van.graphics.use(vanArt);
game.add(van);
const items = ['Jingle • guitarist', 'Riff • bassist', 'Crash • drummer', 'Electric guitar', 'Bass guitar', 'Drum kit', 'Microphone'];
const districts = ['downtown', 'the beachfront', 'the neighborhood', 'the marina district'];
const shopChatter = [
  'No elves here, but happy holidays!',
  'Your van is brighter than my Christmas tree!',
  'An elf tried to pay with candy canes.',
  'Tell the band to play something loud!',
];
const found = new Set<number>();
const visited = new Set<number>();
const learned = new Map<number, 'riddle' | 'location'>();
const held = new Set<string>();
let targets: number[] = [];
let mode = 'normal', remaining = 900, hints = 3, done = false, extra = false;
let nearest = -1, castle = false;

function reset(difficulty: string) {
  stopJukebox();
  closeEncounter(false);
  const choices = layouts.map((_, index) => index).filter(index => index !== layoutIndex);
  layoutIndex = choices[Math.floor(Math.random() * choices.length)];
  layout = layouts[layoutIndex];
  stores = placeShops();
  $('mapName').textContent = layout.name;
  mode = difficulty;
  targets = [];
  const pool = stores.map((_, i) => i);
  for (let i = 0; i < items.length; i++) {
    targets.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  partySeed = Math.floor(Math.random() * 2 ** 32);
  snowmanScene = grassDecorations(layout.x, layout.y, partySeed).find(scene => scene.style === 4);
  snowmanPrompt.hidden = true;
  townArt.flagDirty();
  found.clear();
  visited.clear();
  learned.clear();
  $('notes').textContent = '';
  remaining = mode === 'easy' ? Infinity : mode === 'normal' ? 900 : 600;
  hints = mode === 'easy' ? Infinity : mode === 'normal' ? 3 : 1;
  done = false;
  extra = false;
  van.pos = ex.vec(layout.x[0], layout.y[0]);
  van.rotation = 0;
  nearest = -1;
  castle = false;
  showDrivingObjective();
  render();
}

function showObjective(title: string, detail: string) {
  $('objectiveTitle').textContent = title;
  typeText('message', detail, 20);
}

function showDrivingObjective() {
  if (found.size === items.length) showObjective('Next stop', 'Christmas Sandcastle');
  else if (found.size >= 4 && !extra) showObjective('Jukebox unlocked', 'Next stop: Tiki Cafe');
  else showObjective('Mission', 'Find the band and gear.');
}

function showClueSaved(item: number) {
  showObjective('Clue saved', items[item].split(' • ')[0] + ' · Clue Notebook');
}

function render() {
  $('checklist').innerHTML = items.map((item, i) => `<li>${found.has(i) ? '✓' : '○'} ${item}</li>`).join('');
  $('clues').innerHTML = mode === 'easy'
    ? items.map((item, i) => found.has(i) ? '' : `<p><b>${item}</b><br>${stores[targets[i]].name}.</p>`).join('')
    : '';
  $('emptyNotebook').hidden = mode === 'easy' || learned.size > 0;
  $('conversationTitle').hidden = !$('notes').textContent;
  $('hint').textContent = 'Extra hint (' + (hints === Infinity ? '∞' : hints) + ')';
  $('music').hidden = !(extra && found.size >= 4);
}

function learnClue(index: number, detail: 'riddle' | 'location', message: string) {
  learned.set(index, detail);
  $('notes').textContent += message + '\n';
}

function shopLead(index: number) {
  const fresh = items.map((_, i) => i).filter(i => !found.has(i) && !learned.has(i));
  if (!fresh.length || (mode === 'easy' && index % 3 === 0)) {
    return shopChatter[index % shopChatter.length];
  }
  const item = fresh[index % fresh.length];
  const target = targets[item];
  const district = districts[Math.floor(target / names[0].length)];
  const clue = mode === 'hard'
    ? `If you’re looking for ${items[item]}, seek ${stores[target].clue} somewhere in ${district}.`
    : `Looking for ${items[item]}? Try the shop that’s known for ${stores[target].clue}.`;
  learnClue(item, 'riddle', clue);
  return clue;
}

function visit() {
  if (!started || intro.open || snowballDialog.open || done || encounter) return;
  if (castle) {
    if (found.size === items.length) openConcert(true);
    else showObjective('Stage locked', 'Find all seven to play the show.');
    return;
  }
  if (nearest < 0) {
    showObjective('Investigate', 'Pull up to a shop first.');
    return;
  }

  const shop = stores[nearest];
  const previous = visited.has(nearest);
  visited.add(nearest);
  const item = targets.indexOf(nearest);
  const discovery = item >= 0 && !found.has(item) ? item : null;
  let message: string;
  const cluesBefore = learned.size;
  if (discovery !== null) {
    found.add(discovery);
    message = discovery < 3
      ? 'Look who I found! ' + items[discovery] + ' is coming with you.'
      : 'Look what I found! I put the ' + items[discovery].toLowerCase() + ' in your van.';
  } else {
    message = previous ? 'Welcome back, Santa! Hope the show goes well.' : shopLead(nearest);
  }
  if (shop.name === 'Tiki Cafe') {
    extra = true;
    message += ' ' + (found.size >= 4 ? 'The jukebox is ready!' : 'The jukebox needs four discoveries.');
  }
  if (learned.size > cluesBefore) {
    const item = Array.from(learned.keys()).at(-1)!;
    showClueSaved(item);
    notebook.open = false;
  } else if (found.size === items.length || discovery !== null && found.size === 4) {
    if (found.size === 4) showObjective('Jukebox unlocked', 'Next stop: Tiki Cafe');
    else showDrivingObjective();
  } else if (discovery !== null) {
    showObjective('Added to the van', items[discovery].split(' • ')[0]);
  } else {
    showObjective('Inside', shop.name);
  }
  render();
  openEncounter(nearest, message, discovery);
}

$('visit').onclick = visit;
$('restart').onclick = showIntro;
$('hint').onclick = () => {
  if (!started || intro.open || done || hints <= 0) return;
  const item = items.findIndex((_, i) => !found.has(i) && learned.get(i) !== 'location');
  if (item < 0) return;
  hints--;
  const message = items[item] + ' is at ' + stores[targets[item]].name + '.';
  learnClue(item, 'location', message);
  showClueSaved(item);
  notebook.open = true;
  render();
  notebook.scrollIntoView({ block: 'nearest' });
};
const drivingButtons = document.querySelectorAll<HTMLButtonElement>('[data-dir]');
const roadButtons = [...drivingButtons, $('visit') as HTMLButtonElement];
const drivePad = $('drivePad');
let steeringPointer: number | null = null;

function steerFromPointer(event: PointerEvent) {
  if (event.pointerId !== steeringPointer) return;
  const bounds = drivePad.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  held.clear();
  if (Math.max(Math.abs(x), Math.abs(y)) < .13) {
    drivePad.dataset.direction = '';
    return;
  }
  const direction = Math.abs(x) > Math.abs(y)
    ? (x < 0 ? 'left' : 'right')
    : (y < 0 ? 'up' : 'down');
  held.add(direction);
  drivePad.dataset.direction = direction;
}

function stopSteering() {
  if (steeringPointer === null) return;
  steeringPointer = null;
  held.clear();
  drivePad.dataset.direction = '';
}

drivePad.onpointerdown = event => {
  if (steeringPointer !== null || event.button !== 0 || drivingButtons[0].disabled) return;
  event.preventDefault();
  steeringPointer = event.pointerId;
  drivePad.setPointerCapture(event.pointerId);
  steerFromPointer(event);
};
drivePad.onpointermove = steerFromPointer;
drivePad.onpointerup = drivePad.onpointercancel = drivePad.onlostpointercapture = event => {
  if (event.pointerId === steeringPointer) stopSteering();
};
let audio: AudioContext | undefined;
const concertTrack = new Audio(concertUrl);
concertTrack.preload = 'none';
const jukeboxTrack = new Audio(jukeboxUrl);
jukeboxTrack.preload = 'none';

function updateJukeboxButtons() {
  const label = jukeboxTrack.paused ? 'Play jukebox ♫' : 'Stop jukebox';
  $('jukebox').textContent = label;
  $('music').textContent = label;
}

function stopJukebox() {
  jukeboxTrack.pause();
  jukeboxTrack.currentTime = 0;
  updateJukeboxButtons();
}

function toggleJukebox() {
  if (found.size < 4) return;
  if (jukeboxTrack.paused) {
    void jukeboxTrack.play().catch(updateJukeboxButtons);
    updateJukeboxButtons();
  } else {
    stopJukebox();
  }
}

jukeboxTrack.addEventListener('play', updateJukeboxButtons);
jukeboxTrack.addEventListener('pause', updateJukeboxButtons);
jukeboxTrack.addEventListener('ended', stopJukebox);
$('jukebox').onclick = toggleJukebox;
$('music').onclick = toggleJukebox;

const horn = new Audio(santaHornUrl);
horn.preload = 'auto';
function playHorn() {
  horn.currentTime = 0;
  void horn.play().catch(() => {});
}

const canvas = $('screen') as HTMLCanvasElement;
canvas.tabIndex = 0;
const keyboardHeld = new Set<string>();
const movementKeys = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyE','KeyH']);
const clearInput = () => { keyboardHeld.clear(); stopSteering(); };
canvas.addEventListener('pointerdown', () => canvas.focus({preventScroll:true}));
function revealSnowman(event: MouseEvent) {
  if (!started || intro.open || snowballDialog.open || encounter || done || !snowmanScene) return;
  const rect = canvas.getBoundingClientRect();
  const camera = game.currentScene.camera;
  const x = camera.pos.x + ((event.clientX - rect.left) / rect.width - .5) * viewWidth / camera.zoom;
  const y = camera.pos.y + ((event.clientY - rect.top) / rect.height - .5) * viewHeight / camera.zoom;
  const overScene = Math.abs(x - snowmanScene.x) <= 28 && y >= snowmanScene.y - 41 && y <= snowmanScene.y + 13;
  if (!overScene) {
    snowmanPrompt.hidden = true;
    return;
  }
  const container = $('game').getBoundingClientRect();
  snowmanPrompt.hidden = false;
  const half = snowmanPrompt.offsetWidth / 2;
  const left = Math.max(half + 4, Math.min(container.width - half - 4, event.clientX - container.left));
  const top = Math.max(20, Math.min(container.height - 20, event.clientY - container.top));
  snowmanPrompt.style.left = `${left}px`;
  snowmanPrompt.style.top = `${top}px`;
}

canvas.addEventListener('click', revealSnowman);
$('game').addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') snowmanPrompt.hidden = true;
});
snowmanPrompt.onclick = () => {
  if (!started || intro.open || snowballDialog.open || encounter || done) return;
  snowmanPrompt.hidden = true;
  clearInput();
  openSnowball(
    snowballDialog, $('snowballCourt') as HTMLCanvasElement, $('snowballStatus'),
    $('snowballPlay') as HTMLButtonElement, $('snowballExit') as HTMLButtonElement,
    () => canvas.focus({ preventScroll: true }),
  );
};

canvas.addEventListener('keydown', e => {
  if (!movementKeys.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  keyboardHeld.add(e.code);
  if (e.code === 'KeyE' && !e.repeat) visit(); if(e.code==='KeyH'&&!e.repeat) playHorn();
});
window.addEventListener('keyup', e => keyboardHeld.delete(e.code));
canvas.addEventListener('blur', clearInput);
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => { if(document.hidden) clearInput(); });
game.on('preupdate',e=>{const dt=e.elapsed/1000;const down=(k:string,d:string)=>keyboardHeld.has(k)||held.has(d);if(started&&!intro.open&&!snowballDialog.open&&!done&&!encounter){let dx=Number(down('ArrowRight','right')||keyboardHeld.has('KeyD'))-Number(down('ArrowLeft','left')||keyboardHeld.has('KeyA')),dy=Number(down('ArrowDown','down')||keyboardHeld.has('KeyS'))-Number(down('ArrowUp','up')||keyboardHeld.has('KeyW'));const len=Math.hypot(dx,dy)||1;const distance = 230 * Math.min(dt, .05);
const next = van.pos.add(ex.vec(dx / len * distance, dy / len * distance));
if (canDriveAt(next.x, van.pos.y, layout.x, layout.y)) van.pos.x = next.x;
if (canDriveAt(van.pos.x, next.y, layout.x, layout.y)) van.pos.y = next.y;
if (dx || dy) {
  van.rotation = Math.atan2(dy, dx) + Math.PI / 2;
  snowmanPrompt.hidden = true;
}nearest=stores.findIndex(s=>Math.hypot(s.px-van.pos.x,s.py-van.pos.y)<60&&Math.abs(s.x-van.pos.x)<140); // paired shops share a street: choose by side
const candidates=stores.map((s,i)=>({s,i})).filter(({s})=>Math.hypot(s.px-van.pos.x,s.py-van.pos.y)<65);if(candidates.length)nearest=candidates.reduce((a,b)=>Math.abs(a.s.x-van.pos.x)<Math.abs(b.s.x-van.pos.x)?a:b).i;
castle=van.pos.x>=1650&&van.pos.x<=1750&&van.pos.y>=1220&&van.pos.y<=1290;$('visit').textContent=castle&&found.size===7?'Start concert':'Investigate';$('near').textContent=castle?'Christmas Sandcastle':nearest>=0?stores[nearest].name:'';if(remaining!==Infinity){remaining-=dt;if(remaining<=0){done=true;showObjective('Time up!', 'Select New Game to retry.');}}}const frame = Math.floor(performance.now() / 170);
if (vanFrame !== frame || cargoCount !== found.size) {
  vanFrame = frame;
  cargoCount = found.size;
  vanArt.flagDirty();
}
const playfieldWidth = $('game').clientWidth;
const camera = game.currentScene.camera;
const zoom = Math.max(1, Math.min(1.65, 740 / Math.max(1, playfieldWidth)));
camera.zoom = zoom;
const halfWidth = viewWidth / zoom / 2;
const halfHeight = viewHeight / zoom / 2;
camera.pos = ex.vec(
  Math.max(halfWidth, Math.min(W - halfWidth, van.pos.x)),
  Math.max(halfHeight, Math.min(H - halfHeight, van.pos.y)),
);const status = `Found ${found.size}/${items.length} · ${remaining === Infinity ? 'No timer' : Math.max(0, Math.ceil(remaining)) + 's left'}`;
if ($('status').textContent !== status) $('status').textContent = status;
});
let encounter = false;
const textTimers = new WeakMap<HTMLElement, number>();

function typeText(id: string, message: string, pace = 28) {
  const field = $(id);
  clearTimeout(textTimers.get(field));
  textTimers.delete(field);
  field.classList.remove('is-typing');
  if (!message || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    field.textContent = message;
    return;
  }
  field.textContent = '';
  field.classList.add('is-typing');
  const letters = Array.from(message);
  let length = 0;
  const revealLetter = () => {
    field.textContent = letters.slice(0, ++length).join('');
    if (length === letters.length) {
      textTimers.delete(field);
      field.classList.remove('is-typing');
      return;
    }
    const beat = /[.!?]/.test(letters[length - 1]) ? 180 : pace;
    textTimers.set(field, window.setTimeout(revealLetter, beat));
  };
  textTimers.set(field, window.setTimeout(revealLetter, 100));
}
let roomAnimation = 0;
const people=['Vinyl Vince','Cocoa Clara','Tony Dough','Clipper Carl','Bookish Bea','Thrifty Theo','Postman Pat','Giftwrap Gina','Amp Annie','Baker Ben','Surfer Steve','Scoops Sue','Pixel Pete','Putter Pam','Captain Finn','Shell Sally','Lifeguard Lou','Coconut Casey','Rental Ray','Snack Sam','Dog Walker Dee','Coach Kelly','Playground Polly','Grocer Gus','Laundry Liz','Hammer Hank','Fuel Fred','Chief Holly','Mayor Merry','Flora Fern','Hotel Hazel','Captain Noel','Boater Bob','Bait-shop Bill','Keeper Kai','Skater Sky','Market Mia','Cinema Sid','Gardener Gail','Toymaker Tess'];
const roomContext = ($('room') as HTMLCanvasElement).getContext('2d')!;

function closeEncounter(focus = true) {
  if (!concertTrack.paused) stopConcertMusic();
  encounter = false;
  for (const button of roadButtons) button.disabled = false;
  typeText('dialogue', '');
  cancelAnimationFrame(roomAnimation);
  $('interior').hidden = true;
  $('interior').classList.remove('concert');
  $('concertMusic').hidden = true;
  $('leave').textContent = 'Return to van';
  typeText('discovery', '');
  typeText('jukeboxUnlock', '');
  $('dialogueAnnouncement').textContent = '';
  clearInput();
  if (focus) {
    if (!done) showDrivingObjective();
    canvas.focus({ preventScroll: true });
  }
}

function playDiscovery() {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const start = audio.currentTime;
    [72, 76, 79, 84].forEach((note, index) => {
      const tone = audio!.createOscillator();
      const volume = audio!.createGain();
      const time = start + .06 + index * .085;
      tone.type = 'triangle';
      tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
      volume.gain.setValueAtTime(.001, time);
      volume.gain.exponentialRampToValueAtTime(.095, time + .015);
      volume.gain.exponentialRampToValueAtTime(.001, time + .25);
      tone.connect(volume).connect(audio!.destination);
      tone.start(time);
      tone.stop(time + .26);
    });
  } catch {
    // The visual reveal also works when the browser cannot play audio.
  }
}

const discoveries = [
  'You found Jingle, the guitarist!',
  'You found Riff, the bassist!',
  'You found Crash, the drummer!',
  'You found the electric guitar!',
  'You found the bass guitar!',
  'You found the drum kit!',
  'You found the microphone!',
];

function openEncounter(index: number, message: string, discovery: number | null, unlockedJukebox = discovery !== null && found.size === 4) {
  encounter = true;
  snowmanPrompt.hidden = true;
  for (const button of roadButtons) button.disabled = true;
  clearInput();
  $('shopTitle').textContent = stores[index].name;
  $('speaker').textContent = people[index];
  typeText('dialogue', '');
  typeText('discovery', '');
  typeText('jukeboxUnlock', '');
  $('interior').hidden = false;
  $('jukebox').hidden = stores[index].name !== 'Tiki Cafe';
  ($('jukebox') as HTMLButtonElement).disabled = found.size < 4;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opened = performance.now();
  const paint = (now: number) => {
    drawShop(roomContext, index, reducedMotion ? 600 : now - opened, discovery, !jukeboxTrack.paused, textTimers.has($('dialogue')));
    if (!reducedMotion) roomAnimation = requestAnimationFrame(paint);
  };
  paint(opened);
  const discoveryLine = discovery === null ? '' : discoveries[discovery];
  const jukeboxLine = unlockedJukebox ? 'You can now play the jukebox at Tiki Cafe!' : '';
  typeText('discovery', discoveryLine, 20);
  typeText('jukeboxUnlock', jukeboxLine, 20);
  typeText('dialogue', message);
  $('dialogueAnnouncement').textContent = [discoveryLine, jukeboxLine, message].filter(Boolean).join(' ');
  if (discovery !== null) playDiscovery();
  $('leave').focus({ preventScroll: true });
}
function openConcert(withMusic: boolean) {
  stopJukebox();
  done = true;
  encounter = true;
  snowmanPrompt.hidden = true;
  clearInput();
  for (const button of roadButtons) button.disabled = true;
  showObjective('Showtime!', 'Santa and the Sleighers take the stage.');
  $('near').textContent = 'Christmas Sandcastle · Showtime';
  $('shopTitle').textContent = 'Christmas Sandcastle';
  $('speaker').textContent = 'Santa & the Sleighers';
  typeText('discovery', '');
  typeText('jukeboxUnlock', '');
  const finaleLine = 'All seven finds are back. The Christmas beach show is on!';
  typeText('dialogue', finaleLine);
  $('dialogueAnnouncement').textContent = finaleLine;
  $('jukebox').hidden = true;
  $('concertMusic').hidden = false;
  $('leave').textContent = 'Back to town';
  $('interior').classList.add('concert');
  $('interior').hidden = false;

  const opened = performance.now();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint = (now: number) => {
    drawConcert(roomContext, now - opened);
    if (!reduceMotion) roomAnimation = requestAnimationFrame(paint);
  };
  paint(opened);
  $('concertMusic').focus({ preventScroll: true });
  if (withMusic) toggleConcertMusic();
}

function updateConcertButton() {
  $('concertMusic').textContent = concertTrack.paused ? 'Play concert music ♫' : 'Stop concert music';
}

function stopConcertMusic() {
  concertTrack.pause();
  concertTrack.currentTime = 0;
  updateConcertButton();
}

function toggleConcertMusic() {
  if (concertTrack.paused) {
    void concertTrack.play().catch(updateConcertButton);
    updateConcertButton();
  } else {
    stopConcertMusic();
  }
}

concertTrack.addEventListener('play', updateConcertButton);
concertTrack.addEventListener('pause', updateConcertButton);
concertTrack.addEventListener('ended', stopConcertMusic);
$('concertMusic').onclick = toggleConcertMusic;
$('leave').onclick=()=>closeEncounter();$('horn').onclick=playHorn;document.addEventListener('keydown',e=>{if(!intro.open&&encounter&&e.key==='Escape'){e.preventDefault();closeEncounter();}});
function showIntro() {
  if (intro.open) return;
  snowmanPrompt.hidden = true;
  clearInput();
  $('resume').hidden = !started;
  intro.showModal();
}

startForm.addEventListener('submit', event => {
  event.preventDefault();
  const difficulty = new FormData(startForm).get('difficulty');
  reset(typeof difficulty === 'string' ? difficulty : 'normal');
  started = true;
  intro.close();
  canvas.focus({ preventScroll: true });
});
$('resume').onclick = () => intro.close();
intro.addEventListener('cancel', event => {
  if (!started) event.preventDefault();
});
intro.addEventListener('close', () => {
  if (encounter) $('leave').focus({ preventScroll: true });
  else canvas.focus({ preventScroll: true });
});

drawTitleArt(($('introVan') as HTMLCanvasElement).getContext('2d')!);
drawTitleHunt(($('introHunt') as HTMLCanvasElement).getContext('2d')!);
drawPixelText(($('sandcastleLogo') as HTMLCanvasElement).getContext('2d')!, 'Christmas Sandcastle', '#ffe6a4');
for (const id of ['titleLogo', 'gameLogo']) {
  drawPixelText(($(id) as HTMLCanvasElement).getContext('2d')!, 'Christmas Beach Bash', '#fff0c7');
}
for (const id of ['titleSubtitle', 'gameSubtitle']) {
  drawPixelText(($(id) as HTMLCanvasElement).getContext('2d')!, 'Sleigh the Stage', '#a0edbf');
}
for (const [id, name] of [['modeEasy', 'Beach Bum'], ['modeNormal', 'Punk Rocker'], ['modeHard', 'Hardcore Punk']]) {
  const label = $(id) as HTMLCanvasElement;
  drawPixelText(label.getContext('2d')!, name);
}
const preview = document.documentElement.dataset.start;
if (preview === 'sandcastle') {
  reset('normal');
  started = true;
  items.forEach((_, index) => found.add(index));
  van.pos = ex.vec(1730, 1250);
  van.rotation = 0;
  remaining = Infinity;
  render();
  openConcert(false);
} else if (preview === 'fourth-find') {
  reset('easy');
  started = true;
  [0, 1, 2].forEach(index => found.add(index));
  const shopIndex = stores.findIndex(shop => shop.name === 'Music Shop');
  const previousTarget = targets.indexOf(shopIndex);
  if (previousTarget >= 0) targets[previousTarget] = targets[3];
  targets[3] = shopIndex;
  const shop = stores[shopIndex];
  van.pos = ex.vec(shop.px, shop.py);
  nearest = shopIndex;
  visit();
} else if (preview === 'jukebox') {
  reset('easy');
  started = true;
  [0, 1, 2, 3].forEach(index => found.add(index));
  const index = stores.findIndex(shop => shop.name === 'Tiki Cafe');
  const cafe = stores[index];
  van.pos = ex.vec(cafe.px, cafe.py);
  extra = true;
  const welcome = 'Welcome to Tiki Cafe, Santa. The jukebox is ready!';
  showObjective('Jukebox unlocked', 'Play it here at Tiki Cafe.');
  render();
  openEncounter(index, welcome, null, true);
} else {
  showIntro();
}
$('buildVersion').textContent = 'v' + version;
game.start();

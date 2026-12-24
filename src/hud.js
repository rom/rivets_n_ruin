import {
  VIEW_W, VIEW_H, FIELD_H, HUD_H, HUD_Y, RADAR_Y, RADAR_H,
  SHIP, LEVELS, LEVEL_UP, THEMES, COL, clamp,
} from './config.js';
import { netState } from './net.js';
import { PICKUP, ARMORY, APRON, LASER } from './config.js';
import { tint, pickups, isTreasure } from './pickups.js';
import { minis } from './miniboss.js';
import { markName, drawShipBody } from './shipart.js';
import { radarProfile } from './level.js';
import { hash2 } from './rng.js';
import { tuneName, TUNES } from './music.js';
import { get as setting, DEFS, display } from './settings.js';
import { BINDABLE, keyFor } from './input.js';
import { rows as shopRows, MODS, modLevel, modName, maxLevel } from './shop.js';
import { drawSplash, drawLaunchBanner, drawExitBanner, drawTitleBackdrop, drawTitleFrame,
  SPLASH_TIME, LAUNCH_TIME, EXIT_TIME, ENDING_TIME } from './sequences.js';
import { VERSION } from './config.js';
import { livingParts, shellUp } from './boss.js';
import { activeMod } from './mods.js';
import { N_, t as tr, locale } from './i18n.js';
import { say } from './messages.js';

// Everything a full-screen overlay covers: the playfield and the radar
// band. Not the HUD, which stays readable under a menu.
const SCREEN_H = FIELD_H + RADAR_H;

const FONT = 'bold 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const FONT_BIG = 'bold 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

function text(ctx, str, x, y, color = COL.hudText, font = FONT, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Where each readout starts, and how wide it is allowed to be.
//
// One place for the column positions, so adding a readout is a question
// of changing numbers here rather than discovering a collision in a
// screenshot — which is what happened: the armory's three slots were 28px
// wide, holding a three-character label at +2 and a right-aligned count
// ending at +26. One digit just fits. Grenades cap at twelve, and at two
// digits the count was drawn through the last letter of the label, so the
// HUD read "GR12". Reported from play, and invisible to every test here
// because nothing measured it.
//
// `w` is what the block may occupy before it runs into the next one, and
// screens.test.mjs checks the widest thing each one can hold against it.
export const HUD_X = {
  shield: 8, ships: 94, vel: 142, guns: 202,
  armory: 234, score: 402, prog: 458,
};

// The armory slots, sized from their own contents rather than guessed:
// the label, a gap, and room for the largest count any of them can hold.
export const HUD_ARMORY = {
  pad: 2,
  labelChars: 3,
  countChars: 2,
  gap: 4,
};
HUD_ARMORY.slotW = HUD_ARMORY.pad * 2 + (HUD_ARMORY.labelChars + HUD_ARMORY.countChars) * 6
  + HUD_ARMORY.gap;
HUD_ARMORY.pitch = HUD_ARMORY.slotW + 3;

// Is this run, right now, worth something on the board?
//
// The score readout is the one number a pilot watches, and it said the
// same thing at four hundred points as at four million. Telling them
// mid-run that they are on course for the board is the cheapest tension
// the HUD can buy — and it has to be *mid-run*, because afterwards it is
// just a result.
//
// Returned as data rather than drawn inline so it can be tested: the
// interesting cases are the empty board, the board with room left on it,
// and the one where the pilot is about to take first, and none of those
// is reachable by looking at a screenshot.
//
// Against the runs board, not the pilots board: a run is what is
// happening, and the pilots board folds to one row each, so a pilot
// improving on their own entry would place nowhere on it.
export const BOARD_ROWS = 10;

export function scoreStanding(score, net, personalBest = 0) {
  if (!score || score <= 0) return null;

  const rows = (net && Array.isArray(net.runs) ? net.runs : [])
    .map((r) => (r && r.score ? r.score.points : 0))
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => b - a);

  if (net && net.online && rows.length) {
    if (score > rows[0]) return 'first';
    // Room left on the board, or better than the worst thing on it.
    if (rows.length < BOARD_ROWS || score > rows[rows.length - 1]) return 'board';
  } else if (net && net.online) {
    // An empty board: the first run to finish takes all of it.
    return 'first';
  }

  // Offline, or not good enough for the board yet. Beating your own best
  // is still worth saying, and it is the only thing that can be said
  // when there is no backend at all.
  if (personalBest > 0 && score > personalBest) return 'best';
  return null;
}

// What each standing looks like: a heat ramp, coolest claim to hottest.
//
// None of these may be COL.cool. The first version made the board tell
// COL.cool, which is the HUD's ordinary accent — so "you are on the
// board" was drawn in exactly the colour of the hull name sitting beside
// it, and on screen it read as nothing at all. Seen in a browser, not in
// a test, which is why there is now a test for it below.
//
// Green and gold are both already spoken here: green is this HUD's
// "done, and well" (the boosted readouts, the all-guns-broken counter)
// and gold its "something is happening" (the hull readout with a boss
// up). Orange sits between them.
//
// Flashing is a real accessibility concern, so REDUCE FLASHING keeps the
// colour and drops the pulse: the information survives, the strobe does
// not.
export const SCORE_TELL = {
  first: { colour: COL.warmHi, hz: 4.5 },
  board: { colour: COL.warm, hz: 3.0 },
  best: { colour: '#5fe08a', hz: 2.2 },
};

export function scoreTell(standing, t, steady = false) {
  const tell = SCORE_TELL[standing];
  if (!tell) return { colour: COL.hudBright, alpha: 1 };
  if (steady) return { colour: tell.colour, alpha: 1 };
  // Never dim enough to be unreadable: a number that fades away is a
  // number you cannot read at the moment you most want to. The first
  // version of this swung to 0.24 and its own test caught it.
  return { colour: tell.colour, alpha: 0.78 + 0.22 * Math.sin(t * tell.hz * Math.PI * 2) };
}

export function drawHud(ctx, game, audio = {}) {
  const p = game.player;
  const y0 = HUD_Y;

  ctx.fillStyle = COL.hudBg;
  ctx.fillRect(0, y0, VIEW_W, HUD_H);
  ctx.fillStyle = COL.hudLine;
  ctx.fillRect(0, y0, VIEW_W, 1);

  const X = HUD_X;
  const L = y0 + 6;      // label row
  const V = y0 + 18;     // value row

  // --- shield. The label carries the max, because healthbars move it and a
  // bar alone cannot show that its own ceiling changed.
  const boosted = p.shieldMax > SHIP.shieldMax;
  text(ctx, tr('SHIELD') + (boosted ? ' ' + p.shieldMax : ''), X.shield, L,
    boosted ? '#5fe08a' : COL.hudText);
  const segs = 10;
  const filled = Math.ceil(clamp(p.shield / p.shieldMax, 0, 1) * segs);
  for (let i = 0; i < segs; i++) {
    const on = i < filled;
    ctx.fillStyle = !on ? '#1a212b' : filled <= 3 ? COL.danger : filled <= 6 ? COL.warmHi : COL.cool;
    ctx.fillRect(X.shield + i * 7, V + 1, 5, 9);
  }

  // --- ships
  text(ctx, tr('SHIPS'), X.ships, L);
  for (let i = 0; i < Math.max(0, p.lives); i++) {
    ctx.fillStyle = COL.cool;
    ctx.beginPath();
    ctx.moveTo(X.ships + i * 7, V + 10);
    ctx.lineTo(X.ships + 3.5 + i * 7, V + 2);
    ctx.lineTo(X.ships + 7 + i * 7, V + 10);
    ctx.closePath();
    ctx.fill();
  }

  // --- velocity and heading
  text(ctx, tr('VEL'), X.vel, L);
  const spd = Math.abs(p.vx) / (SHIP.maxVX + (p.maxVXBonus || 0));
  ctx.fillStyle = '#1a212b';
  ctx.fillRect(X.vel, V + 1, 38, 9);
  ctx.fillStyle = COL.hudBright;
  ctx.fillRect(X.vel, V + 1, Math.round(38 * clamp(spd, 0, 1)), 9);
  text(ctx, p.facing > 0 ? '>>' : '<<', X.vel + 42, V, COL.cool);

  // --- gun upgrade levels, two rows of pips
  text(ctx, tr('GUNS'), X.guns, L);
  for (let i = 0; i < p.gunCap; i++) {
    ctx.fillStyle = i < p.gunSpeed ? tint('gunspeed') : '#1a212b';
    ctx.fillRect(X.guns + i * 5, V + 1, 3, 4);
    ctx.fillStyle = i < p.gunBlaze ? tint('gunblaze') : '#1a212b';
    ctx.fillRect(X.guns + i * 5, V + 6, 3, 4);
  }

  // --- armory: three slots, the selected one lit
  text(ctx, tr('ARMORY'), X.armory, L);   // key hints live on the title screen
  const A = HUD_ARMORY;
  ARMORY.order.forEach((kind, i) => {
    const spec = ARMORY[kind];
    const n = p.ammo ? (p.ammo[kind] || 0) : 0;
    const sel = p.secondary === kind;
    const ax = X.armory + i * A.pitch;
    ctx.fillStyle = sel ? '#1e2630' : '#13191f';
    ctx.fillRect(ax, V, A.slotW, 12);
    if (sel) { ctx.fillStyle = spec.colour; ctx.fillRect(ax, V, A.slotW, 1); }
    text(ctx, tr(spec.short), ax + A.pad, V + 2, n ? spec.colour : '#2b3440', FONT);
    text(ctx, String(n), ax + A.slotW - A.pad, V + 2,
      n ? COL.hudBright : '#2b3440', FONT, 'right');
  });

  // --- score
  // The score, and whether it is currently worth anything.
  const standing = scoreStanding(game.score, netState(), game.best);
  const tell = scoreTell(standing, game.time || 0, !!setting('reduceFlash'));
  text(ctx, tr('SCORE'), X.score, L, standing ? tell.colour : COL.hudText);
  const wasAlpha = ctx.globalAlpha;
  ctx.globalAlpha = wasAlpha * tell.alpha;
  text(ctx, String(game.score).padStart(8, '0'), X.score, V, tell.colour);
  ctx.globalAlpha = wasAlpha;

  // --- the hull, and the two running totals the end-of-hull bonus pays on.
  // Where you are is the radar's job; this is how well you are doing it.
  const spec = game.level.spec;
  text(ctx, '> ' + spec.name
    + '  ' + (game.levelIndex + 1) + '/' + game.specs.length,
    X.prog, L, game.boss ? COL.warmHi : COL.cool);

  const guns = game.level.turrets;
  const broken = guns.reduce((n, t) => n + (t.dead ? 1 : 0), 0);
  const all = broken === guns.length && guns.length > 0;
  text(ctx, tr('GUNS'), X.prog, V, COL.hudText);
  text(ctx, broken + '/' + guns.length, X.prog + tr('GUNS').length * 6 + 8, V, all ? '#5fe08a' : COL.hudBright);

  const h = game.hullHaul;
  if (h) {
    const bits = [tr('{n}c', { n: h.coins })];
    if (h.bars) bits.push(tr('{n}b', { n: h.bars }));
    if (h.coffins) bits.push(tr('{n}f', { n: h.coffins }));
    if (h.treasures) bits.push(tr('{n}t', { n: h.treasures }));
    text(ctx, bits.join(' '), X.prog + 92, V, '#ffd24a');
  }

  const net = netState();
  const flying = net.flying.length;
  if (net.online && flying > 0) {
    text(ctx, flying === 1 ? tr('1 FLYING') : tr('{n} FLYING', { n: flying }), VIEW_W - 10, V + 12, COL.cool, FONT, 'right');
  }

  const sym = !audio.audio ? tr('SND --') : audio.muted ? tr('SND OFF') : tr('SND ON');
  text(ctx, sym, VIEW_W - 64, V + 12, audio.muted ? COL.danger : COL.hudLine, FONT, 'right');

  if (setting('radar') && (game.state === 'play' || game.state === 'dying')) {
    drawRadar(ctx, game);
  }
  if (game.boss) drawBossBar(ctx, game.boss);
  else if (game.lootT > 0) drawLootClock(ctx, game);
  if (game.toast && setting('damageNumbers')) drawToast(ctx, game.toast);
  if (game.banner) drawBanner(ctx, game.banner);
  if (game.state === 'launching') drawLaunchBanner(ctx, game, clamp(game.stateT / LAUNCH_TIME, 0, 1));
  else if (game.state === 'exiting') drawExitBanner(ctx, game, clamp(game.stateT / EXIT_TIME, 0, 1));
  else if (game.state !== 'play' && game.state !== 'dying') drawScreen(ctx, game);
}

// Boss health, across the top of the playfield. Shows the shell separately
// from the core, because "my shots are doing nothing" needs an answer on
// screen rather than only in the sound.
// Boss health. Two bars rather than one, because while the shell is up the
// core takes no damage — so a single bar driven by core health sat
// completely still through the entire first phase and showed no progress
// for the work actually being done.
function drawBossBar(ctx, b) {
  if (b.entry > 0) return;
  const w = 420;
  const x = (VIEW_W - w) / 2;
  const plated = shellUp(b);

  text(ctx, tr(b.name), VIEW_W / 2, 8, COL.hudBright, FONT, 'center');

  // --- the core, always shown; dim while it cannot be hurt
  ctx.fillStyle = '#10141b';
  ctx.fillRect(x - 2, 21, w + 4, 9);
  const frac = Math.max(0, b.hp / b.maxHp);
  ctx.fillStyle = plated ? '#2a3140' : frac < 0.34 ? COL.danger : COL.warm;
  ctx.fillRect(x, 23, Math.round(w * frac), 5);
  // segment ticks, so a long bar still reads as a quantity
  ctx.fillStyle = '#10141b';
  for (let i = 1; i < 10; i++) ctx.fillRect(x + Math.round(w * i / 10), 23, 1, 5);

  if (!b.parts.length) return;

  // --- the shell: total remaining section health, which is what your
  // shots are actually reducing in the first phase
  const total = b.parts.reduce((a, p) => a + p.maxHp, 0);
  const left = b.parts.reduce((a, p) => a + Math.max(0, p.hp), 0);
  const sfrac = total ? left / total : 0;

  ctx.fillStyle = '#10141b';
  ctx.fillRect(x - 2, 33, w + 4, 7);
  ctx.fillStyle = plated ? COL.warmHi : '#243040';
  ctx.fillRect(x, 34, Math.round(w * sfrac), 5);
  // one divider per section, so you can see which is next to go
  ctx.fillStyle = '#10141b';
  for (let i = 1; i < b.parts.length; i++) {
    ctx.fillRect(x + Math.round(w * i / b.parts.length), 34, 1, 5);
  }

  if (plated) {
    text(ctx, tr('ARMOUR HOLDING — {n} SECTIONS', { n: livingParts(b).length + '/' + b.parts.length }),
      VIEW_W / 2, 43, COL.warmHi, FONT, 'center');
  } else {
    text(ctx, tr('ARMOUR BREACHED — CORE EXPOSED'), VIEW_W / 2, 43, COL.danger, FONT, 'center');
  }
}

// Says what a pickup just did. Without this the player sees a flash and has
// to infer the effect from the HUD.
function drawToast(ctx, t) {
  const a = Math.min(1, t.t / 0.4);
  ctx.globalAlpha = clamp(a, 0, 1);
  const y = 282 - (1 - Math.min(1, t.t / 1.9)) * 10;
  text(ctx, t.text, VIEW_W / 2, y, tint(t.kind), FONT, 'center');
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, b) {
  const a = Math.min(1, b.t / 0.5) * Math.min(1, (b.max - b.t) / 0.25);
  ctx.globalAlpha = clamp(a, 0, 1);
  text(ctx, say(b.text), VIEW_W / 2, 56, COL.hudBright, FONT_BIG, 'center');
  if (b.sub) text(ctx, say(b.sub), VIEW_W / 2, 82, COL.cool, FONT, 'center');
  ctx.globalAlpha = 1;
}

// The top list. Drawn on every non-playing screen, because a score board
// nobody sees is not a score board.
// "when" as a relative age, which is what a leaderboard reader actually
// wants to know: a run from four minutes ago means something different from
// one from last March.
function ago(iso) {
  if (!iso) return '';
  const secs = (Date.now() - new Date(iso).getTime()) / 1000;
  if (!Number.isFinite(secs) || secs < 0) return '';
  if (secs < 60) return tr('JUST NOW');
  if (secs < 3600) return tr('{n}M AGO', { n: Math.floor(secs / 60) });
  if (secs < 86400) return tr('{n}H AGO', { n: Math.floor(secs / 3600) });
  if (secs < 86400 * 30) return tr('{n}D AGO', { n: Math.floor(secs / 86400) });
  return new Date(iso).toISOString().slice(2, 10);   // YY-MM-DD, eight characters like the rest
}

// The score board. Ten rows is what was asked for, and ten rows stacked
// vertically do not fit under either screen that shows them, so they run in
// two columns of five — which is also how an arcade board looked.
const BOARD_COLW = 176;
const BOARD_GAP = 8;
export const BOARD_W = BOARD_COLW * 2 + BOARD_GAP;

// The three boards and what each one answers. Kept as data so the
// header, the subtitle and the empty-list line cannot drift apart from
// the rows below them, which is what happened the first time this was
// three ifs.
export const BOARD_TITLES = {
  pilots: [N_('TOP PILOTS'), N_('EACH PILOT’S BEST RUN')],
  runs: [N_('HIGH SCORES'), N_('BEST RUNS, HIGHEST FIRST')],
  coop: [N_('CO-OP TOP TEN'), N_('TWO PILOTS, ONE SCORE')],
};

function drawBoard(ctx, x, y, rows = 10) {
  const net = netState();
  const coop = net.board === 'coop';
  const runs = net.board === 'runs';
  // Three different questions: who is best, what are the best runs, and
  // what is the best anyone has done with a second pair of hands. The
  // middle one lets a pilot hold several places, which the first hides;
  // the last has two names on every row and so cannot share either.
  const [head, sub] = BOARD_TITLES[net.board] || BOARD_TITLES.pilots;
  text(ctx, tr(head) + '   [B]', x, y, COL.hudText, FONT);
  text(ctx, tr(sub), x + BOARD_W, y, COL.hudLine, FONT, 'right');

  if (!net.online) {
    text(ctx, tr('BACKEND UNREACHABLE — PLAYING OFFLINE'), x, y + 16, COL.hudLine, FONT);
    text(ctx, say(net.lastError), x, y + 29, COL.hudLine, FONT);
    return;
  }
  // The one network problem the player can fix. Said before the run
  // rather than after it, because finding out that a score cannot be
  // posted at the end of a campaign is the worst possible time.
  if (net.outdated) {
    text(ctx, tr('THIS BUILD IS TOO OLD TO POST A SCORE'), x, y + 16, COL.warmHi, FONT);
    text(ctx, tr('RELOAD THE PAGE'), x, y + 29, COL.warm, FONT);
    return;
  }
  const me = net.player ? net.player.id : null;
  const list = coop ? net.coop : runs ? net.runs : net.top;
  if (!list.length) {
    text(ctx, coop ? tr('NO CO-OP RUNS YET — FIND A WINGMAN')
      : tr('NO RUNS YET — BE FIRST'), x, y + 16, COL.hudLine, FONT);
    return;
  }

  const shown = list.slice(0, rows);
  const perCol = Math.ceil(Math.min(rows, Math.max(shown.length, 1)) / 2);
  shown.forEach((row, i) => {
    const s = row.score;
    const mine = coop ? s.hostId === me || s.guestId === me : s.playerId === me;
    const col = mine ? COL.warmHi : i === 0 ? COL.coolHi : COL.hudText;
    const cx0 = x + (i < perCol ? 0 : BOARD_COLW + BOARD_GAP);
    const ry = y + 16 + (i % perCol) * 12;
    text(ctx, String(row.position).padStart(2, ' '), cx0, ry, col, FONT);
    if (coop) {
      // Two names and a score, and no age column: a column 176px wide
      // holds one of those three or the other two, and the age is the
      // one a reader can do without. Eight characters a name, because
      // a truncated pair still says who they were and a pair squeezed
      // out of the column says nothing at all.
      text(ctx, `${s.hostName.slice(0, 8)}+${s.guestName.slice(0, 8)}`,
        cx0 + 16, ry, col, FONT);
      text(ctx, String(s.points).padStart(8, '0'),
        cx0 + BOARD_COLW, ry, s.completed ? COL.cool : col, FONT, 'right');
      return;
    }
    text(ctx, s.name.slice(0, 9), cx0 + 16, ry, col, FONT);
    text(ctx, String(s.points).padStart(8, '0'), cx0 + 72, ry, col, FONT);
    text(ctx, ago(s.created), cx0 + BOARD_COLW, ry, s.completed ? COL.cool : COL.hudLine, FONT, 'right');
  });
}

// ------------------------------------------------------------------ radar
//
// The old progress bar answered one question — how far along am I — and the
// hull is 25,000px of structure with guns, minibosses, treasure and a boss
// on it. This is a strip across the top of the playfield showing all of it
// at once, so a decision to turn back for something is a decision you can
// actually make.
//
// Everything is placed by x only: 640px of strip against 25,000px of hull
// is 39:1, so vertical position would be a lie. Height encodes what a thing
// IS, not where it is.
// Three bands, because one band is noise. Top structure hangs down, bottom
// structure stands up, and the clear lane between them is where everything
// you might fly to is marked. A gun sits on the inner edge of its own band,
// which is where it actually sits on the hull.
const RADAR = {
  y: RADAR_Y, h: RADAR_H,
  topY: RADAR_Y + 2, topH: 8,         // structure hanging from the upper girder
  laneY: RADAR_Y + 10, laneH: 6,      // the corridor, and everything in it
  botY: RADAR_Y + 16, botH: 7,        // structure standing on the lower girder
};

export function drawRadar(ctx, game) {
  const level = game.level;
  const R = RADAR;
  const W = VIEW_W;
  const laneMid = R.laneY + R.laneH / 2;
  const botEnd = R.botY + R.botH;

  // It has a band of its own now, so it is always at full strength: it can
  // neither be flown under nor hide anything behind it.
  const p = game.player;
  ctx.save();
  ctx.fillStyle = '#05070b';
  ctx.fillRect(0, R.y, W, R.h);
  // the lane is lighter than the structure, so a marker in it always reads
  ctx.fillStyle = '#0e141c';
  ctx.fillRect(0, R.laneY, W, R.laneH);
  ctx.fillStyle = COL.hudLine;
  ctx.fillRect(0, R.y, W, 1);
  ctx.fillRect(0, R.y + R.h - 1, W, 1);

  const at = (wx) => (clamp(wx, 0, level.length) / level.length) * W;

  // --- the aprons: launch and dock, the two places nothing shoots at you
  ctx.fillStyle = '#101a26';
  ctx.fillRect(0, R.laneY, at(APRON), R.laneH);
  const dock = at(level.length - APRON);
  ctx.fillRect(dock, R.laneY, W - dock, R.laneH);

  // --- the hull, as a silhouette. One flat colour: two tones at this size
  // made terrain look like markers.
  const prof = radarProfile(level, W);
  ctx.fillStyle = '#39424f';
  for (let c = 0; c < W; c++) {
    const t = prof.top[c];
    if (t) ctx.fillRect(c, R.topY, 1, Math.max(1, Math.round((t / 15) * R.topH)));
    const b = prof.bot[c];
    if (b) {
      const hgt = Math.max(1, Math.round((b / 15) * R.botH));
      ctx.fillRect(c, botEnd - hgt, 1, hgt);
    }
  }

  // --- guns, on the inner edge of whichever surface they are mounted on.
  // Dead ones stay, dimmed: what you have already broken matters as much as
  // what you have not, and the bonus is paid on the ratio.
  for (const t of level.turrets) {
    const tx = Math.round(at(t.x));
    const up = t.dir === 1;             // mounted on the top girder, firing down
    if (t.dead) {
      ctx.fillStyle = '#242c37';
      ctx.fillRect(tx, up ? R.topY + R.topH - 1 : R.botY, 1, 1);
      continue;
    }
    ctx.fillStyle = (t.tower && t.tower.colour) || COL.danger;
    ctx.fillRect(tx, up ? R.topY + R.topH - 3 : R.botY, 1, 3);
  }

  // --- loot in the lane, sized by what it is worth stopping for
  for (let i = 0; i < pickups.count; i++) {
    const p = pickups.items[i];
    const px = Math.round(at(p.x));
    if (isTreasure(p.kind)) {
      ctx.fillStyle = tint(p.kind);
      ctx.fillRect(px - 1, R.laneY, 3, R.laneH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px, R.laneY + 2, 1, 2);
    } else if (p.kind === 'coffin') {
      ctx.fillStyle = tint('coffin');
      ctx.fillRect(px, R.laneY, 1, R.laneH);
    } else if (p.kind === 'goldbar') {
      ctx.fillStyle = tint('goldbar');
      ctx.fillRect(px, R.laneY + 1, 1, R.laneH - 2);
    } else if (p.kind === 'coin') {
      ctx.fillStyle = '#6e5c2a';
      ctx.fillRect(px, laneMid - 1, 1, 2);
    } else {
      ctx.fillStyle = '#2f6a7a';      // an upgrade crate
      ctx.fillRect(px, R.laneY + 1, 1, R.laneH - 2);
    }
  }

  // --- laser gates, as full-height bars: a wall you cannot fly through is
  // the one thing on the hull worth seeing before you reach it
  for (const g of level.gates || []) {
    const gx = Math.round(at(g.x));
    ctx.fillStyle = g.dead ? '#3a2a30' : LASER.colour;
    ctx.fillRect(gx, R.topY, 1, R.h - 4);
    if (!g.dead) {
      ctx.fillStyle = '#ffd0d4';
      ctx.fillRect(gx - 1, g.dir === 1 ? R.topY : botEnd - 3, 3, 3);
    }
  }

  // --- minibosses, and the ones still waiting further along
  if (game.miniPlan) {
    for (const slot of game.miniPlan) {
      if (slot.spawned) continue;
      ctx.strokeStyle = '#53606f';
      ctx.lineWidth = 1;
      diamondOutline(ctx, Math.round(at(slot.x)), laneMid, 4);
    }
  }
  for (let i = 0; i < minis.count; i++) {
    const m = minis.items[i];
    if (m.dead) continue;
    diamond(ctx, Math.round(at(m.x)), laneMid, 5, m.spec.colour);
  }

  // --- the arena at the far end, lit red once the boss is actually up
  const ax = at(level.length - VIEW_W);
  const live = game.boss && !game.boss.dead;
  ctx.fillStyle = live ? '#5a1a22' : '#2a2030';
  ctx.fillRect(ax, R.topY, W - ax, R.h - 4);
  text(ctx, tr('BOSS'), W - 3, R.laneY - 2, live ? '#ff8a92' : '#6b5563', FONT, 'right');

  // --- what you can see, and where you are in it
  const vx0 = at(game.cam.x);
  const vw = Math.max(3, (VIEW_W / level.length) * W);
  ctx.strokeStyle = '#7b8696';
  ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(vx0) + 0.5, R.y + 1.5, Math.round(vw), R.h - 4);

  const px = Math.round(at(p.x));
  ctx.fillStyle = game.boss ? COL.warmHi : COL.coolHi;
  ctx.fillRect(px - 1, R.y + 1, 3, R.h - 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px, R.y + 1, 1, R.h - 2);
  ctx.restore();
}

function diamond(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
  ctx.closePath(); ctx.fill();
}

function diamondOutline(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x + 0.5, y - r); ctx.lineTo(x + r + 0.5, y);
  ctx.lineTo(x + 0.5, y + r); ctx.lineTo(x - r + 0.5, y);
  ctx.closePath(); ctx.stroke();
}

// The window after a boss dies. Its hold is all over the arena and the
// ship was walled in a second ago, so the clock is on screen rather than
// left to be discovered by losing the loot.
function drawLootClock(ctx, game) {
  const left = Math.max(0, game.lootT);
  const k = left / 10;
  const w = 180;
  const x = Math.round((VIEW_W - w) / 2);
  const y = 16;

  ctx.fillStyle = '#0a0d13';
  ctx.fillRect(x - 2, y - 2, w + 4, 20);
  ctx.fillStyle = '#1d2733';
  ctx.fillRect(x, y + 10, w, 6);
  ctx.fillStyle = left < 3 ? COL.danger : '#ffd24a';
  ctx.fillRect(x, y + 10, Math.round(w * Math.min(1, k)), 6);

  text(ctx, tr('WRECK OPEN'), x + 2, y, COL.warmHi, FONT);
  text(ctx, tr('{n}S   ENTER TO GO', { n: left.toFixed(1) }),
    x + w - 2, y, left < 3 ? COL.danger : COL.hudText, FONT, 'right');
}

// The attract badge. It has to be unmistakable — somebody walking up to
// the machine must know at a glance that this is not their run.
export function drawDemoBadge(ctx, game) {
  const t = game.stateT;
  // Wide enough for both labels: at 168 they overlapped in the middle.
  const w = 206;
  const x = Math.round((VIEW_W - w) / 2);
  ctx.save();
  ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 3);
  ctx.fillStyle = '#0a0d13';
  ctx.fillRect(x, FIELD_H - 30, w, 20);
  ctx.fillStyle = COL.warmHi;
  ctx.fillRect(x, FIELD_H - 30, w, 1);
  ctx.fillRect(x, FIELD_H - 11, w, 1);
  text(ctx, tr('ATTRACT MODE'), x + 8, FIELD_H - 26, COL.warmHi, FONT);
  text(ctx, tr('ANY KEY TO PLAY'), x + w - 8, FIELD_H - 26, COL.hudText, FONT, 'right');
  ctx.restore();
}

// What the hull paid, itemised. The number alone tells you nothing about
// which of the three things you did well, which is the only reason to show
// a breakdown rather than a total.
function drawBonus(ctx, game, x, y) {
  const b = game.bonus;
  text(ctx, tr('HULL BONUS'), x, y, COL.warmHi, FONT);
  if (!b) {
    text(ctx, tr('NOT RECORDED'), x, y + 14, COL.hudLine, FONT);
    return;
  }
  const W = 268;
  // reveal one line at a time, so the total is read as it is counted
  const shown = Math.min(b.lines.length, Math.floor(Math.max(0, game.stateT - 0.5) / 0.22));
  let ry = y + 15;
  b.lines.forEach((line, i) => {
    if (i >= shown) return;
    const on = line.points > 0;
    text(ctx, tr(line.label), x, ry, on ? COL.hudBright : COL.hudLine, FONT);
    text(ctx, (on ? '+' : '') + line.points.toLocaleString(locale()), x + W, ry,
      on ? '#5fe08a' : COL.hudLine, FONT, 'right');
    // The haul line names four kinds of loot and will not fit beside its own
    // number, so it gets the row underneath rather than running into it.
    const detail = tr(line.detail);
    if (detail.length > 22) {
      ry += 11;
      text(ctx, detail, x + 10, ry, COL.hudLine, FONT);
    } else {
      text(ctx, detail, x + 104, ry, on ? COL.hudText : COL.hudLine, FONT);
    }
    ry += 12;
  });
  if (shown >= b.lines.length) {
    ctx.fillStyle = COL.hudLine;
    ctx.fillRect(x, ry + 2, W, 1);
    text(ctx, tr('TOTAL'), x, ry + 6, COL.warmHi, FONT);
    text(ctx, '+' + b.total.toLocaleString(locale()), x + W, ry + 6, COL.warmHi, FONT, 'right');
  }
}

// The ship, as it now stands: what the refit built in, and what was bought.
// Mods were invisible here, so the one screen that is meant to answer "what
// am I flying" left out the half of the answer you paid coins for.
// The ship, as it now stands: what the refit built in, and what was
// bought. Both halves are laid out from OVERVIEW so a test can measure
// them — the mod list used to grow a row per mod with no bound, and with
// everything fitted it ran straight through "ENTER TO LAUNCH" and the
// armourer prompt underneath it.
// The hull selector on the title screen. Its two rows have very
// different widths — a hull name is at most ten characters, a subtitle
// up to thirty-six — so where the counter can go depends on which row it
// is on, and it was on the wrong one.
export const TITLE_HULL = {
  boxHalf: 140,
  countX: 128,      // right edge of the counter, from the centre
  nameY: 104,
  subY: 118,
};

export const OVERVIEW = {
  top: 142,
  pitch: 11,
  headGap: 15,
  colW: 136,          // two columns of mods inside the 272px panel
  rows: 6,            // per column
  launch: 318,
  armourer: 332,
};

function drawFit(ctx, game, x, y) {
  const p = game.player;
  const L = OVERVIEW;
  const W = L.colW * 2;
  // The airframe has a name, and it changes: the ship you launch on the
  // next hull is a different ship, and the overview is where you are told.
  text(ctx, tr('REFIT COMPLETE'), x, y, COL.warmHi, FONT);
  text(ctx, markName(game.levelIndex + 1), x + W, y, COL.coolHi, FONT, 'right');
  const refit = [
    [tr('SHIELD'), String(p.shieldMax)],
    [tr('ACCEL'), '+' + Math.round((p.accelMul - 1) * 100) + '%'],
    [tr('TOP SPEED'), '+' + p.maxVXBonus],
    [tr('GUN SPEED'), p.gunSpeed + '/' + p.gunCap],
    [tr('GUN SPREAD'), p.gunBlaze + '/' + p.gunCap],
    [tr('SHIPS'), String(p.lives)],
  ];
  let ry = y + L.headGap;
  for (const [k, v] of refit) {
    text(ctx, k, x, ry, COL.hudText, FONT);
    text(ctx, v, x + W, ry, '#5fe08a', FONT, 'right');
    ry += L.pitch;
  }

  ry += 6;
  const ids = Object.keys(MODS);
  const owned = ids.filter((id) => modLevel(game, id) > 0);
  const tiers = owned.reduce((a, id) => a + modLevel(game, id), 0);
  const allTiers = ids.reduce((a, id) => a + maxLevel(id), 0);
  text(ctx, tr('MODS FITTED  {n}', { n: tiers + '/' + allTiers }),
    x, ry, owned.length ? COL.warmHi : COL.hudLine, FONT);
  ry += L.headGap;
  if (!owned.length) {
    text(ctx, tr('NONE — E AT THE ARMOURER'), x, ry, COL.hudLine, FONT);
    return;
  }

  // Two columns, and a hard stop: whatever does not fit is counted rather
  // than drawn over the prompt below.
  const slots = L.colW && L.rows ? L.rows * 2 : owned.length;
  const shown = owned.slice(0, owned.length > slots ? slots - 1 : slots);
  shown.forEach((id, i) => {
    const lvl = modLevel(game, id);
    const cx0 = x + (i < L.rows ? 0 : L.colW);
    const cy = ry + (i % L.rows) * L.pitch;
    ctx.fillStyle = '#ffd24a';
    for (let k = 0; k < lvl; k++) ctx.fillRect(cx0 + k * 5, cy + 3, 3, 4);
    text(ctx, modName(id, lvl).slice(0, 18), cx0 + 7 + lvl * 5, cy, '#ffd24a', FONT);
  });
  if (owned.length > slots) {
    const i = slots - 1;
    text(ctx, tr('+{n} MORE', { n: owned.length - shown.length }),
      x + L.colW, ry + (i % L.rows) * L.pitch, COL.hudLine, FONT);
  }
}

// The hull just cleared, which is one behind the index after advancing.
// Guns and attackers have no names of their own, only ids.
const kindNames = (ids) => ids.map((id) => tr(id.toUpperCase())).join(', ');

const spec0 = (game) => game.specs[game.levelIndex];

// Exported so a test can draw the overview with every mod fitted, which
// is the state its layout used to break in.
export function drawScreen(ctx, game) {
  if (game.state === 'splash') { drawSplash(ctx, game.stateT); return; }
  if (game.state === 'ending') { drawEnding(ctx, game); return; }

  ctx.fillStyle = 'rgba(4,6,10,0.80)';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);

  const cx = VIEW_W / 2;
  const net = netState();
  const pulse = 0.55 + 0.45 * Math.sin(game.stateT * 4);
  const BOARD_X = Math.round((VIEW_W - BOARD_W) / 2);

  if (game.state === 'title') {
    // The backdrop is drawn over the dim rect, not under it: this is a
    // menu, not a paused game, and it should not be showing whatever the
    // last run happened to leave on screen.
    drawTitleBackdrop(ctx, game.stateT);
    // ...and the gantry it is seen from. After the backdrop, so the
    // starfield shows through the opening rather than over the frame.
    drawTitleFrame(ctx, game.stateT);

    text(ctx, "RIVETS 'N RUIN", cx, 30, COL.hudBright,
      'bold 32px ui-monospace, Menlo, monospace', 'center');
    text(ctx, tr('SKIM THE HULL · BREAK THE GUNS · RUN IT THROUGH'), cx, 70, COL.cool, FONT, 'center');

    const mod = activeMod();
    if (mod) {
      text(ctx, tr('MOD: {name} BY {author}', { name: mod.name.toUpperCase(), author: mod.author.toUpperCase() }),
        cx, 84, COL.warmHi, FONT, 'center');
    }

    // --- hull select, which is the only choice this screen asks for
    const sel = game.specs[game.startHull];
    const canLeft = game.startHull > 0;
    const canRight = game.startHull < game.unlocked;
    ctx.fillStyle = 'rgba(8,12,18,0.72)';
    ctx.fillRect(cx - 140, 98, 280, 34);
    ctx.fillStyle = COL.hudLine;
    ctx.fillRect(cx - 140, 98, 280, 1);
    ctx.fillRect(cx - 140, 131, 280, 1);
    text(ctx, canLeft ? '<' : ' ', cx - 118, 104, canLeft ? COL.cool : '#20262e', FONT_BIG, 'center');
    text(ctx, canRight ? '>' : ' ', cx + 118, 104, canRight ? COL.cool : '#20262e', FONT_BIG, 'center');
    text(ctx, sel.name, cx, 104, COL.hudBright, FONT, 'center');
    text(ctx, tr(sel.subtitle), cx, 118, COL.hudText, FONT, 'center');
    // On the name row, not the subtitle row. The subtitles run to 36
    // characters — "THE LAST NAME — FLAGSHIP OF THE LINE" — which is
    // 216px centred, and the counter at the old position was drawn
    // through the last letters of it: "PATROL HUL1/25".
    text(ctx, (game.startHull + 1) + '/' + game.specs.length,
      cx + TITLE_HULL.countX, 104, COL.coolHi, FONT, 'right');

    ctx.globalAlpha = pulse;
    text(ctx, tr('ENTER TO LAUNCH'), cx, 142, COL.warmHi, FONT, 'center');
    ctx.globalAlpha = 1;

    // --- one line of status, and one line of exits
    const bits = [];
    if (net.online && net.player) bits.push(tr('PILOT') + ' ' + net.player.name.toUpperCase());
    bits.push(tr('BEST') + ' ' + String(game.best).padStart(8, '0'));
    if (game.unlocked > 0) bits.push(tr('REACHED') + ' ' + game.specs[game.unlocked].name);
    text(ctx, bits.join('   ·   '), cx, 162, COL.hudLine, FONT, 'center');
    text(ctx, tr('H  HELP      O  SETTINGS      B  BOARD')
      + (net.online && net.player ? '      ' + tr('N  RENAME') : ''),
      cx, 178, COL.hudText, FONT, 'center');

    // The board gets a plate of its own: ten rows of small text over a
    // moving starfield is unreadable, however good the starfield is.
    ctx.fillStyle = 'rgba(6,9,14,0.86)';
    ctx.fillRect(BOARD_X - 12, 194, BOARD_W + 24, 86);
    ctx.fillStyle = COL.hudLine;
    ctx.fillRect(BOARD_X - 12, 194, BOARD_W + 24, 1);
    ctx.fillRect(BOARD_X - 12, 279, BOARD_W + 24, 1);
    drawBoard(ctx, BOARD_X, 202, 10);
    return;
  }

  // Between hulls: the refit, and a look at what you are flying into. The
  // next hull being bigger is the headline, so it is shown as a drawn
  // comparison rather than a number — you should see the step up.
  if (game.state === 'levelclear') {
    const cur = spec0(game);
    const next = game.specs[game.levelIndex + 1];
    const p = game.player;
    const curTheme = THEMES[cur.theme] || THEMES.steel;
    const nextTheme = THEMES[next.theme] || THEMES.steel;

    text(ctx, tr('{hull} CLEARED', { hull: cur.name }), cx, 12, COL.coolHi, FONT_BIG, 'center');
    text(ctx, tr('SCORE') + ' ' + String(game.score).padStart(8, '0')
      + '    ' + tr('TIME {n}S', { n: game.time.toFixed(1) }), cx, 38, COL.hudText, FONT, 'center');

    // --- the hulls, to scale against each other
    const BX = 110;
    const BW = VIEW_W - BX * 2;
    const longest = Math.max(cur.length, next.length);
    const grow = Math.min(1, (game.stateT - 0.3) / 0.9);   // animates in

    const row = (y, spec, theme, frac, label, dim) => {
      const w = Math.max(6, Math.round(BW * (spec.length / longest) * frac));
      ctx.globalAlpha = dim ? 0.45 : 1;
      ctx.fillStyle = '#0a0d13';
      ctx.fillRect(BX, y, BW, 11);
      ctx.fillStyle = theme.mid;
      ctx.fillRect(BX, y, w, 11);
      ctx.fillStyle = theme.rimDark;
      ctx.fillRect(BX, y, w, 2);
      ctx.fillRect(BX, y + 9, w, 2);
      ctx.fillStyle = theme.rivet;
      for (let rx = BX + 5; rx < BX + w - 3; rx += 12) ctx.fillRect(rx, y + 4, 2, 2);
      ctx.fillStyle = theme.edgeHi;
      ctx.fillRect(BX + w - 2, y, 2, 11);
      ctx.globalAlpha = 1;
      text(ctx, label, BX, y - 10, dim ? COL.hudLine : COL.hudBright, FONT);
      text(ctx, (spec.length / 1000).toFixed(1) + 'K', BX + BW + 6, y + 1,
        dim ? COL.hudLine : COL.coolHi, FONT);
    };

    row(68, cur, curTheme, 1, tr('FLOWN: {hull}', { hull: cur.name }), true);
    row(100, next, nextTheme, grow, tr('NEXT: {hull}', { hull: next.name }), false);

    // --- what is new about it
    const newFoes = (next.foes || []).filter((f) => !(cur.foes || []).includes(f));
    const newTowers = (next.towers || []).filter((t) => !(cur.towers || []).includes(t));
    const bits = [
      '+' + Math.round(next.length - cur.length).toLocaleString(locale()) + ' PX',
      tr('TURRETS {a} → {b} HP', { a: cur.turretHp, b: next.turretHp }),
      tr('TRAFFIC') + ' +' + Math.round((cur.interceptorSpawn / next.interceptorSpawn - 1) * 100) + '%',
    ];
    if (newTowers.length) bits.push(tr('GUNS') + ': ' + kindNames(newTowers));
    if (newFoes.length) bits.push(tr('NEW') + ': ' + kindNames(newFoes));
    text(ctx, bits.join('   \u00b7   '), cx, 120, COL.warmHi, FONT, 'center');

    // --- two columns: what the hull paid, and what the ship now is
    const LX = 24;
    const RX = 338;
    drawBonus(ctx, game, LX, OVERVIEW.top);
    drawFit(ctx, game, RX, OVERVIEW.top);

    ctx.globalAlpha = pulse;
    text(ctx, tr('ENTER TO LAUNCH'), cx, OVERVIEW.launch, COL.warmHi, FONT, 'center');
    ctx.globalAlpha = 1;
    text(ctx, tr('E  ARMOURER') + '     ' + tr('{n}c', { n: game.coins || 0 })
      + '   ' + tr('{n}b', { n: game.bars || 0 }),
      cx, OVERVIEW.armourer, '#ffd24a', FONT, 'center');
    return;
  }

  if (game.state === 'gameover') {
    text(ctx, tr('HULL LOST'), cx, 34, COL.danger, FONT_BIG, 'center');
  } else {
    text(ctx, tr('CAMPAIGN COMPLETE'), cx, 34, COL.coolHi, FONT_BIG, 'center');
    text(ctx, tr('EVERY HULL, END TO END'), cx, 60, COL.cool, FONT, 'center');
  }

  const L = endLayout(game.state, rankLine(netState()));
  text(ctx, tr('SCORE') + ' ' + String(game.score).padStart(8, '0'), cx, L.score, COL.hudBright, FONT, 'center');
  text(ctx, tr('TIME {n}S', { n: game.time.toFixed(1) }) + '    ' + tr('GUNS BROKEN') + ' ' + game.turretsKilled
    + '    ' + tr('LOSSES') + ' ' + game.deaths, cx, L.stats, COL.hudText, FONT, 'center');
  if (game.coins || game.coffins) {
    text(ctx, tr('COINS') + ' ' + (game.coins || 0)
      + (game.coffins ? '    ' + tr('GOLD COFFINS') + ' ' + game.coffins : ''),
      cx, L.coins, '#ffd24a', FONT, 'center');
  }
  drawRankLine(ctx, cx, L.rank);

  ctx.globalAlpha = pulse;
  text(ctx, game.state === 'victory' ? tr('ENTER TO RUN IT AGAIN') : tr('ENTER TO FLY AGAIN'),
    cx, L.prompt, COL.warmHi, FONT, 'center');
  ctx.globalAlpha = 1;

  drawBoard(ctx, BOARD_X, L.board, 10);
}

// How much of the backend's reason fits on one centred line. Sized from
// the screen rather than guessed: the guess was 64 characters, and the
// longest message the validator actually sends is 68, so the one thing a
// player would want to quote was cut off mid-number.
export const REASON_CHARS = Math.floor((VIEW_W - 16) / 6);

// The end screen, as measurable geometry rather than a column of literal
// offsets. The rank line is one row when the run placed and two when it
// was refused — the refusal needs to say why — and with the offsets baked
// in, that second row landed on top of ENTER TO FLY AGAIN. Everything
// below the rank line is therefore placed relative to its real height.
export const END_LAYOUT = {
  top: { gameover: 68, victory: 80 },
  statsGap: 14,
  coinsGap: 28,
  rankGap: 44,
  subGap: 12,      // the second row of a two-row rank line
  promptGap: 18,   // below the bottom of the rank block
  boardGap: 40,
  pitch: 12,       // one row of FONT
};

// Where each piece of the end screen goes, given the state and what the
// rank line turned out to be. Pure arithmetic, so screens.test.mjs can
// assert that no two pieces land on each other.
export function endLayout(state, line) {
  const top = END_LAYOUT.top[state === 'victory' ? 'victory' : 'gameover'];
  const rank = top + END_LAYOUT.rankGap;
  const rankBottom = rank + (line && line.sub ? END_LAYOUT.subGap : 0);
  const prompt = rankBottom + END_LAYOUT.promptGap;
  return {
    score: top,
    stats: top + END_LAYOUT.statsGap,
    coins: top + END_LAYOUT.coinsGap,
    rank,
    rankBottom,
    prompt,
    board: prompt + END_LAYOUT.boardGap,
  };
}

// Where that run put you. Blank until the backend answers.
// What the end screen says about where the run went. Separated from the
// drawing so a test can read it: the bug worth a regression test here is
// not a misplaced pixel but a run that was thrown away silently, and a
// test cannot see 'SENDING RUN...' on a canvas.
//
// Every branch must end somewhere a player can act on. 'SENDING RUN...' is
// the only one that means "wait", and it must not be reachable once the
// answer is in.
export function rankLine(net) {
  if (!net.online) {
    return { head: tr('RUN NOT RECORDED — BACKEND UNREACHABLE'), colour: COL.danger, settled: true };
  }
  if (net.rank && net.rank.position) {
    // A co-op rank is a place among co-op runs, not among pilots. The
    // row the server sent back names two pilots, which is how this
    // tells them apart without the end screen having to know whether a
    // co-op game is still open.
    const pair = !!(net.rank.score && net.rank.score.hostId);
    // Total comes from /api/stats, not the visible rows — the board is capped
    // at six, so counting rows would report "3 OF 6" out of fifty players.
    const pool = net.stats ? (pair ? net.stats.coopRuns : net.stats.players) : 0;
    const total = Math.max(pool || 0, net.rank.position);
    return {
      head: tr(pair ? N_('YOU BOTH PLACE {n} OF {total}') : N_('YOU PLACE {n} OF {total}'),
        { n: net.rank.position, total }),
      colour: COL.warmHi,
      settled: true,
    };
  }
  // The guest of a co-op run posts nothing: the host simulated the run,
  // so the host's figures are the ones the game produced. Said rather
  // than left on 'SENDING RUN...', which is indistinguishable from a
  // backend that has gone away.
  if (net.submitState === 'posted-by-host') {
    return {
      head: tr('CO-OP RUN — THE OTHER PILOT IS POSTING IT'),
      colour: COL.cool,
      settled: true,
    };
  }
  if (net.submitState === 'refused') {
    // Say so. A refused run looked exactly like a slow network, which is
    // how a real 4.6-million run came to vanish without a word.
    return {
      head: tr('RUN NOT RECORDED'),
      sub: say(net.submitError || 'the backend refused it').toUpperCase().slice(0, REASON_CHARS),
      colour: COL.danger,
      settled: true,
    };
  }
  if (net.submitState === 'recorded') {
    // Recorded, but the rank has not come back yet (or there is no board
    // for this mod). Still an answer, so still not 'sending'.
    return { head: tr('RUN RECORDED'), colour: COL.hudLine, settled: true };
  }
  return { head: tr('SENDING RUN...'), colour: COL.hudLine, settled: false };
}

function drawRankLine(ctx, cx, y) {
  const line = rankLine(netState());
  text(ctx, line.head, cx, y, line.colour, FONT, 'center');
  if (line.sub) text(ctx, line.sub, cx, y + 12, COL.hudLine, FONT, 'center');
}

// Quit confirmation. Deliberately unmissable, and deliberately not defaulted
// to yes: Q sits next to W and A and will get hit by accident.
// The settings screen. Driven entirely from DEFS, so adding a setting adds
// a row here without touching this function.
// The shop, between hulls. Coins are the only currency and there are never
// enough, which is the point: the interesting choice is what to go without.
// The ending: the ship settles onto the admiralty pad and the run is
// totalled while it cools. Earned once in a campaign, so it is allowed to
// take its time — but ENTER skips it.
function drawEnding(ctx, game) {
  const t = game.stateT;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  const cx = VIEW_W / 2;

  // starfield drifting past, then the pad rising into frame
  for (let i = 0; i < 90; i++) {
    const sx = (i * 97 + t * (10 + (i % 5) * 7)) % VIEW_W;
    const sy = (i * 53) % FIELD_H;
    ctx.fillStyle = i % 7 === 0 ? '#dfe6ff' : '#4a5270';
    ctx.fillRect(VIEW_W - sx, sy, 1, 1);
  }

  const land = clamp((t - 0.6) / 3.4, 0, 1);
  const padY = 250 - (1 - land) * 160;
  ctx.fillStyle = '#1f1a0a';
  ctx.fillRect(cx - 120, padY, 240, 40);
  ctx.fillStyle = '#4d4120';
  ctx.fillRect(cx - 120, padY, 240, 5);
  ctx.fillStyle = '#c2a44a';
  for (let i = -112; i < 116; i += 18) ctx.fillRect(cx + i, padY + 10, 6, 4);
  const blink = (t * 3) % 2 < 1;
  ctx.fillStyle = blink ? COL.warmHi : '#5a4a1e';
  ctx.fillRect(cx - 126, padY - 6, 6, 6);
  ctx.fillRect(cx + 120, padY - 6, 6, 6);

  // the ship coming down
  const shipY = 70 + land * (padY - 86);
  ctx.save();
  ctx.translate(cx, shipY);
  ctx.scale(1.6, 1.6);
  ctx.fillStyle = '#6e7b8a';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(3, -4); ctx.lineTo(-6, -7); ctx.lineTo(-12, -5);
  ctx.lineTo(-11, 0); ctx.lineTo(-12, 5); ctx.lineTo(-6, 7); ctx.lineTo(3, 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aab7c7';
  ctx.beginPath();
  ctx.moveTo(13, 0); ctx.lineTo(3, -3); ctx.lineTo(-6, -6); ctx.lineTo(-11, -4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = COL.coolHi;
  ctx.fillRect(1, -2, 4, 3);
  if (land < 1) {
    // retro-thrust, strongest just before touchdown
    const flame = 4 + Math.sin(t * 30) * 2 + land * 5;
    ctx.fillStyle = COL.cool;
    ctx.fillRect(-3, 7, 6, flame);
    ctx.fillStyle = COL.coolHi;
    ctx.fillRect(-1.5, 7, 3, flame * 0.6);
  }
  ctx.restore();

  if (land >= 1) {
    const r = Math.min(1, (t - 4.2) / 0.5);
    if (r > 0) {
      ctx.globalAlpha = r;
      text(ctx, tr('ALL EIGHT HULLS RUN'), cx, 24, COL.coolHi, FONT_BIG, 'center');
      text(ctx, tr('END TO END, EVERY ONE'), cx, 52, COL.cool, FONT, 'center');

      const lines = [
        [tr('FINAL SCORE'), String(game.score).padStart(8, '0')],
        [tr('TOTAL TIME'), game.runTime.toFixed(1) + 'S'],
        [tr('GUNS BROKEN'), String(game.turretsKilled)],
        [tr('SHIPS LOST'), String(game.deaths)],
        [tr('COINS'), String(game.coins || 0)],
        [tr('GOLD BARS'), String(game.bars || 0)],
        [tr('COFFINS'), String(game.coffins || 0)],
        [tr('TREASURES'), String(game.treasures || 0)],
      ];
      lines.forEach(([k, v], i) => {
        const y = 80 + i * 14;
        if (t < 4.6 + i * 0.22) return;        // totalled line by line
        text(ctx, k, cx - 110, y, COL.hudText, FONT);
        text(ctx, v, cx + 110, y, COL.hudBright, FONT, 'right');
      });

      if (t > 6.6) {
        ctx.globalAlpha = r * (0.5 + 0.5 * Math.sin(t * 3));
        text(ctx, tr('ENTER'), cx, 286, COL.warmHi, FONT, 'center');
      }
      ctx.globalAlpha = 1;
    }
  }
}

// ------------------------------------------------------------- the hangar
//
// The armourer is a counter, and a counter stands somewhere. It used to
// stand on a flat black rectangle with the rows floated on it, which read
// as a settings page that happened to sell things.
//
// So the bay is drawn around it: a trussed roof with lamps over the
// counter, ribbed wall panels down both sides, and a plated deck with
// hazard chevrons where the floor meets the bay. The palette is THEMES
// .steel, the same plating the first hull is built from, because the
// place the ship is serviced in belongs to the same fleet as the ships.
//
// The frame is drawn behind the rows, never over them: everything here
// stays inside the margins SHOP_LAYOUT reserves, and a test measures the
// rows against the same numbers. A wall that creeps over a price is worse
// than no wall.
export const SHOP_LAYOUT = {
  roof: 26,            // ceiling band, from the top
  wall: 26,            // wall thickness, each side
  deck: 58,            // deck band, up from the bottom
  titleY: 28,
  counterY: 50,
  purseY: 64,
  top: 82,             // first row
  // The row count is not fixed: mods arrive hull by hull, so the armourer
  // sells 14 rows on the first hull and 22 by the seventeenth. At a
  // constant pitch the tall case ran the blurb and the buy note down
  // into the deck. The roomy pitch is kept while it fits and tightened
  // when it does not — still wider than the help page's twelve.
  pitch: 17,
  tightPitch: 15,
  tightFrom: 10,       // rows per column past which the pitch tightens
  colX: [38, 330],     // left and right column, text origin
  colW: 286,           // the highlight behind a selected row
  detailDX: 150,
  priceDX: 266,
  // Fixed, not measured down from the last row. Anchoring them to the
  // rows meant the taller hulls pushed them through the floor.
  blurbY: 248,
  noteY: 262,
  footerY: 276,
  // The parked ship: where it stands on the deck, and how big.
  shipDY: 32,
  shipScale: 1.35,
};

// The pitch a list of this many rows is drawn at.
export const shopPitch = (perCol) =>
  (perCol > SHOP_LAYOUT.tightFrom ? SHOP_LAYOUT.tightPitch : SHOP_LAYOUT.pitch);

// A lamp hanging from the roof, with the pool of light it throws down the
// bay. Additive, so two lamps overlapping brighten rather than flatten.
function bayLamp(ctx, x, t) {
  ctx.fillStyle = t.rimDark;
  ctx.fillRect(x - 1, SHOP_LAYOUT.roof - 12, 2, 5);
  ctx.fillStyle = t.mid;
  ctx.fillRect(x - 7, SHOP_LAYOUT.roof - 7, 14, 4);
  ctx.fillStyle = t.edgeHi;
  ctx.fillRect(x - 7, SHOP_LAYOUT.roof - 7, 14, 1);
  // the lit element
  ctx.fillStyle = '#fff0c4';
  ctx.fillRect(x - 5, SHOP_LAYOUT.roof - 3, 10, 2);

  // The light it throws, kept short.
  //
  // Two earlier versions put a large faint gradient across the whole bay:
  // a polygon shaft, then a radial pool. Both look right in the browser
  // and both fall apart in the README, because the gallery quantises to a
  // 160-colour MAXCOVERAGE palette — a method chosen to protect the
  // treasure and HUD accents from being merged into grey, and one that
  // has nothing left over for a subtle gradient across a near-black
  // field. The shaft banded into flat triangles lying over the prices;
  // the pool banded into contour rings.
  //
  // So the glow stays close to the lamp, where it is bright enough to
  // survive a palette and too small to band, and the light that reaches
  // the bay lands on the deck instead — see drawHangarFrame, which paints
  // it there as a shape rather than a wash.
  const was = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  const drop = 26;
  const g = ctx.createLinearGradient(0, SHOP_LAYOUT.roof - 4, 0, SHOP_LAYOUT.roof + drop);
  g.addColorStop(0, 'rgba(255,214,130,0.5)');
  g.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 6, SHOP_LAYOUT.roof - 4);
  ctx.lineTo(x + 6, SHOP_LAYOUT.roof - 4);
  ctx.lineTo(x + 13, SHOP_LAYOUT.roof + drop);
  ctx.lineTo(x - 13, SHOP_LAYOUT.roof + drop);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = was;
}

// Where a lamp's light lands. Flat, so the palette cannot band it.
function deckPool(ctx, x, deckY) {
  const was = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  for (const [w, h, a] of [[60, 13, 0.030], [38, 8, 0.030], [20, 4, 0.034]]) {
    ctx.fillStyle = `rgba(255,214,130,${a})`;
    ctx.beginPath();
    ctx.ellipse(x, deckY + 30, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = was;
}

export function drawHangarFrame(ctx) {
  const L = SHOP_LAYOUT;
  const t = THEMES.steel;
  const deckY = SCREEN_H - L.deck;

  // --- roof: a slab, then the trusses under it
  ctx.fillStyle = t.base;
  ctx.fillRect(0, 0, VIEW_W, L.roof);
  ctx.fillStyle = t.seam;
  ctx.fillRect(0, 0, VIEW_W, 6);
  // cross-bracing between the posts, which is what says "roof" rather
  // than "a dark strip along the top"
  ctx.strokeStyle = t.mid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < VIEW_W; x += 32) {
    ctx.moveTo(x + 0.5, 6.5);
    ctx.lineTo(x + 16.5, L.roof - 8.5);
    ctx.moveTo(x + 32.5, 6.5);
    ctx.lineTo(x + 16.5, L.roof - 8.5);
    ctx.moveTo(x + 0.5, 6.5);
    ctx.lineTo(x + 32.5, 6.5);
  }
  ctx.stroke();
  // vertical posts
  ctx.fillStyle = t.mid;
  for (let x = 0; x < VIEW_W; x += 32) ctx.fillRect(x, 4, 2, L.roof - 12);
  // the beam the trusses carry, with rivets along it
  ctx.fillStyle = t.block;
  ctx.fillRect(0, L.roof - 8, VIEW_W, 8);
  ctx.fillStyle = t.edgeHi;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(0, L.roof - 8, VIEW_W, 1);
  ctx.globalAlpha = 1;
  ctx.fillStyle = t.rivet;
  for (let x = 8; x < VIEW_W; x += 16) ctx.fillRect(x, L.roof - 5, 2, 2);

  // --- walls: ribbed panels down both sides
  for (const side of [0, 1]) {
    const x0 = side ? VIEW_W - L.wall : 0;
    ctx.fillStyle = t.base;
    ctx.fillRect(x0, L.roof, L.wall, deckY - L.roof);
    // ribs, lit on the edge that faces into the bay
    for (let y = L.roof; y < deckY; y += 22) {
      ctx.fillStyle = t.mid;
      ctx.fillRect(x0 + 3, y + 2, L.wall - 6, 18);
      ctx.fillStyle = t.seam;
      ctx.fillRect(x0 + 3, y + 19, L.wall - 6, 1);
      ctx.fillStyle = t.edgeHi;
      ctx.globalAlpha = 0.33;
      ctx.fillRect(side ? x0 + 3 : x0 + L.wall - 4, y + 2, 1, 18);
      ctx.globalAlpha = 1;
    }
    // the inner edge of the wall, catching the bay light
    ctx.fillStyle = t.block;
    ctx.fillRect(side ? x0 : x0 + L.wall - 3, L.roof, 3, deckY - L.roof);
    ctx.fillStyle = t.edgeHi;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(side ? x0 : x0 + L.wall - 1, L.roof, 1, deckY - L.roof);
    ctx.globalAlpha = 1;
    // a catwalk rail across the panels, a third of the way down
    const railY = L.roof + Math.round((deckY - L.roof) * 0.34);
    ctx.fillStyle = t.rivet;
    ctx.globalAlpha = 0.6;
    ctx.fillRect(x0 + 2, railY, L.wall - 4, 2);
    ctx.globalAlpha = 1;
    // service lamps: a column of small lit panels, so the wall is powered
    for (let y = L.roof + 40; y < deckY - 20; y += 66) {
      ctx.fillStyle = '#2a3a4e';
      ctx.fillRect(side ? x0 + 8 : x0 + L.wall - 14, y, 6, 10);
      ctx.fillStyle = COL.cool;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(side ? x0 + 9 : x0 + L.wall - 13, y + 1, 4, 8);
      ctx.globalAlpha = 1;
    }
  }

  // --- lamps over the counter, and the light they put on the deck
  for (let i = 0; i < 4; i++) bayLamp(ctx, 80 + i * 160, t);

  // --- deck
  ctx.fillStyle = t.base;
  ctx.fillRect(0, deckY, VIEW_W, L.deck);
  // plating, in courses, each a shade off its neighbour
  for (let x = 0; x < VIEW_W; x += 48) {
    const n = hash2(x, 7);
    ctx.fillStyle = t.tones[(n * t.tones.length) | 0];
    ctx.fillRect(x, deckY + 6, 47, L.deck - 6);
    ctx.fillStyle = t.seam;
    ctx.fillRect(x + 47, deckY + 6, 1, L.deck - 6);
  }
  // the lip where the deck meets the bay, hazard-striped
  ctx.fillStyle = t.block;
  ctx.fillRect(0, deckY, VIEW_W, 6);
  ctx.fillStyle = t.edgeHi;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(0, deckY, VIEW_W, 1);
  ctx.globalAlpha = 1;
  for (let x = 0; x < VIEW_W; x += 16) {
    ctx.fillStyle = (x / 16) % 2 ? '#15181e' : t.chevron;
    ctx.fillRect(x, deckY + 1, 8, 4);
  }
  // tie-down rings along the deck, where a ship would be chocked
  ctx.fillStyle = t.rivet;
  ctx.globalAlpha = 0.5;
  for (let x = 28; x < VIEW_W - 20; x += 72) {
    ctx.fillRect(x, deckY + 18, 8, 3);
    ctx.fillRect(x + 2, deckY + 15, 4, 3);
  }
  ctx.globalAlpha = 1;

  // ...and the light from the lamps, landing on it
  for (let i = 0; i < 4; i++) deckPool(ctx, 80 + i * 160, deckY);
}

// The ship itself, chocked on the deck with its nose to the counter.
//
// An empty hangar is a corridor with a roof. This is also the only place
// in the game where the hull can be looked at rather than flown, and it
// is drawn from the live player, so a mod bought on the row above shows
// up on the airframe below it — the plating, the extra mounts, the drone
// wing, the burner bells.
function drawParkedShip(ctx, game) {
  const L = SHOP_LAYOUT;
  const p = game.player;
  if (!p) return;
  const deckY = SCREEN_H - L.deck;
  const y = deckY + L.shipDY;
  const x = VIEW_W / 2;

  // Hard light from overhead, so it sits on the deck rather than floating.
  ctx.fillStyle = '#000000';
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.ellipse(x, y + 11, 38, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(L.shipScale, L.shipScale);
  // Parked: no thrust, whatever it was doing when the hull was cleared.
  drawShipBody(ctx, { ...p, vx: 0, vy: 0 }, game);
  ctx.restore();

  // chocks, fore and aft
  const t = THEMES.steel;
  ctx.fillStyle = t.block;
  for (const dx of [-27, 23]) {
    ctx.fillRect(x + dx, y + 8, 5, 4);
    ctx.fillStyle = t.blockLo;
    ctx.fillRect(x + dx, y + 11, 5, 1);
    ctx.fillStyle = t.block;
  }
}

export function drawShop(ctx, game, sel, note) {
  const L = SHOP_LAYOUT;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  drawHangarFrame(ctx);
  drawParkedShip(ctx, game);
  const cx = VIEW_W / 2;

  // The place, then the counter standing in it. The armourer keeps its
  // name — it is what the README and the end-of-hull screen call this —
  // but what you are looking at is the bay.
  text(ctx, tr('HANGAR'), cx, L.titleY, COL.hudBright, FONT_BIG, 'center');
  text(ctx, tr('ARMOURER  ·  FIT, REARM AND REFUEL'), cx, L.counterY, COL.cool, FONT, 'center');
  text(ctx, tr('COINS') + ' ' + (game.coins || 0) + '    ' + tr('GOLD BARS') + ' ' + (game.bars || 0),
    cx, L.purseY, '#ffd24a', FONT, 'center');

  const list = shopRows(game);
  const top = L.top;
  const perCol = Math.ceil(list.length / 2);
  const pitch = shopPitch(perCol);
  list.forEach((r, i) => {
    const col = i < perCol ? 0 : 1;
    const y = top + (i % perCol) * pitch;
    const x = L.colX[col];
    const on = i === sel;
    if (on) {
      ctx.fillStyle = '#131c26';
      ctx.fillRect(x - 8, y - 3, L.colW, 15);
      ctx.fillStyle = r.affordable ? COL.cool : COL.danger;
      ctx.fillRect(x - 8, y - 3, 2, 15);
    }
    const colour = !r.available ? '#2b3440'
      : r.affordable ? (on ? COL.hudBright : COL.hudText)
        : '#5a3a40';
    text(ctx, r.name, x, y, colour, FONT);
    // Mods print their own detail too: a tiered one says how many of its
    // tiers are already fitted, which is the thing you need to decide with.
    if (r.kind === 'mod') {
      text(ctx, r.detail, x + L.detailDX, y, r.affordable ? '#b45ce0' : '#432f4a', FONT);
    } else {
      text(ctx, r.detail, x + L.detailDX, y, colour, FONT);
    }
    // The unit, not just the number: 15 next to 2600 reads as a bargain
    // rather than as a different currency, which is exactly backwards.
    const price = !r.available ? 'MAX'
      : r.currency === 'bars' ? tr('{n}b', { n: r.cost }) : String(r.cost);
    text(ctx, price, x + L.priceDX, y,
      !r.available ? '#2b3440'
        : r.affordable ? (r.currency === 'bars' ? '#ffc93a' : '#ffd24a')
          : '#5a3a40', FONT, 'right');
  });

  const cur = list[sel];
  if (cur) text(ctx, cur.blurb, cx, L.blurbY, COL.hudLine, FONT, 'center');
  if (note) text(ctx, note, cx, L.noteY, '#5fe08a', FONT, 'center');

  text(ctx, tr('ARROWS CHOOSE    ENTER BUY    E / ESC LEAVE'),
    cx, L.footerY, COL.hudText, FONT, 'center');
}

// The controls screen: every rebindable action and the key it answers to.
//
// Two columns, because nineteen rows down one side of a 348px screen
// would run off the bottom — the same arithmetic the armourer's list
// needs, and the same answer.
export const CONTROLS_LAYOUT = {
  top: 70, pitch: 15, colX: [54, 346], colW: 250, keyDX: 170,
  noteY: 310, footerY: 328,
};

// Key codes are KeyboardEvent.code, which is a position on the keyboard
// rather than a letter — right for binding, unreadable on a screen.
export function keyLabel(code) {
  if (!code) return '—';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'NUM ' + code.slice(6);
  const named = {
    ArrowLeft: tr('LEFT'), ArrowRight: tr('RIGHT'), ArrowUp: tr('UP'), ArrowDown: tr('DOWN'),
    Space: tr('SPACE'), Enter: 'ENTER', Escape: 'ESC', Slash: '/',
    BracketRight: ']', BracketLeft: '[', ShiftLeft: tr('L SHIFT'), ShiftRight: tr('R SHIFT'),
    ControlLeft: tr('L CTRL'), ControlRight: tr('R CTRL'), AltLeft: tr('L ALT'), AltRight: tr('R ALT'),
    Minus: '-', Equal: '=', Comma: ',', Period: '.', Semicolon: ';', Quote: "'",
    Backquote: '`', Backslash: '\\', Tab: 'TAB', Backspace: tr('BKSP'),
  };
  return named[code] || code.toUpperCase();
}

export function drawControls(ctx, sel, awaiting, note) {
  const L = CONTROLS_LAYOUT;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  const cx = VIEW_W / 2;

  text(ctx, tr('CONTROLS'), cx, 16, COL.hudBright, FONT_BIG, 'center');
  text(ctx, tr('CHOOSE A ROW, PRESS ENTER, THEN PRESS THE KEY YOU WANT'),
    cx, 44, COL.cool, FONT, 'center');

  const perCol = Math.ceil(BINDABLE.length / 2);
  BINDABLE.forEach(([action, label], i) => {
    const col = i < perCol ? 0 : 1;
    const y = L.top + (i % perCol) * L.pitch;
    const x = L.colX[col];
    const on = i === sel;
    if (on) {
      ctx.fillStyle = '#131c26';
      ctx.fillRect(x - 8, y - 3, L.colW, 13);
      ctx.fillStyle = awaiting ? COL.warmHi : COL.cool;
      ctx.fillRect(x - 8, y - 3, 2, 13);
    }
    text(ctx, tr(label), x, y, on ? COL.hudBright : COL.hudText, FONT);
    const waiting = awaiting === action;
    text(ctx, waiting ? tr('PRESS A KEY') : keyLabel(keyFor(action)),
      x + L.keyDX, y, waiting ? COL.warmHi : (on ? COL.coolHi : COL.cool), FONT);
  });

  if (note) text(ctx, tr(note), cx, L.noteY, COL.warmHi, FONT, 'center');
  text(ctx, awaiting
    ? tr('PRESS A KEY TO BIND IT        ESC  LEAVE IT ALONE')
    : tr('UP / DOWN  CHOOSE    ENTER  REBIND    R  RESET ALL    O / ESC  BACK'),
  cx, L.footerY, COL.hudText, FONT, 'center');
}

// The help page. Everything that used to be crammed onto the title, plus
// the half of it that was never written down anywhere.
//
// The layout is data so a test can measure a page against it. A page that
// runs past its own footer is invisible from anywhere except that page.
export const HELP_LAYOUT = {
  top: 58, pitch: 12, headGap: 4, headPitch: 16,
  keyX: 40, valX: 168, bottom: SCREEN_H - 30,
};
/**
 * The help pages.
 *
 * `where` says what the game is doing behind them, because help can now
 * be opened in flight:
 *
 *   paused  — the run is stopped while this is up. The usual case: a
 *             pilot reading the controls is not flying one.
 *   running — it is not, which happens in co-op, where pausing is not
 *             one machine's to decide. The plate goes translucent so
 *             the hull still shows through, and the footer says so.
 *             Hiding a live run behind an opaque page is how you come
 *             back to a dead ship and no idea what hit you.
 */
export function drawHelp(ctx, page, where = {}) {
  const live = where.running === true;
  ctx.globalAlpha = live ? 0.82 : 1;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  ctx.globalAlpha = 1;
  const cx = VIEW_W / 2;
  const pages = HELP;
  const p = pages[Math.max(0, Math.min(pages.length - 1, page))];

  text(ctx, tr(p.title), cx, 14, COL.hudBright, FONT_BIG, 'center');
  text(ctx, tr(p.sub), cx, 40, COL.cool, FONT, 'center');

  let y = HELP_LAYOUT.top;
  for (const row of p.rows) {
    if (row.head) {
      y += HELP_LAYOUT.headGap;
      text(ctx, tr(row.head), HELP_LAYOUT.keyX, y, COL.warmHi, FONT);
      ctx.fillStyle = COL.hudLine;
      ctx.fillRect(HELP_LAYOUT.keyX, y + 11, VIEW_W - HELP_LAYOUT.keyX * 2, 1);
      y += HELP_LAYOUT.headPitch;
      continue;
    }
    text(ctx, tr(row.k), HELP_LAYOUT.keyX, y, COL.coolHi, FONT);
    text(ctx, tr(row.v), HELP_LAYOUT.valX, y, COL.hudText, FONT);
    y += HELP_LAYOUT.pitch;
  }

  // page dots, so it is obvious there is more than one
  for (let i = 0; i < pages.length; i++) {
    ctx.fillStyle = i === page ? COL.coolHi : '#2b3440';
    ctx.fillRect(cx - pages.length * 5 + i * 10, SCREEN_H - 26, 6, 3);
  }
  text(ctx, helpFooter(where), cx, SCREEN_H - 16,
    live ? COL.warmHi : COL.hudText, FONT, 'center');
}

// One line, three states. Exported because what it says is the whole
// point of knowing the game is still running, and a test cannot read a
// string off a canvas.
export function helpFooter(where = {}) {
  const keys = tr('LEFT / RIGHT  PAGE   ·   H / ESC  BACK');
  if (where.running) return `${keys}   ·   ${tr('CO-OP: THE RUN IS STILL FLYING')}`;
  if (where.paused) return `${keys}   ·   ${tr('THE RUN IS PAUSED')}`;
  return keys;
}

export const HELP_PAGES = () => HELP.length;

// Exported so a test can measure the layout: a page that overruns its own
// footer is invisible from anywhere but the page itself.
export const HELP = [
  {
    title: N_('CONTROLS'),
    sub: N_('EVERYTHING THE SHIP ANSWERS TO'),
    rows: [
      { head: N_('FLYING') },
      { k: N_('ARROWS / WASD'), v: N_('Thrust. There is no brake; you have inertia') },
      { k: N_('REVERSE THRUST'), v: N_('Flips the ship. The guns fire whichever way it faces') },
      { head: N_('FIGHTING') },
      { k: N_('Z / SPACE'), v: N_('Cannon') },
      { k: N_('X / SHIFT'), v: N_('Fire the selected ordnance') },
      { k: N_('C'), v: N_('Cycle bomb / grenade / missile') },
      { k: N_('1  2  3'), v: N_('Select one of them directly') },
      { head: N_('EVERYTHING ELSE') },
      { k: N_('ENTER'), v: N_('Launch, advance, buy') },
      { k: N_('E'), v: N_('The armourer, between hulls') },
      { k: N_('P / ESC'), v: N_('Pause') },
      { k: N_('Q'), v: N_('Quit the run — it is still recorded') },
      { k: N_('R'), v: N_('Restart') },
      { k: N_('M / T'), v: N_('Mute · next tune') },
      { k: N_('B'), v: N_('Cycle the board: top pilots, best runs, co-op') },
      { k: N_('O'), v: N_('Settings') },
      { k: N_('H'), v: N_('These pages. In flight too — it pauses the run') },
    ],
  },
  {
    title: N_('THE RUN'),
    sub: N_('WHAT A HULL ASKS OF YOU'),
    rows: [
      { head: N_('THE OBJECTIVE') },
      { k: N_('ONE DIRECTION'), v: N_('Fly to the far end of the hull') },
      { k: N_('THE ARENA'), v: N_('A boss guards it, and the camera pins') },
      { k: N_('THE WAY OUT'), v: N_('Break the boss and the ship runs out through it') },
      { head: N_('WHAT PAYS') },
      { k: N_('GUNS BROKEN'), v: N_('Paid on the fraction of the hull you cleared') },
      { k: N_('SHIPS LEFT'), v: N_('Paid per ship still in the hangar') },
      { k: N_('NO LOSSES'), v: N_('Paid for a hull flown without losing one') },
      { k: N_('THE HAUL'), v: N_('A share of everything you picked up') },
      { head: N_('WHAT COSTS') },
      { k: N_('SCRAPING'), v: N_('The hull itself hurts, in proportion to speed') },
      { k: N_('LOSING A SHIP'), v: N_('Every weapon addon since the last refit') },
      { k: N_('A LASER GATE'), v: N_('Cannot be flown through. Shoot the emitter') },
    ],
  },
  {
    title: N_('READING THE SCREEN'),
    sub: N_('THE RADAR, THE LOOT AND THE THINGS SHOOTING AT YOU'),
    rows: [
      { head: N_('THE RADAR STRIP') },
      { k: N_('TOP AND BOTTOM'), v: N_('The hull, as a silhouette') },
      { k: N_('THE LANE'), v: N_('Loot: coins dim, bars and coffins taller') },
      { k: N_('FULL-HEIGHT MARK'), v: N_('Treasure. Worth turning round for') },
      { k: N_('COLOURED TICKS'), v: N_('Guns, in their own colour. Dim once broken') },
      { k: N_('DIAMONDS'), v: N_('Minibosses. Hollow ones have not arrived yet') },
      { k: N_('PINK BARS'), v: N_('Laser gates') },
      { head: N_('WHAT IS SHOOTING') },
      { k: N_('A WHITE PLATE'), v: N_('A warder. Shots bounce off the front') },
      { k: N_('A FACETED BUBBLE'), v: N_('A deflector. Put damage through it') },
      { k: N_('A LENGTHENING LINE'), v: N_('A lancer, about to charge down it') },
      { k: N_('A PINK MISSILE'), v: N_('It follows. Out-turn it, or shoot it down') },
      { k: N_('A BRIGHT PLATE'), v: N_('A mirror. It sends your shots back. Flank it') },
      { k: N_('A LIT WIRE'), v: N_('A chainer pair. The wire hurts; kill either end') },
    ],
  },
  {
    title: N_('FLYING IT WELL'),
    sub: N_('WHAT THE HULL REWARDS, ONCE YOU CAN STAY ALIVE'),
    rows: [
      { head: N_('MOMENTUM IS THE GAME') },
      { k: N_('COAST, DO NOT HOLD'), v: N_('Horizontal drag is low. Tap and glide') },
      { k: N_('STOP BEFORE YOU TURN'), v: N_('Reverse thrust brakes first, then flips') },
      { k: N_('HEIGHT IS SAFETY'), v: N_('Most fire comes from the surfaces. The lane is calm') },
      { head: N_('PICK YOUR FIGHTS') },
      { k: N_('GUNS PAY TWICE'), v: N_('Score now, and the sweep bonus at the dock') },
      { k: N_('KILL WARDENS FIRST'), v: N_('Their neighbours take nothing while they live') },
      { k: N_('OUTRUN A MINIBOSS'), v: N_('You are allowed to. Count the cost of stopping') },
      { k: N_('LEAVE THE LAST GUN'), v: N_('If a hull is killing you, the bonus is not worth it') },
      { head: N_('THE ECONOMY') },
      { k: N_('BANK BETWEEN HULLS'), v: N_('Coins and bars survive the run and the tab') },
      { k: N_('BARS BUY SYSTEMS'), v: N_('The permanent mods cost bars, not coins') },
      { k: N_('TWO MODS BEAT FIVE'), v: N_('A tier III changes a run. Five tier Is do not') },
      { k: N_('SWEEP THE WRECK'), v: N_('A dead boss sheds its hold for ten seconds') },
      { head: N_('WHEN IT GOES WRONG') },
      { k: N_('A LEECH IS TIMED'), v: N_('It lets go. Keep flying rather than panicking') },
      { k: N_('SHIELD UNDER A THIRD'), v: N_('Break off. A refill is 40 and the hull is full of them') },
    ],
  },
];

// Like the help page, the settings layout is data: adding a row pushes the
// per-row explanation down, and the twelfth one pushed it straight into the
// footer. A test measures it rather than waiting for a screenshot.
// The settings screen scrolls. It used to place its explanation line below
// however many rows there happened to be, so every setting added pushed it
// one notch closer to the footer and the twelfth put it through — fixed
// once by widening the gap, which only moved the cliff. A fixed window
// with a scrolling list has no cliff: the help line is at the same y
// whether there are five settings or fifty.
export const SETTINGS_LAYOUT = {
  top: 56, pitch: 17, helpGap: 14,
  groupY: 36,            // the group heading, above the list
  rows: 12,              // visible at once
  footer: SCREEN_H - 30, footer2: SCREEN_H - 16,
};
SETTINGS_LAYOUT.helpY = SETTINGS_LAYOUT.top
  + SETTINGS_LAYOUT.rows * SETTINGS_LAYOUT.pitch + SETTINGS_LAYOUT.helpGap;

// Which slice of the list to show, given where the cursor is. Kept as
// arithmetic so a test can walk the cursor over every row and check the
// selection is always on screen — the failure mode of a scrolling list is
// a cursor you cannot see, and nothing about the drawing reveals it.
export function settingsWindow(sel, count, rows = SETTINGS_LAYOUT.rows) {
  if (count <= rows) return 0;
  // Keep a row of context either side where there is one to keep.
  const start = Math.min(Math.max(0, sel - Math.floor(rows / 2)), count - rows);
  return Math.max(0, start);
}

export function drawSettings(ctx, game, sel, wipe = {}) {
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  const cx = VIEW_W / 2;

  text(ctx, tr('SETTINGS'), cx, 16, COL.hudBright, FONT_BIG, 'center');
  // The group heading replaces a row of section header per group: it costs
  // nothing on a list that scrolls, and it says where you are.
  const here = DEFS[sel];
  if (here && here.group) {
    text(ctx, tr(here.group), cx, SETTINGS_LAYOUT.groupY, COL.cool, FONT, 'center');
  }
  // One line carries both "where am I" and "there is more": a pair of
  // arrow rows above and below the list said the same thing in two more
  // places, and the upper one sat on top of the group heading.
  text(ctx, (sel + 1) + ' / ' + DEFS.length,
    VIEW_W - 110, SETTINGS_LAYOUT.groupY, COL.hudLine, FONT, 'right');

  const top = SETTINGS_LAYOUT.top;
  const first = settingsWindow(sel, DEFS.length);
  const shown = DEFS.slice(first, first + SETTINGS_LAYOUT.rows);
  shown.forEach((d, row) => {
    const i = first + row;
    const y = top + row * SETTINGS_LAYOUT.pitch;
    const on = i === sel;
    if (on) {
      ctx.fillStyle = '#131c26';
      ctx.fillRect(96, y - 3, VIEW_W - 192, 15);
      ctx.fillStyle = COL.cool;
      ctx.fillRect(96, y - 3, 2, 15);
    }
    text(ctx, tr(d.label), 110, y, on ? COL.hudBright : COL.hudText, FONT);

    const value = display(d, d.kind === 'tune' ? TUNES[setting('tune')].name : null);
    const vx = VIEW_W - 110;
    if (d.kind === 'range') {
      // a bar as well as a number, because a number alone is hard to aim at
      const w = 70;
      ctx.fillStyle = '#1a212b';
      ctx.fillRect(vx - w, y + 1, w, 8);
      ctx.fillStyle = on ? COL.cool : '#3a4654';
      ctx.fillRect(vx - w, y + 1, Math.round(w * (setting(d.id) - d.min) / (d.max - d.min)), 8);
      text(ctx, value, vx + 6, y, on ? COL.hudBright : COL.hudText, FONT);
    } else {
      const lit = value !== tr('OFF');
      text(ctx, (on ? '< ' : '  ') + value + (on ? ' >' : ''), vx, y,
        lit ? (on ? COL.coolHi : COL.cool) : COL.hudLine, FONT, 'right');
    }
  });

  if (here) text(ctx, tr(here.help), cx, SETTINGS_LAYOUT.helpY, COL.hudLine, FONT, 'center');

  text(ctx, tr('UP / DOWN  CHOOSE      LEFT / RIGHT  CHANGE'),
    cx, SETTINGS_LAYOUT.footer, COL.hudText, FONT, 'center');
  // Two irreversible keys, so each names exactly what it takes before
  // it takes it. The full reset says "new pilot" because that is the
  // part people do not expect: the account goes with it, or the best
  // score syncs back down and the reset was not one.
  if (wipe.wipeArmed === 'hangar') {
    text(ctx, tr('K AGAIN TO CLEAR THE HANGAR — COINS AND MODS, GONE'),
      cx, SETTINGS_LAYOUT.footer2, COL.danger, FONT, 'center');
  } else if (wipe.wipeArmed === 'all') {
    text(ctx, tr('F AGAIN TO START OVER — COINS, MODS, BEST, HULLS, PILOT'),
      cx, SETTINGS_LAYOUT.footer2, COL.danger, FONT, 'center');
  } else if (wipe.wipeNote) {
    text(ctx, tr(wipe.wipeNote), cx, SETTINGS_LAYOUT.footer2, COL.warmHi, FONT, 'center');
  } else {
    text(ctx, tr('C  CONTROLS    R  DEFAULTS    K  HANGAR    F  START OVER    O / ESC  BACK'),
      cx, SETTINGS_LAYOUT.footer2, COL.hudText, FONT, 'center');
  }
}

export function drawQuitPrompt(ctx, game) {
  ctx.fillStyle = 'rgba(4,6,10,0.82)';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  const cx = VIEW_W / 2;
  text(ctx, tr('ABANDON THE RUN?'), cx, 118, COL.danger, FONT_BIG, 'center');
  text(ctx, tr('SCORE') + ' ' + String(game.score).padStart(8, '0')
    + '    ' + tr('HULL') + ' ' + game.level.spec.name, cx, 150, COL.hudText, FONT, 'center');
  text(ctx, tr('THE RUN WILL BE RECORDED'), cx, 166, COL.hudLine, FONT, 'center');
  const pulse = 0.55 + 0.45 * Math.sin(game.stateT * 5);
  ctx.globalAlpha = pulse;
  text(ctx, tr('Y   QUIT TO TITLE'), cx, 198, COL.warmHi, FONT, 'center');
  ctx.globalAlpha = 1;
  text(ctx, tr('N   KEEP FLYING'), cx, 214, COL.cool, FONT, 'center');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4,6,10,0.7)';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  text(ctx, tr('PAUSED'), VIEW_W / 2, 150, COL.hudBright, FONT_BIG, 'center');
  text(ctx, tr('P TO RESUME'), VIEW_W / 2, 180, COL.hudText, FONT, 'center');
}

// The other end has gone quiet.
//
// A socket that is open and silent is the worst case for a guest: the
// world simply stops, with no explanation, and it looks exactly like
// the game having crashed. Chromium throttles a background tab's
// animation frames to almost nothing, so a host who switches tabs
// does this to their partner without knowing.
export function drawCoopStalled(ctx) {
  const cx = VIEW_W / 2;
  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 120, VIEW_W, 64);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COL.warmHi;
  ctx.fillRect(0, 120, VIEW_W, 1);
  ctx.fillRect(0, 183, VIEW_W, 1);
  ctx.restore();
  text(ctx, tr('WAITING FOR THE OTHER PILOT'), cx, 136, COL.warmHi, FONT, 'center');
  text(ctx, tr('THEIR GAME HAS STOPPED SENDING — IT MAY BE IN A BACKGROUND TAB'),
    cx, 158, COL.hudLine, FONT, 'center');
}

// --- the other pilot's panel
//
// Two ships share one screen, one hull and one score, and until now
// the only thing either pilot could tell about the other was where it
// was. Not how close it was to losing a hull, not whether it had any
// spare hulls left to lose — so "I'm nearly out" was something the two
// people had to say out loud, which works if they happen to be in the
// same room and not otherwise. The host was already simulating all of
// it; it was simply never sent and never drawn.
//
// Small, in the corner, and translucent, because it sits over the
// playfield: this is a glance, not a second HUD.
export const MATE_HUD = {
  x: VIEW_W - 114, y: 3, w: 110, h: 30,
  pad: 5,
  segs: 10, segW: 5, segGap: 2, segH: 7,
  alpha: 0.82,
};

/**
 * The other pilot, in the top corner.
 *
 * `coop` is the connection state, which decides what the panel can
 * honestly claim: while a connection is held the numbers in it are
 * the last ones that arrived, and saying so is better than showing a
 * stale shield as though it were current.
 */
export function drawMateHud(ctx, game, coop = {}) {
  const mate = game.mate;
  if (!mate) return;
  const M = MATE_HUD;
  const held = coop.phase === 'paused' || coop.phase === 'reconnecting';

  ctx.save();
  ctx.globalAlpha = M.alpha;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(M.x, M.y, M.w, M.h);
  ctx.globalAlpha = 1;
  ctx.fillStyle = held ? COL.warmHi : COL.hudLine;
  ctx.fillRect(M.x, M.y, M.w, 1);
  ctx.fillRect(M.x, M.y + M.h - 1, M.w, 1);
  ctx.restore();

  const lx = M.x + M.pad;
  // Which ship it is, from our own side rather than absolutely: the
  // host is flying the first ship, so its partner is the second one.
  const label = coop.side === 'guest' ? tr('1ST PILOT') : tr('2ND PILOT');
  text(ctx, label, lx, M.y + 4, held ? COL.warmHi : COL.hudText);

  // Spare hulls, as the same triangles the main HUD uses for its own.
  // Drawn from the right so a pilot with none leaves a gap where they
  // were rather than shifting the label.
  const pips = Math.max(0, Math.min(6, mate.lives | 0));
  for (let i = 0; i < pips; i++) {
    const px = M.x + M.w - M.pad - 7 - i * 7;
    ctx.fillStyle = held ? '#4a5260' : COL.cool;
    ctx.beginPath();
    ctx.moveTo(px, M.y + 12);
    ctx.lineTo(px + 3.5, M.y + 4);
    ctx.lineTo(px + 7, M.y + 12);
    ctx.closePath();
    ctx.fill();
  }

  // The shield, against its own ceiling. The ceiling is on the wire
  // for exactly this: the refit raises it every hull, and a bar drawn
  // against our own would read a partner's 300 of 600 as full.
  const max = mate.shieldMax > 0 ? mate.shieldMax : 1;
  const frac = clamp(mate.shield / max, 0, 1);
  const filled = Math.ceil(frac * M.segs);
  const sy = M.y + M.h - M.pad - M.segH;
  for (let i = 0; i < M.segs; i++) {
    const on = i < filled;
    ctx.fillStyle = !on ? '#1a212b'
      : held ? '#4a5260'
        : filled <= 3 ? COL.danger : filled <= 6 ? COL.warmHi : COL.cool;
    ctx.fillRect(lx + i * (M.segW + M.segGap), sy, M.segW, M.segH);
  }

  // What the bar cannot say. A ship with no shield left and a ship
  // that has already been lost look identical as an empty bar, and
  // they are not the same thing to the pilot reading it.
  const right = M.x + M.w - M.pad;
  if (held) {
    text(ctx, tr('WAITING'), right, sy - 1, COL.warmHi, FONT, 'right');
  } else if (!mate.alive) {
    text(ctx, tr('DOWN'), right, sy - 1, COL.danger, FONT, 'right');
  } else {
    text(ctx, String(Math.round(mate.shield)), right, sy - 1, COL.hudLine, FONT, 'right');
  }
}

// --- a connection that has gone, rather than gone quiet
//
// The run is held on both machines while one of the two sockets is
// missing. A dropped socket is not a decision — a tab suspended on a
// phone, a train entering a tunnel, a laptop lid — and ending the run
// for both pilots is the wrong answer to a bad network. So it is held,
// and the pilot still here is told what is being waited for and for
// how much longer, because a wait with no stated end is
// indistinguishable from a game that has crashed.
export function drawCoopHold(ctx, coop, secondsLeft) {
  const cx = VIEW_W / 2;
  const mine = coop.phase === 'reconnecting';
  ctx.save();
  ctx.globalAlpha = 0.86;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 112, VIEW_W, 80);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COL.warmHi;
  ctx.fillRect(0, 112, VIEW_W, 1);
  ctx.fillRect(0, 191, VIEW_W, 1);
  ctx.restore();

  text(ctx, mine ? tr('RECONNECTING') : tr('THE RUN IS HELD'), cx, 126, COL.warmHi, FONT_BIG, 'center');
  text(ctx, mine
    ? tr('YOUR CONNECTION DROPPED — GETTING BACK INTO THE GAME')
    : tr('THE OTHER PILOT DROPPED OUT — THEIR SHIP IS WAITING FOR THEM'),
  cx, 156, COL.hudText, FONT, 'center');
  // Counted down rather than up: what the pilot wants to know is how
  // much longer this can go on, not how long it has.
  text(ctx, secondsLeft > 0
    ? tr('GIVING UP IN {n}s', { n: secondsLeft })
    : tr('GIVING UP'), cx, 176, COL.hudLine, FONT, 'center');
}

// --- somebody chose to leave
//
// Which is the thing the hold above exists to be different from. The
// host quitting ends the run for the guest whatever it does, so it
// gets a countdown and a reason; the guest quitting is a notice to a
// host who can carry on flying.
export function drawCoopQuit(ctx, coop) {
  const cx = VIEW_W / 2;
  const hostWent = coop.quitBy === 'host';
  if (!hostWent || coop.side !== 'guest') return;
  ctx.save();
  ctx.globalAlpha = 0.86;
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 112, VIEW_W, 80);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COL.danger;
  ctx.fillRect(0, 112, VIEW_W, 1);
  ctx.fillRect(0, 191, VIEW_W, 1);
  ctx.restore();

  text(ctx, tr('THE GAME IS ENDING'), cx, 126, COL.danger, FONT_BIG, 'center');
  text(ctx, tr('THE FIRST PILOT QUIT — THEY WERE RUNNING THE GAME'),
    cx, 156, COL.hudText, FONT, 'center');
  const n = Math.max(1, Math.ceil(coop.endIn || 0));
  text(ctx, tr('BACK TO THE TITLE IN {n}', { n }), cx, 176, COL.warmHi, FONT, 'center');
}

// --- the co-op screen
//
// Reached with G from the title. Two ways in: host a game and read
// the code out, or type somebody else's in. Deliberately plain —
// there is nothing to configure, and the only thing a pilot needs
// from this screen is five characters, either to say or to hear.

export const COOP_LAYOUT = {
  titleY: 42,
  subY: 68,
  bodyTop: 110,
  pitch: 26,
  codeY: 150,
  footY: SCREEN_H - 34,
};

export function drawCoop(ctx, coop, online) {
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, VIEW_W, SCREEN_H);
  const cx = VIEW_W / 2;
  const L = COOP_LAYOUT;

  text(ctx, tr('CO-OP'), cx, L.titleY, COL.hudBright, FONT_BIG, 'center');
  text(ctx, tr('TWO PILOTS, ONE HULL, ONE SCREEN'), cx, L.subY, COL.cool, FONT, 'center');

  if (!online) {
    text(ctx, tr('THE BACKEND IS UNREACHABLE'), cx, L.bodyTop + 20, COL.warmHi, FONT, 'center');
    text(ctx, tr('CO-OP NEEDS IT TO PAIR THE TWO OF YOU'), cx, L.bodyTop + 42,
      COL.hudLine, FONT, 'center');
    text(ctx, tr('ESC  BACK'), cx, L.footY, COL.hudLine, FONT, 'center');
    return;
  }

  if (coop.phase === 'off' || coop.phase === 'ended') {
    let y = L.bodyTop;
    text(ctx, tr('H   HOST A GAME'), cx, y, COL.hudBright, FONT, 'center');
    y += L.pitch;
    text(ctx, tr('you get a code; read it to the other pilot'), cx, y, COL.hudLine, FONT, 'center');
    y += L.pitch + 8;
    text(ctx, tr('J   JOIN A GAME'), cx, y, COL.hudBright, FONT, 'center');
    y += L.pitch;
    text(ctx, tr('type the code the other pilot gives you'), cx, y, COL.hudLine, FONT, 'center');
    if (coop.error) {
      text(ctx, say(coop.error).toUpperCase(), cx, y + L.pitch + 10, COL.danger, FONT, 'center');
    }
  } else if (coop.phase === 'opening') {
    text(ctx, tr('CONNECTING…'), cx, L.bodyTop + 20, COL.cool, FONT, 'center');
  } else if (coop.phase === 'waiting') {
    text(ctx, coop.side === 'host' ? tr('YOUR CODE') : tr('JOINING'), cx, L.bodyTop, COL.cool, FONT, 'center');
    // The one thing on this screen that matters, at the size of the
    // thing that matters.
    text(ctx, coop.code, cx, L.codeY, COL.warmHi, FONT_BIG, 'center');
    text(ctx, tr('WAITING FOR THE OTHER PILOT'), cx, L.codeY + 46, COL.hudLine, FONT, 'center');
  } else if (coop.phase === 'playing') {
    text(ctx, tr('BOTH PILOTS READY'), cx, L.bodyTop + 10, COL.good || COL.coolHi, FONT, 'center');
    text(ctx, coop.side === 'host' ? tr('YOU ARE FLYING THE FIRST SHIP')
      : tr('YOU ARE FLYING THE SECOND SHIP'), cx, L.bodyTop + 36, COL.cool, FONT, 'center');
    text(ctx, tr('ENTER  LAUNCH'), cx, L.bodyTop + 72, COL.hudBright, FONT, 'center');
  }

  text(ctx, coop.phase === 'off' || coop.phase === 'ended'
    ? tr('ESC  BACK') : tr('ESC  LEAVE'), cx, L.footY, COL.hudLine, FONT, 'center');
}

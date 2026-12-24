// Settings.
//
// Everything here is a player preference rather than a game rule, so it all
// persists and none of it touches a run. The definitions are data so the
// screen that draws them needs no knowledge of what any particular setting
// means — adding one is an entry in this list.

import { DIFFICULTY, LEVELS, SCHEMES, applyScheme } from './config.js';
import { N_, t } from './i18n.js';

const KEY = 'rnr.settings';

// Index 0 is the historical behaviour, so a save written before this
// setting existed reads as FIXED rather than silently reshuffling the
// campaign somebody was learning.
export const LAYOUTS = [N_('FIXED'), N_('SHUFFLED')];
export const TOUCH_MODES = [N_('AUTO'), N_('ON'), N_('OFF')];

// Grouped only for the heading the screen shows; the list is still flat,
// because a group is a label and not a structure.
export const GROUPS = [N_('AUDIO'), N_('GAME'), N_('ACCESSIBILITY'), N_('PICTURE')];

export const DEFS = [
  { id: 'music', group: 'AUDIO', label: N_('MUSIC'), kind: 'bool', def: true,
    help: N_('The score. Off leaves sound effects alone.') },
  { id: 'sfx', group: 'AUDIO', label: N_('SOUND EFFECTS'), kind: 'bool', def: true,
    help: N_('Guns, impacts, explosions, pickups.') },
  { id: 'volume', group: 'AUDIO', label: N_('MASTER VOLUME'), kind: 'range', def: 85, min: 0, max: 100, step: 5,
    help: N_('Overall output level.') },
  { id: 'tune', group: 'AUDIO', label: N_('TUNE'), kind: 'tune', def: 0,
    help: N_('Each hull picks its own unless you override it here.') },
  { id: 'difficulty', group: 'GAME', label: N_('DIFFICULTY'), kind: 'difficulty', def: 1,
    help: N_('Takes effect on the next run. Harder settings score more.') },
  { id: 'startHull', group: 'GAME', label: N_('START HULL'), kind: 'hull', def: 0,
    help: N_('Begin on any hull you have reached. Earlier refits are credited.') },
  { id: 'demo', group: 'GAME', label: N_('ATTRACT DEMO'), kind: 'bool', def: true,
    help: N_('Plays itself after two minutes idle. Any key stops it.') },
  // AUTO is the honest default: a phone gets the buttons, a desktop does
  // not, and nobody has to find a setting to play at all. ON is for a
  // touchscreen laptop, where the browser reports a keyboard and a
  // player may still want to use the glass.
  { id: 'touch', group: 'GAME', label: N_('ON-SCREEN CONTROLS'), kind: 'touch', def: 0,
    help: N_('AUTO shows them on a touchscreen. ON always, OFF never.') },
  // Terrain is generated from a seed per hull, so with this off a hull is
  // the same corridor every time — which is what makes it learnable, and
  // what makes two scores on it comparable. On, each run folds a seed of
  // its own in and the layouts are new, which is the other thing a player
  // might want from the same campaign.
  { id: 'shuffle', group: 'GAME', label: N_('HULL LAYOUTS'), kind: 'layout', def: 0,
    help: N_('FIXED is the same hull every run, and learnable. SHUFFLED redraws every layout per run.') },
  // --- accessibility.
  //
  // Each of these removes a specific barrier rather than making the game
  // easier in general — easier in general is what DIFFICULTY is for. They
  // are off by default because a default that changes how the game looks
  // or plays for everyone is not an accessibility setting, it is a
  // redesign.
  { id: 'autofire', group: 'ACCESSIBILITY', label: N_('AUTO FIRE'), kind: 'bool', def: false,
    help: N_('Guns fire on their own. No key to hold down for a whole run.') },
  { id: 'gameSpeed', group: 'ACCESSIBILITY', label: N_('GAME SPEED'), kind: 'range',
    def: 100, min: 50, max: 100, step: 10,
    help: N_('Slows everything evenly. More thinking time; the clock slows with it.') },
  { id: 'reduceFlash', group: 'ACCESSIBILITY', label: N_('REDUCE FLASHING'), kind: 'bool', def: false,
    help: N_('Damps the full-screen flashes, and stops the score pulsing.') },
  { id: 'contrast', group: 'ACCESSIBILITY', label: N_('HIGH CONTRAST'), kind: 'bool', def: false,
    help: N_('Outlines incoming fire and hazards, and brightens the HUD.') },
  { id: 'aimLine', group: 'ACCESSIBILITY', label: N_('FIRING LINE'), kind: 'bool', def: false,
    help: N_('A faint line along the ship\'s line of fire, so aim needs no guessing.') },
  { id: 'scheme', group: 'PICTURE', label: N_('COLOUR SCHEME'), kind: 'scheme', def: 0,
    help: N_('The instrument palette: the HUD, the menus and the frames. Not the hull.') },
  { id: 'radar', group: 'PICTURE', label: N_('RADAR STRIP'), kind: 'bool', def: true,
    help: N_('The map across the top: guns, loot, minibosses, the boss.') },
  { id: 'bloom', group: 'PICTURE', label: N_('BLOOM'), kind: 'bool', def: true,
    help: N_('Glow around bright things. Off is cheaper on a slow machine.') },
  { id: 'scanlines', group: 'PICTURE', label: N_('CRT SCANLINES'), kind: 'bool', def: true,
    help: N_('The vignette and scanline overlay.') },
  { id: 'shake', group: 'PICTURE', label: N_('SCREEN SHAKE'), kind: 'bool', def: true,
    help: N_('Camera kick on impacts and explosions.') },
  { id: 'foreground', group: 'PICTURE', label: N_('FOREGROUND LAYER'), kind: 'bool', def: true,
    help: N_('Girders and cables passing in front of the ship.') },
  { id: 'damageNumbers', group: 'PICTURE', label: N_('SHOW PICKUP TOASTS'), kind: 'bool', def: true,
    help: N_('The line naming what a pickup just did.') },
];

const state = {};

function load() {
  for (const d of DEFS) state[d.id] = d.def;
  state.lang = '';      // en | sv | '' = as the browser; the flags set it
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.lang === 'string') state.lang = saved.lang;
    for (const d of DEFS) {
      if (saved[d.id] === undefined) continue;
      // Validate rather than trust: a hand-edited or stale entry should not
      // be able to put the game into a state the UI cannot get it out of.
      if (d.kind === 'bool' && typeof saved[d.id] === 'boolean') state[d.id] = saved[d.id];
      if (d.kind === 'range' && Number.isFinite(saved[d.id])) {
        state[d.id] = Math.max(d.min, Math.min(d.max, saved[d.id]));
      }
      if (d.kind === 'tune' && Number.isFinite(saved[d.id])) state[d.id] = saved[d.id];
      if (d.kind === 'difficulty' && Number.isFinite(saved[d.id])) {
        state[d.id] = Math.max(0, Math.min(DIFFICULTY.length - 1, saved[d.id]));
      }
      if (d.kind === 'hull' && Number.isFinite(saved[d.id])) {
        state[d.id] = Math.max(0, Math.min(LEVELS.length - 1, saved[d.id]));
      }
      if (d.kind === 'layout' && Number.isFinite(saved[d.id])) {
        state[d.id] = Math.max(0, Math.min(LAYOUTS.length - 1, saved[d.id]));
      }
      if (d.kind === 'scheme' && Number.isFinite(saved[d.id])) {
        state[d.id] = Math.max(0, Math.min(SCHEMES.length - 1, saved[d.id]));
      }
      if (d.kind === 'touch' && Number.isFinite(saved[d.id])) {
        state[d.id] = Math.max(0, Math.min(TOUCH_MODES.length - 1, saved[d.id]));
      }
    }
  } catch { /* corrupt or unavailable; defaults stand */ }
}
load();
// The palette is part of the saved state, so it has to be in force before
// anything draws — not only when somebody changes it.
applyScheme(state.scheme);

export const get = (id) => state[id];
export const all = () => ({ ...state });

export function set(id, value) {
  const d = DEFS.find((x) => x.id === id);
  if (!d) return;
  state[id] = value;
  if (id === 'scheme') applyScheme(value);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  for (const fn of listeners) fn(id, value);
}

// The language is not a row on the screen, so it is not in DEFS and a
// reset leaves it alone.
export function setLangChoice(code) {
  state.lang = code;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

// Steps a setting by one notch in the given direction.
//
// `ctx` carries the bounds this module cannot know on its own: how many
// tunes there are, and how far through the campaign the pilot has actually
// got. A start hull beyond that is not a setting, it is a cheat.
export function nudge(id, dir, ctx = {}) {
  const tuneCount = ctx.tuneCount || 1;
  const hullMax = ctx.hullMax === undefined ? 0 : ctx.hullMax;
  const d = DEFS.find((x) => x.id === id);
  if (!d) return;
  if (d.kind === 'bool') set(id, !state[id]);
  else if (d.kind === 'range') {
    set(id, Math.max(d.min, Math.min(d.max, state[id] + dir * d.step)));
  } else if (d.kind === 'tune') {
    set(id, ((state[id] + dir) % tuneCount + tuneCount) % tuneCount);
  } else if (d.kind === 'difficulty') {
    set(id, Math.max(0, Math.min(DIFFICULTY.length - 1, state[id] + dir)));
  } else if (d.kind === 'hull') {
    set(id, Math.max(0, Math.min(hullMax, state[id] + dir)));
  } else if (d.kind === 'layout') {
    set(id, Math.max(0, Math.min(LAYOUTS.length - 1, state[id] + dir)));
  } else if (d.kind === 'touch') {
    set(id, ((state[id] + dir) % TOUCH_MODES.length + TOUCH_MODES.length) % TOUCH_MODES.length);
  } else if (d.kind === 'scheme') {
    // Wraps: five schemes behind a left/right pair should not need four
    // presses to get back to the first.
    set(id, ((state[id] + dir) % SCHEMES.length + SCHEMES.length) % SCHEMES.length);
  }
}

export function reset() {
  for (const d of DEFS) state[d.id] = d.def;
  applyScheme(state.scheme);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  for (const fn of listeners) fn(null, null);
}

const listeners = [];
export const onChange = (fn) => listeners.push(fn);

// Renders a setting's current value as the screen should show it.
export function display(d, tuneName) {
  if (d.kind === 'bool') return state[d.id] ? t('ON') : t('OFF');
  if (d.kind === 'range') return String(state[d.id]);
  if (d.kind === 'tune') return tuneName || String(state[d.id]);
  if (d.kind === 'difficulty') return t(DIFFICULTY[state[d.id]].name);
  if (d.kind === 'hull') {
    const i = Math.max(0, Math.min(LEVELS.length - 1, state[d.id] | 0));
    return LEVELS[i].name + '  ' + (i + 1) + '/' + LEVELS.length;
  }
  if (d.kind === 'layout') return t(LAYOUTS[Math.max(0, Math.min(LAYOUTS.length - 1, state[d.id] | 0))]);
  if (d.kind === 'touch') {
    return t(TOUCH_MODES[Math.max(0, Math.min(TOUCH_MODES.length - 1, state[d.id] | 0))]);
  }
  if (d.kind === 'scheme') {
    const i = Math.max(0, Math.min(SCHEMES.length - 1, state[d.id] | 0));
    return `${t(SCHEMES[i].name)}  ${i + 1}/${SCHEMES.length}`;
  }
  return '';
}

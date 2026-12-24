// The upgrade shop, between hulls, paid for in coins.
//
// Two kinds of thing are sold. Upgrades are quantities you can buy
// repeatedly until a cap — another gun level, more shield, more ammo. Mods
// are permanent changes to how the ship behaves, bought once, and they are
// where the interesting decisions are: a run with Scavenger plays
// differently from one with Afterburner, and coins only stretch to so many.

import { PICKUP, ARMORY } from './config.js';
import { saveHangar } from './hangar.js';
import { N_, t } from './i18n.js';

// A mod is one or more tiers. Most are a single fitting; the two that
// change how the whole hull is flown — how far loot reaches and what it is
// worth — go up to three, each dearer than the last. A pilot who commits to
// one of those is choosing it over everything else in the shop, which is
// the only reason a tier list is more interesting than a bigger number.
//
// `from` is the hull index a mod first appears on. Everything being
// available on the first hull made the armourer a wall of twenty-odd rows
// on a pilot with four hundred coins, and the interesting choice — which
// two of these can I afford — was buried under rows that were not really
// offers. They arrive as the campaign does.
//
// `currency` is 'coins' unless it says otherwise. The four systems cost
// GOLD BARS: they are the permanent ones, and a bar is a thing you went
// out of your way for rather than a number that accumulates by playing.
export const MODS = {
  magnet: {
    name: N_('LODESTONE'),
    from: 0,
    tiers: [
      { cost: 900, mul: 2, blurb: N_('Pickups and coins pull toward you from twice as far.') },
      { cost: 1800, mul: 3.2, blurb: N_('Reach again by half. Loot comes to you across a gap.') },
      { cost: 3200, mul: 4.8, blurb: N_('If it is on your screen, it is already yours.') },
    ],
  },
  plating: {
    name: N_('ABLATIVE PLATING'),
    from: 2,
    tiers: [{ cost: 1200, blurb: N_('Hull scrapes cost 40% less shield.') }],
  },
  autoloader: {
    name: N_('AUTOLOADER'),
    from: 3,
    tiers: [{ cost: 1000, blurb: N_('Ordnance reloads 35% faster.') }],
  },
  scavenger: {
    name: N_('SCAVENGER RIG'),
    from: 0,
    tiers: [
      { cost: 1100, mul: 2, blurb: N_('Coins, bars, coffins and treasure are worth double.') },
      { cost: 2200, mul: 2.8, blurb: N_('Everything you pick up is worth 2.8x.') },
      { cost: 3800, mul: 3.6, blurb: N_('A picked-clean hull pays more than the boss on it.') },
    ],
  },
  afterburner: {
    name: N_('AFTERBURNER'),
    from: 1,
    tiers: [{ cost: 1300, blurb: N_('+40 top speed and quicker acceleration.') }],
  },
  reclaimer: {
    name: N_('RECLAIMER'),
    from: 4,
    tiers: [{ cost: 1500, blurb: N_('Keep one gun level when a ship is lost.') }],
  },

  // --- frames and systems. These change what the ship *is* rather than
  // what a number on it says, and every one of them is visible on the hull.
  mount: {
    name: N_('EXTRA MOUNT'),
    from: 5,
    tiers: [
      { cost: 1600, blurb: N_('A third gun rail: one more level of speed and spread.') },
      { cost: 3000, blurb: N_('A fourth rail. The nose is mostly gun now.') },
    ],
  },
  drone: {
    name: N_('DRONE WING'),
    from: 9,
    currency: 'bars',
    tiers: [
      { cost: 10, blurb: N_('An escort drone flies your wing and fires with you.') },
      { cost: 18, blurb: N_('A second drone, on the other wing.') },
    ],
  },
  pointdef: {
    name: N_('POINT DEFENCE'),
    from: 11,
    currency: 'bars',
    tiers: [{ cost: 12, blurb: N_('Shoots down enemy missiles that get close. Automatic.') }],
  },
  regen: {
    name: N_('CELL REGENERATOR'),
    from: 7,
    currency: 'bars',
    tiers: [
      { cost: 8, mul: 2.5, blurb: N_('The shield comes back on its own, slowly.') },
      { cost: 16, mul: 6, blurb: N_('The shield comes back on its own, rather less slowly.') },
    ],
  },
  rear: {
    name: N_('REAR BATTERY'),
    from: 6,
    tiers: [{ cost: 1800, blurb: N_('A gun on the tail. Fires behind you, on its own.') }],
  },
  lance: {
    name: N_('SPINAL LANCE'),
    from: 16,
    currency: 'bars',
    tiers: [
      { cost: 14, blurb: N_('A beam down the centreline that goes through things.') },
      { cost: 26, blurb: N_('A heavier beam, more often.') },
    ],
  },
  siege: {
    name: N_('SIEGE FRAME'),
    from: 13,
    currency: 'bars',
    tiers: [{ cost: 15, blurb: N_('+60 maximum shield and heavier plating. Slower to turn.') }],
  },
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

// How many tiers of a mod are fitted. Stored as a number; `true` from a
// save written before tiers existed reads as one.
export const modLevel = (game, id) => {
  const v = game.mods && game.mods[id];
  return v === true ? 1 : (Number(v) || 0);
};

export const maxLevel = (id) => MODS[id].tiers.length;

// The display name, with its tier when a mod has more than one.
export function modName(id, level) {
  const m = MODS[id];
  if (m.tiers.length === 1) return t(m.name);
  return t(m.name) + ' ' + ROMAN[Math.max(1, level)];
}

// What a mod's numeric effect is at the level fitted, or 1 when unfitted.
function modMul(game, id) {
  const lvl = modLevel(game, id);
  if (!lvl) return 1;
  return MODS[id].tiers[Math.min(lvl, maxLevel(id)) - 1].mul || 1;
}

// Priced so a careful hull funds roughly one good purchase. Upgrades get
// dearer each time so the shop cannot simply be drained into one stat.
export const ITEMS = [
  { id: 'gunspeed', name: N_('GUN SPEED'), base: 420, step: 180,
    blurb: N_('One more level of fire rate.'),
    can: (p) => p.gunSpeed < p.gunCap,
    buy: (p) => { p.gunSpeed++; },
    owned: (p) => p.gunSpeed, max: (p) => p.gunCap },
  { id: 'gunblaze', name: N_('GUN SPREAD'), base: 420, step: 180,
    blurb: N_('One more mirrored pair of barrels.'),
    can: (p) => p.gunBlaze < p.gunCap,
    buy: (p) => { p.gunBlaze++; },
    owned: (p) => p.gunBlaze, max: (p) => p.gunCap },
  { id: 'shield', name: N_('HULL PLATING'), base: 500, step: 200,
    blurb: N_('+25 maximum shield, filled.'),
    // Against the upgrade bonus, not against shieldMax: the refit pushes
    // shieldMax past any absolute ceiling within a few hulls, and this row
    // was unbuyable from the fourth hull on because of it.
    can: (p) => (p.shieldBonus || 0) < PICKUP.shieldBonusMax,
    buy: (p) => {
      const add = Math.min(PICKUP.healthBarBonus,
        PICKUP.shieldBonusMax - (p.shieldBonus || 0));
      p.shieldBonus = (p.shieldBonus || 0) + add;
      p.shieldMax += add;
      p.shield = p.shieldMax;
    },
    owned: (p) => (p.shieldBonus || 0), max: () => PICKUP.shieldBonusMax },
  // Not 'magnet': that is the Lodestone mod's id, and a shop row list that
  // holds two different things under one id hands the wrong one to anything
  // that looks a row up rather than indexing it.
  { id: 'coils', name: N_('TRACTOR COILS'), base: 600, step: 300,
    blurb: N_('Pull loot in from further away.'),
    can: (p) => (p.magnetLevel || 0) < PICKUP.magnetLevels.length - 1,
    buy: (p) => { p.magnetLevel = (p.magnetLevel || 0) + 1; },
    owned: (p) => p.magnetLevel || 0, max: () => PICKUP.magnetLevels.length - 1 },
  { id: 'life', name: N_('SPARE SHIP'), base: 1400, step: 700,
    blurb: N_('One more ship in the hangar.'),
    can: (p) => p.lives < PICKUP.maxLives,
    buy: (p) => { p.lives++; },
    owned: (p) => p.lives, max: () => PICKUP.maxLives },
  { id: 'bomb', name: N_('BOMBS'), base: 180, step: 40,
    blurb: N_('Two more bombs.'),
    can: (p) => p.ammo.bomb < ARMORY.bomb.maxAmmo,
    buy: (p) => { p.ammo.bomb = Math.min(ARMORY.bomb.maxAmmo, p.ammo.bomb + 2); },
    owned: (p) => p.ammo.bomb, max: () => ARMORY.bomb.maxAmmo },
  { id: 'grenade', name: N_('GRENADES'), base: 150, step: 35,
    blurb: N_('Three more grenades.'),
    can: (p) => p.ammo.grenade < ARMORY.grenade.maxAmmo,
    buy: (p) => { p.ammo.grenade = Math.min(ARMORY.grenade.maxAmmo, p.ammo.grenade + 3); },
    owned: (p) => p.ammo.grenade, max: () => ARMORY.grenade.maxAmmo },
  { id: 'mine', name: N_('SPIKE MINES'), base: 200, step: 45,
    blurb: N_('Two more mines. Dropped behind you, for whatever is following.'),
    can: (p) => p.ammo.mine < ARMORY.mine.maxAmmo,
    buy: (p) => { p.ammo.mine = Math.min(ARMORY.mine.maxAmmo, p.ammo.mine + 2); },
    owned: (p) => p.ammo.mine, max: () => ARMORY.mine.maxAmmo },
  { id: 'missile', name: N_('MISSILES'), base: 260, step: 60,
    blurb: N_('Two more homing missiles.'),
    can: (p) => p.ammo.missile < ARMORY.missile.maxAmmo,
    buy: (p) => { p.ammo.missile = Math.min(ARMORY.missile.maxAmmo, p.ammo.missile + 2); },
    owned: (p) => p.ammo.missile, max: () => ARMORY.missile.maxAmmo },
];


// Mods appear as rows too, but each only once and only if unowned.
export function rows(game) {
  const p = game.player;
  const out = ITEMS.map((it) => ({
    kind: 'item', id: it.id, name: t(it.name), blurb: t(it.blurb),
    cost: price(game, it), affordable: false,
    detail: `${it.owned(p)}/${it.max(p)}`,
    available: it.can(p),
  }));
  for (const [id, m] of Object.entries(MODS)) {
    const lvl = modLevel(game, id);
    if (lvl >= m.tiers.length) continue;      // fully fitted
    // Not offered yet. Not greyed out either: a row you cannot buy for a
    // reason the shop will not state is worse than no row.
    if ((game.levelIndex || 0) < (m.from || 0)) continue;
    const tier = m.tiers[lvl];
    out.push({
      kind: 'mod',
      id,
      name: modName(id, lvl + 1),
      blurb: t(tier.blurb),
      cost: tier.cost,
      currency: m.currency || 'coins',
      affordable: false,
      detail: m.tiers.length > 1 ? `${t('MOD')} ${lvl}/${m.tiers.length}` : t('MOD'),
      available: true,
    });
  }
  for (const r of out) {
    r.currency = r.currency || 'coins';
    r.affordable = r.available && purse(game, r.currency) >= r.cost;
  }
  return out;
}

// What the pilot has of a given currency. Gold bars are counted rather
// than valued: a bar is a thing you went out of your way for, which is
// what makes it worth pricing the permanent systems in.
export function purse(game, currency) {
  return currency === 'bars' ? (game.bars || 0) : (game.coins || 0);
}

function spend(game, currency, n) {
  if (currency === 'bars') game.bars = (game.bars || 0) - n;
  else game.coins -= n;
}

export function price(game, it) {
  const bought = (game.bought && game.bought[it.id]) || 0;
  return it.base + bought * it.step;
}

// Returns a short result string for the UI, or null if nothing happened.
export function buy(game, row) {
  const currency = (row && row.currency) || 'coins';
  if (!row || !row.available || purse(game, currency) < row.cost) return null;

  if (row.kind === 'mod') {
    game.mods = game.mods || {};
    const lvl = modLevel(game, row.id);
    if (lvl >= maxLevel(row.id)) return null;
    // Not offered on this hull: the row should not exist, and a stale one
    // handed in from anywhere must not buy anything.
    if ((game.levelIndex || 0) < (MODS[row.id].from || 0)) return null;
    game.mods[row.id] = lvl + 1;
    spend(game, currency, row.cost);
    applyMods(game);
    saveHangar(game);
    return t('FITTED {name}', { name: row.name });
  }

  const it = ITEMS.find((x) => x.id === row.id);
  if (!it || !it.can(game.player)) return null;
  spend(game, currency, row.cost);
  it.buy(game.player);
  game.bought = game.bought || {};
  game.bought[it.id] = (game.bought[it.id] || 0) + 1;
  saveHangar(game);     // the coins are spent whatever happens to the run
  return t('BOUGHT {name}', { name: t(it.name) });
}

// Mods act by setting fields the rest of the game already reads, rather than
// by being checked for by name all over the codebase.
export function applyMods(game) {
  const p = game.player;
  const m = game.mods || {};
  // Coils bought in the shop stack multiplicatively with the Lodestone mod,
  // so a pilot who invests in both barely has to steer for loot at all.
  const coils = PICKUP.magnetLevels[Math.min(p.magnetLevel || 0, PICKUP.magnetLevels.length - 1)];
  p.magnetMul = coils * modMul(game, 'magnet');
  p.scrapeMul = modLevel(game, 'plating') ? 0.6 : 1;
  p.reloadMul = modLevel(game, 'autoloader') ? 0.65 : 1;
  p.coinMul = modMul(game, 'scavenger');
  p.keepGunOnDeath = modLevel(game, 'reclaimer') ? 1 : 0;
  if (m.afterburner && !p._afterburner) {
    p._afterburner = true;
    p.maxVXBonus += 40;
    p.accelMul *= 1.12;
  }

  // --- frames and systems
  //
  // These set fields the rest of the game already reads, the same way the
  // older mods do, rather than being checked for by name wherever they
  // happen to matter.
  // Mounts raise the ceiling the refit has been building toward, so the
  // base is tracked separately — adding the mod's bonus to the live cap
  // would stack it again on every call.
  const mounts = modLevel(game, 'mount');
  p.gunCap = Math.min(PICKUP.gunCapMax, (p.gunCapBase || PICKUP.gunLevels) + mounts);
  p.drones = modLevel(game, 'drone');
  p.pointDefence = modLevel(game, 'pointdef') > 0;
  // A gun on the tail, and a beam down the centreline. Both act by
  // setting a field the player update already reads, like every other
  // mod, rather than being checked for by name where they matter.
  p.rearGun = modLevel(game, 'rear') > 0;
  p.lance = modLevel(game, 'lance');
  p.shieldRegen = modLevel(game, 'regen') ? modMul(game, 'regen') : 0;
  if (modLevel(game, 'siege') && !p._siege) {
    p._siege = true;
    p.shieldMax += 60;
    p.shield = p.shieldMax;
    p.scrapeMul *= 0.75;
    p.accelMul *= 0.88;        // the armour has to cost something
  }
}

// Clears the run's loadout. Mods are not part of it: they are a permanent
// purchase held in the hangar, and wiping them here is what used to make
// them vanish the moment you launched again, never mind closed the tab.
export const resetShop = (game) => {
  game.bought = {};
  applyMods(game);
};

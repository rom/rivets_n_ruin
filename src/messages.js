// Text that is not known until the game runs: what the backend answers, and
// banners put together from two names. The backend speaks English to every
// client, so it is translated here, by its English text. That way two pilots
// in one co-op game can each have their own language.
import { N_, t, lang } from './i18n.js';

// {…} stands for whatever the backend put there.
const TEMPLATES = [
  N_('malformed body: {why}'),
  N_('claimed {a}s of flight but the run has only been open for {b}s'),
  N_('claimed {a}s of flight with only {n} progress reports, expected at least {b}'),
  N_('claimed {n} hulls but only reached {max}'),
  N_('time of {a}s exceeds the six-hour ceiling'),
  N_('level count {n} exceeds the {max} hulls in the campaign'),
  N_('turret count {n} exceeds {max}, the most a full campaign carries'),
  N_('flew {n} hull(s) in {a}s, which cannot be done in under {b}s at full throttle'),
  N_('score {n} exceeds the maximum {max} attainable in {a}s'),
  N_('the two of you were only connected for {a} of a {b} run; a co-op run needs {c} flown together to be posted'),
  N_('could not open a game ({n})'),
  N_('could not join ({n})'),
];

// The ones that never vary. Listed so the test knows them; t() finds them.
export const FIXED = [
  N_('no such run, or it has expired'), N_('this run has already been submitted'),
  N_('this run belongs to another pilot'), N_('signature does not match the submitted figures'),
  N_('could not open a run'), N_('a run must be opened before a score can be submitted'),
  N_('only the pilot hosting a co-op game posts its run'), N_('no such mod'),
  N_('could not mint a token'), N_('no such player'), N_('not found'), N_('conflict'),
  N_('name already taken'), N_('that game already has two pilots'),
  N_('too many games open; try again in a minute'), N_('could not allocate a code'),
  N_('that game has ended'), N_('you are already hosting that game'),
  N_('that co-op game is no longer open, so the run cannot be posted'),
  N_('the second pilot never signed in, so the run cannot be credited to them'),
  N_('sign in to start a co-op game'), N_('sign in to join a co-op game'),
  N_('no such hull'), N_('no game with that code'), N_('missing bearer token'),
  N_('unknown token'), N_('internal error'), N_('slow down'),
  N_('points must not be negative'), N_('time must not be negative'),
  N_('turret count must not be negative'), N_('level count must not be negative'),
  N_('death count must not be negative'), N_('name must be at least 2 characters'),
  N_('name must be at most 16 characters'),
  N_('name must not contain control or formatting characters'),
  N_('this version of the game is too old for this server; reload the page to get the current one'),
  // and the client's own, from net.js and coop.js
  N_('backend timed out'), N_('backend unreachable'), N_('the backend refused it'),
  N_('it may be taken'), N_('refused'), N_('the connection closed'), N_('the connection failed'),
  N_('could not reach the backend'), N_('the other pilot left'),
  N_('the other pilot did not come back'), N_('could not get back into the game'),
  N_('the first pilot quit the game'), N_('the second pilot quit the game'),
];

const patterns = TEMPLATES.map((text) => ({
  text,
  re: new RegExp('^' + text.split(/\{\w+\}/).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'),
  keys: [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]),
}));

/** A message in the player's language, or as it came if it is not known. */
export function say(msg) {
  const text = String(msg ?? '');
  if (lang() === 'en') return text;
  const known = t(text);
  if (known !== text) return known;
  for (const p of patterns) {
    const m = p.re.exec(text);
    if (m) return t(p.text, Object.fromEntries(p.keys.map((k, i) => [k, m[i + 1]])));
  }
  // A deep boss's line is two names with a dash between them.
  return text.split(' — ').map((s) => t(s)).join(' — ');
}

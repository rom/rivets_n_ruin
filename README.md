# Rivets 'n Ruin

A side-scrolling shoot 'em up in the lineage of **Uridium** (skim the surface of a
capital ship, two-way scrolling, momentum-heavy handling) and **Jets'n'Guns**
(mercenary swagger, things exploding at a generous rate).

You fly the dorsal hull of a dreadnought end to end, break whatever is
guarding the far end, and the way out opens. Then the next hull. The hull is
solid; hitting it costs you.

![Rivets 'n Ruin](docs/scene-boss.png)

*GILTHAMMER, the guard at the end of the AURUM hull.*

## Running it

```bash
make run
```

Then open <http://localhost:8000>. One process serves both the game and the
backend API, so there is one thing to run and no CORS to think about.

`make` on its own lists every target. The useful ones:

| Target | Does |
| --- | --- |
| `make run` | Game + backend. `ADDR=0.0.0.0:8000 make run` to expose it |
| `make check` | gofmt, vet, race tests, the JS syntax gate, the client tests and the smoke test |
| `make coverage-gate` | Coverage with the floor enforced, as CI runs it |
| `make test` / `test-race` | Go tests |
| `make test-js` | Client tests |
| `make coverage` | Coverage, both sides |
| `make smoke` | Launch the game and assert it renders and scrolls |
| `make build` / `dist` | Binary / self-contained release tree |
| `make icons` | Regenerate the favicon |

Server flags: `-addr`, `-dir`, `-data`, `-save-interval`, `-rate-limit`,
`-rate-burst`, `-require-runs`, `-harden`, `-allow-root`, `-v`, and for
the operator tool `-admin-addr`, `-admin-anywhere`,
`-admin-password-hash-file`, `-admin-password-file`.

> **A note on `node --check`.** It reports success on a `.js` file containing ES
> module syntax even when the file is genuinely unparseable — it only diagnoses
> correctly when the extension is `.mjs`. Every client module here is ESM in a
> `.js` file, so checking them directly is a gate that cannot fail. `make
> js-check` copies to `.mjs` first. If you add your own check, do the same.

The game has no build step and no client dependencies — plain ES modules and
canvas. The server is Go stdlib only. **The game is fully playable with the
backend down**; you lose the leaderboard, not the game.

## Controls

| Key | Action |
| --- | --- |
| `←` `→` / `A` `D` | Horizontal thrust. Thrusting against your heading brakes, then flips the ship |
| `↑` `↓` / `W` `S` | Vertical thrust |
| `Z` / `Space` / `J` | Fire |
| `Enter` | Launch / restart |
| `P` / `Esc` | Pause |
| `M` | Mute / unmute |
| `T` / `]` | Next tune |
| `G` | Co-op: host a game or join one, from the title |
| `O` | Settings |
| `H` / `/` | Help pages — in flight too, which pauses the run |
| `B` | Cycle the leaderboard: top pilots / high scores / co-op |
| `V` / `Right Shift` | Hyperspace jump: a short hop, ten second cooldown |
| `X` / `Shift` | Fire selected ordnance |
| `C` / `1`–`3` | Cycle / select ordnance |
| `E` | Armourer (between hulls) |
| `N` | Rename your pilot (title screen) |
| `Q` | Quit the run (asks first; `Y` confirms, `N` cancels) |
| `R` | Restart mid-run; reset settings to defaults on the settings screen |
| `K` | Clear the hangar — settings screen only, and it asks twice |
| `F` | Start over: everything earned, and the pilot with it — likewise |

## Screenshots

| | |
| --- | --- |
| ![Installations](docs/installations.png) | ![Hazard fields](docs/hazards.png) |
| An air-defence post, with its searchlights holding the ship | All four hazard fields: flare, vortex, ice cloud, arc |
| ![Hyperspace jump](docs/jump.png) | ![On-screen controls](docs/touch.png) |
| The jump, mid-streak: out of a corner, or out of a volley | Flying it on glass, with the pad and the guns under two thumbs |
| ![Title](docs/scene-title.png) | ![Help](docs/help-1.png) |
| The title: a backdrop, a hull to pick, and four ways out | Help, on three pages — `H` from anywhere that is not flight |
| ![Refit](docs/scene-refit.png) | ![Settings](docs/settings.png) |
| The refit between hulls, with the next one drawn to scale | Settings, including which hull a run starts on |
| ![Armory](docs/armory.png) | ![Attackers](docs/attackers.png) |
| A bomb, a grenade and a missile in the air at once | The attacker roster |
| ![Minibosses](docs/minibosses.png) | ![Boss](docs/scene-boss.png) |
| The miniboss roster | GILTHAMMER, in the arena at the end of AURUM |
| ![Radar](docs/radar.png) | ![Treasure](docs/treasure.png) |
| The radar: guns, loot, minibosses, the arena | Coins, a bar, a coffin and the four treasures |
| ![Overview](docs/overview.png) | ![Shop](docs/shop.png) |
| The hull bonus, the refit and the mods fitted | The armourer between hulls |
| ![Laser gate](docs/laser.png) | ![Deflector shields](docs/shields.png) |
| A laser gate: shoot the emitter or go no further | Deflectors, from whole to nearly gone |
| ![Mark I](docs/ship-1.png) | ![Mark VIII](docs/ship-8.png) |
| The ship as issued | The same ship eight hulls and several mods later — it keeps growing for another seventeen |

## The hulls

Twenty-five of them, each a different place rather than the same place
rearranged. Length, obstacle density, turret toughness and which attackers
appear are all per-hull; so is the palette, which cycles eight themes.

The first eight are shown in full below; past that, every fourth.

| | |
| --- | --- |
| ![ARGENTUM](docs/hull-01-argentum.png) | ![OSMIUM](docs/hull-02-osmium.png) |
| **1 · ARGENTUM** — silver class, patrol hull. 12,000px, steel | **2 · OSMIUM** — densest alloy afloat, line hull. 14,500px, abyssal |
| ![TANTALUM](docs/hull-03-tantalum.png) | ![CUPRUM](docs/hull-04-cuprum.png) |
| **3 · TANTALUM** — corrosion proof, flagship hull. 17,000px, cryolite | **4 · CUPRUM** — oxidised, salvage hulk. 18,500px, verdigris |
| ![PYRITE](docs/hull-05-pyrite.png) | ![WOLFRAM](docs/hull-06-wolfram.png) |
| **5 · PYRITE** — running hot, foundry hull. 20,000px, pyrite | **6 · WOLFRAM** — light swallowing, siege hull. 21,500px, obsidian |
| ![FERRUM](docs/hull-07-ferrum.png) | ![AURUM](docs/hull-08-aurum.png) |
| **7 · FERRUM** — eaten through, derelict hull. 23,000px, rust | **8 · AURUM** — the prize, admiralty hull. 25,000px, aurum |
| ![NICCOLUM](docs/hull-12-niccolum.png) | ![TITANIUM](docs/hull-16-titanium.png) |
| **12 · NICCOLUM** — devil's copper, survey hull. 28,800px | **16 · TITANIUM** — unbowed, assault hull. 32,600px |
| ![PALLADIUM](docs/hull-20-palladium.png) | ![ADAMAS](docs/hull-24-adamas.png) |
| **20 · PALLADIUM** — the ward, guardian hull. 36,400px | **24 · ADAMAS** — unconquerable, siege carrier. 40,200px |

Every image above is generated by `make gallery`, which drives the real game
in a browser and screenshots it. Drawing them by hand would mean the
documentation drifts from the code the first time a palette changes.

## The run

Twenty-five hulls, flown back to back. Each one is longer, denser and
better defended than the last, and each is named for a metal — Uridium's
stage-naming ritual.

The first eight are hand-authored: they are the tutorial, and each one
introduces something. Past that the job is a curve rather than a sequence
of ideas, so the rest are generated from one — every column only goes one
way, and nothing can be left out of a hull by accident. The names are
still written down, because a hull called LEVEL 19 is not a place.

| Hull | Length | Turret HP | Interceptors | Tune |
| --- | --- | --- | --- | --- |
| **ARGENTUM** — patrol hull | 12,000px | 6 | 172px/s, every 1.5s | DROSS |
| **OSMIUM** — line hull | 14,500px | 8 | 196px/s, every 1.2s | QUENCH |
| **TANTALUM** — flagship hull | 17,000px | 9 | 220px/s, every 0.98s | GANTRY |
| **CUPRUM** — salvage hulk | 18,500px | 11 | 236px/s, every 0.9s | OVERDRIVE |
| **PYRITE** — foundry hull | 20,000px | 13 | 252px/s, every 0.82s | CORSAIR |
| **WOLFRAM** — siege hull | 21,500px | 15 | 266px/s, every 0.75s | VACUUM |
| **FERRUM** — derelict hull | 23,000px | 16 | 280px/s, every 0.7s | BLACKSTAR |
| **AURUM** — admiralty hull | 25,000px | 18 | 294px/s, every 0.64s | HAMMERFALL |
| **PLUMBUM** — ballast hull | 25,950px | 20 | 300px/s, every 0.622s | DROSS |
| **STANNUM** — tender hull | 26,900px | 22 | 306px/s, every 0.604s | QUENCH |
| **ZINCUM** — anode hull | 27,850px | 24 | 312px/s, every 0.586s | OVERDRIVE |
| **NICCOLUM** — survey hull | 28,800px | 26 | 318px/s, every 0.568s | VACUUM |
| **COBALTUM** — picket hull | 29,750px | 28 | 324px/s, every 0.55s | GANTRY |
| **CHROMIUM** — parade hull | 30,700px | 30 | 330px/s, every 0.532s | CORSAIR |
| **VANADIUM** — armour hull | 31,650px | 32 | 336px/s, every 0.514s | BLACKSTAR |
| **TITANIUM** — assault hull | 32,600px | 34 | 342px/s, every 0.496s | HAMMERFALL |
| **IRIDIUM** — relic hull | 33,550px | 36 | 348px/s, every 0.478s | DROSS |
| **PLATINUM** — treasury hull | 34,500px | 38 | 354px/s, every 0.46s | QUENCH |
| **RHODIUM** — courier hull | 35,450px | 40 | 360px/s, every 0.442s | OVERDRIVE |
| **PALLADIUM** — guardian hull | 36,400px | 42 | 366px/s, every 0.424s | VACUUM |
| **OSMIRIDIUM** — anvil hull | 37,350px | 44 | 372px/s, every 0.406s | GANTRY |
| **THORIUM** — reactor hull | 38,300px | 46 | 378px/s, every 0.388s | CORSAIR |
| **URANIUM** — warhead hull | 39,250px | 48 | 384px/s, every 0.37s | BLACKSTAR |
| **ADAMAS** — siege carrier | 40,200px | 50 | 390px/s, every 0.352s | HAMMERFALL |
| **ORICHALCUM** — flagship of the line | 41,150px | 52 | 396px/s, every 0.34s | DROSS |

One hull, one direction: fly to the far end, **kill what is guarding it**,
and the way out opens. The ship then flies itself through — controls locked,
accelerating, off the right-hand edge — and the next hull is waiting.

It used to send you back down the same hull the other way. That doubled
every run without adding anything to it: the guns were already broken and
the loot already collected, so the return leg was a commute. What is left is
the part that was always the game.

Dying out of ships ends the run wherever you are.

The tune table above is per hull; each one also has its own theme, attacker
roster, tower roster and laser gates.

## Your ship

![Mark I](docs/ship-1.png)
![Mark VIII](docs/ship-8.png)
![Mark XXV](docs/ship-25.png)

It used to be one sprite for the whole campaign. Twenty-five refits, eleven
mods, three kinds of ordnance and two gun lines all happened entirely in the
numbers: the thing on screen at the end of AURUM was the thing that
launched off ARGENTUM. The one object you look at for the entire run never
changed.

Everything is now read off the ship's actual state, every frame:

| What changed | What you see |
| --- | --- |
| **A hull cleared** | The next **MARK**: a longer airframe, a wider wing, another engine bell, more structure — and gilding on the last two |
| **GUNSPEED** | One more barrel on the nose, per level |
| **GUNBLAZE** | One more angled pod pair, per level |
| **Bombs** | A rack under the belly with ordnance on it |
| **Grenades** | Canisters on the shoulder rail |
| **Missiles** | A missile rail, loaded |
| **LODESTONE** | A coil stack on the spine — one ring per tier, with a field haze |
| **ABLATIVE PLATING** | The armour slabs on the flanks go from dark to bright |
| **AUTOLOADER** | A feed drum on the spine, turning |
| **SCAVENGER RIG** | A collector scoop under the nose, wider per tier |
| **AFTERBURNER** | Larger bells and a gold plume instead of a blue one |
| **RECLAIMER** | A salvage claw folded under the belly |

| | | | |
| --- | --- | --- | --- |
| ![I](docs/ship-1.png) | ![II](docs/ship-2.png) | ![III](docs/ship-3.png) | ![IV](docs/ship-4.png) |
| **MARK I** — as issued | **MARK II** — wings | **MARK III** — twin engines, bombs | **MARK IV** — coils, grenades |
| ![V](docs/ship-5.png) | ![VI](docs/ship-6.png) | ![VII](docs/ship-7.png) | ![VIII](docs/ship-8.png) |
| **MARK V** — three engines, plating | **MARK VI** — autoloader | **MARK VII** — afterburner, scoop | **MARK VIII** — gilded, everything fitted |

Those eight cover the hand-authored hulls. Seventeen more marks follow them
and keep growing — a longer nose, a wider wing, up to six engine bells and a
third tier of gilding:

| | |
| --- | --- |
| ![Mark XXV](docs/ship-25.png) | |
| **MARK XXV** — the last airframe, with every mod the armourer sells | |

The drawn ship stays honest about the box it collides with: `SHIP.hitW` is
19 by `hitH` 9, and the airframe grows from Mark I's 26×14 through Mark
VIII's 33×18 to Mark XXV's 38×21 — visibly a bigger machine at every stage,
without the sprite ever claiming space the hitbox does not occupy. Wings and fins reach past that, which is what wings do, and
they are not what you collide with either.

The airframe is named on the overview between hulls, so the change is
announced rather than left to be noticed.

## Gun towers

Introduced hull by hull. Each is a different problem rather than a
tougher version of the same one.

| Tower | From | Behaviour |
| --- | --- | --- |
| **GUN** | ARGENTUM | Aimed three-round burst with lead prediction |
| **POPGUN** | OSMIUM | The same gun, small and quick. A speed bump |
| **FLAK** | TANTALUM | A wide fan — cannot be beaten by sitting off its line |
| **POST** | TANTALUM | An observation post. Unarmed; the interceptors keep coming while it stands |
| **LANCE** | CUPRUM | Charges visibly, then one very fast shot. Respect the tell |
| **ROCKET** | CUPRUM | Launches homing missiles. The only one that follows you |
| **RADAR** | CUPRUM | A spinning dish. Everything near it sees you sooner and swings faster |
| **MORTAR** | PYRITE | Lobs heavy shells on an arc that ignores your altitude |
| **BASTION** | PYRITE | The same gun at three times the weight. Slow to come round; punishing if you loiter |
| **ARRAY** | WOLFRAM | A sweeping phased array. A radar with half the hull inside it |
| **WARDEN** | WOLFRAM | Shields its neighbours. Changes the order you must kill in |
| **SILO** | FERRUM | Long-range missiles, opened from the far side of the screen |

### Three weights of the same gun

POPGUN, GUN and BASTION ask the same question — do not be in front of
me — at 0.45×, 1× and 3.2× the hit points. Size is the message: one
reads as something to drive past and one as something to plan around,
before either has fired. `r` in the spec drives the art and the
mounting and nothing else, so a size is not a different tower
pretending to be one.

### The ones that do not shoot

Every tower above answers the same question: how do I avoid being in
front of it. These ask a different one — whether it is worth spending
time on something that is not shooting at you.

A **RADAR** or an **ARRAY** paints its neighbours: while it stands,
every tower inside its reach wakes earlier and comes round faster, and
shows a ring in the dish's colour so the effect is visible rather than
inferred. Same shape of rule as the warden's aura, and for the same
reason — it changes the order you kill things in. A **POST** keeps the
interceptor stream thick. Cheap to kill and easy to ignore, which is
the trap.

### Spaceports

A place rather than a pattern. A flat apron with the port's traffic
control at one end, fuel standing in the middle and whatever was parked
when the shooting started.

| | |
| --- | --- |
| **CONTROL** | Directs: paints the apron and calls interceptors |
| **FUEL** | Does nothing until hit, and then a great deal |
| **LANDER** | Parked, unarmed, worth more than it looks |

The tanks are placed close enough that one going up reaches the next,
so a port can be taken apart with a single shot in the right place — or
taken apart around you, if you came in close to shoot the lander. The
chain goes through the same blast queue as a grenade, which is what
makes it work: the blast kills the next tank, which queues its own. It
is queued rather than recursive, because a tank igniting a tank that
ignites the first one back is a stack overflow dressed as a feature.

A hull's roster is `LEVELS[].towers`. While a warden lives, nearby towers
take no damage and visibly shimmer — so the question stops being "what is
shooting me" and becomes "what do I have to kill first".

### The rocket, and the only enemy ordnance you can shoot

Every other tower is beaten by not being on its line. A rocket launches wide
and turns in afterwards at 1.45 rad/s, which is slow enough to out-turn and
fast enough that standing still does not work.

So it needs an answer, and it has one: **a missile in flight can be
destroyed**. It is the only enemy ordnance the cannon can touch — two hits,
worth 60 points, and the explosion is its own reward. Ordinary bullets stay
untouchable, because a game where you can shoot down every bullet is a
different game.

Homing is implemented as a turn rate on the shot itself (`seek` in
`src/projectiles.js`), applied to the velocity's *direction* only: a missile
that accelerated while turning would be unavoidable, and a test asserts its
speed never changes.

## Hazard fields

![All four hazard fields](docs/hazards.png)

Areas rather than objects. Nothing in one is solid and nothing in one can
be shot: you fly around it, or you fly through and pay for every second
you are inside. That makes them the only threat on a hull that is purely a
question about your line — there is no version where killing it is an
option.

| Field | From | Costs |
| --- | --- | --- |
| **FLARE FIELD** | TANTALUM | 26 shield a second. Tongues of flame climbing off the plating |
| **VORTEX** | CUPRUM | 20 a second. Turning cells that drag at the hull |
| **ICE CLOUD** | WOLFRAM | 16 a second, the cheapest, and the hardest to see the far side of |
| **ARC FIELD** | FERRUM | 30 a second, the dearest. Arcs snapping between posts on the girder |

They differ in motion as much as in colour, because the decision a field
asks for is made from a distance: fire climbs, a vortex turns, ice drifts
and settles, an arc field snaps.

Charged by the second rather than on entry, so clipping a corner is cheap
and cutting the long way through is not. The ship's box counts, not its
centre — a wingtip in a flare field is still in it.

Because a field is not solid, the clearance sweep never sees one, which
means the generator has to keep the corridor honest by itself: a field
takes at most about half the corridor and always leaves a clear band
beside it. A field that spanned the hull would be a wall that cannot be
broken, and a test holds every hull's fields to that.

## Installations

| | |
| --- | --- |
| ![An air-defence post](docs/installations.png) | ![A base](docs/base.png) |
| An air-defence post: three lights, and the gun that uses what they find. A beam is drawn only while it is holding something | A base: barracks, store sheds, a gun on the corner, and the cisterns at the back that take the rest of it with them |

Things built on the hull rather than bolted to it. Each one is an apron
off a girder with its works standing on it, so the corridor beside it
stays open: somewhere to go into, not a wall across the hull.

| Installation | What is in it |
| --- | --- |
| **Base** | Barracks, store sheds, a gun on the corner, and bulk cisterns at the back |
| **Power plant** | A reactor, a cistern, and a run of pylons carrying the line away |
| **Fuel station** | Pumps between cisterns, overseen by a watchtower. Almost all of it goes up |
| **Air-defence post** | Searchlights, a watchtower, and the gun that uses what they find |

Most of the parts do something beyond having hit points, because an inert
tower that only stands there is scenery with a score attached:

| Part | |
| --- | --- |
| **BARRACKS** | The crews live here, so while it stands the interceptors keep coming |
| **DEPOT** | Munitions: a small blast, so a base comes apart in stages |
| **CISTERN** | Bulk storage, and a big enough blast to take the next one with it |
| **PUMP** | Small, volatile, and standing next to things that are more so |
| **REACTOR** | While it stands, every gun on the plant wakes earlier and tracks faster |
| **PYLON** | Carries the line, and the power: guns near a standing pylon wake earlier |
| **WATCHTOWER** | A post with a longer reach. Leave it and the stream never thins |
| **SEARCHLIGHT** | Sweeps. Anything it catches is lit for every gun in reach |

A searchlight is the clearest case of the idea. It has no gun at all —
the whole of its threat is what it does for the guns around it, so
breaking the lights before anything else is a real decision rather than a
detour. The beam swings between the ends of an arc rather than spinning,
because a light that went all the way round would spend half its time
pointed into the hull it is bolted to.

## Laser gates

![A laser gate](docs/laser.png)

A wall of light across the hull, lit by an emitter clamped to the girder
above or below it. It is the one obstacle in the game that cannot be dodged:
the ship is *stopped* by it, not merely hurt, so leaning on the throttle
gets you nothing but a drained shield.

The emitter is the way through, and the only way. Fly to its height, break
it, and the beam dies with it. Shots pass through the beam on purpose —
the emitter sits at one end of the very wall that guards it, so a beam that
stopped bullets would be a wall with no door.

That makes a gate a different kind of cost from everything else on the hull.
Every other threat is paid for in reflexes; this one is paid for in the
seconds you spend lined up on a fixed point with the rest of the hull still
shooting at you. They start on TANTALUM and there are four on AURUM, placed
deterministically from the hull's own seed and nudged clear of any block, so
no hull can generate an emitter you cannot reach. A test walks every hull
and checks exactly that.

## Attackers

Interceptors teach dodging and turrets teach prioritising.
Eighteen more types arrive hull by hull, each asking a different question:

![The attacker roster](docs/attackers.png)

Each one is a vessel rather than the shape its behaviour is written in. The
roster used to be a circle with spokes, a triangle and a ring with four
dots on it — a diagram of an enemy rather than an enemy, and at 2x and up
there is room for a great deal more than a diagram. They share a
vocabulary so a hull reads as one fleet: a dark hull, one lit upper
surface, panel lines and rivets, a canopy or a sensor eye so you can see
which way it is looking, engine bells with a plume on their own clock, and
one accent colour per kind carried on the trim and the running lights.

### Weight

The first twelve are all roughly ship-sized, so the roster read as one
fleet with twelve jobs. Four more are the ends of a scale — a **Gnat**
is six pixels across and a **Monitor** is twenty-five.

Size is not a difficulty knob with art attached: a thing twice as big
is twice as easy to hit, so weight has to buy something. A gnat is
almost free to kill and arrives in threes, so it costs you a line
rather than hit points. A monitor is slow enough that going round it
is always available and always costs you ground, and it fires from two
mounts at opposite ends so there is no quiet side to go round on.

Proportion carries it as much as scale does: a gnat is a nose and an
engine with nothing between them, and a monitor is mostly between
them.

| Attacker | From | Behaviour |
| --- | --- | --- |
| **Mine** | OSMIUM | Creeps toward you and detonates. Cheap to kill, expensive to ignore |
| **Lancer** | TANTALUM | Telegraphs with a lengthening aim line, then charges flat out |
| **Weaver** | TANTALUM | Fast and erratic. Nothing to out-think, everything to out-aim |
| **Gnat** | TANTALUM | One hit point, no gun, and it arrives in threes. A wall to pick a side of |
| **Orbiter** | CUPRUM | Parks, circles, sprays radially. Forces you to close or leave |
| **Dart** | CUPRUM | Lines up, runs flat out emptying its gun, and never turns round |
| **Warder** | PYRITE | Frontal plate: head-on shots bounce. Must be flanked, or blasted |
| **Splitter** | PYRITE | Breaks into two halves that keep coming. Killing it early is cheaper |
| **Barge** | PYRITE | Slow and heavy, opening with a wide fan. Do not be in it |
| **Leech** | WOLFRAM | Clamps onto the hull and drains the shield until you shoot it off |
| **Bomber** | FERRUM | Seeds mines along its path, so ignoring it costs you the lane |
| **Mirror** | WOLFRAM | Sends most of what you shoot at it straight back. Stop shooting and go round |
| **Chainer** | FERRUM | Spawns as a linked pair with a live tether between them. Go round, or break a link |
| **Monitor** | FERRUM | The heaviest thing short of a miniboss. Two mounts, so no side is quiet |
| **Carrier** | AURUM | Launches weavers. Spend the time on the source, or keep swatting what it sends |
| **Netter** | CUPRUM | Throws a net. Barely scratches you, and takes the next few seconds of being able to dodge |
| **Grapnel** | WOLFRAM | Hooks you and hauls. Drags you off your line and backs away while it does. Kill it to drop the line |
| **Scorcher** | FERRUM | A short cone of flame. Being caught in it leaves the hull burning after the scorcher is dead |

Which hull fields which is `LEVELS[].foes` in `src/config.js`. ARGENTUM
fields none of them — the first hull is turrets and interceptors only.

The last three in the table take something other than shield, which on a
hull full of walls is worse. A **netter** costs you the ability to get out
of the way; a **grapnel** costs you your line and keeps pulling until you
kill it; a **scorcher** sets the hull alight and the fire outlasts the
thing that lit it. All three are drawn on the ship while they hold — a net
clinging to the hull, a line back to whatever is towing you, flame licking
off the plating — because a loss of control the player cannot see reads as
the game stuttering. A second hit refreshes rather than stacks: two
netters holding a ship still for ever is not a mechanic.

The mirror, the carrier and the chainer are deliberately not more of the same. A mirror makes
shooting the wrong move, which is the one thing a shoot 'em up never asks
of you — it sends about three quarters of what you fire at it back down
the line it came from, and the answer is to stop and flank. A chainer is
not a ship at all but a pair and the wire between them: flying through
the wire hurts, and killing either end drops it. A carrier poses the
oldest question in the genre honestly — the source or the swarm — and
caps its own brood so leaving it alone fills the screen rather than the
pool.

A leech is the only attacker that does not simply have to be avoided: once
it is on, it is on, and it costs 11 shield a second until something takes
it off — for up to four and a half seconds, after which it has had its
fill and lets go. Two things about that were wrong and are now fixed:

- **It drained at five times its stated rate.** An attached leech sits at
  the ship's own position, which also tripped the generic ram check: 18
  damage every 0.35 seconds, and the brief invulnerability that ram grants
  then suppressed the drain it is actually specified to do. It is excluded
  from ramming now, because it has its own damage model.
- **It survived the hull it was on.** A leech attached when a ship was lost
  was still attached to the replacement, so one bad grab drained every
  remaining ship in turn and ended the run with nothing the player could do.
  Anything clamped to a hull is destroyed with it, and a leech can no longer
  grab a ship that is still in its respawn grace — a grab during those two
  seconds would have started draining the instant they ran out, which from
  the front of the screen is indistinguishable from a respawn that does not
  work.

### Deflector shields

![Shielded attackers](docs/shields.png)

From CUPRUM onward, some attackers arrive inside a deflector: a faceted
bubble that has to be shot through before the thing inside it can be hurt
at all. Unlike a warder's frontal plate there is no angle to flank it from
— only damage to put through it.

It is drawn, and it reports its own state: cyan while it is whole, yellow
as it wears, orange at the last of it, with an arc above showing what is
left. An attacker that ate shots for no visible reason would read as a bug
rather than as a thing to shoot harder.

Overkill carries through to the hull, so a heavy shot is not wasted on the
last point of a shield — but the bubble has to be gone before the attacker
can die. The odds start at 22% on CUPRUM and climb to 54% on AURUM, and
only the five kinds in `SHIELD.kinds` can carry one.

### Squadrons

They do not arrive one at a time. They used to — one uniform pull from the
hull's roster every few seconds — and on a deep hull that is fifteen kinds
all equally likely at every moment, which averages out. Nothing ever
*arrived*; it just kept coming, and fifteen kinds shuffled that finely read
as one kind.

A squadron is a composition with a shape. Three gnats in a vee. A barge
with two darts screening it. A monitor on its own, because that is what a
monitor is. Twenty-three of them in `SQUADS`, plus a singleton for every
roster kind so no attacker stops being its own answer to something — except
the two that are only half an attacker alone: a chainer has no tether
without its mate, and one gnat is one hit point and no gun.

| Formation | Shape |
| --- | --- |
| **vee** | arrowhead, widening toward the back |
| **column** | nose to tail: a stream rather than a wall |
| **line** | abreast — a wall to pick a side of |
| **echelon** | a diagonal that crosses your lane whatever altitude you hold |
| **screen** | the leader out front, everything else tucked in behind it |

The pressure is deliberately unchanged. The gap after a squadron is its
weight over the hull's rate — weight being what it is worth to kill, the
one currency the roster already agrees on — so a swarm comes round again
quickly and a monitor buys itself a long quiet. The rate is **per hull**
and set to exactly what the old cadence delivered there. One global rate
cannot work: the old threat rate climbed with roster depth, from 47 points
a second on TANTALUM to 97 on FERRUM, and pacing against a single number
flattens that by design — the best fit across all twenty-five hulls still
left the deep ones 40% quieter than they had been. Per hull, every one
lands within 0.4%, and a test holds it there.

### Help, mid-run

`H` opens the help pages from anywhere, in flight included — which is
where a player is most likely to want to be reminded of a key, and is
exactly where the game used to refuse. Opening it stops the run: a pilot
reading the controls is not flying one, and a page of text over a hull
that is still scrolling is how you come back to a dead ship. A run that
was already paused is still paused when the page closes.

In co-op it does not stop: the host halting would freeze the guest's
whole world, and the guest cannot halt the host at all. There the page
goes over a game that is still going, at reduced opacity so the hull
shows through, with this player's hands taken off the controls so the
ship coasts and a page turn does not also kick it sideways. The footer
says which of the two is happening.

![The help pages over a co-op run](docs/help-coop.png)

*The hull, the other ship and the boss gate are all still moving behind
that page. In single player the same key says `THE RUN IS PAUSED`.*

## Co-op

Two pilots, one hull, one screen — on two machines. `G` from the title
screen: one of you hosts and reads out a five-character code, the other
types it in.

| | |
| --- | --- |
| ![The host's screen](docs/coop-host.png) | ![The guest's screen](docs/coop-guest.png) |
| What the host sees | The same moment on the other machine. The chevron is always over the *other* pilot, because the ship you need to find at a glance is the one you are not steering |

**The host simulates, the guest predicts.** One side runs the whole
game — both ships, every attacker, every shot — and says what happened;
the other sends its buttons and draws what it is told. The alternative
is lockstep, both sides simulating and agreeing, and lockstep
desynchronises the first time two machines disagree about a float,
which in a game with this much physics is immediately.

The guest does fly its own ship locally, because a ship that answers
the stick a round trip later is not flyable. It is corrected toward the
host's position on every snapshot: eased when the two are close,
snapped when they are not, because past a threshold the local guess was
wrong about something structural — a wall, a death — and easing there
flies the ship through whatever it got wrong.

**The hull never crosses the wire.** It is generated from a seed, the
seed is in the room, and both machines build the identical 12,000
pixels from it. Nor do particles: two machines disagreeing about where
a spark went is not a disagreement about the game. What does cross is
everything the two players can affect — both ships, the camera, the
attackers, the interceptors, the shots, the loot, the score — twenty
times a second, binary, about 1.4KB in a busy frame.

**The camera belongs to both of you.** It sits at the midpoint of the
pair, clamped so neither pilot can be pushed off the edge by the other
flying away, and a ship that reaches the edge stops rather than being
dragged. Without that clamp the faster pilot takes the screen and the
slower one is scrolled into a wall, which is the oldest complaint about
shared-screen co-op there is.

**A co-op run goes on its own board.** Two pilots and one score is not
a thing the solo board can represent — ranked against a soloist, a pair
wins for having twice the guns; folded onto one pilot's card, the other
pilot vanishes from a run they flew half of. So co-op runs are recorded
in full, in their own table, and ranked on their own top ten. `B`
cycles the three boards: top pilots, best runs, co-op. Neither pilot's
solo card moves.

**The host posts it, and cannot name its partner.** The host is the side
that simulated the run, so its figures are the ones the game produced;
the guest's score arrived by snapshot, so a second submission could only
be a duplicate row or a disagreement for the server to arbitrate. The
guest's end screen says so rather than sitting on `SENDING RUN...`.

The partner is not in the request at all. Joining a co-op game is now an
authenticated `POST` — a browser cannot put a bearer token on a
WebSocket, and a token in a query string lands in access logs — so the
server already knows who the second pilot is, and takes it from the
room. A host can post the run it played and nothing else.

**And the server counts how long the two were actually connected.** A
guest who drops out on the first hull did not fly the run the board
would say they did, so a co-op run needs half its flight time flown
together to be posted, with a floor under it so that a pair who died
early are not refused over a second of socket setup. The number is
stored on the row, and the operator tool shows it as a percentage.

None of this makes a score provable — see the note at the top of
`internal/api/runs.go`, which applies here unchanged. It makes the easy
routes cost something.

Transport is a WebSocket, written to RFC 6455 in `internal/ws` because
the backend is standard library on purpose — see the note there for
what it does and deliberately does not do. The server is a relay and a
registry: it pairs two people by code and passes bytes between them,
and has no opinion about what is in those bytes.

## Minibosses

The gap between an attacker you kill in two shots and a boss that gates the
hull is a wide one, and a long hull with nothing in between gets flat. A
miniboss arrives partway along, announces itself, carries its own health bar
and takes real attention — but it does **not** wall you in. You can outrun
one. The reward for stopping is the loot; the cost is everything else that
keeps spawning while you do.

![The miniboss roster](docs/minibosses.png)

| Miniboss | From | Behaviour |
| --- | --- | --- |
| **ORE HAULER** | ARGENTUM | Slow and fat, and it sheds coins as it comes apart — so hurting it pays before it dies |
| **ARC CUTTER** | TANTALUM | Keeps pace with you and fires tight aimed spreads. No safe range |
| **BULWARK** | PYRITE | Radial walls and a lot of health. Expensive to stop for |
| **HARRIER PACK** | FERRUM | Fast, and calls escorts while it runs rings around you |

They are drawn from the attackers' own vocabulary rather than in a style of
their own — a dark hull with one lit upper surface, panel lines and rivets
so there is a scale to read them against, engine bells on their own clock,
and a canopy or an eye so you can tell which way one is looking. A miniboss
should be the same navy at four times the size, so `src/miniart.js` imports
those parts from `src/foeart.js` instead of defining a second rivet.

They were drawn inline out of bare polygons and quadratic curves, which is
what made them read as diagrams of ships rather than ships: a slab with a
notch is a *shape*. What they have now is interior structure, because they
are big enough to show it. The hauler is a pirate ore freighter with four
open hoppers that visibly empty as it comes apart, a bridge tower with lit
windows and colours off the stern. The cutter is an alien ray with a
chitin shell, veins that dim as it is hurt and an arc strung between two
horns. The bulwark is a siege barge in visible layers of plate with a
projector ring turning amidships. The harrier is a swept interceptor with
launch rails under the wings — loaded while it still has escorts to send —
and four engines it plainly does not need.

One appears on ARGENTUM and a fourth is added by AURUM, spread evenly along
the hull and always clear of both aprons and of the boss arena. If a boss is
up, anything still alive breaks off and runs: the fight at the far end is
meant to read as one room with one thing in it.

Killing one pays a boss-sized spoil — coins, a gold bar, a coffin — which is
what makes stopping worth it. Health scales with the hull and with the
difficulty, like everything else.

## Bosses

Twenty-five of them, one per hull, built from eight distinct ships — not
one disc with different numbers. They belong to factions you can read at a
glance: an emplacement, pirates, assault craft, two kinds of alien, and one
thing that is plainly alive.

The first eight are the eight shapes, one per hand-authored hull:

| | |
| --- | --- |
| ![THE WARDEN](docs/boss-01-thewarden.png) | ![DRAYLINE](docs/boss-02-drayline.png) |
| **1 · THE WARDEN** — emplaced boarding rig, clamp arms and a plated spine | **2 · DRAYLINE** — pirate gunship: ram prow, broadside ports, colours flown |
| ![THE RIVETER](docs/boss-03-theriveter.png) | ![COLDFORGE](docs/boss-04-coldforge.png) |
| **3 · THE RIVETER** — assault ship with a hammer for a bow | **4 · COLDFORGE** — alien minelayer, segmented and legged |
| ![SLAGHEART](docs/boss-05-slagheart.png) | ![NIGHTFALL](docs/boss-06-nightfall.png) |
| **5 · SLAGHEART** — a space monster: ribbed carapace, a maw, veins of heat | **6 · NIGHTFALL** — barely here. A frame around a hole, and a phase ghost |
| ![THE SEXTON](docs/boss-07-thesexton.png) | ![GILTHAMMER](docs/boss-08-gilthammer.png) |
| **7 · THE SEXTON** — scavenger barge, armoured in salvage, towing its take | **8 · GILTHAMMER** — the admiralty's gilded dreadnought |

### One class, four ships

Eight silhouettes across twenty-five hulls means every ship is reused
three or four times — and through the first sixteen hulls each one comes
round exactly twice. Drawn identically, the second reads as the first
turning up again under a new name, which is how it was reported from
play: *"all bosses occur twice"*.

So a reused hull is refitted rather than redrawn. Each appearance adds
dorsal and ventral ribs that break the outline, a band of bolted plating
across the hull, and a livery:

| | |
| --- | --- |
| bare | first of its class |
| **blue**, 3 ribs, 1 band | second |
| **orange**, 5 ribs, 2 bands | third |
| **violet**, 7 ribs, 3 bands | fourth |

The ribs carry it as much as the colour does, so the tier still reads
without relying on hue. `bossTier()` in `src/boss.js` counts how many
ships of the class came before; `TIERS` in `src/bossart.js` says what
each refit looks like, and a test fails if two hulls would ever end in
a boss that draws the same.

The livery is drawn, never composited. Washing it over the hull with
`source-atop` is the obvious implementation and it clips to whatever is
already on the canvas — which, on an opaque world canvas, is a 300×300
block of dreadnought.

### The deep campaign

Past the admiralty hull there are seventeen more guards. Their behaviours
cycle the eight above — a ninth pattern invented to fill a table is a
worse boss than a known one at a harder tempo — but each has its own
name, its own numbers and its own place on the curve, ending at roughly
four times GILTHAMMER's health and five times its payout.

| | |
| --- | --- |
| ![THE BALLASTER](docs/boss-09-theballaster.png) | ![COLDSHORT](docs/boss-10-coldshort.png) |
| **9 · THE BALLASTER** — DEAD WEIGHT — PLUMBUM | **10 · COLDSHORT** — TENDER GUN — STANNUM |
| ![ANODE](docs/boss-11-anode.png) | ![KOBOLD](docs/boss-12-kobold.png) |
| **11 · ANODE** — SACRIFICIAL FRAME — ZINCUM | **12 · KOBOLD** — SURVEY PREDATOR — NICCOLUM |
| ![PICKETMASTER](docs/boss-13-picketmaster.png) | ![THE MIRROR](docs/boss-14-themirror.png) |
| **13 · PICKETMASTER** — LINE WARDEN — COBALTUM | **14 · THE MIRROR** — PARADE GUARD — CHROMIUM |
| ![TOLDHAMMER](docs/boss-15-toldhammer.png) | ![UNBOWED](docs/boss-16-unbowed.png) |
| **15 · TOLDHAMMER** — ARMOUR TEST RIG — VANADIUM | **16 · UNBOWED** — ASSAULT PRIME — TITANIUM |
| ![SKYFALL](docs/boss-17-skyfall.png) | ![LITTLE SILVER](docs/boss-18-littlesilver.png) |
| **17 · SKYFALL** — RELIC ENGINE — IRIDIUM | **18 · LITTLE SILVER** — TREASURY LOCK — PLATINUM |
| ![ROSE ASH](docs/boss-19-roseash.png) | ![THE WARD](docs/boss-20-theward.png) |
| **19 · ROSE ASH** — COURIER ESCORT — RHODIUM | **20 · THE WARD** — GUARDIAN ABSOLUTE — PALLADIUM |
| ![ANVILHEAD](docs/boss-21-anvilhead.png) | ![SLOWFIRE](docs/boss-22-slowfire.png) |
| **21 · ANVILHEAD** — HEAVIEST THING AFLOAT — OSMIRIDIUM | **22 · SLOWFIRE** — REACTOR CORE — THORIUM |
| ![THE LONG HALF](docs/boss-23-thelonghalf.png) | ![ADAMANT](docs/boss-24-adamant.png) |
| **23 · THE LONG HALF** — WARHEAD MIND — URANIUM | **24 · ADAMANT** — SIEGE CARRIER PRIME — ADAMAS |
| ![THE LAST NAME](docs/boss-25-thelastname.png) |  |
| **25 · THE LAST NAME** — FLAGSHIP OF THE LINE — ORICHALCUM |  |

### How they are built

Their destructible sections match: a pod on an alien is an egg sac that
swells and pulses, a plate on a warship is bolted armour with a visible
mount. Drawing all of them as the same grey square threw away the only
chance to say which faction you are shooting at. The bodies live in
`src/bossart.js`, one function each.

Each hull is guarded at its far end, and the boss is what opens the way out —
so a hull reads as approach, fight, escape rather than a lap with a waypoint.
The fight happens in a locked arena: the camera pins, the ship is walled in,
and there is nowhere to retreat to.

**THE WARDEN** — ARGENTUM. An emplaced fortress: three gun pods on a spine
firing aimed bursts, around a core that cannot be hurt until they are gone.
Once the pods are off it opens up and sprays radially, rotating a little each
volley so the gaps move.

**DRAYLINE** — OSMIUM. A mobile gunship that tracks your altitude and has to be
led. Alternates an aimed spread with a horizontal wall that has exactly one gap
in it, placed away from where you currently are. Below half health it speeds up
and widens the spread.

**THE RIVETER** — TANTALUM. Four armour plates over a core, and all of the
above layered. Spirals while plated; once stripped it switches to aimed
barrages and starts calling interceptors. Below a third it adds a dense radial
on top of everything else.

**COLDFORGE** - CUPRUM. Lays drifting mines between aimed volleys, so the
arena fills up and the pressure becomes positional rather than reflexive.

**SLAGHEART** - PYRITE. Two reactors firing alternately; killing one halves
the rate, so there is a real choice between focusing and spreading damage.

**NIGHTFALL** - WOLFRAM. Blinks instead of travelling, leaving a radial
behind where it was. You cannot learn its path, only its tells.

**THE SEXTON** - FERRUM. Five plates and a steady stream of escorts.

**GILTHAMMER** - AURUM. Three phases that add rather than replace, so the
final third is everything at once.

The five later bosses are built from shared attack primitives - aimed
spreads, radials, walls with a gap, mine lobs - rather than bespoke code, so
"harder" is which patterns overlap and how fast.

Destructible sections pay score and drop pickups when they go, and a kill
showers the arena with them — so stripping a boss is worth doing carefully
rather than just surviving it. Shots that hit intact armour stop dead with a
duller sound, and the HUD says `ARMOUR HOLDING`, because "my shots are doing
nothing" needs an answer on screen.

### The refit

Clearing a hull permanently upgrades the ship for the rest of the run, so the
difficulty curve is met with a power curve rather than just better flying:

| | When |
| --- | --- |
| Shield maximum +15, to a ceiling of 400 | every hull |
| Acceleration ×1.09 | every hull |
| Top speed +24 horizontal, +18 vertical | every hull |
| Muzzle velocity +50 | every hull |
| +1 ship in the hangar | every hull |
| +1 free level of **gunspeed** | every 5th hull |
| +1 free level of **gunblaze** | every 6th hull |
| +1 to the **cap** on both | every 7th hull |

By TANTALUM you are flying a markedly different craft from the one that
launched: 190 shield, 19% more thrust. Everything is held on the player
object rather than mutating shared config, so a restart genuinely gives you
a stock ship.

The guns are deliberately the slow part. They used to be +1 of each and +1
to the cap every single hull, and combined with the crate table that put
both guns at their hard ceiling by the third hull of twenty-five — with
twenty-two hulls left and nothing to reach for. Making the crates stingier
on its own would only have moved the point at which the free grants took
over, so both were spaced out together. The cap opens all the way up by
hull fifteen; getting the levels to meet it is what the crates and the
armourer are for, and **GUN MOUNTS** from the armourer is the way to buy
past a plateau rather than wait it out.

## Flying it

- **Momentum handling.** Low horizontal drag so you coast; high vertical drag so
  you can place the ship precisely. Reverse thrust brakes hard, then flips the
  ship through a scale-through-zero animation — the Uridium move.
- **Bidirectional scrolling** with facing-based camera lead, so reversing slides
  the whole world across and you always see where you're going. You are not
  made to fly left — the hull runs one way — but you can, and backing up for
  a coffin is a real decision.

  It was not, for a while: every pool had its own despawn margin — 90px for
  interceptors, 140 for loot, 160 for attackers, 200 for your own ordnance
  — and all four were **smaller than the 232px the camera travels when you
  turn around**. Reversing destroyed everything in the trailing third of
  the screen you were looking at, before the ship had moved at all. Turning
  back for a coffin was what destroyed the coffin. One shared `CULL_MARGIN`
  now, derived as the camera swing plus half a screen, so changing your
  mind cannot be the thing that loses something.
- **12,000 to 41,150px of procedurally generated hull**, deterministic from
  each hull's own `seed` in `LEVELS`, optionally mixed with a per-run seed
  — see **Hull layouts** below. Twelve obstacle patterns, each guaranteed
  to leave a corridor the ship fits through:

  | Pattern | What it asks |
  | --- | --- |
  | clear run | nothing — the breathing room that makes the dense parts read |
  | tower, from either surface | go over or under |
  | pincer | a forced corridor, the signature Uridium threat |
  | free-standing pillar | pass above or below |
  | **chicane** | be somewhere specific *next* — alternating stubs, flown as a weave |
  | **comb** | a row of fingers with clear water between: run the open side, or thread the teeth for what is parked in them |
  | **double slot** | two walls in series with their gaps at different heights, so you commit twice |
  | **islands** | nothing in particular — several lines work, and picking one is the whole of it |
  | narrows | the corridor itself closes down and opens again; has to be flown rather than dodged |
  | **press** | jaws that close and open on a cycle: the only pattern whose geometry moves, and a rhythm to arrive on rather than a shape to dodge |
  | stepped stack | climbs, so you commit to a line early |

  The narrowest gap anywhere in the twenty-five hulls is 40px against a
  ship that is 9 tall, and a test walks every hull at 17px intervals to
  keep it that way — an unflyable hull is not a hard hull, it is a broken
  one. A press closes tighter than any static geometry, to 34px at its
  shut, which is still nearly four times the ship: being caught at the
  wrong phase is a scrape, never a crush.

  The press is the one pattern that cannot be baked into the cached hull
  texture, because a chunk is a bitmap held across frames and anything
  drawn into one is frozen at the phase it was rendered at. Its jaws are
  drawn live. They move vertically only, which is what keeps the
  broad-phase collision index — bucketed on x — valid for them.
- **Hull collision** with per-axis resolution and speed-proportional shield
  damage. A full-speed slam costs ~16 of 100; brushing it costs ~3.
- Pre-rendered riveted plating, cast shadows, hazard chevrons on every surface
  that points into the playfield, particle explosions, screen shake, CRT
  scanlines and vignette.
- **Fully procedural audio** — see below.

What shoots back is its own subject, and has grown well past the two kinds
this list used to describe: twenty-three tower types, nineteen attacker types,
four minibosses and twenty-five bosses, each covered in its own section
above.
Turret health rises with the hull too — 6 on ARGENTUM, 52 on ORICHALCUM —
because a gun that dies to a sneeze makes breaking them a formality rather
than the thing the end-of-hull bonus is paid on.

## The hyperspace jump

![The jump, mid-streak](docs/jump.png)

`V` or right shift, ten second cooldown. The only move in the game that
is not flying.

It answers two situations nothing else does. Being wedged somewhere the
geometry will not let you fly out of — the hull is generated, and a
corner you cannot thrust out of is a corner you are stuck in. And a
volley already in the air with nowhere to go, where the right play is to
not be where it is aimed.

Short on purpose: 120px against a shortest hull of 12,000. Far enough to
cross a corridor or leave a salvo behind, nowhere near far enough to skip
a stretch of hull and the guns on it.

It goes wherever you are asking to go, or straight ahead if you are not
asking for anything. Where it lands is searched back from the full
distance until the ship fits, so a jump into a wall is a shorter jump up
to the wall rather than a jump through it. If there is nowhere at all —
hull on every side — nothing happens and **the cooldown is not spent**,
because charging ten seconds for a move that did not occur is the worst
thing it could do to the player it exists to rescue.

Arriving is briefly safe, four tenths of a second, which is the point of
jumping out of a volley: the shots already aimed at where you were should
miss. Short enough that it cannot be used to tank.

A tow line does not survive the ship leaving the end of it. A net and a
fire do — both are on the hull, and they come along.

The cooldown is a ring around the ship rather than a HUD readout: there
is no room on the HUD row, and a ten second wait is something you check
while flying rather than look away to read. It pulses once at the moment
it comes back, which is the part worth catching out of the corner of an
eye.

## The armory

![Ordnance in flight](docs/armory.png)

The cannon is a line. Each of these answers a situation a line handles badly,
so carrying them is a decision rather than a strict upgrade. `X` fires the
selected one, `C` cycles, `1`–`3` select the first three directly. All of
them are finite, and all are lost with a ship.

| | Behaviour | Answers |
| --- | --- | --- |
| **Bomb** | Dropped in place, detonates after a fuse, large blast | Something that got close |
| **Grenade** | Lobbed on an arc, bounces off hull and girders | Something behind cover |
| **Missile** | Acquires the nearest target and steers at it | Something you cannot line up on |
| **Spike mine** | Left where you are, arms after half a second, then waits | Something that is *following* you |

The mine is the only one you place before you need it, and the only one
that does not care which way the nose is pointing. It goes off on contact
once armed, and burns out on its own after fourteen seconds so a hull does
not slowly fill with forgotten ones.

Blasts ignore a warder's frontal plate, which is rather the point of them.
You are not immune to your own ordnance, though you take far less of it —
and that, unlike enemy fire, is not scaled by the hull: it is a mistake
with a fixed price.

## The wreck window

A boss carries a hold, and it scatters bars, coffins, treasure and a cloud
of coins across an arena the ship was walled into a second ago. Leaving
the instant it died threw most of that away.

So the arena stays open for **ten seconds** after the boss dies, with the
clock on the HUD, and `ENTER` leaves early for anyone who has already
swept it. `BOSS.lootWindow` in `src/config.js`.

That window is also why an arena has to remember that it is spent.
Killing the boss clears `game.boss` so the camera unpins and the wall
comes down — and the spawn, which only asked whether there was a boss in
the arena, put an identical one there on the very next frame, banner and
arrival sound and all. Every boss was fought twice. `game.bossDown`
marks the hull's arena as done; `reset()` and `loadNextHull()` clear it,
because the flag belongs to the hull and not to the campaign.

## Hull modifiers

Past AURUM the campaign is one formula with bigger numbers. Every
generated hull fields the whole roster and the whole tower list and
differs from its neighbour only in health, speed and spawn rate. That is a
curve, and a curve is not a reason to fly a hull.

A modifier is one named rule that changes how a hull is flown rather than
how much of it there is. It is drawn from the hull's own seed, so under
FIXED a hull always has the same one and can be learned, and under
SHUFFLED the same hull is a different problem each run. It is named on the
launch card with a line saying what it does, because a rule the pilot is
not told about is not a modifier — it is the game behaving strangely.

| Rule | What changes |
| --- | --- |
| **PRESSURE** | pattern on pattern, back to back, with almost no clear run between |
| **FLAK CURTAIN** | the guns fire half again as often, and break half again as easily |
| **OVERRUN** | squadrons come a third more often |
| **GRAVITY WELL** | something under the hull pulls; nose up or sink |
| **BLACKOUT** | the hull is unlit — your guns and their explosions are the lamp |
| **LIVE HULL** | broken guns are rebuilt behind you |
| **SALVAGE RUN** | no crates at all, and the wreckage pays double |
| **HARD VACUUM** | scrapes cost double, everything you pick up is worth double |

None on the first three hulls — they are the tutorial, and a rule you have
to learn on top of the controls is two things at once. From the fourth the
odds start at 45% and climb to a cap of 80%, so a clean hull stays
possible and a ruled one is the norm where the campaign needs the variety
most.

Two of them needed a fence rather than a number.

**LIVE HULL** rebuilds a gun only once it is behind you and off screen: an
emplacement reassembling itself in view reads as a bug, and one rebuilt in
front of you is a gun you already paid for arriving again with no warning.
And a rebuilt gun pays nothing the second time. A tower that could be
farmed for score and loot every nine seconds would make the best play
parking behind one and waiting, which is the exact opposite of what the
rule asks for. The end-of-hull bonus still counts the *final* state, so
clearing a live hull means clearing it fast.

**GRAVITY WELL** is sized against the ship's own thrust — a third of it —
and applied before the drag, so it settles to a terminal sink rather than
accelerating without limit, and holding the stick up still climbs. A rule
that takes a direction away is a broken hull, not a hard one.

## Clearing a hull

![The overview between hulls](docs/overview.png)

Reaching the dock pays a flat completion bonus and a time bonus, and then
asks three questions about *how* you flew it. They are three different ways
to play the same hull, and the breakdown is itemised rather than totalled
because the number on its own tells you nothing about which of the three you
did well.

| Line | Pays |
| --- | --- |
| **GUNS BROKEN** | 5,000 × the fraction of the hull's guns destroyed |
| **FULL SWEEP** | 4,000 more if nothing on the hull is still firing |
| **SHIPS REMAINING** | 1,800 each |
| **NO LOSSES** | 2,500 for the hull flown without losing one |
| **HAUL** | 30% of the value of the loot collected on this hull |

All of it is `HULL_BONUS` in `src/config.js`, and all of it goes through
`award()`, so the difficulty multiplier applies. The HUD carries the two
running totals while you fly — `GUNS 24/48` and the hull's haul — so the
bonus is something you can play toward rather than something you are told
about afterwards.

The same screen is the overview: the next hull drawn to scale against the
one just flown, what is new about it, the refit, and **the mods you have
bought**. Mods were missing from it, which meant the one screen that is
meant to answer "what am I flying" left out the half of the answer you paid
coins for.

## The armourer

![The hangar](docs/shop.png)

The counter stands in a bay. It used to float on a flat black rectangle,
which read as a settings page that happened to sell things — so the
**HANGAR** is drawn around it: a trussed roof with lamps over the counter,
ribbed wall panels down both sides, and a plated deck with hazard
chevrons, with your own ship chocked on it under the lights. The palette
is the steel hull's, because the place a ship is serviced in belongs to
the same fleet as the ship.

The airframe on the deck is the live one, so a mod bought on a row above
shows up on the hull below it — the plating, the extra mounts, the drone
wing, the burner bells.

The frame costs real estate, and the list is not a fixed length: mods
arrive hull by hull, so the armourer sells fourteen rows on the first hull
and twenty-two by the seventeenth. `SHOP_LAYOUT` holds the margins the
frame reserves and the row pitch tightens past ten rows a column; a test
measures every hull's list against those numbers, because the first
version of the bay fit the list it was built against and ran the blurb and
the buy note down through the floor on the taller hulls.

Between hulls, coins buy upgrades and mods. Upgrades are quantities bought
repeatedly until a cap — another gun level, more shield, more ammo — and get
dearer each time, so the shop cannot be drained into one stat. **Mods** are
permanent changes to how the ship behaves, bought once, and they are where
the interesting decisions live:

Upgrades worth calling out: **TRACTOR COILS** widens the pull radius on
everything you collect, in three steps up to ×2.6, and stacks with the
Lodestone mod — a fully coiled ship with Lodestone III sweeps loot off most
of the screen, which changes how a hull is flown as much as any gun does.

| Mod | Tiers | Effect |
| --- | --- | --- |
| **LODESTONE** | I · II · III | Loot pulls from ×2 / ×3.2 / ×4.8 as far (stacks with Tractor Coils) |
| **SCAVENGER RIG** | I · II · III | Everything you pick up is worth ×2 / ×2.8 / ×3.6 |
| **EXTRA MOUNT** | I · II | A third, then a fourth gun rail: one more level of speed and spread each |
| **DRONE WING** | I · II | An escort drone flies your wing and fires with you. Then a second |
| **CELL REGENERATOR** | I · II | The shield comes back on its own, at 2.5 then 6 a second |
| **POINT DEFENCE** | — | Shoots down enemy missiles that get close. Automatic |
| **SIEGE FRAME** | — | +60 maximum shield and heavier plating, at the cost of acceleration |
| **REAR BATTERY** | — | A gun on the tail. Fires itself, backwards, and only when something is actually back there |
| **SPINAL LANCE** | I–II | A beam down the centreline on its own clock, straight through everything in the line |
| **ABLATIVE PLATING** | — | Hull scrapes cost 40% less shield |
| **AUTOLOADER** | — | Ordnance reloads 35% faster |
| **AFTERBURNER** | — | +40 top speed, quicker acceleration |
| **RECLAIMER** | — | Keep one gun level when a ship is lost |

The systems change what the ship *is* rather than what a number on it
says, and every one is visible on the hull: drones fly in formation and
fire when you fire, point defence draws a line to the missile it just
took, the siege frame is plated, the extra mounts are extra barrels, the
tail gun answers what is behind you and the lance draws a line through
the hull ahead of you.

### What it sells, and when, and in what

Two things decide whether a row is on the shelf.

**Mods arrive as the campaign does.** Each one states the hull it first
appears on, and before that it simply is not listed. Everything being
available on the first hull made the armourer a wall of twenty-odd rows
in front of a pilot with four hundred coins, and buried the interesting
question — which two of these can I afford — under rows that were not
really offers. A row you cannot buy, for a reason the shop will not
state, is worse than no row.

| | LODESTONE, SCAVENGER RIG | AFTERBURNER | ABLATIVE PLATING | AUTOLOADER | RECLAIMER | EXTRA MOUNT | REAR BATTERY | CELL REGENERATOR | DRONE WING | POINT DEFENCE | SIEGE FRAME | SPINAL LANCE |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| from hull | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 14 | 17 |

**The permanent systems cost gold bars.** Coins accumulate by playing;
a bar is a thing you went out of your way for, and pricing the systems in
them makes fitting one a decision about how you flew rather than about how
long. The shop shows both purses and marks a bar price with a `b`, because
`15` next to `2600` reads as a bargain rather than as a different
currency, which is exactly backwards.

Bars are banked with the coins — see *What survives a closed tab* — so a
system is something you save toward across runs.

The two that change how the whole hull is flown — how far loot reaches and
what it is worth — go up to three tiers, each dearer than the last
(900/1800/3200 and 1100/2200/3800). A pilot who takes a mod to III is
choosing it over everything else in the shop, which is the only reason a
tier list is more interesting than one bigger number. Scavenger lifts the
worth of coins, bars, coffins **and** treasure: it used to leave coffins and
treasure alone, which made the mod worth least exactly where the loot was
worth most.

There are never enough coins for everything, which is the point — the
interesting choice is what to go without. A run with Scavenger plays
differently from one with Afterburner.

## The splash, the launch, the landing

A splash on load — name, logo, version — dismissed by any key. Each hull
opens with a launch off the pad and ends with a landing on it: the ship is
on rails and the controls are locked, so neither can be flown out of by
accident, and both can be skipped with `ENTER` because the fiftieth launch
should not cost what the first one did.

Clearing the eighth hull plays out the landing in full, on the admiralty pad,
and totals the run line by line while the ship cools.

## Coins and coffins

Three tiers of loot, each with its own sound so you can hear what you picked
up without looking: coins chain upward in pitch as you collect a run of them,
a **gold bar** (250, and worth ten coins at the armourer) is three rising
notes, and a **gold coffin** (2,500) gets a fanfare.

Destroyed things scatter **coins** - small, numerous, worth 25 each, flying
apart on impact then drifting like any other pickup. They are constant
background income and get no toast; the run's haul shows on the HUD. A **gold
coffin** is the rare one, worth 2,500. Bosses shed both in quantity.

## Treasure

![Coins, a bar, a coffin and the four treasures](docs/treasure.png)

Above the coffin there are four tiers that are not scattered by every kill.
They come off the things that are hard to kill, each is rarer and worth more
than the last, and each has its own silhouette, its own halo and its own
flourish when you take it — so what you found is audible before you have
read the toast.

| Treasure | Worth | At the armourer | Rarity |
| --- | --- | --- | --- |
| **CUT GEM** | 900 | 24 coins | common, as treasure goes |
| **ALIEN IDOL** | 2,000 | 52 coins | uncommon |
| **PIRATE CROWN** | 4,500 | 110 coins | rare |
| **RELIQUARY** | 9,000 | 230 coins | the one you tell someone about |

The odds start at 2.2% a kill on ARGENTUM and climb to 6.4% on AURUM, so the
late game pays for the trouble it causes. A boss rolls seven times and a
miniboss four. All of it is `PICKUP.treasure` in `src/config.js`.

**A boss carries a hold, and a hold is not a dice roll.** Every boss sheds
three to six gold bars and one or two coffins on death; every miniboss one
to three bars and a coffin. The wreck is worth flying into because of what
is in it, not because of what might be.

Treasure also shows on the radar as a full-height mark in the lane, which is
the point of having a radar: seeing a reliquary four thousand pixels back is
what makes turning round a decision.

## Pickups

Everything you destroy can drop one, so shooting pays beyond score and a long
run gets genuinely stronger rather than just longer. Turrets drop at 60%,
interceptors at 17%. Each is worth 50 points on top of its effect.

| Pickup | Colour | Effect |
| --- | --- | --- |
| **shields-refill** | cyan | Restores 40 shield |
| **lifesavers** | pale cyan | +1 ship, to a maximum of 6 |
| **healthbars** | green | Raises **maximum** shield by 25 and grants it, up to +150 of upgrades |
| **gunspeed** | yellow | Shorter fire interval — ×1 → ×0.76 → ×0.58 → ×0.44 |
| **gunblaze** | orange | Adds a mirrored pair of angled barrels per level: 2 → 4 → 6 → 8 shots a volley |

`shields-refill` and `healthbars` are deliberately different: one tops up the
bar, the other extends it. Both read at a glance because the HUD label switches
to `SHIELD 125` in green once your ceiling has moved.

The cap is on what the **upgrades** add — healthbars and the armourer's
HULL PLATING share an allowance of +150 — and not on the total. It used to
be an absolute ceiling of 220 on maximum shield, which looks reasonable
against a starting 100 and was dead by the fourth hull of twenty-five: the
refit adds 45 every hull by itself, so the total passes 220 at hull four
and reaches 1,180 by the end. Past that point every healthbar printed
`HEALTHBAR FULL` and did nothing but refill, and HULL PLATING could not be
bought at all — a pickup and an entire shop row, inert for twenty-two
hulls. Counting the bonus instead of the total means the upgrade is worth
the same on the last hull as the first.

Guns cap at level 3 each, rising by one per hull cleared to a hard ceiling of
5; collecting at max converts to points instead.

### How often a crate holds a gun

Weights, not probabilities — the roll is over their sum, so one can be moved
without rebalancing the rest:

| Crate holds | Weight | Notes |
| --- | --- | --- |
| shields-refill | 34 | the backbone |
| healthbars | 16 | |
| **gunspeed** | 14 | **× 0.45 per level already held** |
| **gunblaze** | 12 | **× 0.45 per level already held** |
| lifesavers | 8 | the rare one |

The two gun upgrades used to be a flat 42 of 100 between them whatever you
were already carrying. Hull one yields about a dozen crates and hull two about
twenty-two, so both guns hit their ceiling by the third hull of twenty-five —
and from there a capped upgrade went on eating 42% of the table to hand back a
consolation 300 points.

Now the odds fall away with every level held and a capped level is not rolled
at all. The first upgrade still arrives in the opening minute, because the
opening should feel generous; maxing both from drops alone takes about 55
crates instead of 19. Pimping the guns out faster than that is what the
armourer is for — a deliberate purchase rather than a thing that simply
happens to you.

| | end of hull 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| before | 2.3 / 2.1 | 4.0 / 4.0 | 5.0 / 5.0 | 5.0 / 5.0 | 5.0 / 5.0 |
| after | 1.4 / 1.2 | 3.0 / 2.9 | 4.3 / 4.2 | 4.9 / 4.9 | 5.0 / 5.0 |

(gunspeed / gunblaze, averaged over 800 simulated runs, cap rising 3 → 5.)

**Losing a ship costs every weapon addon picked up since the last refit** —
both gun levels and the entire armory. What the refit built into the ship
survives, because that is the ship rather than something you are carrying. So
a death on ARGENTUM drops you to a bare cannon, and a death on FERRUM drops
you to the gun that hull was issued with.

Each pickup carries a glyph as well as a colour, because colour alone fails for
anyone who can't separate the cyan from the green, and these appear against a
busy hull at speed. They bob, drift, and pull toward you — within 74px for an
upgrade and 118px for loot, so a near miss at full throttle still counts —
and flash for their last three seconds before expiring. A drop that would land inside solid hull is relocated to open
space, so a pickup is never unreachable.

## The radar

![The radar strip](docs/radar.png)

The old progress bar answered one question — how far along am I — while the
hull held guns, loot, minibosses and a boss, and none of it was visible until
it was on screen. The strip shows all of it at once.

**It has a band of its own.** The frame is three stacked regions — playfield,
radar, HUD — and none of them overlaps another. The radar was first drawn
over the top of the playfield and faded out when the ship flew under it,
which was never quite honest and was plainly wrong for anything that is not
the ship: a gun mounted on the upper girder sits at y=16 with its barrel
reaching to about y=29, entirely behind a strip that ran from 0 to 22. Half
of every hull's guns were hidden behind the thing that was meant to be
showing you where they were.

The playfield kept every pixel it had, so no gameplay constant moved; the
frame grew from 640×360 to 640×384 instead. A test walks every hull and
asserts no gun anywhere reaches into the radar band.

Three bands, because one band is noise:

- **Top and bottom** are the hull itself, drawn as a silhouette from a
  profile computed once per hull and cached (`radarProfile` in
  `src/level.js`). A pincer reads as a pinch; a clear run reads as a gap.
- **The lane between them** is everything you might fly to. Coins are dim
  pips, bars and coffins are taller marks, treasure is a full-height block
  with a white core. Guns sit on the inner edge of whichever surface they
  are mounted on, in their own colour, and stay on the map dimmed once
  broken — what you have already cleared matters as much as what you have
  not, because the bonus is paid on the ratio.
- **Minibosses** are diamonds; the ones still waiting further along are
  hollow. The arena at the far end is marked, and lights red when the boss
  is actually up.

Your position is a bright caret and the box around it is what you can
currently see. Everything is placed by x only: 640 pixels of strip against
25,000 pixels of hull is 39:1, so vertical position would be a lie, and
height is used to say what a thing *is* instead.

`RADAR STRIP` in settings turns it off.

## The title

![The title screen](docs/scene-title.png)

It used to carry the name, the tagline, the name of every hull, two
lines of key bindings, the pilot, the tune, the best score, the hull
selector, two lines explaining the hull selector, the launch prompt, a
settings prompt and a ten-row board — over a dimmed frame of whatever the
last run had left on screen. It is a menu, so it now looks like one.

What is left is the name, the one choice the screen actually asks for
(which hull to start on), the prompt to launch, a line of status and a
line of exits. Everything that was instruction has moved to the help page.

The backdrop is its own thing rather than a dimmed game: three parallax
star layers, the dreadnought passing below with its windows lit and masts
on the skyline, and a patrol crossing in front of it. It is a function of
one clock, so it holds no state and cannot drift out of step.

### The gantry

The title is framed as the place the ship is sent out from, and built
deliberately unlike the hangar it is serviced in. The hangar is flat
trussed roof, ribbed wall panels, plated deck and warm lamps overhead, in
`THEMES.steel`. This is an arched mouth in `THEMES.conduit` blue: ribs
running over the opening instead of girders across a ceiling, cold strip
lighting set into the inside edges instead of lamps hanging above, open
grating underfoot instead of plate. Two rooms on the same ship, built by
the same yard, for different jobs.

It is a portal rather than a border — the structure is everything the
arch does not cut out, and the starfield and the dreadnought show through
the opening. That is what makes the title a view out of somewhere instead
of a picture with a frame on it.

## Attract mode

Leave it alone for two minutes on the title and the game plays itself.
Any key stops it, drops the run and puts the title back — a real keypress
always wins, so nobody ever finds themselves fighting a ship that is also
being flown by something else. `ATTRACT DEMO` in settings turns it off.

It is not a scripted replay and not a special code path. The pilot is
handed the real game state and returns the set of actions a player would
be holding; the input layer substitutes that for the keyboard, so the demo
flies the actual game through the actual update loop. Anything that broke
for a player would break for the demo too.

The pilot samples thirteen lanes ahead of the ship and scores each one:
structure is disqualifying, incoming fire and things that ram are
penalised by how soon they arrive, loot and a boss section at that height
are worth going to, and a live laser gate pulls it hard toward the
emitter's altitude. It is deliberately a competent amateur rather than a
perfect machine — an attract loop that never takes a hit tells you
nothing about the game.

A test asserts the pilot only ever presses keys `input.js` actually binds,
and that it presses on through every screen that waits for one, so it
cannot sit on the hull-clear screen forever.

## Help

`H` or `/` from anywhere that is not flight, arrows to page. Four pages,
and all four are here because a page you cannot see is a page nobody
checks:

| | |
| --- | --- |
| ![Controls](docs/help-1.png) | ![The run](docs/help-2.png) |
| **CONTROLS** | **THE RUN** — what a hull asks of you, what pays and what costs |
| ![Reading the screen](docs/help-3.png) | ![Flying it well](docs/help-4.png) |
| **READING THE SCREEN** — the radar legend, the loot legend, and the tells that say what is about to shoot you | **FLYING IT WELL** — what the hull rewards once you can stay alive |

The fourth page is strategy rather than reference, which is the thing a
control list cannot tell you: that reverse thrust brakes before it flips,
that the lane between the surfaces is the calm part, that killing a warden
first makes its neighbours killable at all, that you are *allowed* to
outrun a miniboss and should count the cost of stopping, that two mods at
tier III change a run where five at tier I do not, and that a hull which
is killing you is a hull whose sweep bonus is not worth it.

A test measures each page against the layout and fails if one runs past
its own footer, checks every row fits its column, and asserts that every
key the help names is a key `input.js` actually binds. Documentation of a
game that is not this one is worse than none.

## Settings

![Settings](docs/settings.png)

`O` opens them. Music and sound effects separately, master volume, tune
override, **difficulty**, accessibility, and switches for bloom, scanlines,
screen shake, the foreground layer and pickup toasts — the visual ones
double as a performance escape hatch on a slow machine. Everything
persists, and the definitions are data, so adding a setting is a list entry
rather than a UI change.

The game is in **English and Swedish**. It starts in the browser's language,
and the two flags in the top right corner of every menu change it at once;
the texts are in `src/lang/sv.js`.

The list scrolls and the heading names the group you are in. It used to
place its explanation line below however many rows there happened to be, so
every setting added pushed that line one notch nearer the footer and the
twelfth put it through. Widening the gap only moved the cliff; a fixed
window has no cliff, and the screen now lays out identically whether there
are five settings or fifty.

### Controls, and playing it on glass

![The on-screen controls](docs/touch.png)

`CONTROLS` — reached with **C** from the settings screen — lists every
rebindable action and the key it answers to. Choose a row, press ENTER,
press the key you want. **R** puts every default back.

A rebind takes the key off whatever had it, so one key never does two
things. Five actions are deliberately fixed: START, the two answers to a
yes/no prompt, and the two irreversible wipes. START is fixed for the
same reason a lift has a door button — it has to work when everything
else has been bound to the wrong thing — and binding a hangar wipe onto
something you reach for in flight is a way to lose a campaign to a typo.

`ON-SCREEN CONTROLS` is AUTO, ON or OFF. AUTO asks the browser whether
this is a touchscreen, so a phone gets buttons and a desktop does not
without anybody finding a setting. ON is for the machines it gets wrong,
mostly touchscreen laptops.

The buttons drive the same two input sets the keyboard drives, so nothing
downstream knows which one is being used: a run flown with a thumb goes
through the identical update path as one flown with a hand on the arrows.
A four-way pad sits under the left thumb and FIRE, ORDNANCE and CYCLE
under the right; PAUSE is on every screen, because a phone has no Escape
key. Sliding a thumb from one button to the next steers rather than
sticking on the one it started on.

The layout is data in the same logical 640×384 the HUD uses, and tested
as data: nothing overlaps, nothing covers the HUD, nothing leaves the
screen, and every target clears a 48-logical-pixel floor. That floor is
in logical pixels and not a promise in CSS ones — the playfield is a
fixed shape letterboxed into whatever screen it gets, so on an iPhone 13
held sideways the buttons measure about 46×43 CSS px, just under the 44pt
platform guidance and about as large as this layout allows without the
controls covering the hull you are flying along.

Held upright, a phone gets a letterboxed strip and the page says to turn
it sideways rather than leaving somebody with a postage stamp.

### Accessibility

Each of these removes a specific barrier rather than making the game easier
in general — easier in general is what `DIFFICULTY` is for, and it has its
own score multiplier so it cannot be used as a silent advantage. All are
off by default, because a default that changes how the game plays for
everyone is a redesign and not an accommodation.

| Setting | What it removes |
| --- | --- |
| **AUTO FIRE** | Holding a key down for an entire run. The rate is the gun's, not the key's, so this is exactly what holding fire already did. |
| **GAME SPEED** | Reaction-time pressure. 50–100%, and it scales the time fed to the fixed-step loop rather than the step, so the physics cannot change — only how much of it happens per second. Menus and the attract demo always run at full rate. |
| **REDUCE FLASHING** | The full-screen flash on hits and big explosions, damped to 22%, and the pulse on a record-beating score. Neither goes to zero: the flash is feedback and the score keeps its colour, because removing them takes information away from the player the setting is meant to help. |
| **HIGH CONTRAST** | Hunting for enemy fire. Incoming shots get a neutral-grey outline — grey rather than white because under the `lighter` composite a white ring blooms into the shot it is framing. |
| **FIRING LINE** | Guessing where the ship is actually aiming, which otherwise means learning a 24px sprite. |

A setting that exists but does nothing is worse than none: it says the
barrier is gone when it is not. `test/access.test.mjs` asserts each one
reaches the thing it claims to change — auto fire actually fires and does
*not* raise the rate, game speed actually halves how far the simulation
advances, a corrupt speed cannot stall the game or run it fast.

### What survives a closed tab

Three different lifetimes, and they used to be tangled:

| | Lifetime | Holds |
| --- | --- | --- |
| **Loadout** | the hull | gun levels, armory — forfeit with the ship |
| **Run** | the campaign | score, clock, hull reached |
| **Hangar** | the pilot | **coins banked and mods owned** |

The hangar was being thrown away with the other two: close the tab and
every mod you had paid for was gone — and `resetShop` wiped them the moment
you launched again, never mind closed anything. Mods are the one purchase
the game calls permanent, so they are the one purchase that has to outlive
a session; coins go with them, because a currency you cannot bank is not a
currency. It saves on a purchase, on a hull cleared, on a run ending, and
on `pagehide` / `visibilitychange`, because none of those is "the player
just closed the tab".

What deliberately does *not* persist is anything from the `ITEMS` list.
Those are the run's loadout, already forfeit on death, and persisting them
would hand a fresh run a maxed ship.

Storage is the one input a player can edit by hand, so nothing read back is
trusted: unknown mod ids are dropped, levels and coins are bounded, a save
from a newer version is ignored rather than half-read, and storage being
unavailable at all is an empty hangar rather than a crash.

### Starting over

`F` twice on the settings screen is the bigger hammer: the hangar, the
best score, the furthest hull reached, **and the pilot**.

The account has to go with the rest or the button is a lie. It holds the
hangar and the best score, and `syncBest` only ever raises the local
figure from the server's — so a reset that kept the identity would watch
the high score it had just cleared come straight back on the next sync.
Forgetting it means the next connection registers somebody new.

What it does **not** do is delete anything on the server. Runs already
submitted stay on the leaderboard under the old name, because that board
is a public record and a key on a settings screen is not the right
instrument for editing one. Signing back in gets the old pilot, and
everything of theirs, back — which is the escape hatch for anyone who
pressed `F` and meant `K`.

Settings, mute and the chosen tune survive it. Those are how somebody
likes to play, not what they have achieved, and wiping an accessibility
setting because a player wanted a clean campaign would be its own small
bug.

`K` twice on the settings screen clears it. Progress that persists needs a
way back to nothing, and it asks twice because it is the one irreversible
thing on that screen. Clearing storage alone was not enough, incidentally:
the game saves again on `pagehide`, so a wipe that left the live coins in
place was written straight back when the tab closed — found by doing
exactly that in a browser, and now `clearHangar` takes the game so the two
cannot get out of step.

### What survives a closed browser

localStorage survives a tab. It does not survive a new browser, a cleared
cache or a second machine — which is most of what an account is for. An
account that preserves nothing is a username.

Signed in, the hangar is held against the account as well:
`GET /api/me/hangar` and `PUT /api/me/hangar`. The browser copy is still
written first and the upload is never awaited, because localStorage is
the copy that has to be there when the tab closes and the backend is the
copy that makes a second machine work. Reversing them would mean a
dropped connection could cost a purchase.

At sign-in the two are reconciled by **taking the better of each**.
There is no clock on the client worth trusting, so no attempt is made to
merge by time. The failure that rule allows is a pilot who played
offline on two machines ending up slightly richer than they should be in
a single-player shop; the failure it avoids is losing something they
paid for. Between those two there is no contest.

The upload is wired only *after* the first merge has completed. Doing it
the other way round would let an ordinary save push a fresh browser's
empty hangar over an account that had things in it — which is the one
way this feature could destroy exactly what it exists to protect.

The server clamps everything on the way in: balances are bounded, mod
levels are bounded, and the number of mod ids is capped. The hangar is
client-authoritative, exactly as the localStorage copy was — a pilot who
forges a balance buys themselves a better ship, which affects their own
run and nothing else, and submitted scores go through the run validator
regardless. The caps are there so a corrupt value cannot reach the HUD.

### Starting hull

`START HULL` begins a run on any hull you have reached — the same choice
the title screen offers with its arrows, in the place people look for
settings. It is bounded by how far you have actually got, because a start
hull past that is not a setting. Earlier refits are credited, so arriving
on PYRITE in a factory-standard ship is not a thing that can happen.

### Colour schemes

`COLOUR SCHEME` repaints the instrument panel — the HUD, the menus and
the frames around them. Not the hull: `THEMES` colours that, and each hull
has its own.

| Scheme | |
| --- | --- |
| **GANTRY** | The issue panel: cold cyan on gunmetal. What shipped |
| **AMBER CRT** | One phosphor, the way a terminal of the period had it |
| **PHOSPHOR** | Green screen. Everything legible, nothing pretty |
| **DEEP ICE** | Blue-white, and colder than the hull it is bolted to |
| **OXIDE** | Warm metal and verdigris. The oldest ship in the fleet |

The same frame five times, because the whole of what a scheme changes is
the palette and five different scenes would hide that behind five
different pictures:

| | |
| --- | --- |
| ![GANTRY](docs/scheme-1-gantry.png) | ![AMBER CRT](docs/scheme-2-ambercrt.png) |
| GANTRY | AMBER CRT |
| ![PHOSPHOR](docs/scheme-3-phosphor.png) | ![DEEP ICE](docs/scheme-4-deepice.png) |
| PHOSPHOR | DEEP ICE |
| ![OXIDE](docs/scheme-5-oxide.png) | |
| OXIDE | |

`COL` is a live object and a scheme rewrites its fields in place. Three
hundred-odd places read `COL.cool`; none of them has to know schemes
exist, and a scheme reaches code written before they did.

### Hull layouts

A hull is generated from `mulberry32(spec.seed)`, so every run flew the
same 12,000 pixels of ARGENTUM. That is right for learning a hull and for
comparing two scores on it, and wrong for the fifth run in a row.

`HULL LAYOUTS` picks between the two. **FIXED** is the historical
behaviour and the default, bit for bit — a save written before this
setting existed does not quietly reshuffle a campaign somebody was
learning. **SHUFFLED** folds a per-run seed in and every hull is new.

The run seed is a plain XOR, and deliberately nothing more: mulberry32
avalanches its own seed before its first output, so consecutive run seeds
already give uncorrelated hulls — measured at seven of eight distinct
opening patterns for seeds 1 to 8, which is exactly what an extra
scrambling step also gave.

What the setting actually costs is a guarantee. The hull walk proves the
eight shipped seeds are flyable; shuffling means the generator has to be
right for seeds nobody has ever looked at, so the test sweeps four hulls
across eight arbitrary seeds and confirms the ship still fits through
every vertical slice — and that no turret ends up with its muzzle inside
a block.

### Difficulty

Four settings, and one place in the code decides what each means
(`diff()` in `src/game.js`, reading `DIFFICULTY` in `src/config.js`). A
change applies to the next run, not the one in progress.

| | Enemy damage | Boss & miniboss health | Spawn rate | Scrape damage | Score |
| --- | --- | --- | --- | --- | --- |
| **CADET** | ×0.6 | ×0.7 | ×0.74 | ×0.6 | ×0.7 |
| **PILOT** | ×1.0 | ×1.0 | ×1.0 | ×1.0 | ×1.0 |
| **VETERAN** | ×1.4 | ×1.3 | ×1.25 | ×1.3 | ×1.3 |
| **RUIN** | ×1.9 | ×1.6 | ×1.6 | ×1.7 | ×1.7 |

Harder settings pay more, so the board is not simply a list of who played on
CADET the longest.

## Leaderboards, two ways

`B` switches between them. Both list ten, highest first, in two columns,
each row stamped with how long ago it was set (`9M AGO`, `2H AGO`, `16D AGO`,
then a plain `YY-MM-DD` once a score is over a month old):

- **TOP PILOTS** folds to one row per player — their best run. Answers *who
  is best*.
- **HIGH SCORES** lists the best individual runs with no folding, so one
  exceptional pilot can hold several places. Answers *what are the best runs*.

### The score, while you are still flying it

The score readout said the same thing at four hundred points as at four
million. Mid-run it now says where you stand, by colour and by a slow
pulse:

| | |
| --- | --- |
| plain | places nowhere |
| **green**, 2.2 Hz | beating your own best |
| **orange**, 3.0 Hz | would place on the board |
| **gold**, 4.5 Hz | would take first outright |

Judged against **HIGH SCORES**, not TOP PILOTS: a pilot improving on their
own entry places nowhere on a board that folds to one row each, which is
not what they want to be told. Ties do not count — matching the leader is
a tie, not first place, and the HUD should not promise a placing the
backend will not give. With the backend unreachable the cached rows are
not claimed against either; your own best is the one honest thing left to
say.

`REDUCE FLASHING` keeps the colour and drops the pulse. The colour is
carrying the information; the strobe is decoration.

`scoreStanding()` and `SCORE_TELL` in `src/hud.js`.

## Picking up where you left off

The furthest hull you have reached is remembered, and the title screen lets
you start from it — or from any hull below it. Starting at PYRITE hands you
the ship you would have earned getting there: the refits from every hull
before it, already applied. Arriving at the fifth hull in a factory-standard
craft would not be a challenge, it would be a joke.

This is stored per browser. Unlike the high score, it does not follow your
pilot across machines yet.

## Quitting

`Q` during a run opens a confirmation; only `Y` leaves. `N`, `Esc` or `Q`
again keeps you flying.

The simulation freezes while the prompt is up — being shot while deciding
whether to leave would be a cheap way to lose a run. The run is **recorded**
rather than forfeited, because you flew it; the prompt says so before you
commit.

This is a browser game, so `window.close()` is blocked for ordinary tabs.
Quit means what it means in any shoot 'em up: abandon the run, return to the
title.

## Graphics

The game is written in a fixed 640×360 logical coordinate system, but it is
no longer *rendered* at 640×360. The canvas backing store tracks the window
and the device pixel ratio, and the context carries a matching transform, so
sprites, strokes and above all text are rasterised at display resolution
instead of being drawn small and blown up. A 10px label on a 4K window is now
a 10px label, not a 40px block.

**The hull renders in chunks**, on demand, at the current scale, with an LRU
cache. One bitmap for the whole hull was fine at 12,000px and 1x; at 25,000px
and 3x it would be a 190MB canvas, past what browsers will allocate. Chunking
also made hull generation testable in node, since nothing touches a canvas
until a chunk is actually drawn.

**Resolution adapts to the machine.** Pixels are not free - a canvas without
GPU acceleration can be four times slower at 2x than at 1x - so the game
watches its own frame times and settles on the highest scale it can sustain.
Two details matter, and both were got wrong first:

- It judges against the *display's* refresh period, estimated from a low
  percentile of observed intervals, not an absolute millisecond budget. On a
  vsync-locked 60Hz display no frame can ever beat 16.7ms, so an absolute
  "fast enough" threshold can only ever ratchet downwards.
- That estimate is **monotonically non-increasing**. Allowed to rise, a slow
  scale redefines its own bad frame time as normal, and the scaler climbs
  into a hole and stays there.

A scale that proves too slow is never retried in that session, so it cannot
oscillate. `test/display.test.mjs` covers the decision table directly,
including the 144Hz case and the single-slow-frame case.

**Menus are not gameplay, and are not rendered at gameplay's cap.** The cap
exists to protect the frame rate of a scrolling hull with a few hundred
sprites on it. A menu is a dim rect and some text over a frozen world. It
had been inheriting whatever cap gameplay settled on: on a 2560px window
that meant a 960×540 backing store blown up 2.6× by the browser, and the
overview, the armourer and the settings page — the three screens made
almost entirely of text — were the blurriest thing in the game.

They now render at the full window scale, and the frames they produce are
kept out of the adaptive estimate entirely, so a cheap menu cannot talk the
scaler into a cap that gameplay then has to live with. Bloom is skipped
behind a menu too: the world there is under an 80% dim rect, so the glow is
invisible, and skipping it more than pays for the extra resolution.

On top of the plating and sprites:

**Bloom.** The bright elements — shots, particles, the engine — are re-drawn
at half scale into their own buffer, bounced through a quarter-size canvas
twice to blur them, and added back with `lighter`. Every neon thing in the
scene picks up a halo without needing a shader.

**Dynamic lighting.** Explosions and muzzle flashes light the hull around
them with a radial falloff that decays over their lifetime, so the surface
reacts instead of just having sprites composited onto it.

**Parallax foreground.** Superstructure — girders off the rim girders, with
the occasional cable slung between them — scrolls at 1.32× the hull and
passes in front of the ship. It is generated deterministically per frame from
the camera position rather than pre-rendered, so it costs no memory at any
hull length. Kept narrow and anchored to the rims on purpose: a foreground
that hides a threat is a foreground that loses runs.

**Surface shading.** A vertical gradient brightens the middle of the hull and
falls off toward the girders, easing back up at the very edges so the rims
stay legible — they are the boundary you die against, so the vignette must
not swallow them.

**Ship banking.** The ship rotates into vertical movement, which makes the
inertia legible in a way a rigid sprite never manages.

**Rim beacons.** Deterministic pulsing lights along the girders, so the hull
reads as powered rather than inert.

All of it holds 60fps; `make smoke` asserts the frame rate alongside the
pixel checks.

## Audio

Every sound is synthesised at runtime from oscillators and noise. There are no
audio files to load, nothing to license, and the whole system is about 1,300 lines
across `sfx.js`, `audio.js` and `music.js`.
It also happens to be the right register: both reference games came out of an era
when the music *was* the synthesiser.

**33 effects**, each built from a pitch sweep plus a filtered noise burst. Hull
contact is the one worth calling out — its brightness and pitch track impact
speed, so a graze and a full-tilt slam are audibly different and you learn the
damage model through your ears before you read the shield bar.

Every mechanic that takes something from you has a cue of its own, which
sounds obvious and was not: the netter, the grapnel and the scorcher all
played the ordinary gun sound when they were written, so the three
attackers that cost you something other than shield were audibly
identical to the thing you had been dodging since hull one.

| | |
| --- | --- |
| **A net** | Cloth and air, falling. Then the drive bogging down, which is the speed bar arriving early |
| **A hook** | A launcher clank and a line paying out, rising. Then the bite, and a creak every third of a second for as long as it holds |
| **A flame** | All breath and no pitch — anything tonal reads as a gun again. Then crackle, for as long as you are alight |
| **The four fields** | Four voices, not one: fire roars, a vortex buffets, ice rings, arcs snap. The only decision a field offers is whether the way round is worth it, and that depends on which one it is |
| **A cistern** | The ordinary blast with a sub under it and a long roll after. Its reach is four times a fuel tank's and the sound is the only warning anyone beside it gets |
| **A reactor** | A long spin-down, and the floor going out from under every gun it was quickening |
| **A pylon** | The twang first, the arc after |
| **A searchlight** | Two notes, rising, on the edge — being lit is not damage, it is the guns around you getting better |
| **The jump** | A charge that climbs and vanishes, then the hull arriving somewhere else. Two halves, so the ear hears a departure and a landing |

Throttling matters more than the synthesis. Burning, being towed and
standing in a field are all called from the 120Hz update loop, and any
one of them unthrottled fills the voice pool on its own and silences
everything else in the game.

**An adaptive score** in D phrygian at 152 BPM — galloping bass, kick/snare/hats,
an arpeggio lead and a detuned pad, sequenced on a 16th grid over a four-bar
`i – bII – i – bVII` progression. Four intensity layers, driven by what is
actually happening:

| Layer | When |
| --- | --- |
| 0 — pad and sparse arp | title and end screens |
| 1 — drums and bass enter | reserved for calm stretches |
| 2 — full kit, arpeggio lead | in flight |
| 3 — doubled lead, 16th hats | the boss fight, or shield below 30 |

Intensity changes land on a bar line, so layers never pop in mid-phrase.

Sequencing uses the Web Audio lookahead pattern — a 25ms timer schedules every
step falling inside the next 120ms against `ctx.currentTime`. Driving it from
`requestAnimationFrame` instead would jitter audibly, because rAF is tied to the
display and the audio clock is not.

### Tunes

Written to sound like a SID rather than a general-purpose synth. The things
that actually make a 6581 recognisable, in rough order of importance:

- **Pulse waves with a moving duty cycle.** Not saw, not square. `OscillatorNode`
  has no pulse type and no PWM, so the duty is baked into a `PeriodicWave` as
  a Fourier series and the wave is swapped between notes to make the width
  move.
- **Chords as very fast arpeggios.** The chip had three voices, so a chord
  was faked by cycling its notes every frame at 50Hz. It sounds like a chord
  and a trill at once, and nothing else sounds like it. This is the single
  most identifying thing in the rewrite.
- **Hard, short envelopes** with an audible click on the attack, because a
  6581 had no smooth one and the click is part of the sound.
- **A resonant low-pass swept per note**, not set and left.
- **Drums from the same voices**: bit-crushed noise plus a pitch-swept tone,
  because the chip had no sampler.

### Form — the thing that was actually missing

Every tune used to be four bars, looping. Four bars of anything repeats
forty times across a hull, and no amount of good writing survives that: it
was a texture, not a tune. The loop is now sixteen bars with a shape:

```
bars  0-3   A, no lead        the groove states itself
bars  4-7   A, with the hook  the part you are meant to remember
bars  8-11  B, its own hook   on its own chords — the middle eight
bars 12-15  A, hook again     and a fill into the turnaround
```

So a tune takes about twenty-five seconds to come round, it goes somewhere
in the middle, and the part you remember arrives twice. On top of that: a
written melody instead of an arpeggio cycling forever, a drum fill on the
last beat of every four-bar group, and a bass that walks up into the next
phrase rather than restating one note.

A melody is 32 eighth notes of **scale degrees**, not semitones, so it is in
key by construction and a wrong note is not expressible. Rests are as
deliberate as notes, and a test asserts each hook has at least six and at
most twenty-six of its thirty-two slots filled — silence with extra steps at
one end, a drill at the other.

### The eight tunes

`T` cycles; each hull selects its own, so the score tracks where you are in
the campaign unless you override it in settings.

| Tune | Hull | Character |
| --- | --- | --- |
| **DROSS** | ARGENTUM | D phrygian, 152 — the working tune |
| **QUENCH** | OSMIUM | A aeolian, 126, half time — lower, heavier |
| **GANTRY** | TANTALUM | G dorian, 138 — a march |
| **OVERDRIVE** | CUPRUM | E dorian, 174, double time — relentless |
| **CORSAIR** | PYRITE | B phrygian, 164 — a raiding party |
| **VACUUM** | WOLFRAM | D aeolian, 104 — sparse, drifting |
| **BLACKSTAR** | FERRUM | C harmonic minor, 118 — something alive |
| **HAMMERFALL** | AURUM | F# aeolian, 186 — the last hull |

A tune is pure data in `TUNES` in `src/music.js`: tempo, root, mode, two
chord progressions, drum masks and two hooks. Adding a ninth is adding an
entry, not code. Switches land on the next bar line so a change never chops
a phrase in half, but the UI reports your selection immediately rather than
waiting.

Audio cannot start before a user gesture (browsers forbid it), so the context is
created on your first keypress. Mute is `M`; both it and your tune choice
persist across reloads.

## Security

One page for the whole picture, because the pieces are spread across the
sections that explain them and none of them means much alone.

### What is actually at risk

A shoot 'em up has a smaller threat model than it looks, and being
honest about its shape is what keeps the defences pointed somewhere
useful.

| | |
| --- | --- |
| **Worth protecting** | password hashes and token hashes; the integrity of the leaderboard; the machine the server runs on |
| **Already public** | pilot names, scores, mod definitions, who is flying right now. These are printed on the board |
| **Not defended, on purpose** | a pilot editing their own hangar. It buys them a better ship in their own run; submitted scores go through the validator regardless |
| **Not in scope** | DDoS. That belongs in front of the process, and the per-IP bucket here is not it |

Treating the public things as secret would be theatre, and theatre is
how real defences get budget taken away from them.

### The pieces

| | |
| --- | --- |
| [Three roots](#three-roots) | content read-only, state writable, credentials somewhere else again |
| [Headers](#headers) | a content security policy with no exceptions in it |
| [The operator's door](#the-operators-door) | admin routes that do not exist unless you configure them |
| [Is this name taken?](#is-this-name-taken) | one bit, not an enumeration oracle |
| [Anti-cheat](#anti-cheat--what-it-does-and-does-not-do) | what a submitted score has to survive |
| [Score validation](#score-validation--read-this-before-trusting-a-number) | the physics the backend checks against |
| [Hardening the process](#hardening-the-process) | Landlock, no-new-privs, non-dumpable, systemd |
| [Identity and accounts](#identity-and-accounts) | passwords, tokens, and what a login is worth |

### The rules this all follows

**Nothing the server writes is ever served.** Not the leaderboards, not
the open runs, not the log, and above all not the account database.
Blocked by path, resolved the way `net/http` resolves it so a traversal
cannot walk around it, answering `404` rather than `403`.

**No default credential, anywhere.** The admin surface is not disabled
without a password — it is not registered. There is nothing to find.

**Secrets never go in a flag.** A flag is visible in `ps` to every user
on the machine. The admin credential comes from a file or, with a stated
caveat, the environment.

**One error for one class of failure.** Login answers the same way and
takes the same time whether the pilot does not exist or the password is
wrong. The name check returns one bit and nothing beside it. The admin
routes answer `404` for every refusal.

**The process asks the OS to take its privileges away** once it has
bound its port and read its files: Landlock on the three roots,
`PR_SET_NO_NEW_PRIVS`, `PR_SET_DUMPABLE(0)`, every thread. On macOS it
says plainly what it cannot do rather than pretending.

### What is not true

Two claims that were in this README and were wrong, kept here because a
security document that only lists its wins is not one:

- Writing the snapshot `0600` did **not** stop it being readable. The web
  server owned the file and served it on request. Permissions do not help
  against your own process.
- `os.Unsetenv` does **not** remove a variable from `/proc/PID/environ`.
  That is a snapshot taken at exec time. `PR_SET_DUMPABLE(0)` is what
  bounds it, and the file-based credential options exist so nobody has to
  rely on that.

Both were found by running the thing and looking, not by reading it.

### Reporting something

Open an issue. There is no bounty, this is a game about a spaceship, and
an honest "no money, but I will fix it and credit you" is better than a
policy nobody intends to fund.

## Backend

A Go service keeping high scores, top lists, mods and live presence.

**On "multiple players at the same time":** everyone flies their own run and the
shared state is the score board, not the game world. There is no netcode, no
shared physics and no live opponents on your hull. What *is* shared, and live,
is who is currently flying — the status bar shows the count, and `/api/presence`
reports each pilot's progress along the hull.

### Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | liveness |
| `GET` | `/api/stats` | — | players, runs, mods, who is flying, client-error counts, and the server's build, boot time, uptime and version floor |
| `POST` | `/api/players` | — | register anonymously; returns a bearer token **once** |
| `POST` | `/api/auth/register` | optional | register with a password, or adopt one for a pilot you already hold |
| `POST` | `/api/auth/login` | — | log in with name and password; rotates the token |
| `GET` | `/api/players/{id}` | — | profile and recent runs |
| `GET` | `/api/me` | yes | your own profile |
| `POST` | `/api/auth/available` | — | is one pilot name free? one bit, tightly limited |
| `GET` | `/api/me/hangar` | yes | coins, bars and bought mods |
| `PUT` | `/api/me/hangar` | yes | bank them against the account |
| `POST` | `/api/scores` | yes | submit a run; returns your new rank |
| `POST` | `/api/runs/start` | yes | open a run; returns the id and the secret that signs its submission |
| `GET` | `/api/scores/top` | — | top pilots — `?mod=`, `?window=day\|week\|all`, `?limit=` |
| `GET` | `/api/scores/runs` | — | best individual runs, not folded to one per pilot |
| `GET` | `/api/coop/scores/top` | — | the co-op top ten — `?window=`, `?limit=` |
| `POST` | `/api/coop/scores` | yes | post a co-op run; the host only, and the partner comes from the room |
| `GET` | `/api/mods` | — | list mods — `?sort=plays\|name\|new` |
| `POST` | `/api/mods` | yes | publish a mod |
| `GET` | `/api/mods/{id}` | — | one mod, with its config |
| `GET` | `/api/mods/{id}/top` | — | that mod's leaderboard |
| `POST` | `/api/coop/open` | yes | open a co-op game; returns the code to share |
| `GET` | `/api/coop/{code}` | — | what you would be joining: hull, seed, host, whether it is full |
| `POST` | `/api/coop/{code}/join` | yes | claim the guest slot, so the board can name you |
| `GET` | `/api/coop/{code}/host` | — | the host's socket (WebSocket upgrade) |
| `GET` | `/api/coop/{code}/guest` | — | the guest's socket (WebSocket upgrade) |
| `POST` | `/api/presence` | yes | heartbeat while flying |
| `GET` | `/api/presence` | — | who is flying right now |

### The operator tool

A password-protected web page **on its own port**, with its own API
beside it. Point a browser at `http://127.0.0.1:8001` and sign in.

![The operator tool](docs/admin-overview.png)

It exists only when a credential is configured. With none, no second
port is opened, the routes are not registered and the page is not
served — there is no default password, nothing to find and nothing to
brute-force. Everything behind it answers `404` when it refuses,
including a wrong token and a request from the wrong address: a surface
that announces itself is a surface worth attacking.

**A different port, not a different path.** The game's listener does
not have these routes at all. A request for `/api/admin/players` there
is answered by the static file handler, which has never heard of it —
not by a password check inside a handler that one proxy rule, one
middleware reordering or one mistake in `requireAdmin` stands between
the internet and `DELETE /api/admin/players/{id}`. The page itself is
compiled into the binary rather than served from the static root, which
is reachable from the public port by definition.

Five tabs:

| Tab | What it is for |
| --- | --- |
| **Overview** | the board's counters, who is flying right now, what the OS granted the process, and the one button that wipes everything |
| **Pilots** | search, read one pilot in full, edit their counters, change their password, reset them, delete them |
| **Runs** | every recorded run newest first, searchable by pilot or by run id; one run in detail with the numbers that say whether it is plausible |
| **Co-op** | the runs two pilots flew together, with how much of each one they actually flew paired |
| **Errors** | the client error reports themselves, which the public `/api/stats` deliberately withholds |

**Colours**, in the header. RUIN is the game's own palette and the
default, because whoever is looking at this usually has the game open
in another tab and a tool that looks like a different product makes
you check twice which one you are about to delete something in. That
stops being the right trade when you are reading it for an hour in
daylight, so there is SLATE, which is light, and EMBER and PHOSPHOR,
which are not. The choice is a `data-scheme` attribute on `<html>` and
is remembered per browser; each scheme is the whole palette, so none
of them leaves a panel behind in somebody else's colours.

| | |
| --- | --- |
| ![One run](docs/admin-run.png) | ![One pilot](docs/admin-pilot.png) |
| Points a second, points a hull, and how this run compares to the pilot's others — the numbers you reach for when a score does not look right | Their counters, their recent runs, and every irreversible thing you can do to the account, each behind a confirmation that names what it is about to remove |

| | | |
| --- | --- | --- |
| `POST` | `/api/admin/login` | password in, short-lived token out |
| `POST` | `/api/admin/logout` | end the session now |
| `GET` | `/api/admin/stats` | store counters, live sessions, what the OS granted |
| `GET` | `/api/admin/errors` | client error reports, contents and all |
| `GET` | `/api/admin/presence` | who is flying right now |
| `GET` | `/api/admin/players` | list and search pilots |
| `POST` | `/api/admin/players` | add one, with or without a password |
| `GET` | `/api/admin/players/{id}` | everything about one pilot, with statistics |
| `DELETE` | `/api/admin/players/{id}` | remove the pilot and all of their data |
| `POST` | `/api/admin/players/{id}/reset` | clear their history, keep the account |
| `POST` | `/api/admin/players/{id}/password` | set a new password |
| `POST` | `/api/admin/players/{id}/stats` | edit their runs and best counters |
| `PUT` | `/api/admin/players/{id}/hangar` | set their coins, gold bars and systems |
| `GET` | `/api/admin/runs` | recorded runs — `?q=`, `?limit=`, `?offset=` |
| `GET` | `/api/admin/runs/{id}` | one run, its pilot, and how it compares to their others |
| `DELETE` | `/api/admin/runs/{id}` | remove one run; the pilot's best is recomputed |
| `GET` | `/api/admin/coop` | recorded co-op runs — `?q=` matches either pilot |
| `DELETE` | `/api/admin/coop/{id}` | remove one co-op run |
| `POST` | `/api/admin/scores/reset` | wipe every recorded run — needs `{"confirm":"RESET"}` |

**Loopback only**, unless you pass `-admin-anywhere`. Most of what these
do cannot be undone, and anyone who wants them reachable from elsewhere
should have to say so and put TLS and an allowlist in front. A token
minted locally does not work from off-machine either, so a leaked one
does not travel. `-admin-addr ''` turns the tool off entirely.

**Searching runs matches a name anywhere and an id from the start.** An
id is pasted, not remembered, so a prefix is what a truncated one needs;
matching ids anywhere means a two-letter query lands in random hex, and
ids here are 32 hex characters. Searching for the pilot `ada` returned
her runs plus a scattering of other people's whose id happened to
contain `ad`.

**Login has its own rate limit**, far tighter than the API's: it is the
one unauthenticated route on that listener, and on a loopback-only
listener every attempt in the world shares one bucket. Generous enough
for an operator mistyping a password, useless for working through a
list.

**Removing one run is usually what you want.** It takes the number with
it: the pilot's `best` is recomputed from the runs still on record, so
a cheated score does not stay on their card after the run behind it is
gone. Wiping the whole board is there too, behind a typed confirmation
in the request body as well as in the page — `DELETE` on a collection
is one mistyped URL away from `DELETE` on a row.

**Editing a pilot's counters tells you when they disagree with the
runs.** `runs` and `best` are a cache maintained on submission so that
reading a player does not mean walking the score table; the leaderboard
itself is computed from the runs. Setting a best no recorded run
supports is sometimes exactly right — tidying up after removing one by
hand — and sometimes a mistake, so the answer carries both numbers and
the page colours the difference.

**Changing a password kills the pilot's session token.** Otherwise
resetting the credential of a compromised account would change nothing
for whoever was already inside it.

**Deleting takes the scores with it.** A delete that left them behind
would leave the pilot's name on the leaderboard — the one page that is
published — so the only part anybody could see would not have been
deleted. `reset` is there for when you want a clean slate instead.

Sessions last 30 minutes and live in memory, so a restart logs you out.
Every action is written to the log with the caller's address, *before*
it happens: an audit line written afterwards is missing exactly the
operations that failed halfway through.

#### Giving it a password

Three ways, in descending order of how much they leak:

```bash
# best: the plaintext never reaches the server
printf '%s' 'the password' | rnr-server -hash-password > /etc/rivets/admin.hash
rnr-server -admin-password-hash-file /etc/rivets/admin.hash

# fine: not in ps, not in the environment
rnr-server -admin-password-file /etc/rivets/admin.pw

# convenient, and it stays in /proc/PID/environ
RNR_ADMIN_PASSWORD='the password' rnr-server
```

Never as a flag value: a flag is visible in `ps` to every user on the
machine.

The environment variable is unset at startup, which stops anything the
server execs inheriting it — but it does **not** scrub
`/proc/PID/environ`. That is a snapshot of the initial stack taken at
exec time and the kernel keeps serving it whatever the process does to
its own copy. Verified by reading it back after unsetting, because the
first version of the comment above it claimed otherwise.

What bounds it is `PR_SET_DUMPABLE(0)`, which the hardening layer
applies on Linux and which hands `/proc/PID/*` to root — so another user
on the box cannot read it, and root could read anything anyway. With
`-harden off`, or on a platform without it, assume the password is
visible to anything running as the same user.

### Is this name taken?

A sign-up form has to be able to ask, and any endpoint that answers is
an oracle for "does this account exist". The honest position is that
pilot names are already public — they are printed on the leaderboard —
so existence is not the secret. What is worth protecting is everything
*else* about an account, and the cheapness of harvesting names in bulk.

`POST /api/auth/available` therefore:

- takes **one name, in full**. No prefixes, no patterns, no listing,
  nothing that can return more than one bit.
- answers with that one bit and nothing beside it. No id, no creation
  date, no "has a password", no rank. Those are what an enumeration is
  *for*, and a test fails if the response ever grows a second field.
- has **its own rate limit**, an order of magnitude tighter than the
  rest of the API — a burst of 10, then one a second. A hundred
  thousand candidate names is a day and a half from one address.
- validates the name before looking anything up, so the validator
  cannot be used to tell the two answers apart, and floors the response
  time so the handler cannot become a timing oracle.

Listing pilots exists, and lives behind the admin credential, where
enumeration is the point rather than a leak. A test asserts no
pilot-facing route returns a list of players.

| `POST` | `/api/errors` | — | client error reports; see below |

### High scores persist against your pilot, not your browser

The backend owns your best score, so it follows the pilot across machines and
survives a cleared `localStorage`. The browser keeps a cached copy purely so a
number still shows when the backend is unreachable. On connect the two are
reconciled and the higher wins.

### Identity and accounts

`POST /api/auth/register` and `/api/auth/login`. Passwords are hashed with
**PBKDF2-HMAC-SHA256 at 240,000 iterations** from the standard library,
salted per user, and the encoded form carries its own parameters so the cost
can be raised later without invalidating existing hashes. Argon2id would be
better and is what this should use if a dependency ever becomes acceptable;
PBKDF2 is the strongest thing available without one.

Login failures return one message and one status whatever went wrong, and a
miss still spends the time a real verification would — so the endpoint
cannot be used to find out which pilot names exist.

The old token-only flow still works. A pilot created before passwords
existed keeps their token and their scores, and adopts a password by
registering the same name while holding that token.

### Anti-cheat — what it does and does not do

**You cannot verify a score from a client you do not control.** The only
real verification is re-simulating the run server-side from an input
trace, and this does not do that: the game is several thousand lines of
JavaScript and the server is Go. Everything below makes cheating *cost*
something; none of it makes a score *proof* of anything.

Worth being clear about who is being stopped. In rough order of effort:

| | Who | Stopped by |
| --- | --- | --- |
| 1 | Someone who finds `/api/scores` in devtools and posts a number | the run requirement, the signature |
| 2 | Someone who replays a captured submission | single-use runs |
| 3 | Someone who posts an absurd number from a real run | the plausibility bounds |
| 4 | Someone who fast-forwards the client clock | the server's own wall clock |
| 5 | Someone who opens a run and submits without playing | the heartbeat count |
| 6 | **Someone who modifies the client, plays slowly, and lies a little at the end** | **nothing here** |

Six is inherent, and the honest position is to say so rather than imply
the board proves anything.

#### The five layers

**A run must be opened first, and spent once.** `POST /api/runs/start`
mints a run id and a 256-bit secret. A submission naming a run that was
already submitted gets `409`. Replaying a captured request therefore stops
working after the first time.

**The submission is signed.** The secret never appears in the page source
— it is handed out per run over the wire and imported straight into
WebCrypto as a non-extractable HMAC key. The client signs
`runId|points|timeSec|levels`, with the time to exactly two decimals,
and `sign()` in `internal/api/runs.go` reproduces that byte for byte;
anything else is `422`. Forging a submission means reading the secret out
of a live session rather than reading the code.

**The server times the run itself.** It knows when the run was opened, so
a claimed 400-second campaign that took eleven seconds of wall clock is
rejected regardless of what the client says its clock did. There is
**25 seconds** of slack for pauses, loading and a sloppy frame clock. This
is the check the physics bounds cannot make, because they only ever see
the numbers the client chose to send.

**Progress heartbeats are counted.** `POST /api/presence` is sent while
flying anyway, for the "who is out there" list; a run longer than a
minute is expected to have reported in at least **three times a minute**.
A long run that never once said it was in flight did not happen the way
it claims. The rate is deliberately forgiving — a dropped connection
should not void a campaign.

**The numbers themselves have to be physically possible.** That is
`internal/validate`, and it has its own section below, because getting it
*wrong* has cost real players real runs twice.

#### Everything else about the surface

- A run expires after **8 hours**, swept every 15 minutes, and open runs
  are snapshotted so a restart does not void the campaigns in flight.
- Every `/api/` route is behind a per-IP token bucket, **10 requests a
  second sustained with a burst of 40** by default (`-rate-limit`,
  `-rate-burst`).
- Bodies are capped and unknown JSON fields are rejected outright, so a
  submission cannot smuggle a field a later version might read.
- `-require-runs` rejects any score not tied to an opened run, closing the
  simplest bypass of all: not opening one. Off by default so an older
  client keeps working.
- A rejected submission deliberately does **not** burn the run. A client
  bug or a mangled request would otherwise void a legitimate campaign, and
  without the secret an attacker gains nothing by retrying.
- Tokens are 256-bit and the server stores only their SHA-256, so the
  database does not contain anything that logs anyone in.

#### What would actually prove a score

Submitting the input trace and re-simulating it server-side against the
same seed. The game is deterministic from each hull's `seed` and a fixed
120Hz timestep, so it is achievable — it needs the simulation to exist in
Go as well as JavaScript, or the server to run the JavaScript. It is a
separate piece of work and it is not done here.

### Legacy identity

Registration mints a 256-bit bearer token and the server stores only its
SHA-256. The client keeps the token in `localStorage`. There are no passwords
and no email — that is the right weight for a score board, and it means a
leaked snapshot file hands over nobody's identity. Renaming mints a fresh
identity; the old name keeps its scores.

### Mods

The game is already fully determined by a hull seed plus the values in
`src/config.js`, so a mod is exactly those two things:

```bash
curl -X POST localhost:8000/api/mods -H "Authorization: Bearer $TOKEN" -d '{
  "name": "Osmium Drift",
  "seed": 99887766,
  "config": {"SHIP": {"maxVX": 420, "dragX": 0.9}, "INTERCEPTOR": {"spawnEvery": 0.8}},
  "notes": "Denser traffic, looser ship."
}'
```

Play one at `/?mod=<id>`. Its scores go to its own leaderboard, never the stock
one. Overrides are applied against an allowlist (`SHIP`, `TURRET`,
`INTERCEPTOR`, `CAM`, `COL`) with type checking, so a mod can retune the game
but cannot reach into anything structural and break it.

### Leaderboards

One row per player — their best run in the bucket, not their best ten. Ties
break toward the faster run, then the earlier one. Buckets are per-mod and
per-window (day, week, all time).

### Score validation — read this before trusting a number

`internal/validate` derives bounds from the game's own physics. The first hull
is 12,000px and top speed is 310px/s, so hull one cannot be flown in under
**32.9 seconds** — any faster "completed" run is rejected outright. Point totals
are checked against a ceiling computed from the run's duration and the scoring
rules.

The campaign is modelled hull by hull, including the fact that the ship gets
faster with each refit and that the afterburner mod exists — a later hull is
longer but can legitimately be flown quicker than an earlier one, and a bound
that ignored that would reject honest runs. The full twenty-five-hull campaign
cannot be flown in under **1,104 seconds**.

Crucially, the floor covers **the hulls actually flown, not the hull reached**.
A run restarted on AURUM reaches hull eight having flown one, and the client
sends both numbers (`levels` and `hullsFlown`) because they mean different
things — the first to the board, the second to the validator.

**Being wrong in the strict direction is the expensive failure.** A bound that
is too loose lets a fabricated number onto the board; a bound that is too tight
only ever fires on people who really played. Both halves of this have now
happened in anger:

- The floor modelled a run out **and back**, long after the return leg was
  removed. Harmless over one hull with eight in the campaign; an outright
  rejection of honest completions at twenty-five.
- The points ceiling was built before coins, bars, coffins and treasure
  existed, so it assumed at most one pickup per kill worth at most 550. A real
  single-hull run scored **4,650,367** against a ceiling of **1,744,776** and
  was thrown away — and because the end screen said `SENDING RUN...` whatever
  the answer was, the rejection was invisible and looked like a slow network.

All three are now bounded by tests built from that exact submission
(`TestTheRunThatWasWronglyRefused`), the end screen states every outcome, and
`test/parity.test.mjs` recomputes each mirrored economy constant from
`src/config.js` so they cannot drift again.

**These are plausibility bounds, not anti-cheat.** They stop someone curling a
score of 10⁹ onto the board. They do not stop anyone who reads the rules and
submits a number just under the ceiling. Real anti-cheat means submitting an
input trace and re-simulating it server-side against the same seed — the game is
deterministic from each hull's `seed` and a fixed timestep, so that is achievable, but
it is a separate piece of work and it is not done here.

### Hardening the process

The server is small and stdlib-only, which is a good start and is not the
same as being hard to misuse. If a bug in it ever does let someone read a
path or run something, what decides how bad that is, is what the kernel
will still let the process do. `internal/hardening` narrows that, from
the inside, after the snapshot is loaded and the port is bound and before
the first request is answered.

| | Linux | macOS | elsewhere |
| --- | --- | --- | --- |
| Refuse/announce uid 0 | yes | yes | yes |
| `no_new_privs` | yes | — | — |
| Non-dumpable (no core files holding tokens) | yes | `RLIMIT_CORE=0` | — |
| Filesystem sandbox | **Landlock**, ABI 1–7 | — | — |

On Linux the process ends up able to read the web root and read/write the
data directory, **and nothing else on the filesystem**, whatever bug it
has. Everything is raw syscalls rather than `golang.org/x/sys`, because
having no dependencies at all is worth more here than the convenience.

Three rules make this safe to have on by default:

- **Degrade, do not fail.** An old kernel, a container without the
  syscall, a platform with none of it — the server starts and says what
  it could not apply. `-harden=require` inverts that. `-harden=off` turns
  it off, which is what you want under `strace`.
- **Apply late.** Landlock is irreversible, so it goes on after
  everything that needs a wide view of the filesystem has finished.
- **Say what happened.** `/api/stats` carries the report and the startup
  log prints it. A hardening layer whose state nobody can see gets
  quietly broken and stays broken.

**`CGO_ENABLED=0` is not optional here**, and the Makefile sets it.
`no_new_privs` and `landlock_restrict_self` are *per-thread* flags in the
kernel, and the Go runtime spreads goroutines over however many OS
threads it likes; the stdlib's `syscall.AllThreadsSyscall` exists for
exactly this and is refused outright in any binary that links cgo — which
a default `go build` on Linux does, through `net`'s resolver. A cgo build
therefore reports the sandbox as unavailable rather than pretending.

This was not reasoned out in advance. The first version used plain
`syscall.Syscall`, reported success every time, and failed its own check
against `/proc/self/status` about one run in four, because whichever
thread the check landed on was usually not the one that had been
hardened. A sandbox that reports success and protects an eighth of the
process is worse than none, because nobody goes looking.

The tests are the point of the whole section: `Apply()` returning
`landlock ABI 7 (2 paths)` proves three syscalls returned zero, not that
anything is denied. Landlock is irreversible, so the real check runs in a
subprocess and tries to open a file on each side of the boundary — one
test that the outside is denied, and one that the server can still reach
its own directories, because a sandbox that breaks the server is not a
hardened server.

**macOS** has a sandbox and this binary cannot reach it: it is a C API,
the public entry point is long deprecated, and getting at it means cgo.
Rather than pretend, the macOS build does what it can and says the rest
is unavailable — the answer there is a launchd job with its own user and
a `sandbox-exec` profile.

### Three roots

The server reads one directory and writes two, and they are separate
because they have three different jobs:

| flag | holds | wants |
| --- | --- | --- |
| `-dir` | the game: HTML, modules, CSS, images | **never written to.** A read-only mount, a squashfs, a container layer — the server neither needs nor asks for a write bit |
| `-state` | leaderboards, open runs, the log | writable. Losing it costs a scoreboard |
| `-accounts` | password hashes, token hashes | writable, and nowhere near the other two |

```bash
./rnr-server \
  -dir      /usr/local/share/rivets-n-ruin \
  -state    /var/lib/rivets/state \
  -accounts /var/lib/rivets/accounts
```

Both writable roots are created `0700`. An existing directory keeps
whatever mode it has — silently re-permissioning somebody else's
directory is not this program's business — but the server says so at
startup if either is readable by other users on the machine.

Nothing holding a credential belongs in the directory whose entire job
is to be published, which is why `-accounts` is its own root and not a
subdirectory of `-state`. On Linux the sandbox is told the same thing:
content read-only, the other two read-write, everything else invisible.

`-data` still works and names a single combined file, for a deployment
that predates the split. It warns, and nothing else changes — and
whatever layout it produces is still blocked from being served, which
took two attempts to get right: the first version recorded the
*directory* and skipped the files inside it as already covered, so when
that directory was the web root (which `-data ./rnr.json` makes it) the
guard dropped it to avoid hiding the game and nothing was left hidden.

The server also **refuses to start** if it finds a pre-split
`data/rnr.json` and no path flag was given. Ignoring it looks exactly
like every account having been deleted; reading it would put the
credential database back under the web root. Neither is a decision this
program should make for you.

**None of it is ever served**, however the paths are arranged. The
defaults overlap — `-dir` is `.`, so running the release tree the way it
tells you to puts both writable roots inside the directory being served.
That used to come back on request:

```
GET /data/rnr.json -> 200
```

That file holds every player's PBKDF2 password hash and the token table.
Writing it `0600` in a `0700` directory is worth doing and does nothing
about this, because the web server is its owner. The static handler now
refuses every path the server writes — the files, their `.runs` and
`.tmp` siblings, and the directories holding them — answering `404`
rather than `403`, so a refusal does not confirm the file is there.
Found by extracting the 1.0.0 archive, running it as documented, and
fetching the path the startup log prints.

### Headers

Every response carries the same set:

| header | value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'` and one source for everything else; `object-src`, `base-uri`, `form-action` and `frame-ancestors` all `'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` — the older spelling of `frame-ancestors`, for 24 bytes |
| `Referrer-Policy` | `no-referrer` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` |
| `Cross-Origin-Embedder-Policy` | `require-corp` |
| `X-DNS-Prefetch-Control` | `off` |
| `Permissions-Policy` | camera, microphone, geolocation, payment, USB, sensors and the ad-topics APIs all denied |

There is no `'unsafe-inline'` anywhere in the policy. `style-src` used to
carry it because the page had a `<style>` block; the CSS moved to
`src/game.css` precisely so that line could say `'self'` and mean it. A
policy with an exception in it protects against the attacks nobody was
going to try — so a test fails if an inline `<style>` or a `style=""`
attribute ever comes back.

`Strict-Transport-Security` is behind `-hsts` and is only ever sent on a
request that arrived over TLS. `X-Forwarded-Proto` is consulted only
with `-trust-proxy`, because on a directly exposed server any client can
send that header and satisfy the very check that is supposed to
establish the request was encrypted. An HSTS pin you did not mean is a
site you cannot reach.

**`upgrade-insecure-requests` is deliberately absent.** It rewrites every
same-origin subresource URL to `https://`, and this server speaks plain
HTTP — `-addr 0.0.0.0:8000` is the documented way to play over a LAN. On
`http://192.168.1.5:8000` the browser would upgrade `/src/main.js`,
`/src/game.css` and every image to a port with no TLS listener and load
nothing at all. It bought nothing in exchange: the game has no
third-party resources and no absolute `http://` URLs, so there is no
mixed content to fix. It shipped once and the smoke test never saw it,
because `127.0.0.1` is a potentially-trustworthy origin and the
directive exempts those.

**systemd** users get `deploy/rivets-n-ruin.service`, which does the
things a process cannot do to itself: an empty `CapabilityBoundingSet`,
`ProtectSystem=strict` with one `ReadWritePaths`, `PrivateUsers`,
`MemoryDenyWriteExecute`, `RestrictAddressFamilies=AF_INET AF_INET6`, and
`SystemCallFilter=@system-service` minus the dangerous sets. It uses
systemd's own named syscall sets deliberately: a hand-written allowlist
against a moving Go runtime is how people end up with a filter they
switch off the first time it breaks.

**SELinux and AppArmor** need no special support — the process writes one
directory and reads one, which is exactly the shape a confinement policy
wants. Point the policy at `-data`'s directory and the static root.

### Storage

An in-process store behind a `Store` interface, snapshotted to JSON (written to
a temp file and renamed, so a crash cannot truncate your data). Periodic saves
plus a final one on `SIGTERM`.

Open runs are snapshotted alongside it, to `<data>.runs`. A twenty-five-hull
campaign cannot be flown in under eighteen minutes and in practice takes a
good deal longer, so a restart in the middle of one is not a rare event — and
it used to void every run in flight: the run vanished, the submission came
back `409 no such run, or it has expired`, and the player lost a campaign to a
deploy. That is the same failure as the leaderboard rejecting an honest score,
and just as invisible from where they are sitting. A used or expired run is
not resurrected, a run that expires *while the server is down* is not
restored, and one unreadable entry is dropped rather than failing the whole
restore — losing everybody's campaign to one bad record would be a worse bug
than the one this fixes.

This is right for now and wrong later. It does not survive beyond one process,
so there is no horizontal scaling; everything is resident in memory; and top
lists sort on read rather than using an index. At a few hundred thousand scores
that stops being acceptable — the `Store` interface is there so swapping in SQL
is a contained change.

Rate limiting is a per-IP token bucket, which means players behind one NAT share
a bucket. Keying on the bearer token instead would let anyone mint unlimited
buckets by registering, so IP is the lesser evil; raise `-rate-limit` if real
players ever collide. It is not DDoS protection — that belongs in front of the
process.

## Layout

```
src/config.js     every tunable: physics, enemies, camera, palette
src/loop.js       fixed 120Hz timestep, free-running render
src/level.js      hull generation, collision buckets, pre-rendered plating
src/player.js     ship physics, flip, firing, hull collision response
src/enemies.js    turret and interceptor behaviour
src/miniboss.js   the four mid-hull minibosses
src/miniart.js    their bodies, from the same vocabulary as the attackers
src/boss.js       boss arenas, phases, weak points and the wreck window
src/towerart.js   what each hull installation looks like
src/bossart.js    the eight boss shapes and their destructible sections
src/gates.js      laser gates: the wall, the emitter, and what breaks it
src/foeart.js     the nineteen attacker bodies
src/shipart.js    the player's ship, as its marks, guns, load and mods make it
src/demo.js       the attract-mode pilot
src/score.js      difficulty multipliers, and the one way points are awarded
src/render.js     world drawing
src/hud.js        HUD and the title / game-over / complete screens
src/pool.js       fixed-capacity object pools (no allocation during play)
src/audio.js      Web Audio graph, buses, voice limiting, synthesis primitives
src/sfx.js        the 33 sound effects
src/music.js      adaptive sequencer and its instrument voices
src/net.js        backend client; degrades to offline play
src/coop.js       two-player co-op: the socket and the wire format
src/coopgame.js   co-op where it meets the game loop: the second ship
src/mods.js       mod loading and config overrides
src/main.js       the one entry point: wiring, input routing, the frame
src/game.js       state machine, collision pairs, run objective
src/foes.js       the attacker pool and every attacker's behaviour
src/pickups.js    the crate table, loot, magnetism, the haul
src/shop.js       the armourer: items, mods, and what fitting one does
src/armory.js     bombs, grenades and missiles
src/hangar.js     what survives a closed tab: coins banked and mods owned
src/settings.js   settings as data, validated on the way back in
src/sequences.js  the splash, the launch, the landing, the title backdrop
src/display.js    adaptive render scale, static mode for menus
src/touch.js      the on-screen controls: layout, hit testing, drawing
src/i18n.js       English and Swedish: t(), and the choice of language
src/messages.js   what the backend says, in the player's language
src/flags.js      the two language flags; src/lang/sv.js is the Swedish
src/errors.js     client error reporting; see below
src/projectiles.js src/particles.js src/camera.js src/rng.js src/input.js

index.html        host page, canvas, integer upscaling
package.json      test tooling only — the game has no dependencies
CHANGELOG.md      what changed, and why
Makefile          make, for the list of targets
tools/smoke.cjs   the browser smoke test: flies the game and reads pixels
tools/twopilots.cjs  co-op in two real browsers: quit, drop, resume, same hull
tools/coverage.sh the coverage gate, so CI and your machine agree
tools/make_gallery.cjs  regenerates the README images from the live game
tools/make_admin_shot.cjs  the same, for the operator tool's pages
tools/make_icons.py     regenerates favicon.ico
tools/release.sh        builds, attacks and publishes a release
test/             the client tests; see below
.github/workflows/ci.yml
deploy/rivets-n-ruin.service  a hardened systemd unit
cmd/server/       the binary: static files + API
internal/model/   shared types
internal/store/   Store interface, in-memory implementation, snapshots
internal/api/     routing, handlers, auth, rate limiting
internal/validate/ score plausibility, derived from the game's physics
internal/hardening/ asks the OS to take privileges away at startup
internal/adminui/  the operator page, compiled into the binary
internal/ws/      a WebSocket server, RFC 6455, for co-op
```

`make smoke` flies the game in a headless browser and reads pixels, asserting
the camera is finite, the world scrolls and the hull is actually drawn. It
exists because a camera signature change once left `cam.x` as `NaN`: every
state assertion still passed — score rising, ship moving, 60fps, nothing
thrown — while the screen rendered black. State tests cannot see that.

### Tests

`make check` runs everything: gofmt, vet, Go tests under `-race`, the client
tests, a JS syntax gate, and the browser smoke test. `make coverage-gate`
adds the coverage floor.

Client tests live in `test/` on node's built-in runner. `_setup.mjs` provides
deliberately inert `localStorage`, canvas and `AudioContext` stubs - anything
depending on what was actually drawn or heard belongs in the smoke test.

Two of them are not unit tests at all and earn their place anyway:

- **`test/soak.test.mjs`** plays the game headlessly for two simulated
  minutes with input arriving, and after *every* frame asserts the things
  that must never stop being true: nothing is `NaN`, no pool has
  overflowed, the camera is inside the hull, the shield is under its
  ceiling, no state is wedged. It also flies into every one of the
  twenty-five hulls. These are failures that do not look like failures from
  inside any single module — a `NaN` camera renders black while every
  health signal reads fine, and an unwinnable hull only shows up by flying
  it.
- **`test/draw.test.mjs`** executes every draw path in every state, on
  every hull, with every toggle both ways. It does **not** check that
  anything was drawn correctly — the canvas is a stub and judging a picture
  is the smoke test's job. It checks that nothing *throws*, which matters
  because `startLoop` catches, drops the frame and carries on: a renderer
  throwing sixty times a second presents as a frozen picture with a healthy
  score, a moving camera and a plausible frame rate.

### CI

`.github/workflows/ci.yml`, four jobs in parallel rather than one, because
they fail for different reasons and a single red tick tells you nothing
about which:

| Job | Gate |
| --- | --- |
| **Go** | gofmt, vet, build, `go test -race` |
| **JavaScript** | the ESM syntax gate, then the client tests |
| **Coverage** | `make coverage-gate` |
| **Smoke** | the real browser, reading pixels |

The thresholds live in `tools/coverage.sh`, not in the workflow, so
`make coverage-gate` gives the same answer on your machine as it does in
CI. A gate you cannot reproduce locally is one people learn to ignore, and
then to delete. The floor is **86%** Go and **89%** JavaScript — a notch
under where each actually sits, because a floor set to the exact current
number turns every unrelated refactor into a coverage failure; `cmd/server` is excluded
because it is `main()` — flag parsing, a listener and a signal handler —
and the only way to cover it is to start the process, which `make smoke`
already does end to end. Counting it would mean either a permanently
depressed number or tests that assert nothing in order to raise one.

The gate also prints every function under 60%, so the number comes with a
list of where to go next rather than just a verdict.

### Client error reporting

The frame loop catches everything, drops the bad frame and carries on.
That is right — a glitchy frame is recoverable and a dead loop is not —
but it is also why a renderer that throws every frame goes unnoticed. So
the exceptions get sent to `POST /api/errors` and into the server log,
along with uncaught errors and unhandled rejections. Three rules, in order
of how much they matter:

1. **Reporting cannot affect the game.** Every call is best-effort: it
   swallows its own failures, never awaits, never throws back into the
   caller. A reporter that can break the thing it is reporting on is worse
   than no reporter — tested by breaking the reporter's own internals and
   asserting the frame loop survives.
2. **One fault is not a thousand reports.** Identical faults are counted
   rather than resent, grouped by where they came from rather than by their
   text — a message that interpolates a changing value (`foe 41 is at NaN`)
   would otherwise be a new fault every frame. There is a hard per-session
   cap, and the number dropped is reported too, because hitting the cap is
   itself a signal.
3. **Nothing sensitive leaves.** The auth token is the one thing here worth
   stealing, and a stack frame or a thrown object can easily carry one.
   Anything that looks like a credential is stripped from both the message
   and the stack before a report goes anywhere.

Server side it is treated as hostile input from any browser, because it is:
unauthenticated, bounded batch, truncated strings, a fixed-size ring, and
the same per-IP rate limiter as everything else under `/api/`. `/api/stats`
reports *how much* is going wrong but not *what* — the reports carry stack
traces from other people's machines and there is no admin tier here to put
them behind. The contents go to the log.

Several exist because of bugs that shipped:

- **`test/parity.test.mjs`** reads `internal/validate/score.go` and compares
  it against `src/config.js`. The Go validator mirrors hull lengths, top
  speed, boss rewards and the whole pickup economy to decide what is
  physically possible; drift makes it reject honest runs with a 422, which
  has happened three times. Going from three hulls to eight broke four of
  these at once and this caught all four. The pickup economy was not covered
  and that is the drift that threw away a 4.65-million run; it is covered now,
  down to the treasure rate, which climbs per hull and so is derived from the
  hull count on both sides rather than written down on either.
- **`test/camera.test.mjs`** asserts the camera survives a malformed `dt`.
  A mis-ordered argument once made it `NaN`, which renders a black screen
  while score, ship and frame rate all still look healthy.
- **`test/level.test.mjs`** walks every hull asserting no vertical slice is
  fully blocked. An unwinnable hull would otherwise only surface by playing.
- **`test/boss.test.mjs`** sweeps a simulated shot across every boss from
  both sides and asserts each section is reachable and the boss is killable
  outright. THE WARDEN shipped unkillable: its middle pod sat inside the
  core's absorb box, so shots at that height were eaten before they could
  reach it — two of three pods could be destroyed and the fight could never
  be finished. This reproduced it in one line of output.
- **`test/miniboss.test.mjs`** does the same for minibosses, and checks
  their spawn points stay clear of both aprons and the boss arena. It caught
  one being announced and then culled on the same frame whenever the camera
  had not yet caught up.
- **`test/score.test.mjs`** greps the whole of `src/` for a bare
  `game.score +=`. Points are awarded at sixteen places; a difficulty that
  pays more has to pay more at all sixteen, and the fifteen-of-sixteen
  version of that bug is invisible from in front of the screen.
- **`test/projectiles.test.mjs`** asserts a homing missile turns at exactly
  its stated rate and that its *speed never changes* — a missile that
  accelerated while turning would be unavoidable — and that a reused pool
  slot does not leave an ordinary bullet homing.
- **`test/music.test.mjs`** checks the form and the melodies: that the hook
  index walks each four-bar phrase exactly once in order, that every note of
  every tune over every chord lands in the audible range, and that no two
  hulls in sequence play the same tune. The music cannot be heard from here,
  so what can be checked is checked.
- **`test/gates.test.mjs`** walks every hull and asserts no emitter is
  generated inside a block — a gate whose emitter cannot be shot is a hull
  that cannot be finished — and that the beam holds the ship at its clear
  distance with the thrust held down, rather than merely bouncing it, which
  enough speed would push through.
- **`test/shields.test.mjs`** drives a real death through the real update
  loop with a leech clamped on. A leech attached when a hull was lost used
  to survive the explosion and still be attached to the replacement, so one
  bad grab drained every remaining ship in turn and ended the run. The guard
  inside the leech's own update could never fire — death switches the game
  to `dying` in the same frame, and attackers are not updated in that state
  at all — so the test has to go through `update()`, not through the helper.
- **`test/radar.test.mjs`** asserts the three bands stack without
  overlapping and that no gun on any hull reaches into the radar's band.
- **`test/screens.test.mjs`** measures the help, settings and overview
  layouts, and asserts the attract pilot only presses keys the game binds.
  The fitted-mods list used to grow a row per mod with no bound: with
  everything bought it ran straight through "ENTER TO LAUNCH" and the
  armourer prompt under it, which is a bug you can only see once you own
  enough mods to see it.
- **`test/screens.test.mjs`** also measures the help and settings layouts. The
  twelfth setting pushed the per-row explanation straight into the footer
  under it, which is the kind of thing that is only ever noticed in a
  screenshot; both layouts are data now and both are measured. It also
  asserts every key the help page names is a key `input.js` binds.
- **`test/art.test.mjs`** asserts every attacker kind has a body of its
  own — a missing one silently falls back to a warder, so a leech would
  just quietly be drawn as something else — and that each of the eight
  marks is at least as much ship as the one before it on every axis, while
  staying within sane bounds of the hitbox it is drawn around. It also
  draws every mark against every gun level, load and mod combination,
  because a throw in the renderer blacks the whole frame.
- **`test/mods.test.mjs`** asserts no two shop rows share an id. The Tractor
  Coils upgrade and the Lodestone mod both used `magnet`, so anything that
  looked a row up by id got whichever came first.
- **`tools/optimise_gallery.py`** measures the most saturated pixel before
  and after quantising and fails the build if it drops by a quarter. It was
  written after noticing that every README image had been losing most of its
  colour — the hull themes went from 200 saturation to 42 — because median
  cut allocates its palette by area and these screenshots are 95% dark hull.

Run the Go tests with `go test ./...` (and `-race`, which the suite is clean
under — it covers concurrent submission and concurrent store access).

Everything you'd want to tune while playtesting lives in `src/config.js`. The
game object is exposed as `window.game` for poking at from the devtools console.

## Known gaps

These are the honest ones. Several entries here used to describe a slice
that no longer exists — an absent shop, an absent landing, three hulls — and
a stale gap list is worse than none, so this is current as of the version in
`src/config.js`.

**It has now been played, once, by one person.** That run reported it as
fun and unbalanced, and two specific things came out of it — the gun
progression was far too fast, and a legitimate 4.65-million score was being
refused by the server. Both are fixed. Everything below is what one
playthrough does not settle.

- **Balance is mostly still first guesses, and there is a great deal of
  it.** Twenty-five hulls, twenty-five bosses, four minibosses, nineteen
  attacker types, twenty-three tower types, laser gates, deflector shields,
  four treasure tiers, thirteen mods, the coin economy, the refit curve,
  the end-of-hull bonus and the four difficulty settings were picked by
  reasoning about them. Only the opening hulls have actually been flown.
- **The two things that were just retuned are retuned by simulation, not
  by playing.** Gun upgrades now decay in the crate table and the free
  per-hull grants are spaced out; the curve was checked by running the
  drop table several hundred campaigns deep, which says the guns reach
  their ceiling around hull eighteen instead of hull three. Whether
  eighteen *feels* right, and whether the plateau between cap rises is
  anticipation or boredom, a simulation cannot say.
- **Coins and mods now persist between sessions, which is a balance change
  and not only a convenience.** Banking a haul means a later run can start
  rich. In-run upgrades are deliberately kept out of it, but nobody has
  played enough runs in a row to find out whether the hangar makes the
  early hulls trivial.
- **The deep campaign is a curve, not a design.** Hulls nine to
  twenty-five are generated: the numbers escalate correctly and nothing is
  left out of a hull by accident, but no one of them is *about* anything
  the way the first eight are. A twenty-five hull run is also somewhere
  around forty minutes, which nobody has sat through.
- **The attract pilot has never been watched for long.** It flies the real
  game and the tests prove it presses real keys, but whether it looks like
  someone playing — or like a machine bouncing off walls — is not
  something a test can answer. Whether a run
  outgrows its hull, whether RUIN is hard or merely tedious, and whether
  stopping for a BULWARK is ever worth the coins are open questions. The
  numbers are all data: `LEVELS`, `BOSSES`, `LEVEL_UP`, `PICKUP`, `ARMORY`
  and `DIFFICULTY` in `src/config.js`, and `KINDS` in `src/miniboss.js`.
- **The music is unheard by me.** The techniques are the real ones a SID
  used, the form and the melodies are written rather than generated, and
  the tests prove every note is in key and in range — but whether the hooks
  are any good is not something a test can tell you. Eight tunes written
  deaf is eight chances to be wrong.
- **The graphics are unjudged.** Bloom strength, foreground density and the
  surface shading are tuned by eye against screenshots, not by playing.
  Bloom in particular is easy to overdo. The eight boss shapes, the eleven
  attackers, the twenty-five ship marks and the radar strip were all drawn
  against still frames; whether any of it reads at speed with forty bullets
  on screen is a different question, and a fully fitted Mark VIII is
  certainly busy.
- **Coverage counts execution, not judgement.** Both sides clear 85%, and a
  good part of that comes from a soak test that plays the game and a draw
  test that executes every render path. Those prove nothing throws and no
  value goes to `NaN`; they do not prove anything looks right. The browser
  smoke test asserts pixels were drawn, not that they were the right ones.
  Audio is the thinnest of all — nothing anywhere checks what is heard.
- **The world and the UI are separate canvases.** The adaptive scaler
  protects the frame rate by rendering the world at fewer pixels and
  letting the compositor stretch it, which costs nothing. It used to do
  that by shrinking the whole backing store — so on a wide window the
  canvas was 640px across and every glyph in the HUD went to mush the
  moment gameplay started, then came back sharp in the menus. Reported
  from play as "the text in the HUD gets blocky". The UI layer now sits
  on top at the window's own resolution and is never upscaled. The first
  attempt kept one canvas and upscaled an offscreen world buffer in
  software: correct, and it halved the frame rate.
- **Switching the canvas composite mode is the expensive thing**, by a
  distance, and far out of proportion to the pixels it blends. Eight
  MONITORs on screen cost **15.7ms a frame** when each of their three
  engine plumes switched to `lighter` on its own, and **0.3ms** when
  the ship switches once and draws all three — for pixel-identical
  output, verified by rendering every body in both builds and
  comparing the PNGs.

  Why canvas2d punishes it so heavily is not something this project
  can answer; the measurement is repeatable and that is what the code
  is written against. `engine()` is split into a bell and a plume so a
  multi-engined ship can batch, and a test asserts one round trip per
  ship rather than one per engine — timing cannot be asserted on a
  shared machine, but the invariant behind it can.

  Measured with an interleaved A/B harness. A first attempt measured A
  then B and reported that six weavers cost as much as six monitors,
  which is nonsense; a container whose speed drifts over seconds
  attributes the drift to whichever change was measured second.
- **HUD text uses the system monospace font**, not a bitmap font, so it does
  not scale as crisply as the rest of the art.
- **Anti-cheat is defence in depth, not proof.** See the backend section for
  what it does and does not establish.
- **No mod browser in-game.** Mods are published over the API and played via
  `/?mod=<id>`; there is no UI for discovering them yet.
- **The adaptive scaler still climbs slowly.** Menus are sharp now because
  they ignore the cap, but gameplay itself takes about twenty seconds of
  flying to reach the resolution a machine can actually hold. The pacing is
  deliberately cautious and has never been tuned against real hardware.
- **Single-process storage.** JSON snapshots, no SQL, no horizontal scaling.
- **Account recovery needs a password.** A pilot who never set one is only
  the token in `localStorage`: lose it and that identity is gone, though
  their scores stay on the board under the old name.

## Licence

GPL-3.0

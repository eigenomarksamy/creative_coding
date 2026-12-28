# creative coding: dev plan

the one dev plan for `creative_coding` (this repo). its work runs in lanes, which share this file's rules, vocabulary, checklist, decisions and log:

- **worlds and engines (CC)** grows the repo from a gallery grouped by toolkit into a collection of interactive generative engines. each engine explores one visual language, mathematical system, or idea, and visitors can watch it, steer it, or build with it.
- **seven levels (SL)** makes the static art behind the seven reading tracks: 49 level images and 2 connection diagrams.
- **ecosystem onboarding (EO)** makes the repo discoverable and coordinated in the eigenomar ecosystem, without changing how it is built or delivered.
- **quality (QA)** puts every part of the repo under test, and runs the tests on every pull request.

**reading guide.** §0 is the state of every lane, the queue of tickets to pick up next, and how to add work. §1 describes the repo as it is. §2 and §3 are the rules and vocabulary that every lane uses. §4 holds the lanes and their tickets: §4.1 worlds and engines, §4.2 seven levels, §4.3 ecosystem onboarding, §4.4 quality. §5 is the checklist each ticket must pass. §6 records the design decisions. §7 is the backlog. the log at the bottom records what has shipped, in every lane.

---

## 0. state

the work runs in lanes. each lane has its own ticket prefix, ticket table and order, in its subsection of §4, and everything else in this file is shared. when a ticket ships, update its lane's row here.

| lane | prefix | what it builds | tickets | next | done |
|---|---|---|---|---|---|
| worlds and engines | CC | interactive generative engines, and world-based discovery in the gallery | §4.1 | CC17 (emotional noise: core), which needs nothing, then CC18, which publishes it. milestone 1 is complete (2026-11-28, merged in `168a7ec`), and the other new engines wait in §7 | CC1, CC2, CC3, CC12 (2026-11-03), CC4, CC14 (2026-11-05), CC5, CC13 (2026-11-07), CC11a (2026-11-18), CC6, CC7, CC11b (2026-11-24), CC8a, CC8b, CC16 (2026-11-25), CC15 (2026-11-27), CC9, CC10 (2026-11-28) |
| seven levels | SL | static pycairo art for the seven reading tracks | §4.2 | SL5 (sound), whose need, SL3, is done, and which comes after SL4, done. the universe and chaos tracks' fourteen images and the two connection diagrams are in the registry's folder, with information.3 from SL3's pilot | SL0 (2026-11-13), SL1 (2026-11-14), SL2, SL3 (2026-11-19), SL4 (2026-11-20), SL10 (2026-12-23) |
| ecosystem onboarding | EO | the repo's place in the eigenomar ecosystem: a manifest, the shared Claude rules, issues in the ecosystem's Project, and the portability gaps | §4.3 | EO11 (the product's documents), then EO12 and EO14. the ecosystem's standards each one needs, in `meta-eigenomar`, are done | EO1, EO4 (2026-11-12), EO2, EO3, EO9, EO8 (2026-11-13), EO5, EO6, EO7, EO10 (2026-11-14) |
| quality | QA | tests for every sketch and the gallery's build, and the CI that runs them on every pull request | §4.4 | QA1, which needs nothing | none yet |

- **milestone 1** (worlds and engines): CC5, CC7 and CC10 are published, giving three engines in three worlds (dynamical, organic, mystic), built on the CC2–CC3 taxonomy. **done on 2026-11-28:** CC9 (`32aa330`) and CC10 (`649dc18`) reached `main` together in `168a7ec`, and the gallery deployed them.
- **scope of this repo:** CC1–CC18 (the owner approved CC12 on 2026-11-03, asked for CC13 and CC14 on 2026-11-04, for CC15 on 2026-11-20, for CC16 on 2026-11-24, and for CC17 and CC18 on 2026-12-28), SL0–SL11, and QA1 (asked for on 2026-12-06).
- **repos:** this repo is the home of every engine, algorithm, renderer, control and gallery page, served at `gallery.eigenomar.com` (§1), and `eigenomar.com` presents it under art and links to it, never copying its code (shared decision SD1).
- **tracking link:** [this file on GitHub](https://github.com/eigenomarksamy/creative_coding/blob/main/dev_plan.md) is the one link for following this work from other repos. it shows what is pushed to `main`. keep no copy of this plan anywhere else, because a copy can drift. confidential work is the exception: it never goes in this file, and the ecosystem's shared rules say where it goes (adding work, below).
- **between the lanes:** SL1 needs CC14, which is done, and no CC ticket needs an SL ticket. the open tickets of both lanes meet in `build_gallery.py` (SL1's registry, and CC7 or CC10 only if they need new vocabulary, since CC5's scan lists a new engine folder by itself), the README and this file.
- **long-term direction:** independent engines connected by their concepts, whose systems and interactions might later be combined without losing what makes each one distinct. there is no general composer until the gates in §7 are met.

**open questions for the owner** (raised by CC1):

1. ~~should this plan stay public?~~ no: `.assetsignore` excludes `*dev_plan.md` since 2026-11-03, so the plan leaves the site on the next deploy. it is still readable in the public GitHub repo. `CLAUDE.md` and `.claude/` followed on 2026-11-05, when the owner asked for them to be excluded too.
2. ~~approve CC12?~~ approved on 2026-11-03 and done.
3. ~~add `node --test &&` to the start of the Cloudflare build command?~~ no, decided by the owner on 2026-11-05. tests stay local, so run `node --test` before pushing. **revisited on 2026-12-06** by the owner: `main` accepts outside changes only through a pull request, so the tests run in CI on every pull request, and cover the sketches and the gallery's build too. QA1 does it, and replaces this answer when it is done.

### queue

a ticket's priority is its issue's `Priority` in the ecosystem's Project, which this file doesn't repeat. only an issue with none set takes this mapping: a lane's next tickets (lanes table, above) P1, and its other open tickets P2. take the earliest step whose needs are met, in either lane. tickets joined by ∥ can run at the same time in separate branches or worktrees, because they touch different files, and so can a CC ticket and an SL ticket. tickets joined by → run in that order, ideally in the same session. when tickets run in parallel, each one edits only its own rows in §4 and appends its own log line, and a conflict in this file is resolved by keeping both sides.

```mermaid
flowchart TD
  %% when a ticket ships, add it to the done class, move the next class to its lane's next ticket, and update the lanes table above
  subgraph CCL["worlds and engines (CC)"]
    CC12["CC12 flicker fixes"] --> CC2["CC2 worlds taxonomy"]
    CC2 --> CC3["CC3 world discovery"]
    CC3 --> CC5["CC5 attractor: publish"]
    CC4["CC4 attractor: core"] --> CC5
    CC5 --> CC11a["CC11a share links: attractor"]
    CC5 --> CC6["CC6 garden: core"]
    CC6 --> CC7["CC7 garden: publish"]
    CC11a --> CC11b["CC11b share links: garden"]
    CC7 --> CC11b
    CC11b --> CC8a["CC8a engine conventions: simulations"]
    CC8a --> CC8b["CC8b engine conventions: pages"]
    CC8b --> CC9["CC9 sigil lab: core"]
    CC9 --> CC10["CC10 sigil lab: publish"]
    CC14["CC14 gallery directories"]
    CC15["CC15 tab icon"]
    CC16["CC16 garden: tool dot color"]
    CC17["CC17 emotional noise: core"] --> CC18["CC18 emotional noise: publish"]
  end
  subgraph SLL["seven levels (SL)"]
    SL0["SL0 data from the briefs"] --> SL1["SL1 gallery pipeline"]
    SL0 --> SL3["SL3 kit and style pilot"]
    SL1 --> SL2["SL2 universe migration"]
    SL3 --> SL4["SL4 chaos"]
    SL2 --> SL4
    SL4 --> SL5["SL5 sound"]
    SL5 --> SL6["SL6 time"]
    SL6 --> SL7["SL7 information"]
    SL7 --> SL8["SL8 communication"]
    SL8 --> SL9["SL9 play"]
    SL6 --> SL10["SL10 connections"]
    SL9 --> SL11["SL11 close-out"]
    SL10 --> SL11
  end
  subgraph EOL["ecosystem onboarding (EO)"]
    EO1["EO1 project.yaml"]
    EO2["EO2 shared Claude rules"]
    EO3["EO3 retired site document"]
    EO4["EO4 confidential content out"] --> EO8["EO8 an issue per ticket"]
    EO4 --> EO9["EO9 shared decisions"]
    EO5["EO5 snake2 to LF"]
    EO6["EO6 sketch install notes"]
    EO7["EO7 WSL notes"]
    EO10["EO10 project.yaml off the gallery"]
    EO11["EO11 the product's documents"]
    EO12["EO12 the SCM strategy"]
    EO14["EO14 the backlog in GitHub issues"]
  end
  subgraph QAL["quality (QA)"]
    QA1["QA1 tests and CI on every pull request"]
  end
  CC14 --> SL1

  classDef done fill:#e5f4e4,stroke:#2e7d32,color:#1b3a1d
  classDef next fill:#e7f1fb,stroke:#1565c0,stroke-width:2px,color:#0d2b4e
  class CC12,CC2,CC3,CC4,CC14,CC5,CC11a,CC6,CC7,CC11b,CC8a,CC8b,CC16,CC15,CC9,CC10,SL0,SL1,SL2,SL3,SL4,SL10,EO1,EO4,EO2,EO3,EO9,EO8,EO5,EO6,EO7,EO10 done
  class CC17,SL5,EO11,QA1 next
```

green is done, and blue is the next ticket in each lane.

#### worlds and engines (CC)

| step | tickets | touches | why here |
|---|---|---|---|
| 1 | (CC12 →) CC2 ∥ CC4 | CC12: the three `canvas/*.html` scripts. CC2: `build_gallery.py`, plus a meta block in each of the three sketch pages. CC4: the new folder `canvas/strange-attractor/` and `.assetsignore` | CC2 is small and unblocks CC3. CC4 needs only CC1, shares no file with CC2, and is the riskiest ticket, so it starts early. CC12, if approved, takes under an hour and removes flicker from the live site |
| 2 | CC3 (∥ CC4 if it's still running) | `gallery/`, `build_gallery.py` | follows CC2 directly, while the item model and the facet code are still fresh |
| 3 | CC5 | `build_gallery.py` (sketch scan), `canvas/strange-attractor/` | the two branches join: CC5 needs CC3 and CC4. coming straight after CC4 keeps the engine fresh for the polish work, which is most of CC5 |
| 4 | CC11a ∥ CC6 | `canvas/strange-attractor/` ∥ the new folder `canvas/artificial-garden/` | share links and export go into the attractor while its parameters are fresh. CC6 starts after CC5 has shown what publishing needs, and gives every parameter a range from the start, so CC11b has nothing to retrofit |
| 5 | CC7 | `canvas/artificial-garden/`, `build_gallery.py` if any metadata is new | the garden is published |
| 6 | CC11b → CC8a → CC8b | `canvas/artificial-garden/`, then `canvas/lib/` and both engines: their `sim.js` in CC8a, their pages in CC8b | CC11b copies CC11a's pattern. CC8 runs straight after it, while both implementations are fresh, and its gate is met there. its two halves touch different files, but CC8b comes second, so the pages' shared code is built on the simulations' |
| 7 | CC9 → CC10 | the new folder `canvas/sigil-laboratory/`, `build_gallery.py` if any metadata is new | the sigil lab is built on CC8's conventions, which completes milestone 1 |
| 8 | CC17 → CC18 | the new folder `canvas/emotional-noise/`, `build_gallery.py` if any metadata is new | the first engine after milestone 1, and the first in the abstract world. CC17 measures first whether Canvas 2D can draw enough threads, since the rest depends on it |

**one at a time:** (CC12 →) CC2 → CC3 → CC4 → CC5 → CC11a → CC6 → CC7 → CC11b → CC8a → CC8b → CC9 → CC10 → CC17 → CC18.

the queue changes the original order in two ways. CC11 is split, so share links reach each engine right after it ships instead of being added to both later (Q6, amended). CC12 is new and optional. every hard dependency in §4 still holds.

**any time:** CC13 touched only the gallery footer and needed nothing, so it fitted between any two steps. done on 2026-11-07, after CC5. it stays out of the steps and the diagram above.

**any time:** CC15 touched only the root's new `favicon.svg`, one line in each page's head and the README, and needed nothing, so it fitted between any two steps, as CC13 did. done on 2026-11-27.

**any time:** CC16 was a bug fix in `canvas/artificial-garden/index.html` alone, and needed nothing, so it fitted between any two steps. done on 2026-11-25, riding along with CC8b, which opened that page anyway.

**CC14:** done on 2026-11-05, ahead of CC5. it stays out of the steps, and the diagram shows it only because SL1 needs it, so SL1 now waits only on SL0.

#### seven levels (SL)

**one at a time:** SL0 → SL1 → SL2 → SL3 → SL4 → SL5 → SL6 → SL7 → SL8 → SL9 → SL10 → SL11.

**in parallel:** SL3 can run alongside SL1 and SL2, because it touches only `cc_pycairo/`. SL10 was planned to run alongside SL7–SL9, after SL6's graph drawing, and was done ahead of SL5 on 2026-12-23, so SL6's graph images start from its drawing instead. the track order from SL5 on is a choice made for reuse, not a hard dependency, so a track can jump the queue if the site needs it, at the cost of rebuilding what it would have reused. §4.2.2 explains the order.

#### ecosystem onboarding (EO)

**any time:** no EO ticket touches the gallery's code, so each one fits between any two steps of the other lanes, as CC13 did. EO5, EO6, EO7 and EO10 are done (2026-11-14). EO8 needs EO4, which is done, and its other needs are outside this repo, as §4.3 says. EO11, EO12 and EO14 are ready, since the standards they need in `meta-eigenomar` are done, and touch no gallery code until EO12's workflow, if the strategy adds one.

#### quality (QA)

**any time:** QA1 adds tests and a workflow, and changes no sketch, engine or gallery page, so it fits between any two steps of the other lanes. it touches `dev.py`, so it runs on its own, not alongside a ticket that changes `dev.py`.

### adding work

- **a ticket in an existing lane:** the lane's next free number, a row in its table in §4, a node in the queue diagram and a log line. IDs are never reused or renumbered, and a split ticket keeps its number with a letter, like CC11a and CC11b.
- **a new lane:** for work with its own goal, files and order, as the seven levels have. give it a two-letter prefix that isn't taken, here or by confidential work (below), a row in the lanes table above, a subsection of §4 after the last one, with its ticket table, its own notes and its tickets, a subgraph in the queue diagram, and a log line. never a new plan file: this file is the one tracking link.
- **a decision:** the next Q number in §6, whichever lane raises it.
- **an idea not yet committed:** §7, until the owner promotes it into a lane.
- **a fact or rule for one lane only:** that lane's subsection of §4. §1–§3 and §5–§7 are for what every lane shares, and §0–§7 keep their numbers, so links to them hold.
- **confidential work:** never in this file. the ecosystem's shared rules (EO2) say where it goes. it keeps this file's lanes, prefixes and numbering, so a new ID or prefix must be free in both places.

## 1. repo facts

first observed on 2026-11-03 while restructuring this plan, then confirmed, corrected and extended by CC1 the same day. keep this section up to date. findings that affect a single ticket are written into that ticket as **from CC1** notes.

### 1.1 architecture and conventions

| area | fact | what it means for the plan |
|---|---|---|
| stack | static site with no package.json, bundler, test runner or type checker. the only build step is `python build_gallery.py`, which needs Pillow. locally that is Python 3.11 with Pillow 11.3 and node v24 on Windows. `dev.py` (since 2026-11-11, stdlib only) wraps setup, build, tests, serving and opening, and the Cloudflare build doesn't use it | in §5, "tests, type checks and build pass" means the build runs clean and any tests a ticket adds pass |
| platforms | developed from one clone on Windows since 2026-11-11, and Cloudflare's build is the build's run on Linux, for every push to `main`. `.gitattributes` keeps text files LF in every checkout, overriding Git for Windows' `core.autocrlf=true`, and since EO5 (2026-11-14) every tracked text file is LF in the index. the sketches install and render on Windows (EO6), but renders don't reproduce byte for byte across platforms, so a check against a committed render uses the README's tolerance | a clean build on Windows counts for §5. a CRLF checkout would change each sketch's `bytes` in the data |
| repo contents | 431 tracked files: 54 pycairo scripts, 91 top-level pygame scripts with `shapes/` and `utils/` helpers, their committed renders (519 MB in `cc_pycairo/gen/` and 70 MB in `cc_pygame/gen/`), the 3 canvas sketches, the gallery (`gallery/index.html`, `gallery.js`, `gallery.css`), `build_gallery.py`, two manifests (`12.txt`, `cosmos.txt`) and the deploy config | renders are committed and served as they are. thumbnails are the only processed assets |
| build pipeline | `CATEGORIES` → `build_gallery.py` → `gallery/gallery-data.js` (which sets `window.GALLERY_DATA`) and `gallery/thumbs/<category>/<stem>.jpg` (640 px, JPEG quality 80; a piece longer than 2:1 gets a bigger thumbnail, so the 2:1 window its tile crops to still gets 640 px, e.g. 320×2560 for the 375×3000 `jpger_77`). thumbnails rebuild only when the source is newer, unless `--force` is given. stale ones are pruned, and the data file is rewritten only when something besides the build time changed. metadata errors exit with code 1 before anything is pruned or written. since SL1, the build also checks the seven levels' registry and connections, and derives `cc_pycairo/gen/seven_levels/manifest.json` from them, rewriting it only when its content changes. on 2026-11-24, with artificial garden: 274 items in 4 categories and 7 groups, and a data file of 313 KB (19 KB gzipped) | every gallery change goes through this one script. keep the rule that a build which finds nothing new changes nothing |
| build output | `gallery/gallery-data.js`, `gallery/thumbs/` and, since SL1, `cc_pycairo/gen/seven_levels/manifest.json` are gitignored | run the build before viewing or deploying. the site reads the seven levels' manifest, so its fields change only together with the site's build |
| deploy | Cloudflare Workers static assets (`wrangler.jsonc`). the whole repo is served at `gallery.eigenomar.com`, and `_redirects` sends `/` to `/gallery/`. the Cloudflare build command runs `pip install` and `build_gallery.py` and nothing else, and every push to `main` redeploys | this repo is the gallery. tests don't run on deploy, by the owner's choice (§0), so run `node --test` before pushing |
| what is published | every file not listed in `.assetsignore`. that includes `README.md`, `build_gallery.py`, the scripts and manifests (the lightbox links to the scripts). this plan is excluded by `*dev_plan.md`, tests by `*.test.js`, and `CLAUDE.md`, `.claude/`, `dev.py` and `.gitattributes` by name. the largest file is 18.8 MiB, under Workers' 25 MiB limit per file | anything merged to `main` is public at once. an engine core can be reached at its URL before its publish ticket adds it to the gallery |
| item shape | category → group → item, and since CC14 a group may have `sections`, a list of folders whose pieces stay in its items with a `section` field. every item has `id`, `kind` (`image` or `sketch`), `title`, `full`, `source`, `sourceLabel`, `bytes`, `meta` and `taxonomy`, and images also have `thumb`, `width` and `height`. `meta` holds `scene`, `palette` and `variant` for render engine files, `no` and `file` for manifest entries, `track`, `level` and `file` for seven levels images (since SL1), and is `{}` everywhere else. seven levels images also have `alt` and `caption`, `null` until written. `taxonomy` (since CC2) is `{world, worlds, systems, interactions, modes, concept}`, or `null` for an unclassified piece, and the vocabulary is at `GALLERY_DATA.vocabulary` | the taxonomy stays out of `meta` (Q7) |
| item ids | an id is the file stem, and since CC2 the build fails when two items anywhere in the gallery share one. every engine page is `canvas/<id>/index.html`, so since CC5 an engine's id is its folder name, and a sketch file and an engine folder with one name fail the build | none |
| how `meta` is shown | `metaLine` in `gallery.js` puts every `meta` value that isn't already in the title onto the tile, and the lightbox lists every `meta` key with its value | taxonomy stored in `meta` would change tiles and captions, with lists printed as `a,b`, so it gets its own field (Q7) |
| current taxonomy | since CC14, `CATEGORIES` in `build_gallery.py` groups pieces by kind of work: engines (interactive since CC5, render engine), raw (pygame, pycairo), illustrations (12., 7 levels) and animated (canvas) | worlds are an axis that cuts across the directories |
| current filtering | a group can declare `facets` (keys into `item.meta`), and `collect_facets` turns them into chips. only the render engine group has any. filters live in hash params, e.g. `#/engines/render-engine?scene=fault line`. `collect_facets` keeps a facet only if it has more than one value, and collects values in a Python set, so a list value makes the build fail. since CC3, `gallery.js` filters on lists: the facet keys `world`, `system` and `interaction` read `item.taxonomy`, `world` matches primary or secondary worlds, and the worlds view builds its chips (with counts) from `GALLERY_DATA.vocabulary` in the browser. `collect_facets` was left as it is, because no group declares a list facet | a group that wants world chips declares a `world` facet, which needs `collect_facets` taught about lists first |
| curation | a manifest (`position: title: stem` per line, `#` comments) sets the order and titles of a series. `exclude_manifests` keeps a curated piece out of its directory group, so it appears once | the worlds view must also show each piece once |
| source links | the build links an image to the script whose `write_to_png("…")` or `image.save(…, "…")` names it, and otherwise guesses `<stem>.py`, or `pnger_NN.py` for `jpger_NN.jpg`. only `cc_pycairo/gen/output.png` has no source | none |
| routing | `gallery/gallery.js` uses hash routes (`#/`, `#/<category>`, `#/<category>/<group>`, filters as query params) so the gallery works when opened from `file://`. since CC3 there are also `#/worlds` (every piece, filterable) and `#/worlds/<id>` (one piece with its classification and related pieces), and the lightbox links to the piece page. since CC14 there is also `#/<category>/<group>/<section>`, and `MOVED_ROUTES` sends the old toolkit routes to their new homes with `location.replace`, keeping query strings. the build refuses a category with the id `worlds`, `pygame`, `pycairo` or `canvas` | the gallery must keep working from disk. every piece has a stable gallery URL, and a sketch also keeps its file URL |
| live sketches | there are 3: `canvas/gol.html`, `canvas/snake1.html` and `canvas/snake2.html`. each is a single file of inline JS on Canvas 2D using unseeded `Math.random`. **none reads any input**: no pointer, touch or keyboard handling, so they are autonomous, not interactive. `gol.html` runs one generation per `requestAnimationFrame`, so its speed follows the display's refresh rate, and the snakes step on a 100 ms `setTimeout`. all three restart when the window is resized. until CC12, `gol.html` gave every live cell a new random color on every frame, and `snake2.html` did the same to every segment on every step, so both flickered. since CC12, `gol.html` steps 30 generations a second on any display and colors each cell by its position, and `snake2.html` keeps each segment's hue. all three slow down under reduced motion (4 generations a second, 400 ms steps) and stop while the tab is hidden or the canvas is out of view. the title comes from `<title>` and `meta` is `{}`. since CC2, each page also carries a meta block with its classification | none of the three is interactive. strange attractor is the first piece that is (CC4), and since CC5 the gallery lists it under engines, interactive |
| how sketches are found | a sketch group's `pages` picks the shape. `files` lists `canvas/*.html` into animated, canvas, and since CC5 `folders` lists every `canvas/<id>/index.html` into engines, interactive, linking to `index.html` itself and skipping a folder without one, such as `canvas/lib/`. an engine's piece page links its `sim.js` as the source. since 2026-12-29 a page whose meta block says `"listed": false` is checked but left out of the gallery's data, while it is still served at its own address, and it must be `noindex` | a new engine needs only its folder and the meta block in its page, with no change to the build |
| how sketches are shown | the gallery shows a ▶ poster, clicking it loads the sketch in an `<iframe>` with a `title`, and "open ↗" links straight to the file. nothing pauses an iframe that has scrolled out of view, several can run at once, and an iframe is torn down only when a route change clears the view | each sketch has a stable direct URL (`/canvas/<name>.html`), and so does each engine (`/canvas/<id>/index.html`). engines must pause themselves when hidden or out of view (§2) |
| static renders | 261 images from `cc_pycairo/` and `cc_pygame/`, none of them interactive | they get worlds, set once per series (Q1) |
| JS style | `gallery.js` is an ES5 IIFE using `var` and no modules. the canvas sketches use ES2015+ (`const`, arrow functions, template literals, spread) in inline classic scripts | gallery code stays ES5. engine code may use ES2015+ in classic scripts, never modules (§2, works from disk) |
| theming | `gallery.css` is dark by design (`color-scheme: dark`), with no light/dark switch. since CC3, smooth scrolling and the card hover lift run only under `prefers-reduced-motion: no-preference`, and nothing else in the chrome moves | the §5 theme check doesn't apply yet |
| accessibility | tiles are buttons with alt text and chips are links, so both work from the keyboard. the lightbox is a modal dialog with Escape and arrow keys that gives focus back when it closes, also after stepping since 2026-11-05, and since CC3 it keeps Tab inside itself. a chip used to filter gets focus back after the view reloads, and running a sketch moves focus into its iframe. the old sketches' canvases have no label or text alternative, and strange attractor's has one since CC4, and since CC5 an about panel with its concept, instructions and keys, closed by Escape. artificial garden has the same since CC6, and since CC7 a ring the arrow keys move and enter places at, so food and stones can be placed without a pointer, and a hint announced to screen readers after each placement | each engine's publish ticket checks its canvas label |
| mobile | the gallery grids reflow with `minmax`, capped at the page width since CC3 (the image tiles are justified flex rows instead since 2026-11-03: every image in a row has the same height, around `clamp(130px, 18vw, 230px)`, and anything longer than 2:1 is cropped to 2:1 in its tile, with `TILE_MAX_ASPECT` kept equal in `gallery.js` and `build_gallery.py`), so nothing scrolls sideways at 320 px. the nav wraps, and the lightbox arrows move to the bottom under 640 px, with no swipe. the old sketches fill the window at CSS-pixel resolution (no `devicePixelRatio`) and have no touch input | engines scale their canvas to `devicePixelRatio` and handle touch themselves, as strange attractor does since CC4 |
| local tools | node v24 is installed on Windows. `node --test` finds each engine's `sim.test.js` through its default patterns (strange attractor's, and artificial garden's since CC6), and since CC8a `canvas/lib/engine-sim.test.js` too, and since CC8b `canvas/lib/engine-page.test.js`, and since CC9 the sigil laboratory's, so new engines need no setup. `python dev.py check` runs `node --test` and then the build | `node --test` is the test runner, with no dependencies (Q4). `python dev.py check` is the check before pushing |

### 1.2 existing work

the slugs are from §3. CC1 suggested the worlds and CC2 set them on 2026-11-03: these are the values `build_gallery.py` and the sketch pages now declare. CC2 differs from CC1's suggestions in four places: `gol.html` has no secondary world, `snake2.html` is abstract with glitch as a secondary, the pygame series adds abstract and perceptual for its moiré rings and op-art grids, and the snakes use the new system `agents`.

| piece | kind | count | look | system | interaction | world (secondary) |
|---|---|---|---|---|---|---|
| `canvas/gol.html` "Game of Life - Dark Mode" | live | 1 | full-window grid of 10 px cells on black, each position in its own random dark hue (which changed every frame until CC12) | cellular-automata: Conway's B3/S23 from a 30% random fill, with hard edges | autonomous, observe only | organic |
| `canvas/snake1.html` "Auto-Moving Snake" | live | 1 | 20 px grid, a blue-to-violet body, red food | one agent on a random walk, with a 10% chance to turn on each step, that restarts when it collides: agents | autonomous, observe only | abstract |
| `canvas/snake2.html` "AI Snake with Random Colors" | live | 1 | the same grid, each segment in its own random hue (re-colored every step until CC12), new food color on each meal | one greedy agent that moves along x and then y toward the food: agents | autonomous, observe only | abstract (glitch) |
| pycairo render engine (`render_engine.py`, group render-engine) | series | 126 | 7 scenes × 6 palettes × 3 variants at 2800×1600: gradient "pressure" blobs, Bézier brush lines that follow a flow angle around the blobs, dust, rings and particles | noise-fields, procedural-geometry. the only parameterized generator in the repo | static | abstract (fluid) |
| pycairo 12. | series | 13 | a curated set of Bézier brushwork, textures, flow fields and mycelium under poetic titles | noise-fields, recursive-growth | static | abstract (organic, fluid) |
| pycairo sketches | series | 34 | the rest of the pycairo one-offs: mandalas, flow fields, neural and mycelium blooms, glitch symmetry, textures, landscapes | noise-fields, procedural-geometry, recursive-growth | static | abstract (organic, geometric). the series varies most, so it is the first candidate for per-image overrides |
| pycairo cosmos | series | 7 | mathematical models (spiral galaxy, coupled oscillators, Platonic solids, curved spacetime, field lines, drum modes, spherical harmonics), each in one hue family with glows | oscillators, procedural-geometry | static | cosmic (geometric, mystic) |
| pygame sketches | series | 81 | numbered studies of shapes and polar math, each drawn once and saved as a JPG | procedural-geometry | static | geometric (abstract, perceptual) |

### 1.3 capabilities this plan asks for

| capability | exists today | gap | built by |
|---|---|---|---|
| parameters | `render_engine.py` is configured with module constants (which scenes and palettes, variants per palette, hue shift ranges), and the other scripts hardcode their values. the old sketches have only constants such as `cellSize`. since CC4, `PARAMS` in strange attractor's `sim.js` gives every parameter a default and a range, `clampParams` enforces them, and the page has sliders for them. since CC6, artificial garden's `sim.js` does the same for its eight. since CC8a, both build `defaults`, `clampParams` and `matchPreset` from their `PARAMS` and `PRESETS` with `paramSet` in `canvas/lib/engine-sim.js` | none: both engines have them, and since CC8b their sliders are built by `canvas/lib/engine-page.js` from the same `PARAMS` | CC4, CC6, CC8a, CC8b (done) |
| presets | `render_engine.py` has 6 named palettes and 7 named scenes (blob and line counts, sizes, segment lengths and so on). manifests choose and order pieces, so they are not presets. since CC4, `PRESETS` in strange attractor's `sim.js` has 4 named parameter sets, and since CC6 artificial garden's has 4 too, 5 since CC7, with mandala keeping a seed of its own. since CC9 the sigil lab has sets of rules with no seed of their own, 4 at first and 6 since CC10 curated them | none | CC4, CC6, CC7, CC9, CC10 (done) |
| seeds | `render_engine.py` derives a geometry seed and a separate color seed for each render from `BASE_SEED = 42`, and 22 other pycairo scripts seed `random` with a fixed value. the other 31 pycairo scripts, all 91 pygame scripts and all 3 sketches are unseeded. since CC4, strange attractor's `sim.js` has a mulberry32 generator, with separate geometry and color streams from one seed. since CC6, artificial garden has the same generator with soil, growth and color streams, and keeps the growth stream's position in its state, so feeding draws from it too. since CC8a, `mulberry32` and `streamSeed` are in `canvas/lib/engine-sim.js`, which both engines use, and each engine keeps only its stream constants, and the garden its generator kept in the state | Python's Mersenne Twister can't be reproduced in the browser, so no existing render can be rebuilt there | CC4, CC8a (done) |
| animation lifecycle | `requestAnimationFrame` in `gol.html` and `setTimeout` in the snakes, all restarting on resize. since CC12 they idle when hidden or out of view (`visibilitychange` and `IntersectionObserver`) and slow down under reduced motion. in the gallery, an iframe starts on click and goes away on a route change | the old sketches have no pause or reset control and no explicit teardown, and their lifecycle code is copied into each page, not shared. since CC4, strange attractor has pause, reset, and a teardown on `pagehide`. since CC5 it draws a frame only when the picture changed, and stops its loop once every path is at rest. since CC6, artificial garden does all of this with its own copy of the code, stopping once nothing it can reach is left. since CC8b both engines run on one copy, `canvas/lib/engine-page.js`, and each says only how it steps, draws and comes to rest. the old sketches keep theirs | CC4, CC5, CC6, CC8b (done) |
| image export | the Python scripts' whole output is a PNG or JPG on disk. since CC11a, strange attractor's save image downloads its canvas as `strange-attractor-<seed>.png`, and since CC11b artificial garden's as `artificial-garden-<seed>.png`, without its keyboard ring | none for the engines, which share one copy of the code since CC8b | CC11a, CC11b, CC8b (done) |
| share links | gallery views, with route and filters in the hash, and since CC3 a page per piece (`#/worlds/<id>`). since CC11a, strange attractor's hash holds its seed and every parameter, `encodeLink` and `decodeLink` in its `sim.js` read and write it, and copy link gives the address. since CC11b, artificial garden does the same with its own copy. since CC8a, `encodeLink` and `decodeLink` come from `paramSet` in `canvas/lib/engine-sim.js`, from each engine's `PARAMS`, `PRESETS` and `LINK_KEYS` | none for the engines: since CC8b, `canvas/lib/engine-page.js` writes, reads, copies and saves for both. the old sketches have no state to share | CC11a, CC11b, CC8a, CC8b (done) |
| saved settings | none (no `localStorage`) | none needed until visitor presets (§7, parked) | none |
| metadata | since CC2, every piece carries its world, systems and concept in `item.taxonomy`, alongside the filename fields for render engine images, `no` and `file` for manifest entries, and `<title>` for sketches | none | CC2, done |
| mobile interaction | gallery grids reflow, and since CC4 strange attractor takes taps and scales to `devicePixelRatio`, as artificial garden does since CC6. since CC9 the sigil lab takes drags too, with `touch-action: none` on its canvas | none of the old sketches has touch input or `devicePixelRatio` scaling. CC5, CC7, CC9 and CC10 checked the engines with emulated touch at phone and gallery-card sizes, CC10 in Firefox and WebKit too, but no engine has been tried on a real phone, and a swipe on the running sigil lab draws instead of scrolling the gallery | CC5, CC7, CC9, CC10 (done, emulated) |
| tests | since CC4, `node --test` runs `canvas/strange-attractor/sim.test.js`, and since CC6 `canvas/artificial-garden/sim.test.js` too, since CC8a `canvas/lib/engine-sim.test.js`, since CC8b `canvas/lib/engine-page.test.js`, for the parts of the shared page code that run under node, and since CC9 `canvas/sigil-laboratory/sim.test.js` | they run locally only, by the owner's choice (§0, question 3), and the pages have no committed tests: they are checked in a browser by each ticket | CC4, CC6, CC8a, CC8b (done) |

## 2. constraints

these apply to every ticket in every lane, as far as they fit: the seven levels are static images, so the rules about interaction, motion and runtime don't reach them. text in parentheses says how a rule applies in this repo.

- **minimal shell, rich insides.** the gallery interface stays restrained, while individual engines can be intricate, colorful and computationally expressive.
- **concept before aesthetics.** each engine investigates an idea, such as causality, emergence, perception, entropy or infinity, rather than only producing an attractive pattern.
- **reuse after the second use.** build one engine completely before extracting anything shared, and don't build a framework early.
- **independent experiences.** each published engine has a stable URL and runs without loading any other experiment (each engine is its own folder, `canvas/<id>/`, with `index.html` as its page).
- **deterministic where possible.** the same seed and parameters give the same initial state.
- **exploration without instruction.** a visitor understands the basic interaction within seconds. advanced controls are available but stay out of the way.
- **accessible by design.** support reduced motion, pause and reset, keyboard use and responsive canvases, give alternatives to anything that depends on audio, and never flash rapidly.
- **bounded performance.** scale workloads to the device, pause when the engine is hidden or off-screen, and release resources on teardown (here that means the tab is hidden, the iframe is removed, or the visitor leaves the page).
- **local-first.** no accounts and no backend. saved settings stay on the visitor's device.
- **preserve existing work.** audit before replacing structures, adding dependencies or rebuilding features. existing URLs and routes keep working.
- **works from disk.** this rule comes from §1, not from the original guardrails. the gallery opens from `file://`, and Chromium blocks ES-module imports there, so shared JS must be loaded as classic scripts or inlined.

## 3. vocabulary

### worlds

a world is an experiment's artistic identity. worlds are categories for discovery, not separate code architectures. each experiment has one primary world and any number of secondary worlds, and it appears once under every world it belongs to, without being duplicated.

| slug | identity | concepts |
|---|---|---|
| abstract | expressive, nonrepresentational compositions | chaos, emotion, entropy |
| geometric | patterns, symmetry, transformations, fractals | order, repetition, precision |
| mystic | sigils, celestial diagrams, symbolic structures | ritual, symbolism, transcendence |
| mechanical | gears, linkages, kinetic sculptures | causality, interdependence, rhythm |
| organic | growth, branching, evolving organisms | life, adaptation, emergence |
| fluid | liquid motion, turbulence, diffusion | flow, transformation, continuity |
| cosmic | orbits, gravitational systems, celestial structures | scale, infinity, spacetime |
| glitch | distortion, feedback, digital corruption | instability, noise, fragmentation |
| typographic | generative lettering, glyphs, procedural poetry | language, meaning, communication |
| perceptual | optical illusions, moiré patterns, impossible forms | ambiguity, perception, paradox |
| dynamical | attractors, phase spaces, nonlinear simulations | determinism, complexity, chaos |
| topographic | generative terrain, contours, imaginary landscapes | space, geography, formation |

### composition model

an experiment is described along three independent dimensions: its **world** (how it looks and feels), its **system** (the rules that drive it) and its **interaction** (how the visitor influences it). for now this is only a convention for metadata and design. a general-purpose composer is parked (§7).

CC2 finalized these slugs on 2026-11-03 and added `agents`. the canonical lists are the constants at the top of `build_gallery.py`.

| system slug | meaning |
|---|---|
| particle-fields | particle fields and flocking |
| attractors | attractors and dynamical systems |
| cellular-automata | cellular automata |
| reaction-diffusion | reaction-diffusion |
| recursive-growth | recursive growth and L-systems |
| oscillators | oscillators and coupled systems |
| procedural-geometry | procedural geometry |
| noise-fields | noise fields and turbulence |
| constraints | physical constraints and linkages |
| image-feedback | image transformations and feedback |
| agents | autonomous agents following simple rules (added by CC2 for the snakes) |

| interaction slug | meaning |
|---|---|
| pointer | pointer attraction and repulsion |
| gesture-drawing | gesture drawing |
| touch-drag | touch and drag |
| parameter-manipulation | parameter manipulation (CC2 chose this over `parameter-mutation`) |
| rule-mutation | rule mutation |
| placement | placing obstacles or resources |
| sound-input | sound and rhythm input |
| autonomous | autonomous evolution |

**modes.** declare only the modes that give meaningful behavior:

- `observe`: the system evolves on its own, with optional parameter controls.
- `intervene`: the visitor disturbs or redirects the system.
- `compose`: the visitor builds patterns, structures or rules with the engine.

**example compositions** (world + system + interaction):

- mystic + particle-fields + gesture-drawing: procedural sigils that dissolve into constellations.
- mechanical + oscillators + sound-input: a kinetic machine that responds to rhythmic patterns.
- organic + cellular-automata + placement: an artificial ecosystem the visitor influences indirectly.
- cosmic + attractors + parameter-manipulation: a miniature universe whose trajectories change with its physical constants.

### metadata (Q1, Q2, Q7)

the vocabulary (the worlds and the tags above) lives as Python constants in `build_gallery.py`. the build rejects unknown values and passes the vocabulary into `gallery-data.js`.

**engines and live sketches** carry a JSON block in their own page. the build reads it, and the page can read it to show its own title and concept, which also works from disk:

```html
<script type="application/json" id="meta">
{
  "id": "strange-attractor",
  "title": "strange attractor",
  "world": "dynamical",
  "worlds": ["abstract", "geometric"],
  "systems": ["attractors", "particle-fields"],
  "interactions": ["parameter-manipulation", "pointer"],
  "modes": ["observe", "intervene"],
  "concept": "determinism and chaos"
}
</script>
```

`world` is the one primary world, `worlds` lists optional secondary worlds, and `concept` is a short line on what the piece explores. live sketches must have `interactions` and `modes`. `id` and `title` are optional: `id` must match the file name, and `title` overrides `<title>`.

the build resolves every piece's fields into `item.taxonomy`, filling in empty lists and a `null` concept. a piece that declares nothing is unclassified: it builds with `taxonomy: null` and a warning. anything malformed or outside the vocabulary fails the build with exit code 1.

**image series** set the same fields once on their group in `CATEGORIES`, and every image in the group inherits them. `interactions` and `modes` don't apply. per-image overrides can come later if a series needs them.

```python
{
    "id": "cosmos",
    # ...existing fields...
    "world": "cosmic",                 # the real values since CC2
    "worlds": ["geometric", "mystic"],
    "systems": ["oscillators", "procedural-geometry"],
    "concept": "the universe as mathematical structure",
}
```

---

## 4. tickets

sizes are the ecosystem's, the same value as each issue's `Size` in the ecosystem's GitHub Project: **xxs** takes minutes, **xs** under an hour, **s** an hour or two, **m** fills one session, **l** two or three, **xl** four to six and **xxl** more. **tbd** means an open decision, a gate or work not yet planned decides it. anything over **m** is split before work starts, so an **l** is a split still to make. in the "needs" column, a ticket ID is a hard dependency, and "after X" is only a choice of order.

each lane below has its own ticket table, followed by its notes and its tickets: §4.1 worlds and engines, §4.2 seven levels and §4.3 ecosystem onboarding. a new lane goes after the last one (§0, adding work).

### 4.1 worlds and engines (CC)

world-based discovery in the gallery, and the interactive generative engines.

| ID | ticket | size | needs | status |
|---|---|---|---|---|
| CC1 | repository and gallery audit | xs | none | done |
| CC2 | worlds taxonomy and metadata | xs | CC1 | done |
| CC3 | world-based gallery discovery | m | CC2 | done |
| CC4 | strange attractor: core | m | CC1 | done |
| CC5 | strange attractor: publish | m | CC3, CC4 | done |
| CC6 | artificial garden: core | m | after CC5 | done |
| CC7 | artificial garden: publish | m | CC6 | done |
| CC8a | reusable engine conventions: the simulations | s | CC5, CC7, CC11a, CC11b | done |
| CC8b | reusable engine conventions: the pages | m | CC8a | done |
| CC9 | sigil laboratory: core | m | CC8b | done |
| CC10 | sigil laboratory: publish | m | CC9 | done |
| CC11a | share links and image export: strange attractor | xs | CC5 | done |
| CC11b | share links and image export: artificial garden | s | CC7, CC11a | done |
| CC12 | flicker and lifecycle fixes for the three old sketches | xs | CC1 | done |
| CC13 | footer button to eigenomar.com | xs | none | done |
| CC14 | gallery directories | m | none | done |
| CC15 | the ecosystem's tab icon | xs | none | done |
| CC16 | artificial garden: the tool's dot follows the seed | xs | none | done |
| CC17 | emotional noise: core | m | none | open |
| CC18 | emotional noise: publish | m | CC17 | open |

**order:** the queue in §0 sets the order. CC4 needs only CC1, so it runs alongside CC2–CC3. CC11a and CC11b both come before CC8, so that share links and export exist in two engines before anything is extracted (Q6).

#### CC1 · repository and gallery audit · xs

- **do:**
  - inspect the repo structure, rendering technologies, how experiments are organized, routing and deployment. §1 is a first pass.
  - list the existing engines with the visual style, system and interaction of each.
  - check what exists for parameters, presets, seeds, animation lifecycle, export and mobile interaction.
  - confirm the deployment target. this is already answered in §1: the repo deploys to `gallery.eigenomar.com`.
  - record which proposed capabilities already exist and which are genuinely missing.
  - document the current architecture and conventions.
- **output:** an updated §1 in this file, plus the README if a convention is worth stating there.
- **done when:** the structure, deployment, existing experiments and gaps are documented, and existing features are mapped to this plan without being rebuilt.
- **not here:** rewrites, new dependencies, new experiments.
- **result (2026-11-03):** §1 rewritten as architecture (§1.1), existing work (§1.2) and capabilities (§1.3). findings went into CC2–CC6 and CC11 as **from CC1** notes, Q6 was amended, Q7 and CC12 were added, and the queue in §0 replaced the old order. the README gained an "adding work" section.

#### CC2 · worlds taxonomy and metadata · xs

- **decided:** Q1, Q2 (format in §3), Q7.
- **do:**
  - define the 12 worlds and the tags from §3 as Python constants in `build_gallery.py`, finalizing the slugs.
  - pass the vocabulary into `gallery-data.js`.
  - read the JSON metadata block from each live sketch page, and the series-level fields from each group in `CATEGORIES`, into `item.taxonomy` (Q7).
  - require `interactions` and `modes` for live sketches only.
  - give pieces with incomplete metadata a fallback.
  - classify the existing image series and the three existing sketches.
- **from CC1:**
  - an image series can emit its fields once, on the group, with `gallery.js` falling back from the item to its group, rather than copying them onto 261 items. (CC2 copied them onto each item instead: one place to read, room for per-image overrides, and only 3 KB more gzipped.)
  - make the build fail when two items share an id. ids are file stems and all 264 are unique today, but nothing checks that.
  - no §3 system slug fits the two snakes, which are single agents following simple rules. add one, such as `agents`, or file them under the nearest existing slug.
  - all three sketches are `autonomous` and `observe` only, because none of them reads any input. the canvas group's blurb ("click a preview to interact with it") claims more than that, so reword it.
  - §1.2 suggests a world for each series and sketch.
- **done when:** existing pieces are classified without any change to how they run, and unknown or invalid values fail the build.
- **not here:** generating experiments from metadata, or changing the gallery interface.
- **result (2026-11-03):** vocabulary constants (`WORLDS`, `SYSTEMS`, `INTERACTIONS`, `MODES`) and validation are in `build_gallery.py`. all 5 image series and the 3 sketches are classified (§1.2), and the sketches got meta blocks without any change to how they run. the build fails on unknown slugs, wrong types, unknown fields, a primary world repeated as a secondary one, missing `interactions`/`modes` on a live sketch, `interactions`/`modes` on a series, a mismatched `id`, malformed or duplicate meta blocks, and duplicate item ids. checked with 33 cases against throwaway repos, none of which wrote a data file on failure. apart from `taxonomy` and `vocabulary`, the data file differs only in the canvas blurb, now "click a preview to run it.", and the three sketches' `bytes`. the README documents the meta block.

#### CC3 · world-based gallery discovery · m

- **decided:** Q3.
- **do:**
  - add a `#/worlds` view that gathers pieces from every toolkit, and reserve `worlds` as a route name. the toolkit views stay as they are.
  - make it the "all" view, filtered with the existing chips through query params, e.g. `#/worlds?world=dynamical&system=attractors`.
  - make a world filter match a piece's primary or secondary worlds. `applyFilters` in `gallery.js` currently needs an exact match, so it must also match values inside lists.
  - link to the worlds view from the home page.
  - show each experiment's title, preview, world and short concept.
  - link related experiments through shared worlds, systems or interactions.
  - keep the controls compact and the existing minimal look.
  - give each experiment a stable URL.
  - make filtering usable with the keyboard and keep motion low.
- **from CC1:**
  - `collect_facets` collects values in a Python set, which fails on lists, and drops any facet with only one value. `applyFilters` needs an exact match. both need to handle list values and read `item.taxonomy` (Q7).
  - the lightbox doesn't change the hash, so an image has no gallery URL. a route for each item, such as `#/worlds/<id>`, gives every piece a stable URL and gives related links a target. ids are unique once CC2's check is in.
  - when editing `gallery.css`, put smooth scrolling and the card hover lift behind `prefers-reduced-motion: no-preference`. the lightbox doesn't trap Tab yet.
- **from CC2:**
  - read `item.taxonomy`, which is resolved on every item, and the labels in `GALLERY_DATA.vocabulary` (`worlds` with `identity` and `concepts`, then `systems`, `interactions` and `modes` with `label`). nothing in `gallery.js` reads either yet.
  - `taxonomy` is `null` for an unclassified piece. none exists today, but the worlds view still has to handle one.
  - all 264 pieces are classified, and 8 of the 12 worlds have pieces. abstract, geometric, organic and cosmic are primary worlds, while perceptual, fluid, mystic and glitch appear only as secondary ones. mechanical, typographic, dynamical and topographic stay empty until engines arrive, so hide or dim chips that would match nothing.
- **done when:** visitors can find experiments by world, open them directly and move between related pieces, and all existing gallery routes still work, including from `file://`.
- **not here:** a recommendation engine, complex multi-dimensional search, automatic visual generation, making worlds the home page (revisit after milestone 1).
- **result (2026-11-03):** `#/worlds` lists every piece with live sketches first. each series gets a section headed by its world, systems and concept, and each sketch card carries its own. chips for world (all 12, empty ones disabled), system and interaction (shown only when more than one value is in use) carry counts that follow the other active filters. a chosen world shows its identity and concepts. `#/worlds/<id>` shows the preview, the concept, linked world/system/interaction chips, the series, the file, and up to 6 related pieces, ranked by how many tags they share, with a series counting once. the home page has a worlds card and the nav a worlds link. the build refuses a `worlds` category. side fixes: reduced-motion guards, the lightbox Tab trap, chip focus restored after filtering, focus moved into a running sketch, and grids and the nav fit at 320 px. the toolkit views render the same DOM as before apart from the nav link and two chip attributes (checked on 9 routes against the old `gallery.js`). 46 behavior checks pass in headless Chrome from `file://`. `collect_facets` didn't need to change (§1.1).

#### CC4 · strange attractor: core · m

world **dynamical** · concept: determinism, chaos and sensitivity to initial conditions.

- **decided:** Q4, Q5.
- **layout:** `canvas/strange-attractor/` holds `index.html` (the page), `sim.js` (the simulation) and `sim.test.js` (the tests).
- **do:**
  - implement one nonlinear attractor with deterministic initialization, using a small seeded random-number generator instead of `Math.random` and a fixed time step.
  - keep numerical integration in `sim.js`, separate from canvas rendering. write it as a classic script that sets a global in the browser and assigns `module.exports` under node.
  - render evolving trajectories with adjustable parameters.
  - support basic pointer interaction or parameter manipulation.
  - add pause, reset and a small set of presets.
  - test the integration behavior and the deterministic initialization with `node --test`. an attractor built only from `+ − ×` (Lorenz-type) gives identical trajectories in every browser, so its tests can check exact values. `sin`/`cos`-based ones (Clifford, de Jong) can drift between browsers.
  - add `*.test.js` to `.assetsignore` so tests aren't published.
- **from CC1:**
  - write ES2015+ in classic scripts, like the canvas sketches. `gallery.js` stays ES5 (§1.1).
  - give every parameter a default and a range now, because CC11a clamps restored values to them.
  - scale the canvas to `devicePixelRatio`, which no existing sketch does, and pause on `visibilitychange` and when out of view, because the gallery never pauses an iframe.
  - keys reach the engine only while its iframe has focus, so every control also needs a pointer or touch target.
  - `render_engine.py` is the closest prior art: separate seeds for geometry and color, and presets as named dicts of parameters. reuse the idea, not the code.
  - the folder is public as soon as it is on `main`, before CC5 lists it in the gallery.
  - if the owner agrees (§0), add `CLAUDE.md` and `.claude/` to `.assetsignore` in the same edit. this plan is already excluded.
- **done when:** a visitor can watch a working attractor, change its behavior and reset it to a reproducible initial state.
- **not here:** more than one attractor family, 3D navigation, audio reactivity, a generic simulation framework.
- **result (2026-11-05):** the Lorenz system on a fixed-step RK4 integrator (dt 0.005), in `canvas/strange-attractor/`. a bundle of paths starts a tiny seeded gap apart, reads as one bright thread, and comes apart into separate colors, which is the concept made visible. the readout shows how far apart they are. a tap or click releases the whole bundle from that point, and the faint orbit behind the paths shows the system's shape at once, also at t 0 and while paused. controls: pause, reset, 4 presets (butterfly, settling, fading chaos, closed loops), sliders for ρ, σ, β, speed, starting gap and number of paths, a seed box and a next-seed button, and keys for all of them except the sliders. lines only, with no marks at the heads of the paths. everything that feeds the state uses `+ − × ÷` and integer operations, so offsets are drawn by rejection rather than with `sin` and `log`. 27 tests pass with `node --test`, including exact values after 2000 chaotic steps that match an independent Python version bit for bit, and Chrome too, plus fourth-order convergence, the published Lyapunov exponent (0.906) and each preset's claim. 71 checks pass in headless Chrome from `file://`, with real mouse, touch and key input: pause, reset, keys, sliders, reduced motion, hidden tab, scrolled out of view inside an iframe, teardown, and sizes from 204×153 to 1280×800. the largest frame-to-frame change in brightness is 0.36%, against 10% for a flash. the build is clean with 264 items, because the scan doesn't reach the engine until CC5. the owner then asked for `CLAUDE.md` and `.claude/` to be excluded, which is done, and for tests to stay out of the deploy (§0).

#### CC5 · strange attractor: publish · m

- **do:**
  - integrate the engine into the gallery: extend `collect_sketch_items` to pick up `canvas/<id>/index.html` (folders without an `index.html`, like `canvas/lib/`, are skipped), and link to `index.html` explicitly, because a folder link opened from disk shows a file listing.
  - add metadata, a concept description and interaction instructions.
  - polish the trajectories, visual hierarchy and presets.
  - optimize how particles and trails are rendered.
  - check mobile interaction, reduced motion and teardown.
  - provide a stable direct link.
- **from CC1:** `collect_sketch_items` takes the id from the file stem, which is `index` for every engine page, so take it from the folder name instead.
- **from CC3:** once the scan finds the engine, it appears first in `#/worlds` and gets `#/worlds/strange-attractor`, with no gallery change needed. the gallery runs it in a 4:3 iframe (a card about 340 px wide, or the left 60% of a piece page) and moves focus into the iframe when it starts, so check the engine at those sizes.
- **from CC14:** engines go in the `engines` directory, so the scan splits by shape: `canvas/*.html` stays in `animated/canvas`, and `canvas/<id>/index.html` goes to `engines`. `#/engines` shows the render engine's grid directly while it's the only group, and becomes cards when a second group arrives. the directory's blurb is written to hold for both.
- **from CC4:**
  - the page has no meta block yet, so add the one from §3 to its `<head>`. it already has a canvas label, a note for each preset and a hint that goes away after the first tap, so the instructions build on those.
  - frame cost was only measured without a GPU: about 40 fps with 24 paths at `devicePixelRatio` 1 and 2, and 15 fps with 64 paths at 2. the strokes are the cost (60 fps with them turned off). `governTrails` only shortens trails, so at 64 paths it sits at its floor with 512 strokes a frame. measure on a real phone before optimizing.
  - keep the trails lines. marks at the heads of 24 paths would bunch into a cluster of dots while the bundle is together.
  - when every path has come to rest (settling, fading chaos), the loop keeps drawing a picture that no longer changes, and the screen is nearly empty. it could idle, and it could offer a next step.
  - a tap has no direct keyboard equivalent, because the canvas can't take focus. `n` gives a new start instead. decide whether that's enough.
  - the canvas uses `touch-action: manipulation` so a swipe still scrolls the gallery around the iframe, which is why a tap is the only canvas gesture. check that on a phone.
- **done when:** strange attractor is a complete, published, accessible experiment whose behavior can be reproduced.
- **not here:** more attractors, or composition across engines.
- **decided (2026-11-07):** a tap keeps no keyboard equivalent of its own. what a tap shows, paths that start together and part, is also what `r` (from the seed's start) and `n` (from a new start) show, and choosing a point by keys would need a cursor on the canvas. the about panel says what `n` does.
- **result (2026-11-07):** the build lists every `canvas/<id>/index.html` in a new group, engines, interactive (`#/engines/interactive`), with the folder name as its id and `index.html` itself as its link, and skips a folder without one. a sketch group's `pages`, `files` or `folders`, picks the shape, so animated, canvas still lists only the three files. the piece page links `sim.js` as the engine's source, and `#/engines` now shows two cards. apart from the new group, the data file is identical to the one the old build gives. the page has the §3 meta block (dynamical, with abstract and geometric; attractors and particle fields; parameter manipulation and pointer; observe and intervene) and takes its title and concept from it. an about panel gives the concept, what the picture shows, how to use it and the keys. only one panel opens at a time, and Escape closes it. opened directly, the page shows its title, and in a frame it doesn't, because the gallery names it. the preset's note is now in the text color, above the muted readout and hint. a frame is drawn only when the picture changed (a new trail point, a moving view or a visitor's action), so under reduced motion it draws 30 times a second instead of 60. once every path has moved less than half a pixel over a whole trail, the loop stops and the hint offers a tap to release them again. settling gets there in 28–34 s for all of seeds 1–200, fading chaos in 93 s, and butterfly and closed loops never. `fastest` in `sim.js` gives the speed this needs. measured with software raster, the cost of a frame is the length of trail drawn, 23–27 ms at 1280×800 and on a 390×844 phone at ratio 2. 1, 8, 16 or 32 bands, lines instead of curves, and dropping points under a pixel apart all land inside that spread, and `lighter` costs about a fifth, so the trails and their look are unchanged, and `governTrails` stays the bound. the presets are unchanged. 29 tests pass with `node --test`. in headless Chrome from `file://`, with real mouse, touch and key input, 42 checks of the page pass (desktop, a phone at 390×844 with touch, the 340 px card, reduced motion, rest and waking, keys, panels, hidden tab, `pagehide`), and so do 37 of the gallery (the directory, the worlds view and its filters, the piece page, focus and keys inside the frame, pausing out of view, removal on a route change, the old redirects, and the card at phone width). the build is clean with 265 items. not tried on a real phone or with a GPU, and only Chrome was checked.

<a id="cc6"></a>
#### CC6 · artificial garden: core · m

world **organic** · concept: emergence, adaptation and indirect control.

- **do:**
  - implement a small growth simulation driven by rules.
  - add environmental parameters such as growth rate, branching and resource availability.
  - let visitors influence growth indirectly by placing resources or obstacles.
  - keep the simulation rules separate from rendering, in `canvas/artificial-garden/sim.js`, laid out and tested like CC4 (Q4, Q5).
  - keep the step function in `sim.js` pure: it depends only on its arguments, with no DOM, canvas, timers or globals.
- **from CC5:** what publishing took, so the core can have it from the start:
  - the meta block in `index.html` is all the build needs. the folder appears under engines, interactive by itself, so don't give the page another name.
  - frame cost is the length of line drawn, not the number of strokes. bound how much the canvas draws, draw only when the picture changed, and stop the loop when nothing can change any more.
  - check the page at the gallery's sizes from the start: a card about 340×255 at ratio 2, the piece page's frame about 686×514, and a 390×844 phone. five controls in one row fit 340 px only with 8 px button padding.
  - check what each preset claims across many seeds, not only the default. CC4's first notes for three of its four presets were false for some or most seeds, and tests on one or five seeds passed anyway. an audit over 200 seeds found them.
  - test growth constraints, resource interactions and deterministic initialization.
- **from CC1 and the queue:** CC11a lands in strange attractor first, so follow its pattern from the start. give every parameter a default and a range, and build the initial state from the seed and parameters alone, so that CC11b only adds URL encoding and export.
- **done when:** the organism evolves under consistent rules, and a visitor's intervention changes how it develops in a way that matters.
- **not here:** a full ecosystem, genetic evolution, multiplayer.
- **result (2026-11-24):** space colonization (Runions, Lane and Prusinkiewicz, 2007) in `canvas/artificial-garden/`, seen from above: a root at the center of a round plot, and food scattered over it by a seeded fertility field of three to six patches over a thin floor, the first around the root. every step, each piece of food pulls on the nearest node within reach, or is eaten by one close enough, and each pulled node grows one segment toward the average of its pulls. when the pulls disagree by more than the branching allows, it grows one toward each side instead. a segment keeps some of its parent's heading, wanders by a seeded amount, slides along a stone it would run into, and isn't grown into a stone, past the edge or onto another node. the garden rests once 40 steps pass without growing or eating, and the loop stops there.
  - **interventions:** a tap with food in hand drops a patch of 36 pieces, which the garden grows toward if any part is within reach, so food out of reach waits and a trail of it carries the garden out. with stones in hand, a tap places a stone, up to 16, which takes the food under it and which branches grow around, and a tap on a stone lifts it.
  - **parameters:** eight, each with a default and a range: food in the soil (resource availability) and its symmetry, 1–6, which plant the garden again, and reach, growth per step, branching, wander and speed, which change it while it grows. symmetry turns one share of the soil k times, with turns built from square roots so every browser gets them, and gives the root k shoots. presets: spreading, lace, runners and mandala, in the controls panel and on keys 1–4.
  - **determinism:** the state is built from the seed and parameters alone, from separate soil, growth and color streams. the growth stream's position lives in the state, so feeding is reproducible too. the state uses `+ − × ÷`, integer operations and `Math.sqrt`, which IEEE 754 rounds exactly. `step`, `feed`, `placeStone` and `removeStone` depend only on their arguments, and a test runs them in a bare `vm` context to show it.
  - **bounds:** at most 6000 nodes, 4000 pieces of food and 16 stones, a grid as wide as the reach for the nearest-node search, and at most 8 steps a frame. a step takes under 0.1 ms. the page draws branches in 10 bands by the tips each carries, so a frame is a few strokes, and only when something changed.
  - **presets checked over 200 seeds:** every one rests within 250 steps. lace has more tips than spreading on 199, runners fewer on 198, with longer runs on 188, and reaches past 0.6 of the plot on all 200. spreading's nodes sit on richer soil than the plot's average on all 200. mandala stays exactly six-fold to rest on 109, and on the rest a near tie, rounded differently in different arms, sets them apart, which is what its note says.
  - **checks:** 33 tests pass with `node --test`, among them exact values, batching, every rule of growth over 12 runs, eating, rest, the node cap, feeding near and far, growing around a stone, and the presets' claims. in headless Chrome from `file://`, with real mouse, touch and key input, 53 checks pass: pause, reset, keys, both tools, panels and Escape, sliders, rest and waking, the same seed giving the same garden, reduced motion, hidden tab, `pagehide` and `pageshow`, a 340×255 card at ratio 2, the 686×514 frame, a 390×844 phone with touch and 320×240, a frame scrolled out of view, and the gallery's listing and piece page. `python dev.py check` passes with 274 items. not tried on a real phone or with a GPU, and only Chrome was checked.

<a id="cc7"></a>
#### CC7 · artificial garden: publish · m

- **do:**
  - add the finished engine to the gallery.
  - create starting presets that are worth exploring.
  - show visible feedback when the visitor intervenes.
  - balance visual complexity against performance.
  - add metadata and a short concept description.
  - check mobile and keyboard interaction.
- **from CC5:** "add the finished engine to the gallery" needs no build change: its folder and meta block are enough, and `#/worlds/artificial-garden` follows. the build would only change if the garden needs a slug the vocabulary lacks. strange attractor's about panel, filled from the meta block, and its title shown only outside a frame are the pattern for the concept description.
- **from CC6:**
  - the garden already has its meta block (organic, with abstract; recursive growth; placement and parameter manipulation; observe and intervene), its concept, an about panel and its title outside a frame, so the build lists it under engines, interactive as soon as CC6 reaches `main`. CC7 polishes a piece that is already listed.
  - a tap has no keyboard equivalent, because food and stones need a point. decided below: CC7 adds one.
  - feedback: food and stones appear as soon as they're placed, but nothing shows that food out of reach is waiting, or which tip is nearest. the hint answers a stone that can't be placed.
  - the tool is one button, food or stones, with a colored dot. check that it reads as a choice on a phone.
  - mandala's first seed, 1, is one where a near tie sets its arms apart. seeds 2–5 stay exactly six-fold, and 109 of seeds 1–200 do. decided below: the preset keeps a seed of its own.
  - at 20 steps a second a garden rests in 6–12 s, and under reduced motion, at 5 a second, in 25–50 s.
- **decided (2026-11-24, the owner):** placing gets a keyboard equivalent, and mandala is fixed.
  - **a cursor for the keys:** the arrow keys show a small ring on the plot, starting at the root, or where it was last, and move it a short step, or five steps with shift. a held arrow keeps moving it, unlike the other keys, which ignore a repeat. enter places what is in hand at the ring, exactly as a tap there would: food, a stone, or lifting the stone under it. the ring stays inside the plot. escape hides it when no panel is open, and a tap or click hides it too. the hint gives these keys while the ring shows, and the about panel's key line lists them. the ring is drawn over the picture but isn't part of it, so CC11b's saved image leaves it out. keys reach the page only while it has focus, which the gallery gives a running frame (CC3), so it works there too.
  - **mandala's own seed:** the preset keeps a seed of its own, as strange attractor's fading chaos keeps 59. choose it by looking at seeds that stay exactly six-fold to rest, among them 2–5. a different seed leaves the preset, as in the attractor, so the note can promise what it shows: "six-fold soil and no wandering: six arms grow alike". what a near tie does on other seeds goes in the about panel instead. `sim.test.js` then checks the preset's own seed exactly six-fold, and keeps seed 1 as the case where a near tie breaks it.
  - **checks:** the page checks gain the ring by keys with both tools, at the card, frame and phone sizes, and with a held arrow. the preset audit is run again over 200 seeds after the presets are polished.
- **done when:** visitors can grow, influence, reset and explore the garden as a complete experience, by pointer, touch or keys.
- **not here:** competitive goals, elaborate organism editors, game progression.
- **result (2026-11-24):** the garden is published, on the branch with CC6: its folder and meta block list it under engines, interactive and at `#/worlds/artificial-garden`, with no build change.
  - **feedback:** the page draws the rule itself. a faint thread joins each piece of food within reach to the part it pulls, and food out of reach is dimmer, waiting. `pullTargets` in `sim.js` gives the page what each piece pulls on, without changing the garden. after each placement the hint answers, and screen readers hear it: how many of the pieces dropped are within reach, that food out of reach waits, that a stone was placed or lifted, or why it couldn't be.
  - **placing by keys,** as decided: the arrow keys show and move a ring, shift for five steps, held arrows keep moving it, and enter places at it, exactly as a tap there would. one refinement: enter with the ring hidden shows it rather than placing at a point the visitor can't see, so the first enter shows it and the next places. the ring is as wide as what enter would place, a patch of food or a stone. escape hides it when no panel is open, and so does a tap. a focused slider, menu or seed box keeps its own arrows, and a focused button its enter.
  - **presets:** five, on keys 1–5. islands is new: a short reach, so the garden stops with food out of reach until a visitor lays a trail to it, which is the piece's idea made into a starting point. mandala keeps seed 3, chosen by looking at six seeds that stay exactly six-fold, so its note now says only "six arms grow alike", and another seed leaves the preset. the about panel explains the near ties.
  - **presets checked over 200 seeds:** every one rests within 250 steps. islands leaves food out of reach on all 200, more than 40% of it on 151, and a trail of food from its nearest node reaches the farthest stranded piece on all 200. lace and runners hold as in CC6 (199 and 198 of 200), and runners reaches past 0.6 of the plot on all 200.
  - **complexity and performance:** the threads cost one more stroke a frame. timed in headless Chrome with software raster, forcing the raster with a one-pixel read, a frame that changes takes at most 10 ms at the 95th percentile at 1280×800 and ratio 2, 6.5 ms on a 390×844 phone and 5 ms in the 340 px card, for spreading and for lace, the busiest preset, so nothing was cut.
  - **mobile:** the tool button shows what is in hand, with a dot in its color, and the hint answers each placement, so it reads as a choice on a phone. it stays one button, because five controls are what fit the 340 px card.
  - **checks:** 36 tests pass with `node --test`, 3 of them new: mandala's own seed, islands' stranded food and the trail that reaches it, and `pullTargets` against a brute-force search. 72 checks pass in headless Chrome from `file://`, 19 of them new: the preset keys, mandala's seed, the drop's answer, the ring by keys with both tools, shift, a held arrow, the edge of the plot, escape, a tap and a focused slider, and the ring at the card, frame, phone and 320×240 sizes. the page checks also caught a click outside the plot that hid the ring without redrawing it, fixed. `python dev.py check` passes with 72 tests and 274 items. not tried on a real phone or with a GPU, and only Chrome was checked.

<a id="cc8"></a><a id="cc8a"></a><a id="cc8b"></a>
#### CC8 · reusable engine conventions · CC8a s + CC8b m

- **gate:** at least two engines have shipped (CC5 and CC7), CC11a and CC11b have added share links and export to both, and they show real chances for reuse.
- **split (2026-11-25):** the size was `tbd` until the gate was met. comparing the two engines then put the whole at about `l`, so it is split by where the code runs. CC8a takes what the two `sim.js` share. CC8b takes what the two pages share, which is most of the work and all of the risk to how they behave, and it documents how to add an engine. CC8 is done when both are.
- **do:**
  - compare the strange attractor and artificial garden implementations.
  - extract only the lifecycle code they genuinely share.
  - standardize initialization, animation, pause, reset and teardown, plus the URL serialization and PNG export that CC11 built into both engines.
  - use a shared way of declaring parameters only where it helps both engines.
  - candidates from CC5, if the garden ends up with the same code: drawing only when dirty, idling at rest, the `framed` class, the about panel filled from the meta block, and one panel at a time with Escape.
  - keep pure simulation logic testable on its own.
  - keep room for rendering and interactions specific to each engine.
  - document how to add a new experiment.
  - put shared code in `canvas/lib/` and load it as classic scripts (§2, works from disk).
- **done when:** both published engines still behave exactly as before, and a new experiment can use the conventions without copying lifecycle code.
- **not here:** a visual programming system, a node editor, a plugin marketplace, a broad engine rewrite.
- **CC8a · the simulations · s:** the seeded generator, stream seeds, and the parameter set with its presets and share links, into `canvas/lib/engine-sim.js`, which both `sim.js` use. each engine's exports, link text and runs stay exactly as they were.
- **CC8b · the pages · m:** the rest of the "do" list above, in `canvas/lib/` beside `engine-sim.js`: the stylesheet both pages copy, the loop and lifecycle (drawing only when dirty, idling at rest, pause, the hidden tab and the frame out of view, `pagehide` and `pageshow`, the canvas at `devicePixelRatio`), the `framed` class, the title and concept from the meta block, one panel at a time with Escape, the preset menu, the seed box, the sliders where they fit, and the share controls: the address kept up to date, `applyLink` on load and on `hashchange`, copy link and save image with their answer in the controls panel. then the README's section on adding an engine. CC16 rides along.
- **result, CC8a (2026-11-25):** `canvas/lib/engine-sim.js` holds `mulberry32`, `streamSeed` and `paramSet`. `paramSet(PARAMS, PRESETS, LINK_KEYS)` returns `defaults`, `clampParams`, `matchPreset`, `encodeLink` and `decodeLink`, and refuses a key order that doesn't list every parameter once. the link's rules, the seed format, `String` for values, the strict number pattern, `preset=` and the list of problems, are written there once. each `sim.js` keeps its parameters, presets, stream constants and key order, takes the rest from the shared script, and exports the same names as before, so no engine test changed except the garden's test in a bare `vm` context, which now loads the shared script first, as the page does. the garden keeps `nextRandom`, its generator kept in the state, because only it needs one. each page loads `canvas/lib/engine-sim.js` before `sim.js`, by a path relative to its folder, and `sim.js` says so if it's missing. the build skips `canvas/lib/`, which has no `index.html`, and `.assetsignore` leaves `engine-sim.js` published and its test off the site.
  - **checked:** 91 tests pass with `node --test`, 11 of them new, for the shared script with a small engine of its own: known values, key order, clamping, 200 links read back to the same bits, presets with and without a seed of their own, short and malformed links, both engines using this one copy, and a bare `vm` context. in headless Chrome, each page on `main` and on the branch ran the same frames by hand, with fixed timestamps, from 9 links, malformed ones among them, at 800×600 and at 340×255 at ratio 2: after load, 90 and 490 frames, a tap, `n`, a preset key, the address written, `r`, and a pasted link. the canvas's pixels and the note, readout, hint, preset, seed, sliders, address and share answer were equal at every point, in 1476 checks from `file://` and the same 1476 over http, and the console's errors were the same, only the server's 404 for `/favicon.ico` over http (CC15). inside the gallery's frame on each piece page, both engines load the shared script, from `file://` and over http. `python dev.py check` passes with 91 tests and 274 items.
- **from CC8a,** for CC8b: the pages are still copies of each other, nearly line for line, as CC11b found. what differs: the garden's ring, tool and hints, its slider groups and their headings, its `formatParam` from the step and the attractor's log sliders, the attractor's eased view, trail governor and rest counted in steps against the garden's `atRest`, the preset menu in the bar or in the controls panel, and the messages. what the garden does that the attractor should keep once shared: the controls panel scrolled to the answer and `draw` setting its own line ends. the frame-for-frame check CC8a used, `requestAnimationFrame` held back and run by hand against `main`'s pages, is the way to show the pages behave exactly as before.
- **result, CC8b (2026-11-25):** the pages share two files in `canvas/lib/`, so CC8 is done. `engine.css` is the stylesheet both pages copied, and each page keeps only its `--accent` and, for the garden, the tool's dot. `engine-page.js` is the rest of what they shared: the loop that draws only when the picture changed and stops at rest, pause, the hidden tab, the frame out of view, `pagehide` and `pageshow`, the canvas at `devicePixelRatio`, the `framed` class, the title and concept from the meta block, one panel at a time with Escape, the preset menu in the bar or the controls panel, the seed box, the sliders with optional headings and log sliders, the address kept up to date, `applyLink` on load and on `hashchange`, copy link, save image, and the keys both engines have. a page calls `EnginePage.create` with what only it knows, its simulation, `restart`, `fit`, `step`, `draw`, `readout` and `atRest`, and hooks for the rest: the attractor's eased view and trail governor, its rest counted in steps, the garden's ring, tool and hints, what each one's copy link says, and the garden's picture saved without the ring. the pages went from 1177 and 1350 lines to 452 and 611. the README's section on adding an engine's page lists the markup the shared code reads and what a page passes.
  - **what changed on purpose:** CC16 rides along (below). the attractor's controls panel now scrolls to the share answer in a small frame, as the garden's did. a soil slider in the garden now clears the answer to the last placement, which it used to leave showing over a garden planted again, found while writing this and fixed at the owner's request on 2026-11-25. `rho` and `sigma` in the attractor's `PARAMS` gained `places: 2`, so their sliders keep showing two places, now that the places come from the step by default.
  - **checked:** 97 tests pass with `node --test`, 6 of them new in `canvas/lib/engine-page.test.js`, which checks that every slider value of both engines shows as the page showed it before, and the log slider's mapping. in headless Chrome, a harness held back `requestAnimationFrame` and the pages' timers and ran them by hand, faked the observers, the clipboard and downloads, and drove each page on `main` and on the branch through the same 60 steps: frames, taps and touches, keys, the panels and Escape, live and replanting sliders, the seed box, the preset menu, pause, copy link with and without a clipboard, save image, the hidden tab, the frame out of view, `pagehide` and `pageshow`, a resize, rest and waking, a pasted link, and for the garden the ring by keys, held and shifted arrows, enter on the plot and on a button, stones placed, lifted and run out. from 5 links each, malformed ones among them, at 800×600, 340×255 at ratio 2 and 390×844 at ratio 2 with touch, it compared the canvas's pixels, the header, the controls, the address, the share answer, saved images, focus, the panels, whether a frame was pending, and every element's box and style. 39750 checks from `file://` and the same over http found no difference but the three above: 705 for the dot, 30 for the soil hint and 10 for the scroll. the harness run against `main` on both sides found none. inside the gallery's frame on each piece page, 48 checks pass from `file://` and over http: both shared files load, the title is hidden, sliders, presets and the concept are filled, the canvas draws, keys reach it, its own hash changes while the gallery's route and history don't, copy link answers, and no console errors. `python dev.py check` passes with 97 tests and 274 items. not tried on a real phone, in Safari or Firefox, or with a screen reader.
- **from CC8b,** for CC9: a new engine copies no lifecycle code. its folder holds `index.html` with the markup the README lists, `sim.js` and `sim.test.js`, and its page loads `canvas/lib/engine-sim.js`, `canvas/lib/engine-page.js` and its own `sim.js`, by paths relative to its folder, then calls `EnginePage.create({...}).start()`. `PARAMS` needs a `seed`, and `page.steps` needs a rate, which both engines take from a `speed` parameter. a drawing tool like the sigil lab's may never rest by itself, so its `atRest` can say so as soon as nothing moves, and its strokes, an interaction history, are what `copied` should say a link leaves out (CC10).

<a id="cc9"></a>
#### CC9 · sigil laboratory: core · m

world **mystic** · concept: symbolism, pattern-making and the search for meaning.

- **do:**
  - generate symbolic geometry procedurally from strokes, symmetry and transformation rules.
  - let visitors draw or manipulate simple symbols.
  - turn the visitor's input into generated structures.
  - make variations deterministic through seeds.
  - keep input geometry, transformations and rendering clearly separate, with the testable parts in `canvas/sigil-laboratory/sim.js` (Q4, Q5).
- **done when:** visitors can create distinct procedural sigils through interaction that matters, and the results can be reproduced.
- **not here:** a formal symbolic language, interpreting meaning, AI-generated imagery.
- **result (2026-11-28, `32aa330`, merged in `168a7ec`):** the sigil laboratory, in `canvas/sigil-laboratory/`, built on CC8's conventions: its page calls `EnginePage.create` and copies no lifecycle code. a visitor draws strokes inside a round seal, and fixed rules in `sim.js` turn each one into part of a sigil.
  - **the rules,** in order, each a parameter with a default and a range: economy cuts the gesture down to its main turns (resampled, then Ramer-Douglas-Peucker), order pulls each turn toward the nearest point of a polar lattice of rings and spokes that shares the symmetry, variation lets the seed nudge each turn, symmetry repeats the stroke by 1–12 turns, mirror adds the reflections, echoes repeat it smaller and half a step turned toward the center, and ornament lets the seed mark its ends with a dot, ring, bar, fork or cross, and its sharp corners with dots. a tap is a mark of its own. input geometry (`shapeStroke`), transformations (`symmetryTransforms` and the echoes) and rendering (the page) are separate.
  - **the seed:** with no strokes drawn, the seal holds the seed's own glyph, two to four walks over the lattice and sometimes a mark, put through the same rules, so every seed is a sigil and a link shows one. the first stroke takes its place, and clear or the last undo brings it back. the seed also chooses the frame (a rim, sometimes doubled, ticks that share the symmetry, sometimes a polygon), the ink, and each stroke's nudges and marks, from separate streams. a new seed keeps the visitor's strokes and gives them another variant, and going back to a seed gives the same one again, pixel for pixel. the rules change the sigil already drawn, at once.
  - **determinism:** the geometry uses `+ − × ÷`, integer operations and `Math.sqrt`. turns come from `turn`, Taylor polynomials on an eighth of a turn with exact quarter turns, within 2e-15 of `Math.cos` and `Math.sin` and the same bits everywhere, so any symmetry from 1 to 12 is reproducible, where the garden's closed forms stopped at 6. the lattice's spokes are a multiple of the symmetry and include the horizontal axis, so every rotation and mirror maps it onto itself. the same strokes, seed and rules give the same sigil in node, in a bare `vm` context and in Chrome, bit for bit.
  - **the page:** the sigil traces itself in, the frame first, then each stroke with its echoes, its marks once it is complete, and rests when it is traced in full. a new stroke traces in after the others. pause holds the tracing, reset (`r`) traces again from the start, and reduced motion traces at a quarter of the speed. the bar is pause, reset, clear, about and controls, the five that fit the 340 px card, and undo is in the controls panel and on `z` and backspace, clear on `x`. drawing shows the stroke already repeated by the symmetry, over the lattice it is pulled toward, as bright as order is strong. the canvas takes every gesture (`touch-action: none`), so a drag draws. without a pointer, the arrow keys move a pen, shift for longer steps, enter puts it down and lifts it, and escape lifts it and then hides it, as the garden's ring does. the about panel says the symbols are invented and mean nothing until a visitor brings meaning to them.
  - **share links and save image** come with CC8's page code, so they are here already: the link holds the seed and every rule, never the strokes, copy link says so when strokes are drawn, and save image downloads `sigil-laboratory-<seed>.png` without the pen. a link pasted into the open page drops the strokes, so it shows its own sigil.
  - **shared code:** two optional additions to `canvas/lib/engine-page.js`, which the other engines don't use: a parameter's `names` show in place of its numbers (mirror shows off and on), and a page's `linkApplied` hook runs when a link is pasted. the README's section on an engine's page lists both, and how a drawing page sets `touch-action`.
  - **bounds:** at most 16 strokes, 600 points kept from a gesture, 48 turns a line after economy, and every line inside the field. lines traced in full are painted once into a canvas kept off screen, in order, so a frame costs the one group being traced and what is drawn over the picture. with software raster at 1280×800 and ratio 2, a frame over the busiest sigil possible (16 long strokes, twelve-fold, mirrored, two echoes, every mark: 1152 lines and 12024 marks) costs 2 ms while drawing over it. repainting it after a rule changes costs 255 ms, 175 ms on a 390×844 phone and 88 ms in the 340 px card. the seed's glyph repaints in 14 ms. the halo is drawn under each stroke and not its echoes, which took a fifth off that repaint.
  - **presets:** four sets of rules, each note saying what the rules do, so it holds on every seed: seal (six-fold and mirrored, each stroke halfway to the lattice), rune (no symmetry, nearly all lattice), rosette (twelve-fold with two echoes) and free hand (four-fold, strokes kept nearly as drawn, no marks). their notes are tested over 200 seeds. CC10 curates them.
  - **checked:** 26 tests in `sim.test.js` and 1 in `engine-page.test.js` are new, 124 in all with `node --test`. they cover `turn`, the symmetry and the lattice, resampling and simplifying, economy, order, variation, marks and taps, echoes, the seed's glyph, a stroke added leaving the others as they were, exact digests, a bare `vm` context, 200 seeds giving 200 glyphs and 200 variants at one, three and twelve-fold, bounds, tracing, links, malformed links and the presets' notes. in headless Chrome, 78 checks pass from `file://` and the same 78 over http, with real mouse, touch and key input: the digests equal node's, tracing and rest, the same link and the same settings by hand giving the same pixels, the live stroke, taps, a new seed's variant and back, rules, mirror's names, presets, copy link, save image's name and its picture without the pen, undo by key, backspace and button, clear by key and button, reset, pause, the pen by keys, sixteen strokes, a pasted link, a malformed link, the panels and Escape, `pagehide`, reduced motion, the 340×255 card at ratio 2, 686×514, a 390×844 phone drawing by touch without scrolling, 320×240 and 1280×800, and inside the gallery's piece page its frame, focus, keys, its own hash and the gallery's route and history unchanged. strange attractor and artificial garden run, take a pasted link and copy it, with no console errors, on the changed shared code. `python dev.py check` passes with 124 tests and 275 items. not tried on a real phone, in Safari or Firefox, or with a screen reader.
- **from CC9,** for CC10:
  - the build lists the lab under engines, interactive and at `#/worlds/sigil-laboratory` as soon as its folder reaches `main`, with its meta block (mystic, with geometric; procedural geometry; gesture drawing and parameter manipulation; compose), so CC9 and CC10 merge together, as CC6 and CC7 did.
  - reset and clear, share links and save image are in already. what is left of CC10's list is curating the presets, the visual polish, the copy, and checking the drawing controls on a phone.
  - a swipe on the running card or the piece page's frame draws instead of scrolling the gallery, because the canvas keeps every gesture. check it on a real phone. the poster still scrolls, since the lab runs only once it is started.
  - tracing every stroke again after reset takes up to about half a minute at the default speed for 16 long strokes with two echoes, since each echo traces after its stroke. tracing the echoes with their stroke, at once, would cut that to about half.
  - the 255 ms repaint at the busiest sigil was measured without a GPU. measure it on a phone before cutting the bounds, as CC5 did for the attractor.
  - at six-fold mirrored with ornament 0.5, a drawn sigil carries a mark at most ends and many corners, which can crowd. ornament's default and the corner chance are CC10's to tune.

<a id="cc10"></a>
#### CC10 · sigil laboratory: publish · m

- **do:**
  - publish it under mystic, with geometric as a possible secondary world.
  - add a curated set of visual presets.
  - keep the drawing controls clear and minimal.
  - apply whichever CC8 conventions fit.
  - add reset and clear, plus share links and image export through the CC8 conventions. a share link rebuilds only the seed and preset, because drawn strokes are an interaction history (CC11), so PNG export is how a visitor keeps a sigil.
  - present it as a study of pattern-making and symbolism, and never claim that invented symbols are historically authentic.
- **done when:** visitors can create and explore procedural symbols in a complete, responsive experience.
- **not here:** complex notation systems, accounts, cloud storage.
- **result (2026-11-28, `649dc18`, merged in `168a7ec`):** the sigil laboratory is published, built on the branch with CC9: its folder and meta block list it under engines, interactive and at `#/worlds/sigil-laboratory` (mystic, with geometric), with no build change. reset, clear, share links and save image came with CC9, through CC8's page code, so what was left was curating, polish and copy. the lab had not reached `main`, so no link to it existed yet, and its sigils could still change: every one of them did, through the ornament default and the tracing below.
  - **presets:** six, on keys 1–6, each a different kind of figure from the same gesture: seal, rune, star (new: five-fold and mirrored, every turn on the lattice, so strokes become the chords of a star), whorl (new: three-fold with no mirror and two echoes, so each stroke winds toward the center), rosette and free hand. a compass, eight-fold and mirrored, was tried and dropped, since it looked like seal. presets still leave the seed alone. every note is checked over 200 seeds, star's and whorl's by new assertions in the preset test.
  - **marks:** ornament's default went from 0.5 to 0.3, seal's with it, and rosette's from 0.3 to 0.2. over 200 seeds, a drawn sigil of three strokes at the default carries 42 marks on average instead of 71, and a seed's glyph 69 instead of 106. the corner chance stays half of ornament.
  - **weight:** a stroke's line, halo and marks are heavier the fewer copies the symmetry makes, by the square root of 12 over the copies, from 0.8 to 2, so rune's single letter is bold and rosette's 24 copies are fine.
  - **tracing:** a stroke's echoes are traced with it, over the same span, instead of after it. the slowest case, 16 long strokes with two echoes, traces again in about 18 s at the default speed instead of 33, and 16 ordinary gestures in about 5 s instead of 7.
  - **copy:** the about panel presents the lab as a study of how a mark comes to look meaningful, and says the symbols are invented here, not taken from any tradition. it names the six presets, and its keys line says 1–6. the README's share links section lists the lab, and says its link shows the seed's glyph, never the strokes.
  - **checked:** 124 tests pass with `node --test`. the tracing test now checks that each echo starts and ends with its stroke, and the known digests changed with the sigils. 242 checks pass in Chromium, Firefox and WebKit, through Playwright, from `file://` and over http: every preset at three seeds, glyph and drawn, and all twelve symmetries with two echoes, equal to node's numbers bit for bit, which only Chrome had shown before. also the about panel's copy, the six preset keys and their notes, the link, a drag and a tap with the mouse, undo, the pen by keys, rest and its hint, copy link, save image's name, clear, the five bar controls fitting with no sideways scroll at 1280×800, 686×514, the 340×255 card at ratio 2, a 390×844 phone and 320×240, no console errors, and the gallery's listing, piece page and running frame with its title hidden. on the phone, a drag by touch draws without scrolling in Chromium, and a tap by touch leaves a mark in Firefox and WebKit. `python dev.py check` passes with 124 tests and 275 items. not tried on a real phone or with a screen reader. so the swipe that draws instead of scrolling the gallery, and the 255 ms repaint at the busiest sigil, are still unmeasured on a phone.

<a id="cc11a"></a><a id="cc11b"></a>
#### CC11 · share links and image export · CC11a xs + CC11b s

- **split (Q6, amended by CC1):** CC11a builds this into strange attractor right after CC5. CC11b brings the same into artificial garden right after CC7, copying CC11a's pattern. CC11 is done when both are.
- **do:**
  - CC1 found nothing to reuse: no export, URL state or storage exists in any page (§1.3). the closest pattern is the gallery's hash params, read and written with `URLSearchParams`, which also work from `file://`.
  - build it into both strange attractor and artificial garden, accepting some duplication for now. CC8 extracts it afterwards (Q6).
  - make configurations shareable through a seed and parameters encoded in the URL.
  - write the seed format CC11a settles on into CC11a's result.
  - validate restored values and clamp them to their allowed ranges.
  - add randomize, reset and copy-link controls where they fit.
  - export the canvas as a PNG whose filename includes the experiment name and seed.
  - distinguish initial configurations, which can be reproduced, from interaction histories, which parameters alone cannot rebuild.
  - keep everything on the visitor's device.
- **from CC6, for CC11b:** artificial garden's `PARAMS`, `clampParams`, `defaults` and `matchPreset` match strange attractor's, so `encodeLink` and `decodeLink` copy over with its keys: seed, food, symmetry, reach, growth, branching, wander and speed. the initial state is built from the seed and parameters alone. food, stones and a rule changed while it grows are the run's history, which a link can't rebuild, like a tap in the attractor.
- **from CC7, for CC11b:** the garden's page draws its keyboard ring over the picture, so save image draws a frame without it before reading the canvas. mandala's seed, 3, is part of the preset, as fading chaos's 59 is, so a link with another seed shows no preset. the presets are five, so `preset=` takes islands too.
- **done when:** a shared link reproduces the same supported initial configuration, image export works, and malformed URL parameters fail safely.
- **not here:** video export, replay recording, cloud storage, public galleries of visitor submissions.
- **result, CC11a (2026-11-18):** strange attractor's page takes its seed and every parameter in the hash, and gives them back as a link and its picture as a PNG. `encodeLink` and `decodeLink` in `sim.js` write and read the link, and `node --test` checks them.
  - **seed format:** a seed is a whole number from 0 to 4294967295, an unsigned 32-bit integer, written in decimal digits as `seed=<n>` in the page's hash. it is the seed the engine already had, so every seed draws what it drew before. a full link is `canvas/strange-attractor/index.html#seed=59&rho=22&sigma=10&beta=2.6666666666666665&spread=0.05&tracers=24&speed=480`, with the keys in that order and each value as `String` writes it, so it reads back to the same bits. a link lists every parameter, so it keeps its run if a default or a preset changes later. a link written by hand may leave keys out, which take their defaults, or name a preset (`#preset=settling&seed=3`) for them, and `?` in place of `#` at the start is read too.
  - **restoring:** a value has to be a plain decimal number, so `abc`, `0x10`, `Infinity` and `1e999` take their default. one outside its range is held to it, and an integer is rounded. unknown keys are ignored. if any key can't be used as written, the preset's note says that part of the link couldn't be used, and the run starts with what could. the preset menu shows a preset whenever the restored values keep every value it sets, so fading chaos shows only on its seed, 59, as before. a link pasted into the open page applies on `hashchange`, without a reload.
  - **the address:** nothing is written until the visitor changes a setting. after that, `history.replaceState` keeps the hash up to date, 250 ms after the last change, because browsers throttle a page that rewrites its URL on every slider step. it adds no history entry, also inside the gallery's frame, whose own route stays as it is.
  - **initial configurations and interaction histories:** a link holds the start of a run, never what happened during it. copy link says so: after a tap, or a change to ρ, σ or β while the paths moved, it says that the link starts the run again from the seed, without those. reset, a new seed, a preset, or a change to the paths or the gap starts a fresh run, and the plain message comes back. the about panel says the same.
  - **controls:** copy link and save image sit in the controls panel under the seed, because a sixth button would wrap the bar in a 340 px gallery card. keys `c` and `s` do the same and open the panel to show the answer. without a clipboard, the link shows in a field, focused and selected, to copy by hand. randomize and reset were already there, as next seed (`n`) and reset (`r`). save image downloads the canvas as `strange-attractor-<seed>.png`, at the canvas's resolution, so up to twice the CSS size on a high-density screen, with the header and controls left out. everything stays on the visitor's device.
  - **checked:** 36 tests pass with `node --test`, 7 of them new: the link's exact text, 200 random parameter sets that read back to the same bits and the same run after 2000 steps, presets restored and not, short links, and malformed, out-of-range and stray values. in headless Chrome 157, 47 checks pass from `file://`, with real mouse and key input where it matters: no address written on a fresh page, the hash after a change, a slider dragged through 400 values, links restored with their preset and note, the same link and the same settings set by hand giving the first frame pixel for pixel, six malformed links, a pasted link, copy link with and without a clipboard and after taps and rule changes, keys in the link field, save image's name and size with the file's pixels equal to the paused canvas, the panel at 204×153, 340×255, 390×844 and 1280×800, and, inside the gallery's frame, its own hash, its link, a saved image and no new history entry, with no console errors. the same run over http passes every behavior check, and its one console error is the server's 404 for `/favicon.ico`, which the repo has never had. the build is clean with 265 items. not tried on a real phone, in Safari or Firefox, or with a screen reader for the status line.
- **from CC11a,** for CC11b: copy the pattern rather than share code until CC8. in `sim.js`, a fixed key order, `String` for values, a strict number pattern, `clampParams`, and a list of problems. in the page, `settingsChanged` after every change of a setting, `applyLink` on load and on `hashchange`, a flag for anything a link can't rebuild, and copy and save in the controls panel. the garden's interaction history (whatever a visitor places) is the case to word carefully, since it is the garden's main interaction.
- **result, CC11b (2026-11-24):** artificial garden's page takes its seed and every parameter in the hash, and gives them back as a link and its picture as a PNG, copying CC11a's pattern. CC11 is done.
  - **the link:** `encodeLink` and `decodeLink` in its `sim.js`, copied from strange attractor's, with the garden's keys in a fixed order: `canvas/artificial-garden/index.html#seed=3&food=720&symmetry=6&reach=0.16&growth=0.012&branching=0.5&wander=0&speed=20`. the seed format is CC11a's, and so are restoring, short links, `preset=` (islands too), malformed and out-of-range values, the note when part of a link can't be used, `hashchange`, and the address kept up to date 250 ms after the last change, with no history entry. mandala shows only on its own seed, 3, as fading chaos does on 59.
  - **initial configurations and interaction histories:** a link plants the garden as it started, never what was placed in it. copy link says which part it leaves out: the food and stones placed, the changes made to reach, growth, branching or wander while it grew, or both. a drop that adds no food, a stone that can't be placed, a speed change, and a rule changed before the first step leave the plain message. reset, a new seed, a preset or a change to the soil plants it again, and the plain message comes back. the about panel says the same.
  - **controls:** copy link and save image sit in the controls panel under the seed, with keys `c` and `s`, as in the attractor, and the about panel's key line lists them. without a clipboard the link shows in a field, focused and selected. save image downloads `artificial-garden-<seed>.png` at the canvas's resolution. it draws a frame without the keyboard ring, reads it, and puts the ring back. the garden's controls panel is taller than the attractor's, so in a frame under about 640 px tall, such as the piece page's 686×514, it scrolls, and the answer to `c` or `s` would sit below its fold. the page scrolls the panel to its end when the answer appears.
  - **a fix on the way:** setting the canvas's size resets its context, so the first frame after a resize drew the plot's edge and the threads with square line ends, and every later frame with round ones. a garden opened from a link then differed from the same garden set by hand by about 200 pixels. `draw` now sets its line ends itself, and the two match pixel for pixel.
  - **checked:** 44 tests pass with `node --test`, 8 of them new: the link's exact text, 200 random parameter sets that read back to the same bits and the same garden after 300 steps, presets restored and not (mandala on seed 3 and 4), short links and `preset=mandala`, malformed, out-of-range and stray values, and a link that never carries what was placed. in headless Chrome, 90 checks pass from `file://` and the same 90 over http, with real mouse, touch and key input where it matters: no address on a fresh page, the address after a change, a dragged slider, preset and next-seed keys, links restored with their preset and note, mandala's values on another seed, six malformed links, `?` ignored as in the attractor, a pasted link, the same first frame pixel for pixel from a link, by hand and pasted, for mandala and a custom set, copy link's four messages after taps, touches, stones, rule, speed and soil changes, copy link without a clipboard, keys in the link field, save image's name, size and pixels, equal to the picture without the ring and different from it with the ring, the share controls and their answer at 340×255, 686×514, 390×844 with touch, 320×240 and 1280×800, and inside the gallery's frame its own hash, its link and a saved image, with the gallery's route and history unchanged. no console errors. `python dev.py check` passes with 80 tests and 274 items. not tried on a real phone, in Safari or Firefox, or with a screen reader.
- **from CC11b,** for CC8: the share code is now in both engines, nearly line for line: `LINK_KEYS`, `LINK_NUMBER`, `encodeLink`, `decodeLink` and `matchPreset` in `sim.js`, and `linkUrl`, `writeLink`, `settingsChanged`, `applyLink`, `setStatus`, `copyLink` and `saveImage` in the page. what differs is the keys, the file name, the messages and what a link can't rebuild, and the garden's save image hiding its ring. two things the garden does that the attractor doesn't yet: it scrolls the controls panel to the answer, which the attractor's panel also hides at 340×255, 320×240 and 204×153, and `draw` sets its own line ends after a resize. a shared version should keep both. neither engine's page reads `?` from the address, though `decodeLink` accepts it.

#### CC12 · flicker and lifecycle fixes for the three old sketches · xs

- **status:** proposed by CC1 because it changes how two existing pieces look, and "preserve existing work" calls for a decision first. the owner approved it on 2026-11-03.
- **why:** `gol.html` gives every live cell a new random hue and lightness on every display frame, and `snake2.html` re-colors every segment on every 100 ms step. both flicker over the whole canvas, against §2 ("never flash rapidly") and §5 ("no needlessly aggressive motion"). none of the three sketches stops when it is hidden.
- **do:**
  - in `gol.html`, choose each cell's color once, when it is born or from its position, and step the simulation at a fixed rate instead of once per display frame.
  - in `snake2.html`, keep segment colors stable between steps.
  - in all three, pause while the tab is hidden, and honor `prefers-reduced-motion` with a slower step or by starting paused.
  - keep each sketch a single file with inline script, at its current URL.
- **done when:** none of the three flickers, they idle while hidden, and they otherwise behave as before.
- **not here:** seeding, controls, moving them into engine folders, new features.
- **result (2026-11-03):** `gol.html` gives each position one random dark color when the grid is made, and steps at 30 generations a second instead of once per display frame (60 a second on a 60 Hz screen, more on faster ones). `snake2.html` gives each new segment its own hue, with the lightness gradient unchanged. the snakes still step every 100 ms. under reduced motion, `gol.html` runs 4 generations a second and the snakes step every 400 ms. all three stop while the tab is hidden or the canvas is out of view (inside the gallery's iframe too) and pick up again without a burst of catch-up steps. all three redraw straight after a resize. checked in headless Chrome against the old pages: 0 of 3285 surviving cells and 0 of 20 persisting segments changed color, against 4464 of 4464 and 11 of 11 before. no steps ran while hidden or out of view, and the rates matched, in both normal and reduced-motion runs.

#### CC13 · footer button to eigenomar.com · xs

- **status:** asked for by the owner on 2026-11-04. done on 2026-11-07.
- **why:** nothing in the gallery linked to `eigenomar.com`, so a visitor who lands here has no way to the main site.
- **do:**
  - in `gallery/index.html`, add a link to `https://eigenomar.com`, labelled `eigenomar.com`, to `.site-footer`, beside `#footer-note`. it is static markup: `renderFooter()` in `gallery/gallery.js` writes only to `#footer-note`, so it doesn't change.
  - in `gallery/gallery.css`, style the link as a small button in the look of `.chip`, with the existing tokens.
  - it opens in the same tab, since leaving loses nothing.
- **done when:** the button shows on every gallery view, works by keyboard with visible focus, and fits at phone width. the gallery still opens from `file://`.
- **not here:** links on the sketch and engine pages, or changes to the header nav.
- **result (2026-11-07):** `.site-footer` holds a link, `a.footer-link`, after `#footer-note`, and is now a wrapping flex row: the note on the left and the button on the right, with the button dropping under the note on a phone. the button copies `.chip` with the existing tokens: a pill with accent text on `--surface` and a `--border-strong` edge. on hover the text turns `--text` and the edge `--accent`. under keyboard focus the edge turns `--accent` and the fill `--accent-dim`, following the tiles' `:focus-visible`. it is a plain link in the same tab, so `gallery.js` is unchanged. checked in headless Chrome from `file://` on all 18 routes at 320, 375, 768 and 1440 px: the button shows with the right href and label, stays inside the page without sideways scroll, and doesn't overlap the note. Shift+Tab and Tab reach it with visible focus, and Enter opens `https://eigenomar.com/` in the same tab, with no new tab.

#### CC14 · gallery directories · m

- **status:** asked for by the owner on 2026-11-04. done on 2026-11-05.
- **why:** the gallery was grouped by toolkit, but the owner wanted it grouped by kind of work. this replaced the pygame, pycairo and canvas categories with the tree below.

```text
worlds            as it is today
engines
  render engine
raw
  pygame
  pycairo
illustrations
  12
  7 levels
    folders: cosmos, time, sound, information, chaos, communication, play
    images: meta, atomic
animated
  canvas
```

every piece that exists today moves like this, and all 264 are accounted for:

| today | pieces | new home | new route |
|---|---|---|---|
| `#/pycairo/render-engine` | 126 | engines, render engine | `#/engines/render-engine` |
| `#/pygame` | 81 | raw, pygame | `#/raw/pygame` |
| `#/pycairo/sketches` | 34 | raw, pycairo | `#/raw/pycairo` |
| `#/pycairo/12` | 13 | illustrations, 12 | `#/illustrations/12` |
| `#/pycairo/cosmos` | 7 | illustrations, 7 levels, cosmos | `#/illustrations/7-levels/cosmos` |
| `#/canvas` | 3 | animated, canvas | `#/animated/canvas` |

- **do:**
  - regroup `CATEGORIES` as above, with new blurbs, and reword the home page's "the toolkit that made them".
  - add the one third level this tree needs. a group may declare `sections`, and its items stay in the group's list with a `section` field, so nothing that walks groups changes. `#/illustrations/7-levels` shows a card per section, and `#/illustrations/7-levels/<section>` shows one, with a full breadcrumb. an item with no `section` sits directly on the group's page, below the cards, which is where the meta and atomic images go. a section with no pieces isn't shown, so 7 levels starts with cosmos alone. this is one extra level, not general nesting.
  - redirect every old route to its new one, keeping query strings, so `#/pycairo/render-engine?scene=fault line` still lands filtered. include `#/pycairo`, which goes to `#/raw/pycairo`, and `#/pygame/sketches` and `#/canvas/sketches`. this is needed because an unknown category falls back to the home page without any error.
  - update the README's routes and "adding work", and §1 of this plan.
- **done when:** every route in the table works in its old and new form, also from `file://`, with filters kept. item ids are unchanged, so every `#/worlds/<id>` still opens, the build is clean with 264 items, and nothing scrolls sideways at 320 px.
- **not here:** changes to the worlds view. its filters, chips and piece pages stay as they are, though its piece order follows `CATEGORIES`, so the new order shows there. also not here: the seven levels images and registry (SL1, SL2).
- **result (2026-11-05):** `CATEGORIES` is now engines, raw, illustrations and animated with new blurbs, and all 264 pieces moved as the table says, each identical to before apart from its thumbnail path and, for the seven in 7 levels, the new `section` field. a group may declare `sections`, and `collect_sections` emits the ones with pieces, in order. all seven folders are declared, and `section` on the group puts every piece from `cosmos.txt` in the cosmos folder until SL1 sets it per piece. the build fails on an unknown section, two sections with one id, and a group with both sections and facets, and it reserves the old category ids, which a new category would otherwise lose to the redirects. `MOVED_ROUTES` in `gallery.js` redirects the nine old routes with `location.replace`, so the back button skips the old address, and an unknown group under an old category lands where its category went. the section grid uses `auto-fill`, because `auto-fit` stretched the lone cosmos card across the page, and the card markup, now used three times, became `createCard`. the home page's worlds card and the worlds view both said "every piece from every toolkit", which no longer matches the navigation, so both now say "every piece in the gallery". that is the one change to the worlds view beyond the new labels and order. 161 checks pass in headless Chrome from `file://`: every old and new route, fresh and in-page, with filters, the back button, all 264 `#/worlds/<id>` pages, a crawl of 400 views for links that dead-end or redirect, the lightbox and chips by keyboard, no sideways scroll at 320, 768 and 1440 px, and injected data for pieces outside any section and for a sectioned group alone in its category. the build is clean with 264 items in 4 categories, a second build changes nothing, and `node --test` passes. the crawl's cap of 400 means not every filter combination was visited.

<a id="cc15"></a>

#### CC15 · the ecosystem's tab icon · xs

- **status:** asked for by the owner on 2026-11-20.
- **why:** every app under `eigenomar.com` shows the same tab icon, `eigenomar.com`'s lambda with its two colors swapped, a light-blue tile and a near-black lambda (shared decision SD5). the gallery has no icon at all, so its tabs show the browser's blank page, and a request for `/favicon.ico` answers 404.
- **do:**
  - add the icon as `favicon.svg` at the repository's root, so it is served at `/favicon.svg`. `.assetsignore` doesn't exclude it.
  - link it from every page: `gallery/index.html`, the three sketches in `canvas/` and `canvas/strange-attractor/index.html`, with `<link rel="icon" type="image/svg+xml" href="…">`. the path is relative, `../favicon.svg` or `../../favicon.svg`, so the pages keep opening from `file://`.
  - the README's "adding work" says that a new engine's page links it the same way, so CC7 and CC10 pick it up.
- **done when:** every gallery view, the three sketches and the strange attractor show the icon in their tab, on `gallery.eigenomar.com` and from `file://`. the build is clean and `node --test` passes.
- **not here:** a `/favicon.ico`. the pages link the SVG, which every current browser reads.
- **result (2026-11-27):** `favicon.svg` at the root is shared decision SD5's icon, byte for byte. every page links it right after its `<title>`, by a relative path: `gallery/index.html` and the three sketches `../favicon.svg`, and both engines, the strange attractor and the artificial garden, which CC7 added since this ticket was written, `../../favicon.svg`. the README's "adding work" says a new engine's page and a new sketch link it the same way, so CC9 and CC10 pick it up.
  - **checked:** in headless Chrome, the gallery, a gallery view, the three sketches and both engines each have one `image/svg+xml` icon, which loads as an image and whose bytes are the root's file, from `file://` and over http, in 14 page loads. both engines' folders, opened over http as `canvas/<id>/`, find it too. `python dev.py check` passes, the build clean with 274 items.

<a id="cc16"></a>

#### CC16 · artificial garden: the tool's dot follows the seed · xs

- **status:** a bug from CC7, found by CC11b on 2026-11-24.
- **why:** the tool button's dot shows food in the visitor's food color, `palette(seed).fed`, which changes with the seed. the page sets the dot only in `setTool`, so after a new seed, a preset with a seed of its own (mandala), a link or a pasted link, the dot keeps the first seed's color until the tool is switched twice. checked in headless Chrome: after `n`, the dot still has seed 1's color, not seed 2's.
- **do:** set the dot's color whenever the colors change, from `restart`, so every way of planting the garden again updates it, and keep stones' grey.
- **done when:** after next seed, a preset with its own seed, a link loaded or pasted, and reset, the dot has the current seed's food color, with food in hand, and stones' grey with stones in hand, checked in headless Chrome. `python dev.py check` passes.
- **not here:** changing the palette or the button's look.
- **result (2026-11-25):** done with CC8b. the page's `restart` sets the tool button, `showTool`, after the colors, so every way of planting again recolors the dot: next seed by key or button, a typed seed, a preset with its own seed, a link loaded or pasted, and reset. stones keep their grey, also through a new seed, and food takes the current seed's color when switched back. 16 checks in headless Chrome pass, and 9 of them fail on `main`, among them the dot after a link on load. `python dev.py check` passes.

<a id="cc17"></a>

#### CC17 · emotional noise: core · m

world **abstract** · concept: expression and chance. each seed is a temperament, and its body shows it.

- **why:** the owner asked on 2026-12-28 for an engine whose images recall a kind of picture they like, with a personality of its own rather than a copy. the picture is a spiky, crystal-like body on black, made of thousands of fine threads, where patches of color meet and loose strands bridge the spikes. it promotes emotional noise from §7, and the abstract world has no interactive engine yet.
- **do:**
  - **first, measure:** draw a turning body of threads in Canvas 2D at several thread counts, at 1280×800 and ratio 2 and at phone size, and set the bound from what stays smooth. write the numbers into this ticket's result. advanced WebGL stays parked (§7): if Canvas 2D can't draw a body dense enough to read as one, stop and bring the numbers to the owner.
  - **the temperament:** a seed gives a few feelings around a hidden core, each with its own color, strength and restlessness, from separate streams of the seed.
  - **the body:** each feeling pulls threads outward from the core. strong ones make spikes, conflicting ones tangle where they meet, and a few loose strands bridge the spikes.
  - **behavior:** the body breathes slowly and turns in depth. it leans toward the pointer or flinches from it, as its temperament has it, and then settles. the keyboard can do what the pointer does.
  - **its own identity:** two to four related colors per temperament, never a full rainbow, a visible knot at the core, and no lettering or poster layout.
  - build it on CC8's conventions (the README's "adding work"), with the temperament, the body and its motion in `canvas/emotional-noise/sim.js`, apart from the rendering (Q4, Q5), and every parameter with a default and a range.
- **done when:**
  - the same seed and parameters give the same body, bit for bit, in node and in a browser.
  - different seeds give bodies that differ in outline, color and behavior, not only in color, checked over a set of seeds.
  - the pointer, touch and the keyboard each move the body, and it settles afterwards.
  - the thread count is bounded, and the measured frame times are in the result.
  - pause, reset and reduced motion work, and `python dev.py check` passes with the engine's own tests.
- **not here:** WebGL, sound, uploaded images or data, naming or reading a visitor's emotions, copying any existing artwork.

<a id="cc18"></a>

#### CC18 · emotional noise: publish · m

- **needs:** CC17. the two reach `main` together, as CC9 and CC10 did, since the build lists an engine as soon as its folder is there.
- **do:**
  - publish it under abstract, with any secondary worlds that fit, and its systems, interactions and modes from §3's vocabulary.
  - curate a set of presets, each a different character rather than a different color.
  - polish the threads, the colors, the depth and the motion, at the gallery card's size too.
  - write the about panel: the concept, how to interact, and the keys.
  - check share links and save image, which come with CC8's page code. a link rebuilds the seed and the parameters, never what the pointer did.
- **done when:**
  - it meets §5's list for a published engine.
  - it works in Chromium, Firefox and WebKit, from `file://` and over http, at desktop, phone and gallery card sizes.
  - the gallery lists it under engines, interactive and at `#/worlds/emotional-noise`.
- **not here:** video or animated export (parked in §7), new shared code that no second engine needs.

### 4.2 seven levels (SL)

the art behind the seven reading tracks: 49 level images and 2 connection diagrams, all in one flat folder, `cc_pycairo/gen/seven_levels/`. seven of the 51 already exist as the cosmos series, so 44 are new. the site's work for this series is planned with the site and never implemented here, and each piece of it waits until the SL ticket it needs is deployed. the owner's decisions for this lane are Q8–Q11 (§6).

sizes and the "needs" column work as in §4.

| ID | ticket | size | needs | status |
|---|---|---|---|---|
| SL0 | data from the briefs into the repo | xs | none | done |
| SL1 | gallery pipeline | m | SL0, CC14 | done |
| SL2 | universe migration | xs | SL1 | done |
| SL3 | kit and style pilot | m | SL0 | done |
| SL4 | chaos | m | SL2, SL3 | done |
| SL5 | sound | l | SL3, after SL4 | todo |
| SL6 | time | l | SL3, after SL5 | todo |
| SL7 | information | m | SL3, after SL6 | todo |
| SL8 | communication | l | SL3, after SL7 | todo |
| SL9 | play | m | SL3, after SL8 | todo |
| SL10 | connections | m | SL0, SL1, after SL6 | done |
| SL11 | close-out | s | SL4–SL10 | todo |

#### 4.2.1 how the work fits this repo

the seven levels package, the briefs and example data that SL0 works from, said to adapt to the repo's conventions. this table is where that changed its suggestions. the choices are provisional, made 2026-11-04.

| topic | package says | this repo | this plan |
|---|---|---|---|
| root folder | `pycairo/` | `cc_pycairo/` | every path uses `cc_pycairo/`. the package's public URLs were already right |
| file names | `<track>_<NN>_<label>`, from the level's label | a stem is the item's id, and the build fails on duplicates | `<track>_<NN>_<color>_<form>`: a one-word color from the level's accent, then the image's main form, such as `time_03_orange_bloom`. the key `time.3` stays the stable id, and the registry maps it to the file. the two diagrams keep `connections_meta` and `connections_atomic`, which already name their form |
| scripts | one per track, with `--level` | one script, one image, flat in `cc_pycairo/`. the build links an image to its script through the literal path in `write_to_png("…")`, scans only the top level, and falls back to `<stem>.py` | one script per image, `cc_pycairo/<stem>.py`. a per-track script builds its path at runtime, which loses every source link, and would run to thousands of lines |
| parameters | `--width`, `--height` and `--seed` flags | constants at the top of each script | constants, `WIDTH, HEIGHT` and `SEED`. a flag could let a draft overwrite the canonical PNG |
| shared code | a small helper if needed | none. `glow` is copied into all 7 cosmos scripts | `cc_pycairo/seven_levels_kit.py`. a helper joins it at its second use (the rule in §2) |
| dependencies | add only when needed | stdlib, `cairo` and `noise`. no script in `cc_pycairo/` uses numpy | numpy only for grid simulations. it's installed, and the Cloudflare build never runs these scripts, so it's noted in the `requirements.txt` comment, not added as a requirement |
| registry | a `manifest.json` in the output folder | `.txt` manifests for order and titles, and generated files gitignored and built on deploy | a hand-written `seven_levels.json` at the repo root. the build derives `cc_pycairo/gen/seven_levels/manifest.json` from it, with each status read from the disk. that file is gitignored and served, like `gallery-data.js`. the registry holds no book or author, so changing a book touches only the site's reading page |
| gallery | one collection with track filters and overview cards | three levels since CC14: category, group and section | the `7-levels` group under `illustrations`, with a folder for each track and the two connection diagrams as images directly on its page. folders replace the filter chips and the overview cards. the universe track's folder is labeled cosmos |
| taxonomy | not covered | set once per series (Q1) | per track in the registry, because seven tracks span several worlds. this amends Q1 |
| alt text | semantic | the lightbox uses `item.title` | items get an `alt` field, kept out of `meta`, which is printed on tiles |

**measured on 2026-11-04,** in WSL: all 7 cosmos scripts re-render byte-identical to their committed PNGs, which makes the universe migration safe. six of them took 0.7 to 7.9 seconds each in pure Python, so a full render at full size is fast enough to iterate on, and no preview mode is needed.

**the style, agreed at SL3's review (2026-11-19).** `cc_pycairo/seven_levels_kit.py` holds the shared drawing: `mix`, `glow`, `polyline`, `luminous`, `contour`, `background` and `vignette`. each takes the cairo context first and leaves its operator as it found it. the kit is additive from here (SL3). SL4 added four helpers at their second use, none of which changes a shipped image: `rk4`, one fixed step for any state that adds like a vector, such as a whole ensemble in a numpy array, `axes`, a phase-plane frame, `blur`, a gaussian blur by FFT, and `raster`, which paints a computed numpy image. SL10 added `hex_rgb`, which reads a registry color such as a track's, used by both connection diagrams. cairo rounds a very faint stroke to nothing, even on a float surface, so a picture made of hundreds of faint marks, such as a density, is summed in numpy and painted once with `raster`.

| topic | agreed |
|---|---|
| background | `background`: near-black tinted by the level's accent, 10% of it at the centre falling to 1.5% at the corners, with a dust of faint specks. the picture is drawn over it under `OPERATOR_ADD` |
| glow | `glow`, the cosmos glow unchanged: the full alpha at the centre, 30% at a quarter of the radius, none at the radius |
| line weights | structure 0.9–1.0 px. main lines 1.2–1.6 px through `luminous`, which adds halos 6 and 2.5 times as wide at 8% and 25% of the alpha. the most important outlines up to 2.0 px. `polyline` strokes many paths as one, so lines that meet don't brighten under `OPERATOR_ADD` |
| margins | everything that matters stays inside x 160–1440 and y 200–1820, so the subject survives a centred 1:1 crop (y 200–1800). `vignette` darkens the corners to 60% black |
| accent | the level's accent sets every color in its image: the accent itself, a pale and a deep variant, and a near-white for hot points. the track's color is never drawn in an image: it belongs to the gallery and the site |
| track colors | the seven in `seven_levels.json` are confirmed as SL0 chose them (§4.2.3, 5) |

**size:** at the cosmos average of 2.1 MB, the 44 new images and the 7 copies add about 105 MB to the 519 MB in `cc_pycairo/gen/`. every file stays far under Workers' 25 MiB limit.

**the script shape.** every script follows the cosmos shape: module-level code, run from the repo root, one literal output path. `SEED` is 100 × the track's position plus the level, so sound.3 is 303, using time 2, sound 3, information 4, chaos 5, communication 6, play 7. the two diagrams take position 8: `connections_meta` is 801 and `connections_atomic` 802.

```python
import math
import random
import cairo
from seven_levels_kit import glow, luminous, vignette

WIDTH, HEIGHT = 1600, 2000
SEED = 203
random.seed(SEED)

surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, WIDTH, HEIGHT)
ctx = cairo.Context(surface)

# named palette constants, the model, then the drawing

surface.write_to_png("cc_pycairo/gen/seven_levels/time_03_orange_bloom.png")
print("Saved time_03_orange_bloom.png")
```

**the loop for one image:**

1. read the level's brief, including its interpretation note.
2. write `cc_pycairo/<stem>.py`, computing the model properly: a real solver for an equation, a correct code for the Hamming block.
3. run `python3 cc_pycairo/<stem>.py`, then look at the PNG at full size and at about 640 px, which is its gallery thumbnail.
4. check it against the brief: the accent, the concept, a safe margin for cropping, no large blocks of text, no Bézier-led construction.
5. if the finished image no longer fits its proposed name, rename the script and the file now. a name is fixed once it's on `main`.
6. run it again and confirm the bytes don't change.
7. fill in `alt` and `caption` in `seven_levels.json`, describing what the image shows. speculative or spiritual pieces say they are symbolic.
8. run `python3 build_gallery.py`.

#### 4.2.2 the order

**the rules behind it:**

1. **plumbing before art.** the universe images already exist, so they prove the whole path from script to public URL, at almost no cost.
2. **agree the look on three images, not forty.** the pilot covers the three kinds of picture in this set: continuous lines, a computed field and a discrete diagram. rework found here costs three images.
3. **finish whole tracks.** the site publishes a track at a time, so seven images in one track are worth more than seven spread over all of them.
4. **order the tracks by reuse.** each track is placed where it can build on the last. that keeps most of the saving of working by technique, without leaving every track unfinished until the end.

**why chaos goes first:** six of its seven levels are one technique, trajectory integration, and it needs only two families in total. time, the first new track in reading order, would need four families and a one-off at once, before any of them had been tried.

**technique families.** the 44 new images fall into eight families. "start from" is existing code worth copying from.

| family | what it is | images | start from |
|---|---|---|---|
| trajectory | integrate or iterate a system, then draw the path | 9 | `polyline` and `luminous` in `cosmos_forces.py` |
| field | solve on a grid, then draw contours | 4 | `contour` (marching squares) in `cosmos_resonance.py`, `bessel_table` in `cosmos_mandala.py` |
| rings | polar layouts: phases, onsets, spirals | 4 | nothing |
| signal | sampled signals, spectra, distribution bars | 5 | nothing |
| cells | bits, boards and recursive partitions | 7 | nothing |
| graph | nodes, arrows and layouts | 10, with the 2 diagrams | nothing |
| grammar | recursive rewriting into trees | 2 | nothing |
| one-off | a construction with one use | 3 | `chain` and `bone` in `cosmos_origin.py`, for communication.1 |

**how reuse grows.** "reused" counts the images that use a family built in an earlier wave.

| wave | track | images | new families | reused |
|---|---|---|---|---|
| SL3, SL4 | chaos | 7 | trajectory, field | 0 of 7 |
| SL5 | sound | 7 | signal, rings | 3 of 7 |
| SL6 | time | 7 | graph | 4 of 7 |
| SL7 | information | 7 | cells, built in the pilot | 6 of 7 |
| SL8 | communication | 7 | grammar | 5 of 7 |
| SL9 | play | 7 | none | 6 of 7 |

**the full order.** the stems for the 42 new levels are proposals, taken from each brief's visual idea and accent. the universe stems come from the finished images and are listed in SL2.

| # | asset | file stem | ticket | family | why here |
|---|---|---|---|---|---|
| 1–7 | universe.1 to universe.7 | see SL2 | SL2 | migrated | no new art, and it proves the pipeline |
| 8 | chaos.3 instability | `chaos_03_red_butterfly` | SL3 | trajectory | pilot: lines. starts the integrator |
| 9 | chaos.6 complexity | `chaos_06_violet_reef` | SL3 | field | pilot: field. starts the numpy grid solver |
| 10 | information.3 encoding | `information_03_violet_bitgrid` | SL3 | cells | pilot: discrete. furthest from the cosmos look, so it's the riskiest for the style |
| 11 | chaos.7 uncertainty | `chaos_07_gold_fan` | SL4 | trajectory | the same Lorenz system as chaos.3, with an ensemble |
| 12 | chaos.2 motion | `chaos_02_steel_ellipses` | SL4 | trajectory | the integrator, plus a phase-plane frame |
| 13 | chaos.1 order | `chaos_01_blue_vortex` | SL4 | trajectory | reuses that frame with a vector field |
| 14 | chaos.5 emergence | `chaos_05_turquoise_flock` | SL4 | trajectory | adds a boids step |
| 15 | chaos.4 nonlinearity | `chaos_04_orange_cascade` | SL4 | trajectory | an iterated map, drawn as a density raster |
| 16 | sound.1 vibration | `sound_01_ocean_ripples` | SL5 | field | the wave equation, on chaos.6's grid solver |
| 17 | sound.7 transcendence | `sound_07_gold_rosette` | SL5 | field | nodal contours, with `bessel_table` |
| 18 | sound.2 frequency | `sound_02_ice_strands` | SL5 | signal | starts the signal and spectrum plot |
| 19 | sound.4 rhythm | `sound_04_coral_wheels` | SL5 | rings | starts the ring layout |
| 20 | sound.3 harmony | `sound_03_violet_interlace` | SL5 | rings | the same rings, with ratios and beats |
| 21 | sound.5 perception | `sound_05_emerald_coil` | SL5 | rings | a log spiral, with filter responses from sound.2 |
| 22 | sound.6 emotion | `sound_06_rose_currents` | SL5 | trajectory | polylines and event markers |
| 23 | time.3 entropy | `time_03_orange_bloom` | SL6 | field | diffusion, on the same grid solver |
| 24 | time.1 change | `time_01_slate_trails` | SL6 | trajectory | advection through chaos.1's vector field |
| 25 | time.2 rhythm | `time_02_cyan_dials` | SL6 | rings | phase rings from sound.4 |
| 26 | time.7 eternity | `time_07_gold_spirals` | SL6 | trajectory | spiral sampling from sound.5 |
| 27 | time.4 relativity | `time_04_indigo_cone` | SL6 | one-off | Lorentz transforms on straight grids |
| 28 | time.5 causality | `time_05_copper_circuit` | SL6 | graph | starts nodes, arrows and routed polylines |
| 29 | time.6 timelessness | `time_06_silver_web` | SL6 | graph | the same nodes, placed by multidimensional scaling |
| 30 | information.2 signal | `information_02_cyan_static` | SL7 | signal | the plot from sound.2, with a noisy channel |
| 31 | information.4 entropy | `information_04_amber_bars` | SL7 | signal | distribution bars |
| 32 | information.7 reality | `information_07_silver_phasors` | SL7 | signal | those bars, plus phasors |
| 33 | information.1 difference | `information_01_graphite_mosaic` | SL7 | cells | recursive splits on the pilot's cells |
| 34 | information.5 computation | `information_05_cobalt_tape` | SL7 | cells | tape cells, plus a state graph from time.5 |
| 35 | information.6 intelligence | `information_06_teal_mesh` | SL7 | cells | Hopfield updates on the same cells |
| 36 | communication.5 interpretation | `communication_05_indigo_prism` | SL8 | signal | probability profiles from information.4 |
| 37 | communication.2 signals | `communication_02_copper_pulses` | SL8 | graph | arrows from time.5, carrying pulse sequences |
| 38 | communication.4 meaning | `communication_04_teal_twins` | SL8 | graph | two layouts of one graph |
| 39 | communication.6 connection | `communication_06_coral_threads` | SL8 | graph | edge weights over several steps |
| 40 | communication.7 understanding | `communication_07_gold_bridges` | SL8 | graph | two graphs with a matching |
| 41 | communication.3 language | `communication_03_violet_tree` | SL8 | grammar | starts recursive expansion into trees |
| 42 | communication.1 expression | `communication_01_ochre_figures` | SL8 | one-off | jointed figures, from `chain` and `bone` |
| 43 | play.1 curiosity | `play_01_green_trail` | SL9 | cells | a grid agent revealing a map |
| 44 | play.2 rules | `play_02_cobalt_maze` | SL9 | cells | a board under two rule sets |
| 45 | play.3 strategy | `play_03_amber_facets` | SL9 | cells | a payoff grid and its subdivisions |
| 46 | play.5 cooperation | `play_05_turquoise_pool` | SL9 | graph | coalition graphs |
| 47 | play.7 freedom | `play_07_gold_delta` | SL9 | graph | a state graph that opens out |
| 48 | play.6 imagination | `play_06_lavender_kingdom` | SL9 | grammar | rewriting rules from communication.3 |
| 49 | play.4 competition | `play_04_crimson_cells` | SL9 | one-off | Voronoi cells over several rounds |
| 50 | connections_meta | `connections_meta` | SL10 | graph | seven anchors and 21 links |
| 51 | connections_atomic | `connections_atomic` | SL10 | graph | a seeded force layout, the only new layout work |

#### 4.2.3 corrections to the package's data

checked by script on 2026-11-04. the good news first: tracks, nodes, 21 meta pairs and 49 atomic edges are all present, with no dangling or duplicate edges, and labels, books and authors match the reading documents on all 49 levels.

| # | problem | fix | ticket |
|---|---|---|---|
| 1 | all 51 `path` values and `base_path` start with `pycairo/` | drop them, since they're derived from `cc_pycairo/` | SL0 |
| 2 | the 6 journeys are only in brief 08, not in the data | add a `journeys` list to the connections file | SL0 |
| 3 | 9 of the journeys' 27 steps cross tracks with no bridge in the data (10 more stay inside one track) | give each step its own reason in `journeys`, leaving the 49 curated edges alone. the owner may prefer to change the journeys | SL0 |
| 4 | information/chaos is one of the 10 emphasized meta links, but has no atomic bridge. universe/play, time/communication and time/play have none either | it was the owner's to decide whether to add a bridge for information/chaos. brief 08 asks for exactly 49, so that needs its count changed. decided on 2026-12-23: no bridge, so the 49 stay (Q12) | SL0, SL10 |
| 5 | no track has a signature color, though brief 08 expects one and accents repeat across tracks (violet 4 times, turquoise 3) | choose seven colors for the registry, and confirm them at the pilot review | SL0 |
| 6 | the manifest's filenames, and the naming contract and migration table in brief 09, use level labels. the manifest also carries `book` and `author` | use the stems in §4.2.2 and SL2, and drop both fields | SL0 |
| 7 | 14 of the 35 connected pairs are mirrored, so 49 directed edges are only 35 lines | draw 35 lines, marking the mirrored ones as two-way. keep all 49 in the data, since each direction has its own question | SL10 |

#### SL0 · data from the briefs into the repo · xs

- **do:**
  - keep briefs 01–09 and the package's example data out of this repo. they are confidential, so the ecosystem's shared rules say where they go (§0, adding work). only the two files below, derived from them, are committed here.
  - write `seven_levels.json` from `assets-manifest.example.json`: tracks with position, gallery label, world, worlds, systems, concept and color, and levels with id, level, label, accent, stem, `alt` and `caption`, taking the stems from §4.2.2 and SL2. leave out `path`, `public_url` and `status`, which are derived, and `book` and `author`, which belong to the site's reading pages.
  - write `seven_levels_connections.json` from `connections.example.json`.
  - apply the corrections in §4.2.3.
- **done when:** both files parse, the registry holds 49 levels and 2 connection diagrams, and they are the only files SL0 commits.
- **result (2026-11-13):** both files are at the root, and both parse. briefs 01–09 stay out of this repo, where the shared rules say. the package's data was checked again by script, and §4.2.3's findings hold.
  - **the registry** lists the seven tracks in reading order. each has `position`, `gallery_label`, `world`, `worlds`, `systems`, `concept`, `color` and its seven `levels`, each with `id`, `level`, `label`, `accent`, `stem`, `alt` and `caption`. universe's `gallery_label` is cosmos (Q11), which is also its folder's id from CC14. the two diagrams follow under `diagrams`, with `id`, `label`, `stem`, `alt` and `caption`. `alt` and `caption` are `null` until each image exists (§4.2.1, step 7). labels and accents match the package and the briefs on all 49 levels, and every stem follows the naming rule.
  - **the taxonomy** is a proposal drawn from each track's planned techniques (§4.2.2), and every value is in the build's vocabulary. universe keeps the cosmos group's values, so SL2 changes no piece's worlds. the primary worlds are time mechanical, sound geometric, information geometric, chaos dynamical, communication typographic and play geometric. SL1 wires it in and amends Q1.
  - **the corrections** (§4.2.3). 1 and 6: no `path`, `public_url`, `status`, `book`, `author` or `base_path` is left, and the stems are §4.2.2's and SL2's. 2 and 3: `journeys` holds brief 08's six, each of their 27 steps has its own `reason`, and the 49 curated edges are unchanged. 4: no bridge is added, so there are still 49 atomic edges, and the decision moves to SL10. 5: universe violet, time blue, sound rose, information cyan, chaos red, communication ochre and play green, hues 40 to 80 degrees apart, each with at least 5.8:1 contrast on the gallery's `--bg`, to be confirmed at SL3's review.
  - **the connections file** holds `meta_edges`, `atomic_edges` and `journeys`. it leaves out the package's `tracks` and `nodes`, which repeated the registry's ids and labels, so the registry is the one place they're defined. each meta edge gains `strong`, true for brief 08's ten emphasized links, so SL10 takes them from the data.
  - `python dev.py check` passes, and the build is unchanged at 265 items: nothing reads the two files until SL1.

<a id="sl1"></a>
#### SL1 · gallery pipeline · m

- **do:**
  - point the `7-levels` group from CC14 at the registry, in the style of `collect_manifest_items`: registry order, and a missing file gives a warning and is skipped. that is what makes pending work safe.
  - give each level item its label as its title and its folder as `section`, leave the two diagrams without a `section`, put `track` and `level` in `meta`, and keep `alt` and `caption` as their own item fields. `gallery.js` uses `alt` and falls back to the title.
  - resolve taxonomy per track from the registry, and amend Q1 (§6).
  - validate in the build, exiting 1 on failure: unique ids, the naming rule in §4.2.1, and every connection endpoint exists.
  - write `cc_pycairo/gen/seven_levels/manifest.json` with status, dimensions and public URL. gitignore it, and keep the rule that a build which finds nothing new changes nothing.
  - update the README's "adding work", and add numpy to the comment in `requirements.txt`.
- **from CC14:**
  - the group reads `cosmos.txt` today, and its `section` field puts all seven pieces in the cosmos folder. drop that field when the registry starts setting `section` on each item. `collect_sections` already checks each item's value.
  - all seven folders are declared in `sections`, in the order of the ticket's tree, and only cosmos has a blurb. a folder's card and page show no blurb if it has none, so add them as tracks arrive.
  - the group's blurb says "cosmos is the first", and the page's subtitle is `group.directory`, today `cosmos.txt`. both need rewording here. cosmos's own blurb names `cosmos.txt` too.
- **from SL0:**
  - the levels are in each track's `levels`, in reading order. a level's `section` is its track's `gallery_label`, which matches the folder ids CC14 declared. the diagrams have no track.
  - `seven_levels_connections.json` has no `tracks` or `nodes` of its own, so its endpoints are checked against the registry. a journey step's `source` is also the previous step's `target`.
  - each track's taxonomy is checked against the vocabulary, as a series' fields are. `alt` and `caption` are `null` until written, so the fallback to the title covers them.
- **done when:** the build is clean with no images present, the manifest lists all 51 as `planned`, and a test image shows up in its folder and flips to `generated`.
- **result (2026-11-14):** the `7-levels` group reads `seven_levels.json` through a `registry` entry in `CATEGORIES`, in registry order: the 49 levels track by track, then the two diagrams. `collect_registry_items` builds an item for each image on disk, and skips the rest with one warning per track. that's 8 lines while nothing is made, instead of 51.
  - **the items:** a level's title is its `label`, its `section` is its track's `gallery_label`, and its `meta` is `track` (the folder's label), `level` and `file`. the diagrams have no `section`, so they sit on the group's page. `alt` and `caption` are item fields, `null` until written, and `gallery.js` uses `item.alt || item.title` for the tile, the piece page and the lightbox. a level takes its track's `taxonomy`. the diagrams are unclassified until SL10 gives them one, and the build warns once they exist.
  - **cosmos until SL2:** the registry's universe stems don't exist until SL2, so the group still reads `cosmos.txt` too, and `manifest_track` puts those seven pieces in the universe track's folder with its classification. the group's own `section` field and its series fields are gone. the build stays at 265 items, and the gallery data is identical except for the group's blurb, its subtitle (`seven_levels.json`) and cosmos's blurb, which no longer name `cosmos.txt`. the other folders have no blurb yet.
  - **the checks** exit 1 before anything is written. they cover track ids and positions in listed order, level ids and numbers, each stem against `<track>_<NN>_<color>_<form>`, each diagram's `connections.<label>` and `connections_<label>`, folders against the group's `sections`, each track's taxonomy against the vocabulary, `alt` and `caption` as `null` or text, and every meta edge, atomic edge and journey step against the registry, with each step starting where the one before it ended. 22 broken copies of the two files each failed, naming the broken field, and a missing connections file exits 1 and changes nothing. there is no separate check for duplicate stems: every stem carries its unique id's track and level, or its diagram's label, so unique ids give unique stems.
  - **the manifest:** `cc_pycairo/gen/seven_levels/manifest.json` is gitignored and built on deploy. it holds `public_base_url` and 51 `assets` in registry order, each with `id`, `track`, `level`, `label`, `filename`, `path`, `status` (`planned` or `generated`), `width`, `height` and `public_url`. the field names follow the package's example, without `book` and `author`. size and URL are `null` while an image is planned, so the site's R5 never gets a broken URL, and the file is rewritten only when its content changes, LF on every platform.
  - **checked:** `python dev.py check` passes, with 265 items and all 51 `planned`, and a second build changes nothing. with a test level image and a test diagram, the build had 267 items, and both flipped to `generated` with their size and URL. the level showed in the time folder, with its label as alt text and time's classification, and the diagram showed on the group's page. headless Chrome from `file://` rendered the group page, both folders and both piece pages. removing the test images restored 265 items and pruned their thumbnails. the README's building and adding work sections, and the `requirements.txt` comment, cover the registry, the manifest and numpy.

<a id="sl2"></a>
#### SL2 · universe migration · xs

- **do:**
  - add a second literal `write_to_png` to each of the 7 cosmos scripts, writing the new name from the table below, which replaces the one in brief 09. the scripts keep their names and URLs, and the build maps both outputs to the same script.
  - render them, and confirm each new file matches its `gen/cosmos/` original within the README's tolerance: the same size, and under 2% of its pixels differing. a Windows render isn't byte-identical to the Linux originals (EO6, 2026-11-14).
  - fill in `alt` and `caption` for the seven.
  - replace the seven old items in the cosmos folder with the new files, so each piece appears once. add aliases so `#/worlds/cosmos_<name>` opens the new id, and update the README's example. CC14 already redirects `#/pycairo/cosmos`.
  - keep `cc_pycairo/gen/cosmos/` and `cosmos.txt` in place until the site's universe article points at the new files.
- **from SL1:** the `7-levels` group reads `cosmos.txt` beside the registry, through its `manifest`, `search` and `manifest_track` fields. once the seven new files are in `cc_pycairo/gen/seven_levels/`, drop those three fields, so the old items leave the cosmos folder as the new ones arrive. the file stays, as above. the registry's `alt` and `caption` for the seven become the new items' alt text and caption.
- **done when:** the migration leaves the gallery's item count unchanged (7 out, 7 in), the 7 new URLs and the 7 old ones all return PNGs when deployed, and the old hash routes land on the right pieces.
- **result (2026-11-19):** each cosmos script ends with a second literal `write_to_png` to its new name, so the build links both files to it. deployed from 16e47ba: the 7 new URLs and the 7 old ones return PNGs, each the same size as its original, the deployed manifest lists 7 of 51 as `generated`, and the owner tested the deployed gallery.
  - **the renders:** on Windows, the seven matched their originals within the README's tolerance, as EO6 measured: resonance, spacetime, mandala and oneness byte for byte, forces in 0.001% of its pixels by at most 2 levels, and origin and geometry, the two that use `noise`, in 1.16% and 1.21%. the committed files in `cc_pycairo/gen/seven_levels/` are byte copies of the originals, not the Windows renders. that keeps "no new art" exact, so the site's universe images don't change when it switches URLs, and it is what the scripts render on Linux (§4.2.1, measured). the run's overwritten cosmos files were restored, so `gen/cosmos/` is unchanged.
  - **the registry:** the seven have `alt`, saying what each image shows, and `caption`, its model in a line. 3, 4, 5, 6 and 7 also say what the picture doesn't claim, as the briefs' interpretation notes ask, and 6 and 7 call themselves symbolic or a metaphor.
  - **the gallery:** the group's `manifest`, `search` and `manifest_track` are gone, and so is the code path only they used, so the cosmos folder holds the seven registry items in level order, titled by their labels (existence to oneness). the build stays at 265 items, no item id starts with `cosmos_`, and the manifest lists 7 of 51 as `generated`. `MOVED_PIECES` in `gallery.js` sends `#/worlds/cosmos_<name>` to the new id with `location.replace`, unless a piece has that id again. in headless Chrome from `file://`, three old piece routes, one with a query, opened the right pieces, `#/pycairo/cosmos` still reached the folder, and an unknown id still showed not found.
  - `cosmos.txt` and `cc_pycairo/gen/cosmos/` stay. no group reads `cosmos.txt` any more. the README's example route, its manifest bullet and its seven levels notes are updated.
  - **the site (2026-11-19):** the site's R7 is deployed, so its universe article shows the seven from `cc_pycairo/gen/seven_levels/` and no page of eigenomar.com links `gen/cosmos/` any more. the hold above is met: whether `cosmos.txt` and the old files stay is this repo's call.

| old file | new file |
|---|---|
| `cosmos_origin.png` | `universe_01_blue_horizon.png` |
| `cosmos_resonance.png` | `universe_02_turquoise_fireflies.png` |
| `cosmos_geometry.png` | `universe_03_violet_polyhedron.png` |
| `cosmos_spacetime.png` | `universe_04_indigo_mesh.png` |
| `cosmos_forces.png` | `universe_05_amber_orbits.png` |
| `cosmos_mandala.png` | `universe_06_magenta_mandala.png` |
| `cosmos_oneness.png` | `universe_07_gold_sphere.png` |

<a id="sl3"></a>
#### SL3 · kit and style pilot · m

- **do:**
  - write `cc_pycairo/seven_levels_kit.py` with only what cosmos already repeats: `glow`, `mix`, `luminous`, `contour`, a background and a vignette.
  - render chaos.3, chaos.6 and information.3 at 1600×2000.
  - **owner review:** agree the background, glow strength, line weights, margins and how an accent is used. record the result in §4.2.1.
  - **from SL0:** confirm the seven track colors in `seven_levels.json` at the same review (§4.2.3, 5).
- **done when:** the owner signs off the three images. from then on the kit is additive: a helper may be added, but changing one changes every image that uses it, so that needs a re-render and a review of all of them.
- **result (2026-11-19):** the owner signed off the three images and the style, now recorded in §4.2.1, and merged them to `main` (ae3ff68), so the gallery shows chaos.3 and chaos.6 in the chaos folder and information.3 in the information folder ahead of their tracks.
  - **the kit,** `cc_pycairo/seven_levels_kit.py`, holds only what the cosmos scripts repeat. `contour` returns segments instead of drawing them, so a script picks the line style. randomness comes from the script's seeded `random`, so an image depends only on its `SEED`.
  - **chaos.3** (`chaos_03_red_butterfly`, seed 503): two Lorenz runs (σ 10, ρ 28, β 8/3), 10⁻⁶ apart, integrated by RK4 at dt 0.004 for 21 time units. they share one dim line for about 15 loops and split at t ≈ 11.4, when they are a pixel apart, and the tails brighten with time. a chart below plots their separation on a log scale beside the exponential law at λ ≈ 0.906, up to a peak of 47, the attractor's size. renders in about a second.
  - **chaos.6** (`chaos_06_violet_reef`, seed 506): Gray-Scott in the coral regime (F 0.0545, k 0.062, Du 0.70, Dv 0.35) on a 400×500 numpy grid, with a 9-point Laplacian and closed edges, run for 6400 steps. twelve irregular Pearson drops (U ½, V ¼) land at staggered times, so clusters of different ages sit side by side. drawn as a faint grayscale density of V, contours of V at 0.12, 0.25 and 0.38 and of U at 0.80, and lights on the cells that crossed 0.25 in the last 300 steps. renders in about 30 seconds. for the field family: the 5-point stencil is unstable at these rates with dt 1, and a drop of V = 1 into U = 1 overshoots, so keep both choices.
  - **information.3** (`information_03_violet_bitgrid`, seed 403): the word "encoding" as 16 nibbles and their Hamming(7,4) codewords, with the parity-check matrix as three rails, one received bit flipped (position 6), the two broken checks, the syndrome 110, and the code's Venn diagram with the two failing circles meeting at the bad bit. the script asserts that every sent codeword has a zero syndrome and that the syndrome finds the flip.
  - each image renders byte-identical a second time on Windows, and all three have `alt` and `caption` in the registry. `python dev.py check` passes with 268 items and 10 of 51 `generated`.

<a id="sl4"></a><a id="sl5"></a><a id="sl6"></a><a id="sl7"></a><a id="sl8"></a><a id="sl9"></a>
#### SL4–SL9 · one track each · SL4 m, SL5 l, SL6 l, SL7 m, SL8 l, SL9 m

- **do:** work through the track's rows in §4.2.2, in order, using the loop in §4.2.1. move a helper into the kit at its second use. work on a branch per track and merge only when all seven images are reviewed, because anything on `main` is public at once.
- **done when:** the track's seven PNGs are in the folder, the deployed manifest shows them as `generated`, and the track's folder shows seven pieces in level order.
- **not here:** changing a shipped image to suit a later one, unless the owner asks.
- **SL4 result (2026-11-20):** the chaos track's five remaining images, reviewed by the owner, merged to `main` (cceb487, merged in f7210c3) and deployed. the deployed manifest lists all seven chaos levels as `generated` at 1600×2000, 15 of 51 in all, and each of the seven URLs returns a PNG the same size as its committed file. chaos.3 and chaos.6 are SL3's, unchanged.
  - **chaos.7** (`chaos_07_gold_fan`, seed 507): 240 runs of chaos.3's Lorenz system, a cloud 10⁻³ wide around one present state, integrated together by RK4 at dt 0.004 for 12 time units, drawn as a plume of x rising with time. its brightness is the log of how many runs pass through each pixel, summed in numpy, so the trunk stays gold instead of clipping to white. rules mark each tenfold growth of the spread (t 1.3, 4.2, 5.9 and 8.9, unevenly, as the stretching is), and a dashed one the horizon, where the spread reaches 8 (t 6.1). renders in about 15 seconds.
  - **chaos.2** (`chaos_02_steel_ellipses`, seed 502): the frictionless pendulum, whose small swings are the harmonic oscillator's ellipses, chosen so the picture also shows where harmonic motion ends. 12 swings, amplitudes 0.26 to 2.95, the separatrix and three orbits over the top. every swing starts at its turning point together, with 24 markers per small period, and the lines through equal times are straight near the centre and curl outward. the script asserts each orbit's energy holds to 10⁻⁹. renders in about 2 seconds.
  - **chaos.1** (`chaos_01_blue_vortex`, seed 501): a damped Duffing oscillator, dv/dt = -x - x³ - 0.25 v, with one stable fixed point. 150 seeded starts below energy 4.5, so no path leaves the frame, each integrated for 18 time units over the vector field's strokes, on chaos.2's frame. renders in about 2 seconds.
  - **chaos.5** (`chaos_05_turquoise_flock`, seed 505): 120 boids on a 24×9 world that wraps, with sight 1.4, room 0.5 and a little seeded wander, at steps 24, 160 and 900, 24 steps of trail each. polarization 0.26, 0.89 and 0.99, and the largest group 53, 60 and 106 agents. a wrapped world has no edge, so each band is centred on its largest group, as the caption says. renders in about 5 seconds.
  - **chaos.4** (`chaos_04_orange_cascade`, seed 504): the logistic map for r 2.9 to 4.0, one row per r, 1200 starts per row, 800 steps dropped and 300 counted, on a log scale, with faint rules at the first doublings, Feigenbaum's point and the period-3 window. the column on the right is the Lyapunov exponent, averaged over every start, positive on 567 of 1620 rows. renders in about 35 seconds.
  - each image renders byte-identical a second time on Windows, the three pilots re-render unchanged with the new kit, and all five have `alt` and `caption` in the registry. `python dev.py check` passes with 273 items and 15 of 51 `generated`, and in headless Chrome from `file://` the chaos folder shows seven pieces in level order.

<a id="sl10"></a>
#### SL10 · connections · m

- **do:**
  - write `cc_pycairo/connections_meta.py`: seven anchors on a circle, all 21 links faint, and the 10 strong links from brief 08 emphasized.
  - write `cc_pycairo/connections_atomic.py`: a seeded force layout of 49 nodes in seven clusters, keeping each track's numeric order, with the six relation types told apart by stroke pattern as well as color.
  - both read `seven_levels_connections.json`, so the picture can't drift from the data.
- **from SL0:** `strong` marks brief 08's ten emphasized meta links, and `journeys` holds its six pathways, which the atomic drawing can emphasize. the owner hasn't decided whether information/chaos gets an atomic bridge (§4.2.3, 4), which would change brief 08's count of 49 edges. decide before drawing.
- **done when:** both are deterministic and readable at full size, both show directly on the 7 levels page, and the atomic drawing stays legible rather than becoming a hairball.
- **result (2026-12-23):** both diagrams, reviewed by the owner, reached `main` in `852ebb0` and deployed. both URLs return PNGs identical to the committed files, and the deployed manifest lists both as `generated` at 1600×2000, 17 of 51 in all. the owner decided before drawing: no information/chaos bridge (Q12), 1600×2000 like the tracks (Q13) and no text in either image (Q14).
  - **connections_meta** (seed 801): seven anchors on a circle, in reading order clockwise from universe at the top, each a constellation of seven stars on a small regular heptagon, growing from level 1 to 7. all 21 links are straight lines fading from one track's color to the other's, and the ten `strong` links are brighter and wider. a heptagon's chords never pass nearer its centre than 0.22 of its radius, so the centre stays open and no track is the hub. renders in under a second.
  - **connections_atomic** (seed 802): a seeded force layout, repulsion between all 49 levels, a pull to each level's place, springs between consecutive levels and along every bridge, 900 cooling steps. each track is an arc of one ring, in the meta diagram's order, and after every step its levels are put back in order clockwise and near the ring. a first version on spokes from the centre was the hairball the ticket warned of, because bridges crossed other tracks. on the ring every bridge is a chord, which can't. renders in about 1.5 seconds.
  - **the bridges:** 49 directed bridges as 35 lines (§4.2.3, 7), one-way with an arrowhead at the target and two-way with one at each end. the type is the stroke pattern, mechanism solid, foundation double, application dashed, analogy dotted, tension zigzag and distinction ticked, and each half of a two-way line carries its own direction's type, since two of the 14 pairs differ (sound.4/time.2 and communication.3/information.3). the lines are neutral, as brief 08 asks, rather than six more hues beside the seven track colors, so the pattern alone tells the type.
  - **the journeys:** all six glow as warm bands. their 8 steps that are bridges are drawn warm and bright, and the other 19, inside one track or across tracks with no bridge, are only the band, so none can be read as a bridge.
  - **the track colors** are drawn in both diagrams, as brief 08 asks. they are the exception to §4.2.1's rule that a track's color belongs to the gallery and the site.
  - **the build:** a diagram may set `world`, `worlds`, `systems` and `concept`, checked as a track's are, and one that sets none still builds as unclassified. both are `geometric`, with `cosmic` second, and `procedural-geometry`, the atomic one with `particle-fields` too. a wrong world, an unknown system and a duplicated world each failed the build. the README says so.
  - **for SL6:** the arrowheads, patterns and chords are in `connections_atomic.py`, not the kit. time.5 and time.6 start from them, and they join the kit at that second use.
  - each image renders byte-identical a second time on Windows, and both have `alt`, `caption` and their taxonomy in the registry. `python dev.py check` passes with 277 items, and in headless Chrome from `file://` both show on the group's page with their alt text.

<a id="sl11"></a>
#### SL11 · close-out · s

- **do:**
  - re-render everything and confirm `git status` shows no change in `cc_pycairo/gen/seven_levels/`.
  - check that all 51 public URLs return PNGs.
  - update §1 (repo facts, 308 items) and the README.
- **done when:** the acceptance tests in brief 09 that belong to this repo pass.

### 4.3 ecosystem onboarding (EO)

the repo's place in the eigenomar ecosystem, a set of independent repos coordinated from `meta-eigenomar`, which holds the ecosystem's contract. the goal is to make this repo discoverable and coordinated there without changing how it is built or delivered. planned on 2026-11-12 by the ecosystem's onboarding run, against version 1.4 of the contract, and re-run on 2026-11-13 against version 1.5, applying the owner's answers to the open questions below.

**stays as it is:** `dev.py`, `build_gallery.py` and `node --test`, run locally, with no CI (§0, question 3). the Cloudflare build, and its deploy on every push to `main` (§1.1). work straight on `main`, with no tags, releases or changelog, so the log below stays the record. this file as the one plan, with its lanes, IDs, queue and log, the README as the engineering notes, and §6 as the decisions. no document is added: §1.1, the README and §6 already cover what the ecosystem asks for, and the queue is the one diagram.

| ID | ticket | size | needs | status |
|---|---|---|---|---|
| EO1 | `project.yaml` at the root | xs | none | done |
| EO2 | the shared Claude rules in `CLAUDE.md` | xs | the shared rules file in `meta-eigenomar` | done |
| EO3 | drop the retired site document from §4.2 | xs | the site's plan holding this series' site work | done |
| EO4 | move the confidential planning content out | m | the owner's go-ahead | done |
| EO5 | `canvas/snake2.html` to LF | xs | none | done |
| EO6 | install notes for the sketches, per platform | xs | none | done |
| EO7 | retire the WSL notes | xs | the owner confirms no WSL clone is left | done |
| EO8 | an issue for every open ticket | m | EO4, the ecosystem's GitHub Project and its linking conventions, the owner's approval | done |
| EO9 | the decisions shared with the site | xs | EO4, the shared decision records in `meta-eigenomar` | done |
| EO10 | `project.yaml` off the gallery | xxs | none | done |
| EO11 | the product's documents | tbd | the ecosystem's document standard (`meta-eigenomar` ST1) | todo |
| EO12 | the ecosystem's SCM strategy | tbd | the ecosystem's SCM strategy (`meta-eigenomar` ST2) | todo |
| EO14 | the backlog moves into GitHub issues | m | GitHub as the home of the backlog (`meta-eigenomar` ST3) | todo |

**checked on Windows on 2026-11-12, and again on 2026-11-13,** without installing anything: `python dev.py check` passes whether the drive letter is `c:`, as VS Code opens the folder, or `C:`, with 29 tests and 265 items, and changes nothing. so the gallery installs and runs on Windows, and the sketches are EO6's: their dependencies weren't installed, and one of them always compiles. no `.bat`, `.ps1` or `.sh` script exists, `.gitattributes` asks for LF, and no tracked code holds an absolute path.

**Linux:** there is no CI (§0, question 3), so nothing runs the tests on Linux. the owner accepts that gap (2026-11-12): the tests cover a pure JavaScript simulation, and Cloudflare's build runs `build_gallery.py` on Linux on every push.

**revisited on 2026-11-18,** at the owner's request: the ecosystem's contract is adding two standards every repo adopts, the documents each one keeps and how each one manages its source and delivers it. EO11 and EO12 adopt them here, each once its standard is designed, and may change what "stays as it is" above says about documents, CI, branches and releases.

**revisited on 2026-11-27,** at the owner's request: a third standard, `meta-eigenomar` ST3, makes GitHub's issues the home of every repo's backlog, and its decisions were made that day. EO14 moves this file's tickets there, once ST3 is built. the lanes are numbered across the ecosystem, so EO14 follows EO12.

**commits:** every commit so far is the owner's, made on `main`, so sessions here don't commit, and `CLAUDE.md` grants no standing approval for it. it couldn't for `main` anyway, because every push to `main` deploys.

#### EO1 · `project.yaml` at the root · xs

- **do:** add the manifest the ecosystem reads, pointing at documents that already exist, with `null` for those that don't.
- **result (2026-11-12):** added with `status: active`, the gallery's URL, this file as the plan, §1.1 and the README's adding work as the architecture, the README's commands and deploying sections as the engineering notes, §6 as the decisions, `ci: none`, `releases: none` and `deploys_on: merge`. not validated, because the ecosystem's manifest schema doesn't exist yet. `.assetsignore` doesn't list it, so the gallery serves it too (open question 1, now EO10).
- **validated (2026-11-13)** with the ecosystem's validator: the manifest is valid, and every path and anchor in it resolves. nothing in it changed.

#### EO2 · the shared Claude rules in `CLAUDE.md` · xs

- **do:** put the ecosystem's shared import on the first line of `CLAUDE.md`, above the two rules there, which stay as they are.
- **done when:** the import resolves from this clone, and `CLAUDE.md` alone still says how to build and test, for a clone without `meta-eigenomar` beside it.
- **result (2026-11-13):** the import is the first line of `CLAUDE.md`, and its two rules below it are unchanged, so they still say how to build and test without it. the ecosystem's validator finds the import, started from a `c:` drive letter as well. no standing approval for commits is added (see "commits" above).

#### EO3 · drop the retired site document from §4.2 · xs

- **why:** §4.2's opening links a document listing the site's work for this series. it is retired and no longer updated, and the site's own plan takes that work over. the "site" column in §4.2's table, the line that explained it, and SL2's gate for keeping the cosmos files named that document's numbered actions.
- **do:**
  - in §4.2's opening, replace the link with one sentence: the site's work for this series is planned with the site, and each piece of it waits until the SL ticket it needs is deployed.
  - drop the "site" column and the line that explains it. the site's tickets name the SL ticket each one waits on, so this plan doesn't repeat them.
  - in SL2, say "until the site's universe article points at the new files".
  - the log keeps its history.
- **needs:** the site's plan holding that work, so no gate is lost when the column goes.
- **done when:** nothing outside the log links or numbers the retired document.
- **result (2026-11-13):** the site's plan holds that work now, each piece with the SL ticket it waits on, so no gate was lost. §4.2's opening has the sentence above in place of the link, the "site" column and its line are gone, and SL2 keeps the cosmos files until the site's universe article points at the new files. nothing in this file or the README links or numbers the retired document, and the log never did.

#### EO4 · move the confidential planning content out · m

- **why:** this repo is public. `.assetsignore` keeps this file off the gallery, but anyone can read it on GitHub. on 2026-11-12 the owner marked some of its planning content confidential, and the ecosystem keeps a public repo's confidential plans in `meta-eigenomar`, with nothing here pointing at them.
- **do:**
  - move the parts the owner marked, which are listed privately with the ecosystem's onboarding records, out of this file without leaving a copy, and reword what stays so it still reads.
  - give §0's "adding work" a rule for confidential work: it never goes in this file, and the shared rules (EO2) say where it goes. the tracking link in §0 and `CLAUDE.md`'s "never in a new plan file" get the same exception.
- **needs:** the owner's go-ahead. which parts move, and where, was decided on 2026-11-12.
- **done when:** none of the marked content is left in this file, every ticket that stays still reads on its own, and only this file and `CLAUDE.md` changed.
- **result (2026-11-12):** the marked content is out of this file, with no copy left here, and what stayed is reworded so every ticket still reads on its own. §0's adding work has the rule for confidential work, and the tracking link and `CLAUDE.md` have the same exception. only this file and `CLAUDE.md` changed.

<a id="eo5"></a>
#### EO5 · `canvas/snake2.html` to LF · xs

- **why:** `.gitattributes` asks for LF, but `snake2.html` is still CRLF in the index (§1.1), so `git add --renormalize .` stages it. the ecosystem's conventions say to commit that normalization on its own, apart from any other change.
- **do:** run `git add --renormalize .`, check that it stages this one file, and commit it alone.
- **done when:** `git ls-files --eol` shows no `i/crlf` file, the sketch runs as before, and `python dev.py check` passes. only the sketch's `bytes` in the gallery data changes.
- **result (2026-11-14):** `git add --renormalize .` staged `canvas/snake2.html` alone, for a commit of its own, and `git ls-files --eol` shows no `i/crlf` file. `python dev.py check` passes, and the gallery data's only change is the sketch's `bytes`, 5936 to 5764, one byte fewer per line. the page differs only in its line endings, so it runs as before.

<a id="eo6"></a>
#### EO6 · install notes for the sketches, per platform · xs

- **why:** `requirements.txt` names the sketches' dependencies in a comment, and nothing says how to install them. this is what pip found on 2026-11-12, for Python 3.11, without installing anything:

| package | needed by | Windows | Linux |
|---|---|---|---|
| `pycairo` | every script in `cc_pycairo/` | a wheel (1.29.2) | no wheel: it builds against the system's cairo, so it needs cairo's headers and `pkg-config`, or the distribution's own package |
| `noise` | 14 scripts, among them `render_engine.py`, `cosmos_origin.py`, `cosmos_geometry.py` and `cc_pygame/pnger_72.py` | no wheel: it compiles, so it needs the Microsoft C++ Build Tools | no wheel: it needs a C compiler and Python's headers |
| `pygame` | every script in `cc_pygame/` | a wheel (2.6.1) | a wheel (2.6.1) |
| `numpy` | the seven levels' grid simulations (§4.2.1) | a wheel | a wheel |

- **do:**
  - add a README section on installing them: what to run on each platform, and what each needs first. a second requirements file, which the Cloudflare build doesn't read, can hold the list.
  - on Windows, install them into a fresh environment, render one script that uses `noise` and one pygame script, and record what it took.
  - find out whether a Windows render reproduces the committed PNG byte for byte. `pycairo`'s Windows wheel brings its own cairo while Linux uses the system's, and the measurement that the cosmos scripts re-render byte-identical (§4.2.1), which SL2 relies on, was made in WSL. two of those seven scripts import `noise`.
- **done when:** the README takes a fresh Windows clone to a rendered pycairo script and pygame script, and says whether renders match across platforms.
- **result (2026-11-14):** the README's "the sketches" section says what to install on each platform, in one command, so no second requirements file is needed. in a fresh environment on Windows, `pycairo` 1.29.2, `pygame` 2.6.1 and `numpy` 2.4.6 came from wheels, and `noise` 1.2.2 compiled with the installed C++ Build Tools, in 27 seconds. from a copy of the repository, all seven cosmos scripts rendered, in 1 to 10 seconds each, and `cc_pygame/pnger_72.py` rendered headless. renders don't reproduce byte for byte across platforms: four cosmos renders matched their committed PNGs exactly, `cosmos_forces` differed in 0.001% of its pixels by at most 2 levels, and `cosmos_geometry` and `cosmos_origin`, the two that use `noise`, differed visibly in about 1.2%. the owner chose a tolerance (2026-11-14): a check against a committed render passes when the size matches and under 2% of its pixels differ, which SL2 now uses. the Linux install notes aren't checked here.

<a id="eo7"></a>
#### EO7 · retire the WSL notes · xs

- **why:** development moved to the Windows clone on 2026-11-11, and the ecosystem dropped WSL the same day. `CLAUDE.md` ("the same on Windows and WSL"), the README's "Windows and WSL" section with its `wsl.localhost` address, and §1.1's platforms and local tools rows still describe two clones.
- **do:** describe one Windows clone, with the Cloudflare build as the build's Linux run. `dev.py`'s WSL handling can stay, since it costs nothing.
- **result (2026-11-14):** `CLAUDE.md`, the README's commands, "Windows" and opening sections, and §1.1's stack, platforms and local tools rows describe one Windows clone, with Cloudflare's build as the build's run on Linux. the `wsl.localhost` address is gone, and `dev.py`'s WSL handling stays.
- **needs:** the owner confirms no WSL clone is left. met on 2026-11-13: no one works in a WSL clone any more. the old one is still there under a new name, clean, at a commit from before the move, and holds nothing that isn't on GitHub, so deleting it is the owner's step and doesn't hold this ticket up.

#### EO8 · an issue for every open ticket · m

- **do:**
  - open one issue in this repo for each open ticket of every lane, and add it to the ecosystem's GitHub Project. on 2026-11-13 that is 23: CC6–CC10, CC11a, CC11b, SL1–SL11, EO5–EO8 and EO10.
  - the issue's title starts with the ticket's ID, and its body links the ticket's section here instead of copying it. the ticket keeps its content and history here, and the issue carries its status, priority and blockers.
  - the Project's status is the one that counts. whoever changes a status in one place updates the other in the same session, so §0, the tables in §4 and the queue keep matching it.
  - an SL ticket that site work waits on gets a blocking link to the site's issue. the site's tickets say which SL ticket each one waits on, since this plan no longer lists them (EO3).
  - §7's ideas get no issue until they are promoted.
  - issues here are public, so the owner sees each one's exact text before it is written.
- **needs:** EO4, so no issue repeats what moves out, plus the Project and the owner's approval. EO4 is done and the Project exists (2026-11-13). the ecosystem's conventions for linking an issue to its ticket, and for its blockers, are still being written, and the issues follow them.
- **done when:** every open ticket has exactly one issue in the Project, and a done ticket's issue is closed.
- **result (2026-11-13):** 22 issues, #1–#22, one for each open ticket but EO8 itself, each titled with its ID and linking its section by a stable anchor, `<a id>` above each open ticket's heading, with one per ticket above a shared heading. all are in the ecosystem's Project with status, priority (a lane's next tickets P1, the rest P2, as §0's queue says) and work type, and each need in §4's tables that isn't done is a blocked-by link. the SL issues that site work waits on block the site's issues. EO7 waits on the owner's confirmation, which isn't a ticket, so its issue has no link.

#### EO9 · the decisions shared with the site · xs

- **why:** some of this plan's rules bind the site too, such as §0's repos bullet and §7's parked shared engine package. the ecosystem keeps a decision that binds two repos in one shared record, which each plan follows instead of keeping its own version.
- **do:** once those records exist, reduce each version here to a line that states the outcome and names its record.
- **needs:** EO4, and the shared records in `meta-eigenomar`.
- **result (2026-11-13):** the records exist. §0's repos bullet and §7's parked shared engine package each state the outcome in one line and cite shared decision SD1, without a path, because a public plan can't usefully link a private record.

<a id="eo10"></a>
#### EO10 · `project.yaml` off the gallery · xxs

- **why:** the gallery serves every file that `.assetsignore` doesn't list, so it has served `project.yaml` at `/project.yaml` since EO1 was pushed (it returned 200 on 2026-11-13). the file holds nothing private, so this is tidiness, not privacy: the owner chose to keep it off the site with the other config (open question 1).
- **do:** add `project.yaml` to `.assetsignore`, beside `wrangler.jsonc` and `requirements.txt`, under the same heading.
- **needs:** nothing. it changes what the deployment serves, which an onboarding run doesn't do, so it is a ticket of its own.
- **done when:** once deployed, `/project.yaml` returns 404 while `/README.md` still returns 200, and the ecosystem's validator still passes, since it reads the repo, not the site.
- **applied (2026-11-14):** `project.yaml` is in `.assetsignore`, beside `wrangler.jsonc`, `requirements.txt` and `dev.py`, and the validator still passes. it is done once the push deploys and `/project.yaml` returns 404.
- **result (2026-11-14):** done once the push deployed: `/project.yaml` answered 404 and `/README.md` 200, and its issue, #22, closed. checked again on 2026-11-20, with the same answers, and the validator passes.

<a id="eo11"></a>
#### EO11 · the product's documents · tbd

- **why:** the ecosystem's document standard defines five documents every repo keeps: product vision, architecture, design, testing strategy, and verification and validation (V&V).
- **do:** write or gather them in the standard's shape. where a file or section already covers one, name it rather than copy it. today §0's long-term direction and milestone 1 are the nearest thing to a vision, §1.1 and the README's "adding work" the architecture, §3 the vocabulary and composition model, §5 the definition of done, and `node --test` and `python dev.py check` the tests.
- **needs:** the ecosystem's document standard (`meta-eigenomar` ST1), done on 2026-11-29.
- **done when:** each of the five documents exists, or names the file or section that holds it, and follows the standard's outline. `project.yaml` names them under the standard's keys, the ecosystem's validator passes, and nothing confidential is in them, since this repo is public. a new file the gallery shouldn't serve is in `.assetsignore`.

<a id="eo12"></a>
#### EO12 · the ecosystem's SCM strategy · tbd

- **why:** the ecosystem's SCM strategy sets CI, branching, protection of `main`, versioning and releases, a health report and dependency updates for every repo.
- **do:** adopt it through its adoption checklist. today there is no CI, the owner chose to keep tests local (§0, question 3), work goes straight to `main`, every push deploys the gallery, and there are no tags, releases or changelog, so the log is the record. where the checklist changes one of these, the owner's decision here comes first, since each was the owner's choice.
- **needs:** the ecosystem's SCM strategy (`meta-eigenomar` ST2), done on 2026-12-09.
- **done when:** every item on the checklist is applied here, or recorded here as an exception the strategy allows, with its reason. `project.yaml`'s `delivery` and `CLAUDE.md` say what runs, any workflow passes on `main`, and the ecosystem's validator passes.

<a id="eo14"></a>
#### EO14 · the backlog moves into GitHub issues · m

- **why:** the ecosystem's standard `meta-eigenomar` ST3 makes GitHub's issues and the ecosystem's Project the one home of every repo's backlog, so a ticket stops having a plan section and an issue to keep in step.
- **do:** move this file's planning to GitHub all at once, following ST3's cutover steps. each open ticket's content moves into its issue's body, keeping its id and its issue's `<id>: <title>`. §7's ideas become draft items in the Project with status `idea`, hard needs are blocked-by links, and size, status and priority live only in the Project. done, dropped and moved tickets stay here as a frozen archive, and each open ticket's anchor stays, linking its issue. §0's direction, §1–§3, §5 and §6 stay as files, or move into the documents EO11 writes. the queue diagram becomes a generated view. every push to `main` deploys, but `.assetsignore` keeps this file off the gallery.
- **needs:** GitHub as the home of the backlog (`meta-eigenomar` ST3), which includes the ecosystem's own cutover first and the backlog's backup, done on 2026-12-05. EO11 is a planning need: the direction moves into the vision before this file retires.
- **done when:** every open ticket's content is in its issue, and this file holds only the archive, the anchors and what stays a file. `project.yaml`'s `documents.plan` is `null` and `planning.source` names GitHub, the ecosystem's validator passes, nothing confidential is in any issue, since this repo is public, and the owner approved the cutover.
- **out of scope:** bringing tickets up to the ecosystem's ticket standard (`meta-eigenomar` ST4), which each ticket follows when it is picked up, and rewriting done tickets.

**open questions for the owner,** answered on 2026-11-12:

1. ~~EO1: keep `project.yaml` served, or exclude it with the other config?~~ exclude it. it holds nothing private, so this is tidiness, and it changes the deployment, so it is EO10.
2. ~~EO5: normalize `snake2.html` now, or keep it CRLF as the one exception?~~ normalize it now, in a commit of its own.
3. ~~EO7: is any WSL clone left?~~ one was. it held nothing that isn't on GitHub, and no one works in it now (EO7's needs).
4. ~~EO7: should anything run `node --test` on Linux?~~ no. the owner accepts the gap, as "Linux" above says.

### 4.4 quality (QA)

every part of the repo under test, run on every pull request. added on 2026-12-06 at the owner's request: `main` accepts outside changes only through a pull request, and a pull request is safe to merge only once its checks have run the tests. until now the tests ran locally only, and covered only the canvas pieces (§0, question 3).

| ID | ticket | size | needs | status |
|---|---|---|---|---|
| QA1 | tests for every sketch and the gallery's build, run on every pull request | m | none | todo |

<a id="qa1"></a>
#### QA1 · tests for every sketch and the gallery's build, run on every pull request · m

- **why:** `node --test` covers the canvas pieces' simulations and the shared page code. nothing tests the 91 files of `cc_pygame`, the 63 of `cc_pycairo`, or `build_gallery.py`, whose output Cloudflare deploys on every push to `main`. `main` now accepts outside changes only through a pull request, and that pull request's checks have to run the tests. this replaces the owner's earlier choice to keep the tests local with no CI (§0, question 3), and the Linux gap §4.3 accepted on 2026-11-12.
- **do:**
  - a smoke test for each pycairo and pygame sketch. each one renders a frame or an image headless, with a fixed seed, to a temporary folder, and fails on an exception, an empty image or the wrong size. pygame runs with `SDL_VIDEODRIVER=dummy`.
  - a test of `build_gallery.py`. it builds into a temporary folder, and every entry the gallery lists has its page and its assets, with no broken internal links.
  - `python dev.py test` runs these tests along with `node --test`, and `python dev.py check` runs them before the build.
  - `.github/workflows/ci.yml` runs `python dev.py check` on every push and on every pull request to `main`, on `ubuntu-latest`, with its job summary. its job is a required check of `main`'s ruleset.
- **needs:** nothing.
- **done when:**
  - [ ] `python dev.py check` runs every sketch's smoke test, the gallery build's test and `node --test`, and passes on Windows and on Linux.
  - [ ] a pull request to `main` runs the workflow and passes, and the ruleset lists its job as required.
  - [ ] §0's question 3, §4.3's "stays as it is" and Linux notes, the README's commands, `CLAUDE.md` and `project.yaml`'s `delivery.ci` say what CI runs.

---

## 5. definition of done

**every ticket in this repo:**

- existing experiments and URLs keep working, including the gallery's hash routes and opening from `file://`.
- `python build_gallery.py` runs clean, and `node --test` passes once tests exist. `python dev.py check` runs both.
- no unnecessary frameworks or dependencies are added.
- the change follows the repo's existing conventions.
- light and dark themes are checked where supported (the gallery has none yet).
- controls work with keyboard, pointer and touch as applicable.
- docs are updated if a convention changes.
- the ticket's status in §4, the queue diagram in §0 and the log at the bottom are updated.

**every published engine, in addition:**

- it communicates a clear concept, not only a visual effect.
- a short interaction is enough to understand its basic behavior.
- pause and reset work.
- reduced motion is supported.
- simulation workloads are bounded and stay responsive.
- animation frames, observers and other resources are released correctly.
- deterministic configurations can be reproduced.
- interactions produce changes that matter.
- it has a direct URL.
- it has world, system and interaction metadata.
- it can be used without sound.
- the canvas works on mobile and desktop.
- there is no rapid flashing and no needlessly aggressive motion.

**every seven levels image, in addition:**

- running its script twice gives identical bytes.
- it is written to `cc_pycairo/gen/seven_levels/`, with no per-track folder, under a name that follows §4.2.1. the name can change only before its first merge to `main`.
- its model is computed, not imitated, and `curve_to` isn't the main construction.
- it matches its level's concept and accent, and honors the interpretation note.
- `alt` and `caption` are filled in, in lowercase with no em dashes.
- no placeholder or fake image is ever committed. a missing image stays missing, and shows as `planned`.

## 6. decisions

Q1–Q7 were made on 2026-11-03 for the worlds and engines, and are provisional: revisit one if a ticket shows it doesn't hold, and record the change here. the owner made Q8–Q11 on 2026-11-04 for the seven levels.

| # | question | decision | why | shapes |
|---|---|---|---|---|
| Q1 | do the static renders get worlds? | yes, set once per series rather than per image. `interactions` and `modes` apply only to live sketches. amended by SL1 on 2026-11-14: the seven levels set them once per track in `seven_levels.json`, and their group in `CATEGORIES` sets none | the worlds fit the existing art, world pages aren't empty at launch, and setting them per series keeps CC2 small. the seven tracks span several worlds, so one set for the whole series would misfile most of them (§4.2.1) | CC2, CC3, SL1 |
| Q2 | where does metadata live? | live sketches: a `<script type="application/json" id="meta">` block in the page. image series: fields on their group in `CATEGORIES`. vocabulary: Python constants in `build_gallery.py`. no YAML | each engine stays self-contained, the page can read its own metadata even from disk (a separate file can't be fetched from `file://`), and no dependency is added | CC2 |
| Q3 | how do world and toolkit navigation relate? | both stay. a new `#/worlds` view filters across all toolkits, and the toolkit views are unchanged. amended by the owner on 2026-11-04: worlds stay as they are, and the toolkit views become directories by kind of work (CC14) | no link breaks. the toolkit view tells the learning story and worlds serve visitors. making worlds the home page is revisited after milestone 1 | CC3, CC14 |
| Q4 | how is simulation code tested? | `node --test`, with each simulation in a classic-script `sim.js` that also exports for node | node 20 is installed, nothing is added, and it enforces the split between simulation and rendering | CC4, CC6, CC9 |
| Q5 | how is an engine laid out? | one folder per engine: `canvas/<id>/index.html`, `sim.js`, `sim.test.js`. shared code goes in `canvas/lib/` | keeps `canvas/` tidy as engines multiply. the URL becomes permanent at CC5, so it's decided now | CC4, CC5, CC8 |
| Q6 | where does CC11 go? | split in two: CC11a straight after CC5 and CC11b straight after CC7, both before CC8. amended by CC1 on 2026-11-03, before which all of CC11 came after CC7 | share links and export exist in two engines before CC8 extracts them, and the sigil lab inherits export. the split adds each one while its engine is fresh, lets CC6 design for it rather than have it retrofitted, and gives CC11a something to run alongside CC6 | CC6, CC8, CC10, CC11 |
| Q7 | where does the taxonomy sit on a gallery item? | in its own `taxonomy` field (world, worlds, systems, interactions, modes, concept), not in `meta`. added by CC1 on 2026-11-03 | `gallery.js` prints every `meta` value on tiles and in the lightbox, so taxonomy there would change the interface, which CC2 rules out, and lists would print as `a,b`. `collect_facets` also fails on list values in `meta` | CC2, CC3 |
| Q8 | how are the seven levels files named? | by look, not by book: `<track>_<NN>_<color>_<form>`, from the image's color and main form (§4.2.1) | the books neither gate the art nor appear in this repo's data | SL0, SL2–SL10 |
| Q9 | what shape are the new track images? | the 42 new track images are 4:5, at 1600×2000. the seven universe images keep their existing shapes (1:1 to 16:9) | the owner's choice. the site and the gallery both show the universe images' shapes without cropping | SL3–SL9 |
| Q10 | what happens to the cosmos group? | it retires behind aliases. the migrated files take its place (SL2), and the old image files and URLs stay | each piece appears only once | SL2 |
| Q11 | what is the first track called in the gallery? | cosmos, as a label only: its key and filenames stay `universe`, matching the site page | the owner's choice | SL1, SL2 |
| Q12 | does information/chaos get an atomic bridge (§4.2.3, 4)? | no, decided by the owner on 2026-12-23: the atomic diagram keeps the curated 49 | brief 08's acceptance asks for exactly the 49, and the strong meta link still shows in the meta diagram | SL10 |
| Q13 | what shape are the two connection diagrams? | 1600×2000, as the track images (Q9), decided by the owner on 2026-12-23 | they sit in the same folder and on the same page as the tracks, and §4.2.1's margins apply unchanged | SL10 |
| Q14 | do the connection diagrams carry text? | no, decided by the owner on 2026-12-23: tracks are told by color and place, and relations by stroke pattern. names, the legend and the explanations go in `alt`, `caption` and the site | brief 08 puts labels and descriptions in the website, and the render doesn't depend on the machine's fonts | SL10 |

## 7. backlog

### future engines

these are proposed concepts, not committed tickets. promote each one separately once milestone 1 has shipped.

| engine | primary world | concept | core mechanic |
|---|---|---|---|
| the impossible machine | mechanical | causality | build interconnected kinetic mechanisms |
| perception trap | perceptual | the limits of perception | manipulate optical illusions and contradictory geometry |
| memory of water | fluid | impermanence | leave disturbances that slowly diffuse and disappear |
| flow field | fluid (suggested) | not set yet | particles moving through a noise field |
| orbital dreams | cosmic | infinity and scale | manipulate interacting celestial trajectories |
| signal decay | glitch | entropy | deform and corrupt procedural visual signals |
| living typography | typographic | language and meaning | create letters that behave like evolving organisms |
| imaginary geography | topographic | formation and exploration | generate and reshape procedural landscapes |
| symmetry studies | geometric | order and repetition | construct and transform generative patterns |

**promoted, 2026-12-28:** emotional noise (abstract, expression and chance: guide an evolving composition through forces and noise) is CC17 and CC18 (§4.1).

### parked

each item waits until its gate is met.

| item | gate |
|---|---|
| general composer for world, system and interaction | at least three published engines show compatible systems and interactions |
| engine hybridization | two engines expose compatible, reusable simulation interfaces |
| audio-reactive experiments | audio input and analysis are built, and an experiment justifies them |
| video and animated-loop export | still-image export is reliable and there is a concrete use case |
| generative sound | a published experiment genuinely benefits from synthesis beyond decorative feedback |
| visitor-created presets | URL sharing is established and creating presets adds clear value |
| interactive gallery map | enough engines are published, with meaningful relationships between them |
| advanced WebGL rendering | Canvas 2D performance or visual needs justify the extra complexity |
| replayable interaction histories | deterministic simulation and input recording are shown working in a concrete experiment |
| shared engine package across repos | two independent consumers need the same tested simulation logic, and until then no simulation is built in two repos (shared decision SD1) |

---

## log

the ticket column names a ticket, a lane for a note about a whole lane, or none.

| date | ticket | note |
|---|---|---|
| 2026-11-03 | CC1 | audit done, with no code changes. §1 rewritten and corrected: none of the three sketches reads any input, the snakes run on `setTimeout`, and `gol.html` and `snake2.html` flicker. findings added to CC2–CC6 and CC11, Q6 amended (CC11 split into CC11a and CC11b), Q7 added (taxonomy kept out of `meta`), CC12 proposed, queue added to §0, "adding work" section added to the README. `python build_gallery.py` is clean and up to date (264 items), and `node --test` exits 0 |
| 2026-11-03 | none | `.assetsignore` now excludes `*dev_plan.md`, so this plan is no longer published once the change is deployed. it stays in the public GitHub repo |
| 2026-11-03 | CC2 | taxonomy and metadata done. vocabulary and validation are in `build_gallery.py`, with `agents` added and `parameter-manipulation` chosen. the 5 image series and 3 sketches are classified, with taxonomy resolved into `item.taxonomy` on every item (Q7) and the vocabulary exported to `gallery-data.js`. the build fails on invalid metadata and duplicate ids (33 cases checked). the canvas blurb now reads "click a preview to run it." the README documents the meta block. the build is clean, with 264 items, all classified, and `node --test` exits 0 |
| 2026-11-03 | CC3 | world-based discovery done: `#/worlds` with world/system/interaction chips and counts, a page for every piece at `#/worlds/<id>` with related pieces, a worlds card on the home page and a worlds link in the nav, and `worlds` reserved in the build. also reduced-motion guards, a lightbox Tab trap, focus kept while filtering, and grids and the nav fitted to 320 px. the toolkit views' DOM is unchanged apart from the nav and chip attributes. 46 behavior checks pass in headless Chrome from `file://`, the build is clean, and `node --test` exits 0 |
| 2026-11-03 | CC12 | approved by the owner and done. `gol.html` colors each position once and steps at 30 generations a second, and `snake2.html` keeps each segment's hue, so neither flickers. all three slow down under reduced motion and idle while hidden or out of view. checked against the old pages in headless Chrome, where color changes on surviving cells and segments went from all of them to none. the build is clean |
| 2026-11-03 | none | thumbnail layout fix, outside the tickets. the image grids were fixed-width columns where each tile was as tall as its image, so the 375×3000 strip `jpger_77` made a tile about 2600 px tall on desktop (2850 px on a phone) and `jpger_76` was a 41 px sliver. image tiles are now justified rows: equal image height within each row, the row filling the page, order kept left to right for manifests and the lightbox, and a short last row left at row height. pieces longer than 2:1 are cropped to 2:1 in their tile only, with sharper thumbnails for them. the piece page preview is capped at 75vh. in headless Chrome at 320, 768 and 1440 px across every tile view, nothing scrolls sideways, no row has uneven image heights, and the tallest tile image is 351 px. the pygame page went from 11093 to 7388 px tall on desktop and from 35521 to 14233 px on a phone. the build is clean and the data file is unchanged. local thumbnails of the two strips need `--force` or deleting to pick up the new size, and a fresh deploy builds them anyway |
| 2026-11-04 | none | this file on GitHub is now the one link for following the plan from other repos (§0), so no copy can drift. the queue in §0 gained a Mermaid diagram, which GitHub renders, and §1.3 now shows metadata as done. a Claude Doc copy made the same day was reduced to a pointer here |
| 2026-11-04 | CC13 | added, not built. the owner asked for a button in the gallery footer that goes to `eigenomar.com`. it needs nothing, so it fits between any two steps (§0) |
| 2026-11-04 | none | the seven levels art got its own plan, `seven_levels-dev_plan.md` (SL0–SL11), as a separate lane. §0 points to it. nothing was built |
| 2026-11-04 | SL | plan written from the seven levels package, as `seven_levels-dev_plan.md`. the repo and the site were read and left unchanged, apart from that file and a pointer in the worlds plan. the cosmos scripts were re-rendered outside the repo to confirm they reproduce byte for byte, and the package's data was checked by script (§4.2.3) |
| 2026-11-04 | SL | the owner settled three decisions, now Q8–Q10: files are named by look rather than by book, the new track images are 4:5, and the cosmos group retires behind aliases. all 49 level names are now in §4.2.2 and SL2 |
| 2026-11-04 | CC14 | added, not built. the owner asked for gallery directories by kind of work: engines, raw, illustrations and animated, beside worlds. it amends Q3 and needs a third level for 7 levels. SL1 in the seven levels plan needs it |
| 2026-11-04 | SL | the 7 levels work now sits in the gallery directories from CC14: one folder per track plus meta and atomic, replacing the track filter. SL1 needs CC14. the first track shows as cosmos, as a label only (Q11) |
| 2026-11-04 | SL | the owner changed meta and atomic from folders to images directly on the 7 levels page, so 7 levels has seven folders and two images |
| 2026-11-05 | CC4 | strange attractor core done, in `canvas/strange-attractor/`: the Lorenz system on a fixed RK4 step, seeded and exactly reproducible, with pause, reset, 4 presets, sliders, keys and tap to release. `.assetsignore` excludes `*.test.js`. checking each preset's note over 200 seeds corrected three of them: settling can split between two rest points, closed loops are two mirrored orbits and not one, and fading chaos only wanders from about half of all starts, so it now keeps its own seed (59). the README documents engines. 27 tests pass with `node --test`, 71 checks pass in headless Chrome from `file://`, and the build is clean with 264 items. not tried on a real phone or with a GPU, and only Chrome was checked. not listed in the gallery until CC5 |
| 2026-11-05 | CC14 | gallery directories done: engines, raw, illustrations and animated replace the toolkit categories, and 7 levels gets the third level, `sections`, with cosmos as its one folder so far. all 264 pieces are accounted for and unchanged apart from their thumbnail paths and `section`, and the nine old routes redirect with their filters. the README and §1 are updated. 161 checks pass in headless Chrome from `file://`, the build is clean with 264 items, and `node --test` passes. found and left alone: the lightbox loses focus on close after stepping (§1.1). the `eigenomar.com` entry's toolkit copy stops being true when this deploys |
| 2026-11-05 | SL | CC14 is done, so SL1 now waits only on SL0. the `7-levels` group exists with cosmos as its one folder, and SL1 gained **from CC14** notes |
| 2026-11-05 | none | lightbox focus fix, outside the tickets. `openLightbox` overwrote `lastFocused` on every step, so closing after stepping dropped focus on `body`. it now records focus only on the first open, and focus returns to the tile after stepping by keys or buttons |
| 2026-11-05 | none | the owner answered the last open questions. `.assetsignore` now excludes `CLAUDE.md` and `.claude/`, and tests stay out of the Cloudflare build. the owner also looked at the rings in fading chaos and settling, at most two large ones, and is fine with them, so CC5 doesn't need to soften them |
| 2026-11-07 | none | merged `seven_levels-dev_plan.md` into this file, which was renamed from `worlds_and_features-dev_plan.md` to `dev_plan.md`, still excluded from the site by `*dev_plan.md`. the work now runs in two lanes, worlds and engines (§4.1) and seven levels (§4.2), with one lanes table and one queue diagram in §0, and rules there for adding tickets and lanes. §0–§7 keep their numbers. the seven levels plan's sections are now §4.2.1–§4.2.3, its owner decisions Q8–Q11, its checklist part of §5 and its log part of this one. `CLAUDE.md` points here. nothing was built |
| 2026-11-07 | CC5 | strange attractor published. the build lists `canvas/<id>/index.html` folders under engines, interactive (`#/engines/interactive`), with the folder name as id, and the engine shows first in `#/worlds` with its page at `#/worlds/strange-attractor`. the page has its meta block, an about panel with its concept, instructions and keys, and its title when opened directly. it draws only when the picture changed and idles once every path is at rest, with a hint to release them again (`fastest` in `sim.js`). measuring frame cost showed it is the length of trail drawn, so the trails are unchanged. decided that `n` and `r` stand in for a tap on keys. 29 tests pass, 42 page checks and 37 gallery checks pass in headless Chrome from `file://`, and the build is clean with 265 items. the README documents engines in the gallery. not tried on a real phone or with a GPU |
| 2026-11-07 | CC13 | footer button done: a link to `https://eigenomar.com`, labelled `eigenomar.com`, sits right of the footer note on every gallery view, styled like a chip with the existing tokens, and drops under the note on a phone. it opens in the same tab and has a visible keyboard focus. `gallery/index.html` and `gallery/gallery.css` only. 71 checks pass in headless Chrome from `file://` across 18 routes at 320 to 1440 px, the build is clean and unchanged with 265 items, and `node --test` passes 29 tests |
| 2026-11-11 | none | Windows setup, outside the tickets. the repo now also runs from a clone on Windows, and the WSL clone works as before. `.gitattributes` keeps text files LF in every checkout, because Git for Windows' `core.autocrlf=true` had checked 172 of them out as CRLF, which changes each sketch's `bytes` in the data and breaks the shebang under WSL. `dev.py`, stdlib only and Python 3.10+, gives one set of commands on both: `setup`, `build`, `test`, `check` (tests, then the build, to run before pushing), `serve` and `open`, which hands WSL's path to the Windows browser. the build runs in the active environment, then `.venv`, then the Python running `dev.py`, and `setup` refuses a `.venv` made on the other system. `.assetsignore` excludes both new files, and the Cloudflare build is unchanged. the README has a commands section and a Windows and WSL section. on Windows, `check` passes with 29 tests and 265 items, and the data equals the WSL clone's apart from the build time. run from WSL on the same checkout, node 20 finds the same 29 tests and the build finds the data already up to date. `serve` returns 200 for the gallery, its data, a render and the engine. `open` was not launched on either system, and only its WSL path conversion was checked |
| 2026-11-12 | EO | lane added by the eigenomar ecosystem's onboarding run, against version 1.4 of its contract: §4.3 with EO1–EO9, a row in §0, a subgraph and a note in the queue, and this line. EO1 done: `project.yaml` at the root, not validated, since the ecosystem's schema doesn't exist yet. on Windows, `python dev.py check` passes from a `c:` and a `C:` drive letter, with 29 tests and 265 items, and changes nothing. the sketches' dependencies weren't installed, so no sketch was run, and pip shows `noise` has no wheel for any platform (EO6). nothing else in the repo changed |
| 2026-11-12 | EO4 | the content the owner marked confidential is out of this file, with no copy left here, and what stayed is reworded so every ticket still reads on its own. confidential work never goes in this file: §0's adding work and tracking link, and `CLAUDE.md`, now say so, and the ecosystem's shared rules say where it goes. only this file and `CLAUDE.md` changed. nothing was built |
| 2026-11-13 | SL0 | data from the briefs done: `seven_levels.json`, with 7 tracks, 49 levels and 2 diagrams, and `seven_levels_connections.json`, with 21 meta edges (10 of them strong), 49 atomic edges and 6 journeys of 27 steps, each with a reason, at the root. derived from the package with §4.2.3's corrections 1–3, 5 and 6, and 4 left to the owner before SL10. the taxonomy per track and the seven colors are proposals, for SL1 and SL3's review. checked by script against the package, the briefs and the build's vocabulary. `python dev.py check` passes, and the build is unchanged at 265 items. SL1 ∥ SL3 are next |
| 2026-11-13 | EO | re-run by the ecosystem's onboarding, against version 1.5 of its contract, applying the owner's answers to §4.3's open questions. EO2 done: the shared rules' import is the first line of `CLAUDE.md`. EO3 done: the site's plan holds this series' site work with its gates, so §4.2 no longer links or numbers the retired document. EO9 done: §0's repos bullet and §7's parked shared engine package cite shared decision SD1. EO10 added, to keep `project.yaml` off the gallery, and EO7's need is met. the manifest validates against the ecosystem's schema, and `python dev.py check` passes from a `c:` and a `C:` drive letter, with 29 tests and 265 items, and changes nothing. only this file and `CLAUDE.md` changed. nothing was built |
| 2026-11-13 | EO8 | an issue for every open ticket: 22, #1–#22, in the ecosystem's Project with status, priority and work type, and blocked-by links for §4's needs. each open ticket has a stable anchor that its issue links. §0, the table and the queue mark EO8 done |
| 2026-11-14 | EO | EO5: `canvas/snake2.html` is LF, in a commit of its own, and only its `bytes` in the gallery data changed. EO6: the README says how to install the sketches' packages on each platform; on Windows they install with the C++ Build Tools, every cosmos script and a pygame script render, and renders don't reproduce byte for byte across platforms, so checks against a committed render, SL2's among them, use a tolerance the owner chose. EO7: the WSL notes are gone from `CLAUDE.md`, the README and §1.1. EO10: `project.yaml` is off the gallery once deployed. from a session in `meta-eigenomar` |
| 2026-11-14 | SL1 | gallery pipeline done: the `7-levels` group reads `seven_levels.json` and checks it, with the connections, before anything is written. it writes `cc_pycairo/gen/seven_levels/manifest.json`, 51 images, `planned` until made, with size and public URL once `generated`. each track sets its folder and classification, amending Q1. `cosmos.txt` still fills the cosmos folder until SL2. `gallery.js` uses `alt`. the build is unchanged at 265 items apart from two blurbs and a subtitle, and `python dev.py check` passes. SL2 ∥ SL3 are next. from a session in `meta-eigenomar` |
| 2026-11-18 | EO | EO11 and EO12 added at the owner's request: this repo's adoption of the ecosystem's document standard and SCM strategy, which are designed in `meta-eigenomar`. each needs its standard, so its issue waits in the backlog |
| 2026-11-18 | CC11a | share links and image export in strange attractor. the hash holds the seed, a whole number from 0 to 4294967295 in decimal, and every parameter (`#seed=59&rho=22&…`), written by `encodeLink` and read by `decodeLink` in `sim.js`. malformed values take their default, out-of-range ones are held to it, and the page says so. the address follows the settings once the visitor changes one, without history entries. copy link and save image (`strange-attractor-<seed>.png`) are in the controls panel and on `c` and `s`, and copy link says when taps or mid-run changes aren't in the link. the README documents the link. 36 tests pass, 47 checks pass in headless Chrome from `file://`, also inside the gallery's frame, the same run over http passes, and the build is clean with 265 items. not tried on a real phone. from a session in `meta-eigenomar` |
| 2026-11-19 | SL2 | universe migration applied: each cosmos script also writes its image under its seven levels name, and `cc_pycairo/gen/seven_levels/` holds the seven, byte copies of the originals after the Windows renders matched within the README's tolerance. the registry has their `alt` and `caption`, the cosmos folder shows them in place of the `cosmos.txt` items, and `#/worlds/cosmos_<name>` opens the new id (`MOVED_PIECES`). `cosmos.txt` and `gen/cosmos/` stay. `python dev.py check` passes with 36 tests and 265 items, 7 of 51 `generated`, and a second build changes nothing. done once deployed and the 14 URLs return PNGs |
| 2026-11-19 | SL2 | done: deployed from 16e47ba. the 7 new URLs and the 7 old ones return PNGs, each the same size as its original, the deployed manifest lists 7 of 51 as `generated`, and the owner tested the deployed gallery. the site's R7 is unblocked, and SL3 is the lane's next ticket, which SL4 also needs |
| 2026-11-19 | SL2 | the site's R7 deployed: its universe article points at the seven new files, and no page of eigenomar.com links `gen/cosmos/`. SL2's hold on `cosmos.txt` and the old files is met, and whether they stay is this repo's call. only this file changed. from a session in `meta-eigenomar` |
| 2026-11-19 | SL3 | done: the kit, `cc_pycairo/seven_levels_kit.py`, and the three pilot images, chaos.3 (Lorenz, RK4), chaos.6 (Gray-Scott, numpy) and information.3 (Hamming(7,4)), at 1600×2000, signed off by the owner and merged in ae3ff68 with their `alt` and `caption`. the agreed style is in §4.2.1, and the seven track colors are confirmed. `python dev.py check` passes with 268 items and 10 of 51 `generated`, and each image re-renders byte-identical. SL4 is the lane's next ticket. from a session in `meta-eigenomar` |
| 2026-11-20 | EO10 | marked done, as of 2026-11-14: its deployed check passed and its issue closed that day, but this file still had it waiting on the check. checked again today: `/project.yaml` answers 404 and `/README.md` 200. §0, the table and the queue mark it done, and the EO lane has no ready ticket until EO11's or EO12's standard is designed. only this file changed |
| 2026-11-20 | CC15 | added: the owner asked for every app under `eigenomar.com` to share one tab icon, `eigenomar.com`'s lambda with its colors swapped (shared decision SD5). the gallery has none, so CC15 adds it at the root and links it from every page, relatively, so `file://` keeps working |
| 2026-11-20 | SL4 | done: the chaos track's five remaining images, chaos.1 (damped Duffing), chaos.2 (pendulum phase portrait), chaos.4 (logistic map density), chaos.5 (boids) and chaos.7 (Lorenz ensemble), with their `alt` and `caption`, merged in f7210c3 and deployed. the deployed manifest lists all seven chaos levels as `generated`, 15 of 51 in all, and the seven URLs return PNGs the size of their committed files. the kit gained `rk4`, `axes`, `blur` and `raster` (§4.2.1), and the pilots re-render unchanged. the site's R8a is unblocked, and SL5 is the lane's next ticket |
| 2026-11-24 | CC6 | artificial garden core done, in `canvas/artificial-garden/`: space colonization from a root at the center of a round plot, toward food in seeded fertile patches. a tap drops food, which the garden grows toward when it's within reach, or places a stone, which takes the food under it and which branches grow around. eight parameters with defaults and ranges, four presets, pause, reset, keys, and rest when nothing within reach is left. the state is reproducible from the seed and parameters alone, and `step`, `feed` and the stone functions depend only on their arguments. each preset's note was checked over 200 seeds, which turned mandala's from "drifts" to "on some seeds a near tie sets them apart": 109 of 200 stay exactly six-fold. the meta block lists it under engines, interactive by itself, so it is in the gallery once on `main`. the README says how an engine's `sim.js` stays pure and deterministic. 33 new tests pass, 69 in all, 53 checks pass in headless Chrome from `file://`, and the build is clean with 274 items. not tried on a real phone or with a GPU. from a session in `meta-eigenomar` |
| 2026-11-24 | CC7 | the owner decided two of CC6's open points: placing food and stones gets a keyboard equivalent, a ring on the plot moved by the arrow keys and placed with enter, and mandala keeps a seed of its own, one that stays exactly six-fold, so its note can promise it. both are in CC7's decided notes, with the checks they add. nothing was built |
| 2026-11-24 | CC7 | artificial garden published, on the branch with CC6. the page draws the rule: a thread from each piece of food within reach to the part it pulls, and food out of reach dimmer, waiting, from `pullTargets` in `sim.js`. the hint answers each placement, for screen readers too. a ring moved by the arrow keys and placed with enter places food and stones without a pointer. a new preset, islands, stops with food out of reach until a trail of food leads the garden on, which holds on all of 200 seeds, and mandala keeps seed 3, which stays exactly six-fold. frames stay under 10 ms at the 95th percentile with software raster, so nothing was cut. 36 tests pass, 72 in all, 72 checks pass in headless Chrome from `file://`, and the build is clean with 274 items. not tried on a real phone or with a GPU. from a session in `meta-eigenomar` |
| 2026-11-24 | CC11b | done: artificial garden's share links and save image, copying CC11a's pattern, so CC11 is done and CC8's gate is met. its hash holds the seed and every parameter, copy link gives the address and says what it leaves out, the food and stones placed or the rules changed while it grew, and save image downloads `artificial-garden-<seed>.png` without the keyboard ring. on the way, the page now scrolls its taller controls panel to the answer in small frames, and `draw` sets its own line ends, which a resize had reset, so a garden from a link matches the same garden set by hand pixel for pixel. 8 new tests pass, 80 in all, 90 checks pass in headless Chrome from `file://` and over http, and the build is clean with 274 items. not tried on a real phone. from a session in `meta-eigenomar` |
| 2026-11-24 | CC16 | added: a bug from CC7 that CC11b found. the garden's tool button keeps the first seed's food color after the seed changes, until the tool is switched. `xs`, needing nothing. only this file changed |
| 2026-11-25 | CC8a | CC8 split, now that its gate is met: comparing the engines put it at about `l`, so CC8a (`s`) takes what the simulations share and CC8b (`m`) what the pages share, with the README's section on adding an engine, and CC16 riding along. CC9 now needs CC8b. CC8a done: `canvas/lib/engine-sim.js` holds the seeded generator, stream seeds, and `paramSet`, which builds `defaults`, `clampParams`, `matchPreset`, `encodeLink` and `decodeLink` from an engine's parameters, presets and key order. both `sim.js` use it and export the same names, and both pages load it first. 11 new tests pass, 91 in all, and in headless Chrome both pages draw the same pixels and show the same text as `main`'s, frame for frame, in 1476 checks from `file://` and 1476 over http, and run in the gallery's frame. the build is clean with 274 items. from a session in `meta-eigenomar` |
| 2026-11-25 | CC8b | done, so CC8 is done: `canvas/lib/engine.css` is the stylesheet both engine pages copied, and `canvas/lib/engine-page.js` the loop, lifecycle, panels, preset menu, seed box, sliders, share controls and shared keys, which each page now gets from `EnginePage.create` with hooks for what only it does. the pages went from 1177 and 1350 lines to 452 and 611, and the README says how to add an engine's page. on purpose: the attractor's controls panel scrolls to the share answer in a small frame, and a soil slider in the garden clears the last placement's answer, fixed at the owner's request. 6 new tests pass, 97 in all, and a frame-for-frame harness found no other difference from `main` in 39750 checks from `file://` and 39750 over http. both engines run in the gallery's frame, and the build is clean with 274 items. CC9 is next. from a session in `meta-eigenomar` |
| 2026-11-25 | CC16 | done with CC8b: the garden's tool dot is set whenever the garden is planted again, so it follows the seed |
| 2026-11-26 | none | priorities follow the issues: a ticket's priority is its issue's in the ecosystem's Project, and the queue's mapping, a lane's next tickets P1, holds only for an issue with none set. CC9 and SL5 stay P2, as their issues have them. only this file changed. from a session in `meta-eigenomar` |
| 2026-11-27 | EO14 | added at the owner's request: this repo's cutover to GitHub as the home of its backlog (`meta-eigenomar` ST3), whose decisions were made that day. it needs ST3, so its issue waits as `blocked` |
| 2026-11-27 | CC15 | done: `favicon.svg` at the root, shared decision SD5's icon, and a relative link to it in the head of the gallery, the three sketches and both engines, so their tabs show it on the site and from `file://`. the README says a new page links it the same way. checked in headless Chrome, and `python dev.py check` passes. from a session in `meta-eigenomar` |
| 2026-11-28 | CC9 | sigil laboratory core done, in `canvas/sigil-laboratory/`, on CC8's conventions. strokes drawn inside a seal go through fixed rules, economy, order (a pull toward a polar lattice), variation by the seed, symmetry 1–12, mirror, echoes and ornament, and with none drawn the seed draws a glyph of its own, so a link always shows a sigil. a new seed keeps the strokes and gives another variant, reproducible. turns come from a fixed polynomial, so the same strokes, seed and rules give the same sigil in node and Chrome, bit for bit. arrow keys and enter draw with a pen. share links and save image come with CC8's page code. `engine-page.js` gained two optional features, named slider values and a `linkApplied` hook, and the README lists them. finished lines are painted once off screen, so drawing over the busiest sigil costs 2 ms a frame. 27 new tests pass, 124 in all, 78 checks pass in headless Chrome from `file://` and over http, and the build lists it with 275 items, so it merges with CC10. not tried on a real phone. from a session in `meta-eigenomar` |
| 2026-11-28 | CC10 | sigil laboratory published, on the branch with CC9, which completes milestone 1 once it reaches `main`. six curated presets on keys 1–6, star and whorl new. ornament's default down to 0.3, so about 40% fewer marks. heavier lines the fewer copies a stroke has. echoes traced with their stroke, so the slowest re-trace takes about 18 s instead of 33. the about panel presents the lab as a study, its symbols invented, not taken from any tradition. 124 tests pass, and 242 checks in Chromium, Firefox and WebKit, where the sigils equal node's bit for bit. from a session in `meta-eigenomar` |
| 2026-11-28 | none | CC9 and CC10 reached `main` together in `168a7ec` and deployed, so milestone 1 is complete: three engines in three worlds. their issues are closed, and the CC lane has no open ticket. from a session in `meta-eigenomar` |
| 2026-12-06 | QA | the quality lane and QA1 added at the owner's request: tests for every sketch and the gallery's build, run in CI on every pull request, now that `main` accepts outside changes only through a pull request. it revisits §0's question 3. its issue is [#28](https://github.com/eigenomarksamy/creative_coding/issues/28). from a session in `meta-eigenomar` |
| 2026-12-23 | SL10 | done: the two connection diagrams, `connections_meta` and `connections_atomic`, reviewed by the owner, reached `main` in `852ebb0` and deployed, ahead of SL5. the owner decided Q12–Q14 before drawing: no information/chaos bridge, 1600×2000, no text. the atomic layout is a ring of seven arcs rather than spokes, so no bridge crosses a track. the build reads a diagram's own classification. from a session in `meta-eigenomar` |
| 2026-12-28 | CC17, CC18 | added, from the owner's idea: "create an engine that generates images similar to the ones in the description", which "must has a personality, not exactly like the ones in the description". emotional noise is promoted from §7 for it: each seed is a temperament, drawn as a spiky body of fine threads that breathes, turns and answers the pointer. CC17 (`m`) builds the core and measures Canvas 2D first, and CC18 (`m`) publishes it. their issues are [#29](https://github.com/eigenomarksamy/creative_coding/issues/29) and [#30](https://github.com/eigenomarksamy/creative_coding/issues/30). only this file changed. from a session in `meta-eigenomar` |
| 2026-12-28 | EO11, EO12, EO14 | marked ready here, as their issues already were: the ecosystem's standards they need, `meta-eigenomar` ST1, ST2 and ST3, were done on 2026-11-29, 2026-12-09 and 2026-12-05, but this file still had them waiting. §0, the queue and the three tickets' needs are corrected. only this file changed. from a session in `meta-eigenomar` |

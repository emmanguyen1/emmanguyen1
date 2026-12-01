# Tweaking Luna (pixel edition)

Almost everything lives in `config.js`. After any edit, preview offline with
`node scripts/generate.js --mock` (writes to `preview/`), or push and run the workflow.

## Mood thresholds
In `config.js`, section `mood`:

- `ecstaticMergedWithinDays`: a PR merged within this many days (plus a contribution today) makes her ecstatic.
- `happyWithinDays`: last contribution within this many days makes her happy.
- `chillWithinDays`: last contribution within this many days makes her chill. Anything quieter is asleep.
- `hungerMaxDays`: the hunger bar is full at this many quiet days.

## Evolution stages
`stages` holds `{ key, name, min }`. Change `min` to move thresholds and `name` to rename a stage.
Keep the `key` values (`egg`, `hatchling`, `junior`, `full`, `legend`), because they pick the drawing.
`xpPerLevel` controls how many contributions make one level.

## Speech bubble
`speech` is a list of lines. Use 3 to 4 short lines. About 16 characters fit per row and the bubble
grows to fit the longest line (up to 6 rows). Very long words are split so nothing overflows.
`speechSecondsPerLine` sets how long each line stays; each line types itself in, one character at a time.

## Profile text
`profile` feeds the header, player card and defaults. `links` feeds the inventory buttons.
`questBlurbs` supplies a description for pinned repos that have none (key = lowercase repo name).

## Text and the pixel font
All text is drawn from squares by `src/pixel.js` (a 5x7 capitals font plus a 9-row lowercase set with
real descenders), because GitHub blocks external fonts and system fonts differ per computer.
Supported: A-Z, a-z, 0-9 and `. , ! ? ' " - : ; / | ( ) [ ] % + = _ < > & # @`. Anything else is
drawn as `?`. To add or redraw a character, edit its 5-column entry in the `F`, `LOWER` or `EXTRA`
tables at the top of `src/pixel.js`. Text sizes are the last argument of `px.text(...)` in each
`src/render-*.js` file (2 = small body text, 3 = headings, 8 = the big name).

## Visitor interaction (pet, treat, play)
In `config.js`, section `interaction`:

- `enabled: false` removes the buttons and the visitor-love panel and ignores new issues.
- `reactionHours`: how long Luna keeps reacting to the latest visitor (hearts, fish or yarn plus a thank-you line).
- `cooldownMinutes`: one visitor can play once per this many minutes.
- `wakesHer`: a recent visit turns a chill or sleeping Luna into a happy one.
- `actions`: the button labels, the short thing Luna says (`say`) and the issue comment (`comment`).
  `{user}` becomes `@login`. To add an action, also add its icon to `src/icons.js` and a reaction
  in `reactionFx()` in `src/render-pet.js`, and allow its name in `ACTIONS` in `src/interact.js`.

The running totals live in `data/interactions.json`. You can edit or reset it by hand.
Preview a visitor offline: `node scripts/generate.js --mock --react=pet --reactUser=octocat --reactAgoMin=5`.

## Day, night and seasons
`nightStartHour` and `nightEndHour` (US Eastern by default, change `timezone` for another zone).
Sky colors per season are in `SKY` at the top of `src/render-pet.js`; floor and rug colors are
`FLOOR` and `RUG` beside it, sun colors are `SUN`. Season particles (petals, motes, leaves, snow)
are in the `particles()` function.

## Colors
`palette.light` and `palette.dark` in `config.js`. Panels have their own background, so they stay
readable on any README theme. `border` is the hard dark outline around every pixel panel.

## Luna's look (this is the fun part)
Every sprite is an ASCII grid in `src/art.js`. One character is one pixel; the legend is at the top
of the file and the colors are in the `PAL` table. Edit a grid, run the preview, and you see it.

- Body, head, collar, paws: the `CAT` grid (24 wide, 26 tall).
- The orange blaze and cheek patch: the `O` characters in rows r4 to r6 and r11.
- Eyes and mouth for each mood: the `EYES` and `MOUTH` tables.
- Tail: the `TAIL` grid. Wings: `WING`. Halo: `HALO`. Night cap: `CAP`.
- Egg shape and speckles: `eggGrid()`. Hatchling shell: `shellRows()`.
- Which bot parts each stage gets: the `BOT` table (antenna, glowing core, rivets, wings, halo).
- Her size: change `U` (pixels per cell) at the top of `src/render-pet.js`. Keep it a whole number.

Every row of a grid must be the same length; the build stops with a clear message if one is not.

## Preview any state offline
```
node scripts/generate.js --mock --total=1200 --daysSince=0 --merged7=1 --hour=23 --month=12 --stars=5
node scripts/generate.js --mock --total=60 --daysSince=9 --hour=14 --month=4
```
Options: `--total --daysSince --merged7 --mergedConf --stars --hour (ET) --month --out=dir`
and for a fake visitor `--react=pet|feed|play --reactUser=name --reactAgoMin=minutes`.
Then open `preview/assets/pet.svg` in a browser.

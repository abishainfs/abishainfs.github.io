# How to work on this site

Abishai Choragudi's portfolio. Plain Jekyll, built by GitHub Pages on every push to `main`. There is no build step, package or plugin. Keep it that way. The owner wants to add work, not adjust design: do not restyle anything unless asked.

He also edits through https://app.pagescms.org, which commits straight to `main`. **Always pull before you start.** `.pages.yml` describes that editor; if you add a field to a project, add it there too.

## Add or update a project
1. Put images in `images/<project>/`, named `01-something.jpg`, `02-...`, then run `python3 tools/shrink.py images/<project>` **before committing** (it resizes to 2000 px and strips metadata, including location). A GitHub Action does the same for images uploaded another way.
2. Copy a file in `_projects/`. The filename becomes the address: `_projects/drift-series.md` is `/work/drift-series/`.
3. Fill in the top section:
   - `title`, `subtitle`, `year` (a number)
   - `years`: shown instead of `year` when it is a range, e.g. `2025–2026` (`year` still sorts)
   - `order`: position in selected work. `selected: true` puts it on the homepage; everything appears in all work
   - `in_progress: true` lists it without a link. Remove or set to false to open the page
   - `cover` (shown cropped to 4:5), `blurb` (two sentences for the homepage)
   - `facts`: list of `label` and `value` (Role, Team, Partner, Material...). Values accept Markdown links
   - `goal` and `made`: leave these out, the page says it (removed everywhere on 28 December 2026)
   - `cover_alt`: what the cover shows, for people who can't see it. Only needed if the cover isn't also in `sections`
   - `wall: true` lays the page out as a loose wall of pictures; `threads: false` keeps it off the threads page
   - `published: false` keeps a finished page off the site
   - `sections`: the page itself, in order. Each has a `kind`:

| kind | uses |
|---|---|
| `full`, `wide` | `image`, `alt`, `caption` |
| `sketch` | same, on a black panel, for drawings |
| `gallery` | `images`: a list of `image`, `alt`, `caption`. Cross-fades by itself. Portrait first image = half width |
| `scroll` | a roll of tracing paper that scrolls sideways: `images` (same as gallery, laid edge to edge, all the same height) or `drawing` (a file in `_includes/scrolls/`), and `caption` |
| `framed` | `image`, `alt`, `caption` such as `Title / Place, year`: a white card, no Photoshop needed. For pictures that stand alone (posters, prints, postcards), not for process photos |
| `slot` | `caption`: what should go here one day. Never visible on the site. Replace it with `full` and an `image` |
| `pair` | `image`, `image_2`, `alt`, `alt_2`, `caption` |
| `text` | `text` (Markdown) |
| `terms` | words in another language: `lang` (`gu`), and `words`: a list of `word`, `say`, `means`. The Gujarati font in `assets/fonts/rasa-gujarati.woff2` only holds the letters used so far; other letters fall back to the visitor's own font, so make it again (pyftsubset, from @fontsource-variable/rasa) when adding words |
| `drawing` | `drawing`: the name of a file in `_includes/drawings/`, `alt`, `caption` |
| `live` | a working prototype in a phone frame: `url`, `name`, `image` (a 390 x 844 shaped screenshot, shown until someone presses "try it"), `alt`, `caption`. The site has to allow being framed. `images` puts screenshots next to it (three fit). On a phone it opens the site itself. For Figma: `embed` is the embed.figma.com address used in the frame, `screen` the width of its screens, and `edge` the border Figma leaves around them, which is cut off (GO uses 375 and 24, with `scaling=scale-down-width`) |
| `video` | `video` (YouTube or Vimeo address), `alt` as its title, `caption` |
| `model` | a 3D model to turn around: `model` (the name of its files), `title`, `caption`, `alt`, and `points`: a list of `at`, `name`, `text` (one sentence each). A line drawing stands there until someone taps it |

`image` also accepts a full `https://` address, so images can live elsewhere if the site nears GitHub Pages' 1 GB limit. Never put video files in this repository.

## Links between projects
- `_data/links.yml`: pairs of projects with one short line on why, and `pull` (3 taut, 2 in between, 1 slack). Each is written once and appears on both pages under "connected to", and as a thread on `/threads/`. Never force one: a project with no links is fine.
- `_data/threads.yml`: the questions that run through several projects, shown as buttons on `/threads/previous/`.
- Inside text, link with `[words](/work/other-project/)`. It opens in the overlay.
- If you rename or delete a project file, update both data files.

## Layout, and why
Two columns. Every section (image, gallery or text) takes one column, left to right in the order of the list, and a text block stays in its own column. Only `kind: wide`, pairs, videos and very wide images cross both. Images are never taller than most of the window. `_data/sizes.json` is written by `tools/shrink.py`, so run that after adding images. It also writes lighter copies, 1100 px wide in `small/` and 640 px wide in `tiny/` (never edit those by hand; the originals open when you enlarge). Grain and the purple gradient are switched in `_data/look.yml`.
Aim for an image and its text next to each other.

## Writing
`_data/writing.yml` lists it. An essay is a page in `writing/` with `layout: writing` and a `permalink`; a booklet is a PDF in his Drive folder "abishai.in publications", linked by its `/view` address; `assets/site.js` opens it in a window on the page. Never edit his published text.

## Other content
CV: `_data/cv.yml` and `_data/skills.yml`. Ethos: `_data/ethos.yml`.
Bio: `_includes/about.md`. Contact list: `_data/contact.yml`, icons in `_includes/icons`. Year: `_config.yml`.

## Old addresses
`moved/` holds one small file per slug from his old Wix site, each forwarding to the new page. If you rename a project, update `to:` there and add one for the old name.

## Rules
- This repository is public, including its history. Never commit raw files, patient or participant photos, or names without confirmed consent.
- Casegoods and client work needs their permission, and credit to the studio and photographer.
- British English. Do not invent facts, dates, roles, outcomes or quotes. Ask, or leave them out.
- Every image needs an `alt`. No placeholder text on the live site.

## Added 27 December 2026
- **Purple front page (switched off on 27 December, at his request; the text gradient is on instead).** `tint: true` in `_data/look.yml` puts one purple over the pictures on `/`. No colour on hover: he finds it jittery. Inside a project everything is in full colour.
- **Deep dives.** A file in `_deep/` with the same name as a project gives that project a "deep dive" link and a page at `/deep/<name>/`. Same section kinds, plus `part` (a heading; list the same words under `parts` at the top). The project page stays short; the detail goes here.
- **Field notes.** Section kind `note` (title, text, link) shows a short excerpt with a link. Only quote notes that are public on notes.abishai.in, in his exact words (spelling fixed).
- **Factory visits:** never name the companies, and never publish critical remarks about them.
- **People:** he wants his collaborators at the fore: full names, first in the facts, as plain text. No links to people anywhere in a project (he tried it and found it distracting), and no links to the CEPT portfolio site in the facts. Links to people are only on `/acknowledgements/`. Geetanjali gets heavy credit on Sangam.
- **Every picture has a caption.** Don't show the same picture twice on a page.
- Birdsafe and A Fractal Odyssey were removed at his request. Don't bring them back.

## His voice (read this before writing anything)
**First ask if the text is needed at all.** If the picture, the caption, the facts or the paragraph next to it already say it, leave it out. No "goal" and "made" lines that repeat the page, no taglines, no line that sells the next page.

**Then look for his own words** (his old portfolios, `Notes/` in his vault, his two Substack posts, his voice notes) and use those, with the spelling fixed. Only write something new when there is nothing.

How he writes:
- Full, running sentences that carry a reason: "so", "because", "since", "which", "and then". One thought often gets the whole sentence, with the qualification inside it.
- He says where a thing came from, who made it and who taught him.
- Asides in brackets. An exclamation mark when something delights him. "Quite", "really", "honestly", "I suppose", but not in every paragraph.
- Formal and casual in the same breath: "negotiating the needs and desires", and then a burrito.
- Blunt about what went wrong, and about what he doesn't know. Questions can stay open.
- Indian and British English are both fine.

Never:
- Two or more short sentences in a row for effect ("Same pen, different river." "Better part, painful mould.").
- A closing line that sums up, or lands a joke.
- Matched pairs ("one does this, the other does that"), "not X but Y", threes for rhythm, a colon before a reveal.
- Subtitles that are lists ("The maps, the questions, and how..."). Say what the page is.
- Cute captions. A caption says what is in the picture.
- Tools or materials with feelings, and feelings he hasn't told you about.
- Em or en dashes in running text.

If a page needs a memory, an opinion or a feeling, ask him for it. Don't write it for him.

## Layout, 27 December 2026
- Nothing gets cropped. If a picture doesn't fit, it gets smaller.
- Section kind `justified` is a justified gallery: even rows, any shapes. `height` is the row height in rem. Odds and Ends uses it.
- Keep the space around titles and subtitles.
- **Typefaces and cards.** `_data/look.yml` sets the defaults: `cards` (vertical or horizontal), `text` (sans or serif paragraphs), `serif` (garamond or newsreader). In CSS always use `var(--serif)` and `var(--sans)`, never a font name. `switches: true` puts the switches under "display +" at the bottom of every page so Abishai can compare; they only change his own browser. Choosing garamond or newsreader there sets titles and all running text, facts, captions and lists; the menu, tabs and small labels follow too. When he has chosen, set the defaults and turn `switches` off.
- **The enquiry drawing (Casegoods).** Section kind `order`; every word is in `_data/enquiry.yml`. The enquiry is made up and says so. Never put real client names, wording, addresses, tax numbers, prices or credits in it. He prepared the information; accounts issued the invoices. Do not link the product code website or show how the codes are built. Black ink and one orange belong to this drawing, not to the rest of the site.
- Running text is always one block. No CSS columns for paragraphs: he finds them hard to read.
- **Directions for visitors.** `.hint` is a small grey line saying what can be clicked, dragged or scrolled (written for mouse and touch with `.mouse` and `.touch`). `_data/onward.yml` is the "next" line at the bottom of each main page. The drag cursor on the paper roll is `assets/drag.png`. Add a hint whenever something new can be moved.
- `clean: true` on an image leaves the grain off. Use it for anything on a white or nearly white background, also in galleries and cards (`cover_clean: true` for a front page cover): he doesn't want grain on white.
- The Jessa poster shows staff quotes and participation figures. They are blurred in both presentation photos; keep it that way in any new picture of it.
- No pictures of the young people at Sint Gerardus without written permission.
- **Scroll drawings.** Section kind `story` with `story: wing | drift | mould | table`. Words and colours are in `_data/stories.yml` (keep one number in `stops` for each sentence); the lines are in `assets/stories.js`. One simple idea each, black ink and one colour, real detours only: every sentence has to come from Abishai's own notes or pages. Check them at 390 px and 1440 px, and with reduced motion (they show the last frame and all the words).
- **The Drift family** (`_includes/drawings/drift-family.html`): dining, dining without arms, lounge and bar stool, from the 2D views in his Rhino file `260709 Drift Series`, which he calls the truth: latest version of everything. No dimensions and no part drawings on purpose. Four words turn all the chairs, in CSS only.
- `drift` is a line drawing on a canvas, made from real sections of the chair (`assets/drift.json`), from his STEP file at his request. Lines only, no shading and no fills (he tried both and prefers lines). He asked to go back to the first version, polished: loose, whole capsules that sweep the arm and the back, orange at the front and fading to grey, each one covering those behind it. Then the chair turns to the front and the legs, frame and seat are built from there, as clean outlines with a few orange capsules. No ribs or striations on the finished chair, and no depth map (it broke the lines up). Do not put the STEP file or anything more precise than this in the repo. The exploded "ten parts" animation and the one on Designing for One are gone at his request: don't bring them back.
- `table` is eleven photos of the same table top (`assets/frames/table/`), lined up on the boards so that only the surroundings change.
- **The line drawing (Drawn at Casegoods).** Section kind `room`. Each piece is its own transparent picture in `assets/room/`, placed by `_data/room.json` (generated, don't edit by hand); names and where a click goes are in `_data/room_objects.yml`. Wobbly lines that cross each other, no shading, and a light tint on the piece under the pointer, which is the one exception to his no-hover rule. No other generated pictures.
- **People.** Section kind `people` shows `_data/people.yml`. Only the few who mattered most, one line each (he asked for it to be short). Don't add praise he hasn't given.
- **Cards.** `framed` is his favourite way to show a finished piece: postcards, prints, posters, drawings. Not process photos. `cards` is a grid of them, each with a `caption`, an optional one-line `text` and an `id`.
- He finds long pages verbose. Prefer one good line to a paragraph.
- The technical drawing sheets looked terrible as small pictures, so they are gone. He will export parts of the drawings from AutoCAD, to be put together on a canvas people can look around in.
- **A page for each piece.** Files in `_pieces/` become `/work/piece/<name>/`. They are only linked from the cards on Drawn at Casegoods, not from the lists. `product` is the page on casegoods.in (it gets a ↗), `mine` is one line on his part, and `slot` marks where sketches and models will go. In `cards`, `page` links the name to such a page and `link` adds the ↗. Only link to product pages that exist: Drift, Spindle, Post Lamp and the Pyramid Table have none yet.
- **Software.** He uses Autodesk Fusion, Rhino and AutoCAD. Name only these.
- **Deep dives are dark**: a grey gradient that gets darker as you go down. All colours come from the variables on `.is-deep`.
- **Connected to** is a footnote: one small run-on paragraph. Keep it that small.
- **Purple.** `purple` in `_data/look.yml`, dots at the bottom to compare (`_data/purples.yml`). The default is Obsidian's accent colour, a hair darker for readability. About two thirds of the first version: project titles, the menu, links and the small arrows are purple. Close, switches and the CV are ink. The background tint is gone at his request; the purple filter stays.
- A `text` section can have an `id`, so that something can link to it. A picture in a `justified` gallery can be `clean: true`.
- **The password switch (The Accessibility of Joy).** The page is open. To close it, set `password: true` in both `_projects/accessibility-of-joy.md` and `_deep/accessibility-of-joy.md` (or use the switch in Pages CMS). Visitors then see a blurred cover and a password box, and the page opens from the encrypted copy in `assets/locked/`. It keeps ordinary visitors out, but the pictures are still in this public repository. If the page has been edited since, run `python3 tools/lock.py` again to renew the encrypted copy. Never commit the password.
- **All work.** Two tabs, selected and all. In all: the work itself in purple, then "experiments" (`experiment: true` in a project), then "undated", both grey. He tried kinds (care, furniture, objects), order buttons and serious/unserious, and found them too much. Farnsworth and The Incision were removed at his request. Posters live on one page, `_projects/posters.md`.
- `clip` is a short silent video that plays while it can be seen: `clip: /assets/clips/name`, with `name.mp4` and a still `name.jpg`.
- **Jessa and Designing for One come first.** They are the two projects for healthcare roles: keep the pages short, picture first, one idea per paragraph. The detail on Jessa lives in `_deep/jessa-rego.md`. The Hartreis screens are real screenshots, and the working prototype is embedded at his request; keep the line that it is a student prototype and not medical advice, and keep the phone numbers page out of the screenshots. The two ReGo staff in the handover photo may be shown (he has their yes), but anyone in the background has to be blurred. Say that the staff "suggested" things, never that they "corrected" us. No participation figures, no staff names or quotes, no patient stories.
- `images/designing-for-one/17-foam-top.jpg` is his photo of the foam model, cut out and put on plain grey. The young person's own bed is only shown cropped, without personal things.
- **Links that leave the site** get a small arrow from the stylesheet; don't type one. Links to abishai.in and notes.abishai.in don't.
- **Nothing may jump while loading.** Give every new picture its size (the includes do it), and write what JavaScript would add, such as gallery arrows, into the HTML already.
- **3D models.** Section kind `model`, always low on the page, because the drawings come first. `assets/models/<name>.glb` is the model, `<name>.svg` the line drawing that is shown first (made from the same geometry and camera, so the two lie exactly on top of each other), and `_data/models/<name>.json` the camera and the place of each note. All three are generated together, so never edit one by hand. The words are in the project, under `points`; `at` has to match a name in the JSON (for Kieru 2: tenon, seat, curve, felt, arm). Nothing but the drawing loads until someone asks for the model. The viewer is Google's model-viewer in `assets/vendor/`, with its licences; don't load it, or anything else, from another site.
- He wants the model as a pale maquette: near white, a quiet grain that runs along each member, soft shading, and bare objects. No colours or finishes.
- Kieru 2 is a rework from 2026 in 3D. It has not been built, and the page has to say so.

## Added 28 December 2026
- **Kieru.** Drawings lead the page, then photos, then the Nakashima line, and the 3D maquette (`kind: model`) stays at the very bottom at his request. The posts lean, there are three levels, and the 2022 drawings show bolts at the base, so never write that it has no fasteners. Kieru 2 is a 2026 rework that has not been built: always say so.
- **Nakashima.** Abishai was at Casegoods while the collection with Mira Nakashima was being made. Never imply that he worked on it.
- **Kenya Hara** is on The Spiral page. The Mumbai shop was Muji's flagship, not its first in India.
- **Cleaned scans** come from his original files. Remove scanner edges and dust only; never redraw a line.
- **The almirah (28 December).** He wants the site peppered with his influences, for people who like to dig. The things are in `_data/almirah.yml`, the cupboard is at `/almirah/`, and each thing is hidden somewhere as a link to `/almirah/#name`. In running text use the words themselves, `[Why Loiter?](/almirah/#loiter)`; where there are no words for it, a lone ring: `[°](/almirah/#name){:.knob}`. Every line comes from his notes, his pages or what he said. Run `python3 tools/almirah.py <built site>` after changing anything. It is not in the menu on purpose: the ethos page and the rings lead there.
- **Hunnarshala.** Say karigar. The karigar is Harilal D. Umraniya (હરીલાલ ડી. ઉમરાણીયા); he signed the sketchbook, and Abishai wants him named, in Gujarati too. The drawings are cleaned from his scans: paper made white, edges and thumbs removed, no line redrawn. The angles in the drawing of the table and the bridge are real (280 over 162 in his sketchbook, and the published 58 degrees).
- **The lockers.** The almirah is a plain grid of flat, light grey lockers with a small knob, some wide and some narrow. He tried arches, gradients and pivot doors, and asked for this simple version back: no outer frame, no gradients, no ornament. Keep it simple.
- **The purple filter.** Under "display": overlay, soft light and lighten, after the colour filter of his old Cargo site. `filter` in `_data/look.yml` sets it for everybody. Two sheets on `html::before` and `html::after`: one takes the colour out, one blends the purple in. Enlarged pictures stay in full colour. On the dark deep dives lighten uses overlay, because the grey text disappears otherwise.
- **Designing for One (28 December).** The film (`assets/clips/night-mattress`) and the labelled drawing (`deep-designing-for-one/09-layers.jpg`) were drawn in code at his request, from his sketches, his Rhino outlines and the foam model, on his own scanned paper. Colours follow his sketches: blue cushions, red anchors, purple Velcro. The line is loose graphite that is redrawn as it moves, and the dotted colour goes over the edges. Anchors are true pills with a domed top, the cushions have the same hollow, the foot end is flat, and no Velcro may touch the child. All cushions are the same height, the Velcro is on the sheet from the start, the sheet tucks under the lifted mattress, and the thumbnail is on white, not on yellow. Anchors stick on with Velcro and peel off; how far things move is only illustrative. `wide: true` on a `clip` lays it across both columns, and `ratio` keeps its place while loading.
- The lift films are cut and cropped so that no staff can be recognised. Keep them that way. No names, quotes, diagnoses or descriptions of the young people until he has their permission. Vigo may be named (28 December). Say a new mattress every two years, nothing about the price.

## Added 28 December 2026, afternoon
- **Going back.** One step back closes the project, wherever it was opened from. If a picture is enlarged, back closes only the picture. "Next" replaces the project in the browser history, a link inside a text adds to it.
- **The CV** opens in the about column (`cv: side` in `_data/look.yml`) or as a page (`cv: page`). He is choosing; the switch is under "display". On a phone it is always the page.
- **Undated.** `undated: true` puts a project at the bottom of all work, without a year: posters, portfolios, odds and ends. He doesn't want these mixed up with the actual work.
- **Passing the Baton** is the title of the ReGo project (the address stays `/work/jessa-rego/`). In the text: ReGo at Jessa Ziekenhuis.
- **No "click any picture" line** on projects: it is self-evident. Keep hints only for things that aren't, such as the tracing paper.
- **Drift credits.** Dining, lounge, arm and back: Kenneth Rodrigues, for Casegoods. The portrait at India Design ID 2025: Kenneth Rodrigues. The other professional pictures: courtesy Casegoods. Bhuraramji built the later prototypes. The orange scale model is a version that never came to be, so it stays in the deep dive. The picture of the 1960 debate was made with AI and the caption has to say so.
- **The moulding chart** (`_includes/drawings/moulding-chart.html`) is his own chart; the buttons only move closer to a part of it. The names of operators in the header are left out.
- **GO.** The crops come from the two exhibition posters, and the film from the scenes the team animated. The table is counted from the survey answers of the 13 people who had moved to Ahmedabad. Never publish the answers themselves: they hold phone numbers and email addresses.
- **Foundation Day lamp.** 2021 is his. The lamp of 2022 was made by his seniors, and in 2023 he and Ansh Ajmera mentored the juniors (the posters are from then).
- `pace` in `_data/stories.yml` makes a scroll drawing shorter (.55 is about half the scrolling).
- **Design for Excellence.** All fifteen sheets of the showerhead are in one gallery (the A4 ones in pairs), from `Showerhead v.24.11.1.pdf`. The notes on the lock drawing are his, from 2022.
- **Drift drawing.** Everything stays loose capsules (back, then the four legs) until the frame and the seat come in; only then does it turn solid, once. He asked for this, so don't bring back a solid chair earlier. The front legs end inside the armrest.
- **The photo of him looking along the backrest** (`images/casegoods/12-with-prototype.jpg`) stays on the Drift page and on Casegoods. He asked for it by name.
- **The Drift drawing file is not public.** Casegoods would not want the whole DWG online, so on 28 December 2026 he had it taken down and put behind a password: `/drawing-file/`, not linked from anywhere, encrypted in `assets/locked/drift-dwg.bin` (`python3 tools/lock.py --open drift-dwg "<password>" <folder>` gets the lines, the page and the scripts back). Never commit the plain lines, and don't show dimensions. He likes the viewer (section kind `dwg`) and wants to look at it again later.
- **The corner drawing** (story `corner`, `assets/corner.json`) is what the public sees instead: one sheet that he picked, in purple, line by line, with no dimensions and no real scale.
- **Kochi page.** Finished work first (the whole board, then every drawing by itself), and only then how it came about. **Welcome to the Machine** (section kind `machine`, `assets/machine.js`, `_data/machine.yml`) belongs to the second half, because nobody knows what the lamps mean before that. No Greek letters: small lamps on the drawing, with the names below it. All the words are his own notes from the drawings. The delta nozzle has no hose in his drawing, so nothing flows there.
- **29 December.** On the acknowledgements page, names of people are links without an arrow (`{:.who}`); other links that leave the site keep theirs. An X closes things, not the word. Rotis is off the site altogether, at his request (no licence). Don't add it back, not even as a local font. On the Same PAGE, Strate and the master's application portfolio are cut; don't bring them back.
- **Casegoods is credited first, in every caption** of a Casegoods picture: `Casegoods Studio / what it is`, and then the photographer if there is one. The pictures of the new gallery are one strip without captions (section kind `strip`), with the credit under it.
- **The enquiry** ends with the quick drawing he used to send: clients are asked how many bays and whether there's a dimension to keep to, never about depth. The studio suggests the progression (checked with Kenneth) unless somebody knows exactly what they want. A bay is one level of the shelf. The Hold Shelf that stacks up is drawn by `tools/hold_shelf.py` from the studio's own spec sheet and manual; don't add part sizes to it.
- **Films** are on his Vimeo and embedded with section kind `video` (`half: true` puts two next to each other). Save a still as `images/films/<number>.jpg` (1280 by 720): it's shown with a play button, and Vimeo is only loaded after a press, because Vimeo refuses some browsers and then shows a black box. The Designing for One film went up on 29 December, after he said it was okay; the drawings on that page are stills from it, and the pencil animation (`night-mattress`) moved to the deep dive.
- **The X** is `position: sticky` in the overlay. Don't make it fixed: it jumps while the panel slides. A project on its own page has the same X, leading to the front page.
- **Design for Excellence is one page**, without a deep dive. He did the branding for the studio of his own accord, with a logo he found in an illustration pack: always say that, he didn't draw it.
- **Icon in the browser tab:** three of his, in `assets/icons/`, with a switch under "display". The default is `icon` in `_data/look.yml` (white, his pick), and he wants visitors to be able to switch.
- **Publications** (`_projects/publications.md`, section kind `shelf`, `_data/publications.yml`) holds portfolios, studio booklets and writing. Before adding a PDF, take out phone numbers, addresses, factory names, supplier lists, and any software other than the three above. The Df...X booklet has been treated like that. Never add the master's application portfolio, or Flyerwala. The October 2023 portfolio is still in `assets/writing/`, because it was too large to send to Drive from here.
- **Hamsa Gajjala and G Geetanjali Reddy are two different people.**
- **The baton drawing** (story `baton`, `assets/frames/baton/`) is the one scroll drawing in full colour, at his request: flat and grainy like his poster colours, no glow and no neon. 180 transparent pictures drawn in code (sources in his Jessa folder, "Passing the Baton - Video and Scroll"). The band becomes the stem, the letter the leaves, and the five parts of Hartreis the petals. Red and aluminium only: he asked for the bamboo to go. The letter stays blank. He wants it small and quick, with the words to the right of the picture (below it on a phone).


## Added 29 December 2026
- **Question Lens is two things.** `/question-lens/` is the tool, which stands alone so that he can use it in a workshop (`question-lens/index.html`, `_layouts/lens.html`, `assets/lens.css`, `assets/lens.js`). `alone: true` in its front matter leaves out the about column. `/work/question-lens/` is the project page, in the normal format, with the first version and the photos of the workshop.
- **The idea is a net.** A set of questions reaches in some of six directions and lets the rest through. No wording is wrong: each way a question pulls brings something in and lets something slip, and another question in the same net can make up for it. Never call it a mistake, and never give a score.
- **Nothing is marked while somebody is still writing.** That is on purpose, because it makes people censor themselves. The marks only come after "cast the net".
- **The words** (directions, the twelve pulls, the examples) are in `_data/question_lens.yml`. The rules that find them, and what makes up for what (`held`), are plain patterns in `lens.js`, by the same ids. No AI, no accounts, and nothing is sent anywhere; nets are kept in the visitor's own browser (`localStorage.questionNets`), and "copy a link" puts the net behind the # of the address, which never reaches a server.
- **The examples** are his own interviews. The answers are reworded: no names, no quotes, no figures, nobody's health, and nothing from Sint Gerardus.
- `text` and `face` in the front matter set the start value of the typeface for one page; the switches under "display" still win.
- **No fish in the net and nothing moving on its own.** He found it too much motion. What people could tell you is a still grid of dots, purple where the net lands. The net moves once, when it is thrown or changed, and then rests. The fish are only in the twelve explainers, drawn after the icon he sent, with the pencil filter from `_layouts/lens.html`.
- **Export** makes a picture of one net with its questions, or one page with the whole session. Both are made in the browser.
- He asked for Claude to be credited, on the project page ("Development") and at the foot of the tool.
- **Acknowledgements** (`/acknowledgements/`, `_data/acknowledgements.yml`), the second tab of ethos: one long paragraph, the most important people first, no dates or project names as headings (31 December 2026, his choice). It is made from his own booklets, letters and notes, and from what he said when he picked the names. He decides who is in it: never add a person, bring back one he cut, or invent praise. Raunaq is missing until Abishai writes that part. Kept out on purpose as well: client names, the names of the ReGo staff, and private letters to family.

## Added 30 December 2026
- **Threads is a new page**, in the spirit of Shopify's Editions and Raw Mango, and approved by him: heavy grain, one still subject at a time, hardly any text, dark by default with a light mode. It stands alone (`threads/index.html`, no layout) with its own `assets/threads/threads.css` and `threads.js`. The one before it is kept at `/threads/previous/`, linked small at the bottom, until he says it can go. The questions in `_data/threads.yml` live there.
- **It reads the site by itself:** projects (title, subtitle, year, cover, experiment), `_data/links.yml` and `_data/almirah.yml`. A project whose Context mentions CEPT, LUCA, Castelo Branco or Response_Able Futures is tied to that school. `_data/map.yml` holds only what isn't written anywhere else: cut-outs, places, schools, dates, and ties to notes. The top of that file says how to add to it.
- **Areas (31 December).** Modernism, psychology, geography and so on sit inside influences (`areas` in `_data/map.yml`) and show where he takes things from. Each lists its influences, projects and notes. Never add an empty one: there is no geology yet, because none of his notes are about it.
- **What counts as an influence.** Only things he really takes from. He threw out Guns N' Roses, the typewriter, Cloud Gate and the Alamillo bridge ("don't have dead notes like this just for the sake of it"), and the other essay subjects went with them; they are footnotes on the writing page. `hide_notes` keeps self-help and one-line highlights out of threads. The people from his own list have only a name and a trade until he writes a line about them.
- **The bar at the top** shows where a thing sits, its neighbours (‹ ›), and the thread that is lit, with the search next to it (the / key opens it). Clicks on buttons must never reach the landscape behind them (`over()`): that was why the years jumped back.
- **Six major nodes:** influences, projects, experiments, places, notes, education. Countries sit inside places, and Response_Able Futures, CEPT, IPCB and the partner universities inside education.
- **Notes** come from notes.abishai.in when the page opens; `assets/threads/notes.json` is a copy for when that fails. A note tagged `cept`, `resfut` or `thread-<project>` ties itself.
- **Cut-outs** in `assets/threads/cut/` are transparent pictures made from his own photographs and drawings, nothing redrawn. Drawings (`drawn: true`) turn into white ink in the dark. Casegoods pictures keep their credit.
- He likes: threads thin and sharp, no outline around text, dots and not squares, the grain parting around the picture, names lighting up in two rounds on hover. Notes in Inter, everything else in Newsreader.
- **Note on the front page** (`_data/note.yml`), above the selected work, since 31 December 2026. His own words, never edit them. It is a `<details>` that starts open, and the browser remembers if it was folded. `show: false` takes it away: remind him once his own rewriting is done.

## The baton, taken apart

`tools/baton.py` draws `_includes/drawings/baton-parts.html` for Passing the Baton. Sizes and costs come from his costing notes of 31 Dec 2026: they are early estimates, with no supplier quotes, and must always be called that. Give costs per baton only, never yearly volumes. The cap and the base are not to size yet.

One patient has been given a baton (he confirmed this on 1 January 2027), and nobody knows yet what happened after that. He will ask Jessa in January. Until then, say only that, and nothing else about the patient.

## At that age, 2 January 2027
- `/experiments/at-that-age/` is a page that stands alone: what people he looks up to were doing at 25 or so. It is a reading copy of a private Claude artifact, where he does the searching. **Not linked from anywhere, not in the sitemap, and `noindex`, at his request.** Don't link it or list it under experiments until he asks.
- `index.html` has no front matter on purpose, so Jekyll copies it as it is. It only uses the fonts in `assets/fonts/`, and nothing is sent anywhere.
- `people.json` holds the people. His private notes, the encouragement written for him and the portraits stay in the artifact: never add them here. Findings that only rested on Scribd, blogs or copies of Wikipedia were left out.

## Added 2 January 2027
- **His answers.** He answered 24 questions in his vault (`Notes/Questions for abishai.in.md`) and the texts on Drift, Casegoods, Passing the Baton, Designing for One, GO, Kochi, Sangam, Hunnarshala, Kieru, Etching, The Wing, ethos and the acknowledgements now use them. Stay close to his words there. The rest of that note is private: don't publish, quote or summarise any of it, here either, unless it is already on a page.
- **Feedback he agreed with:** subtitles on the front page say what the thing is, in plain words. Drift comes first. More people in the pictures (him too), more humour, more dirt. So choose covers with people where there are any.
- **The photo on the front page** is set in `_data/look.yml`: the one he picked, looking up from his desk. It lies on its side on purpose, don't turn it.
- **The baton in cardboard** means a standard mailing tube, the kind that prints come in. Say kindly why the team chose aluminium: it was a shared decision.
- **Posters and A Journey Through Puzzles are archived** (`published: false`), until he sends better posters.
- **Every link that leaves the site opens in a new tab** (end of `assets/site.js`), notes.abishai.in included.

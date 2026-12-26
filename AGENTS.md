# How to work on this site

Abishai Choragudi's portfolio. Plain Jekyll, built by GitHub Pages on every push to `main`. There is no build step, package or plugin. Keep it that way. The owner wants to add work, not adjust design: do not restyle anything unless asked.

## Add or update a project
1. Put images in `images/<project>/`, named `01-something.jpg`, `02-...`. Before committing: apply rotation, convert to sRGB, longest side 2000 px, JPEG quality about 82 (under 500 KB), and strip all metadata, including location.
2. Copy an existing file in `_projects/`. The filename becomes the address: `_projects/drift-series.md` is `/work/drift-series/`.
3. Fill in the top section:
   - `title`, `subtitle`, `year` (a number)
   - `order`: position in selected work. `selected: true` puts it on the homepage; everything appears in all work
   - `cover`: path to the cover, shown cropped to 4:5
   - `blurb`: two sentences for the homepage
   - `facts`: short table (Role, Team, Partner, Material...)
   - `status: soon` lists it as "In progress" without a link. Remove this line to publish
4. Write below the second `---` in Markdown, using these blocks on their own lines:

```
{% include image.html src="/images/x/01.jpg" alt="What it shows" caption="What we learnt" %}
{% include image.html src="/images/x/02.jpg" alt="..." style="sketch" %}   black panel, for drawings
{% include image.html src="/images/x/03.jpg" alt="..." style="small" %}    half width
{% include pair.html a="/images/x/04.jpg" b="/images/x/05.jpg" alt_a="..." alt_b="..." caption="..." %}
{% include video.html youtube="VIDEO_ID" title="..." %}
{% include video.html vimeo="VIDEO_ID" title="..." %}
```

`src` also accepts a full `https://` address, so images can be hosted elsewhere if the site nears GitHub Pages' 1 GB limit. Put video on YouTube or Vimeo, not in this repository.

## Other content
- Bio: `_includes/about.md`. Email, CV and year: `_config.yml`.
- Writing: add a file to `_words/` with `title` and `year` (and `link` if it lives on Substack). The words page is linked once one exists.

## Rules
- This repository is public, including its history. Never commit raw files, patient or participant photos, or names without confirmed consent.
- British English. Do not invent facts, dates, roles, outcomes or quotes. Ask, or leave them out.
- Every image needs an `alt`. No placeholder text on the live site.

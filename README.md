# Sumit Datta, portfolio site

A static site. No build step, no server, no internet needed.

## Open it
Double-click `index.html`. It works straight from the folder.

## Put it online (free, about 2 minutes)
- **Netlify Drop:** go to app.netlify.com/drop and drag this whole folder onto the page.
- **Vercel:** `npx vercel` inside this folder, or import it from a GitHub repo.
- **GitHub Pages:** push the folder to a repo, then Settings > Pages > deploy from the main branch.

## Change things
- Text and links: `index.html` (it is assembled; the editable parts are in the project's `_build/src/`, then run `python3 _build/build.py`. Editing `index.html` directly also works if you skip the build.)
- Colours, fonts, sizes: `css/tokens.css` (light and dark theme values are both there)
- One file per section in `css/` and one file per feature in `js/`
- CV download: replace `assets/docs/Sumit-Datta-CV.pdf` (keep the same name)
- Photo: `assets/img/sumit-cutout.webp` (hero, background removed) and `assets/img/sumit-portrait.jpg`

## Logo
- `assets/brand/mark.svg` and `mark-dark.svg`: the mark (an S drawn as an automation wire, inside a D).
- `assets/brand/lockup.svg`: mark plus name.
- PNGs for profile pictures and banners: `mark-512.png`, `mark-1024.png`, `lockup.png`, `lockup-on-dark.png`.

## What is on the page
- **Raw / Rendered** button (top right): shows the GoHighLevel-style merge fields behind the page.
- **Your first name** field: visitors type their name and the page greets them by it. Saved only in their own browser.
- **Live background**: a dotted grid (like an automation builder) that glows under the cursor and ripples whenever a merge field fills in.
- **On record**: scroll maps a raw contact record into the profile card, one field at a time.
- **Skills**: six live tiles (pipeline, bots, dashboard, workflow, custom values, funnel). Visitors can add themselves as a lead.
- **Work**: on wide screens the internship scrolls sideways as a pipeline.
- **Trace** section: a small example workflow that starts broken; visitors run the trace and apply the fix.
- Light and dark theme, works on phones, respects "reduce motion".

Fonts: Bricolage Grotesque, Geist, Geist Mono (SIL Open Font License). Icons: Phosphor (MIT). Animation: GSAP (free license).

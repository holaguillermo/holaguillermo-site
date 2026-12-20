# holaguillermo.com

Static site. No build step: every file here is served as-is.

- `index.html` — art side (`/`)
- `content/pieces.js` — every piece on the art page: photos, alt text, captions. The first entry is the featured piece in the intro.
- `content/collections.js` — how the work is grouped: collection order, titles, optional passage and hero, which pieces and in what order, and text between photos
- `img/` — web images (900px grid, 2000px viewer, `-lg`) and silent video loops (`name.mp4` with a `name.jpg` still)
- `assets/` — paper and ink textures, maker's mark

To add a piece: put web images in `img/`, add an entry to `content/pieces.js`, list it in a collection in `content/collections.js`, commit. Hosting deploys on push.

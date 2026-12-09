# Syne website

Landing-page studies for Syne. The default view is the **Minimal** design (`/?design=minimal`); a switcher at the bottom of the page shows the other studies.

## Run it

```bash
npm install
npm run dev
```

This starts Vite and opens the site in your browser. Edits to files in `public/` and `src/` reload automatically.

- `npm run build` – production build into `dist/`
- `npm run preview` – serve that build locally

## Layout

- `index.html` – page shell
- `public/` – the site's scripts, styles and assets (served as-is)
  - `minimal-design.js` / `minimal-design.css` – the Minimal page (hero, cards, footer)
  - `app.js` – design switcher and scroll behaviour
  - `assets/syne-arm.glb` – the 3D robot arm (converted from the Meshy FBX)
- `src/minimal-arm.js` – Three.js viewer for the spinning arm in the hero

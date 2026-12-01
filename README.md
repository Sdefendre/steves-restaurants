# Steve's Restaurants

A mobile-first restaurant guide Progressive Web App (PWA) built with plain HTML and CSS, hosted on GitHub Pages.

**Live:** [sdefendre.github.io/steves-restaurants](https://sdefendre.github.io/steves-restaurants/)

## Features

- **Curated lists** — organized into **Want to Go** and **Been** sections with live place counts.
- **Expandable restaurant cards** — native `<details>`/`<summary>` cards showing cuisine, address, Google Maps links, tap-to-call phone numbers, Instagram handles, websites, personal ratings, and review notes.
- **Fast visual previews** — lightweight inline AVIF hero previews paired with local photo assets.
- **Mobile & foldable layout** — responsive design optimized for phones and foldable displays.
- **Installable PWA** — includes `manifest.webmanifest` and app icons for home screen installation.

## Stack

- Pure static HTML and CSS (no framework, no JavaScript runtime, no build step)
- Web App Manifest (`manifest.webmanifest`)
- Static photo assets in `photos/`
- GitHub Pages hosting (`.nojekyll`)

## Running Locally

Open `index.html` directly in a browser, or serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deployment

Deployed automatically via GitHub Pages from the `main` branch.

## Structure

```text
steves-restaurants/
  index.html            # Complete static page markup, styles, and restaurant cards
  manifest.webmanifest  # PWA manifest
  photos/               # Restaurant photography
  icon-192.png          # PWA icon (192x192)
  icon-512.png          # PWA icon (512x512)
  .nojekyll             # Disables Jekyll processing on GitHub Pages
```

## License

[MIT](LICENSE)

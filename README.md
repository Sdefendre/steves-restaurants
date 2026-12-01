# Steve's Restaurants

A mobile-first restaurant guide built as a static site. Plain HTML and CSS, hosted on GitHub Pages.

**Live:** [sdefendre.github.io/steves-restaurants](https://sdefendre.github.io/steves-restaurants/)

## What it does

- **Two lists.** Places are split into Want to Go and Been There, each with a place count in the heading.
- **Expandable cards.** Each place is a native `<details>` card that opens to show cuisine, address, a Google Maps link, Instagram handle, website, rating, and any review notes. Phone numbers are `tel:` links where one is listed.
- **Inline preview art.** Every card carries a small inline AVIF image, with a remote image fallback on some cards.
- **Responsive grid.** Two columns on wider screens, one column on phones.
- **Installable.** A web app manifest and icons let the page install to a home screen.

## Stack

- Plain HTML and CSS. No framework, no JavaScript files, no build step.
- Web app manifest (`manifest.webmanifest`) and app icons.
- GitHub Pages with `.nojekyll`.

## Run locally

Serve the repo root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening `index.html` straight from disk also works.

## Deployment

GitHub Pages serves the `main` branch. Push to `main` and the site updates.

## Structure

```text
steves-restaurants/
  index.html            page markup, styles, and every restaurant card
  manifest.webmanifest  web app manifest
  photos/               photo files kept with the repo; the page itself uses inline AVIF previews
  icon-192.png          app icon, 192x192
  icon-512.png          app icon, 512x512
  .nojekyll             disables Jekyll processing on GitHub Pages
```

## Contributing

Issues and pull requests are welcome. If you add a place, copy an existing card so the markup stays consistent.

## License

[MIT](LICENSE) © Steve Defendre

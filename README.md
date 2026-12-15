# Steve's Restaurants

A mobile-first restaurant guide built as a static site. Plain HTML and CSS, hosted on GitHub Pages.

**Live:** [sdefendre.github.io/steves-restaurants](https://sdefendre.github.io/steves-restaurants/)

## What it does

- **Two lists.** Places are split into Want to Go and Been There, each with a place count in the heading.
- **Expandable cards.** Each place is a native `<details>` card that opens to show cuisine, address, a Google Maps link, Instagram handle, website, rating, and any review notes. Phone numbers are `tel:` links where one is listed.
- **Open or closed at a glance.** Each card shows a green Open, red Closed, or gray Hours unknown badge with the next closing or opening time. The expanded card lists the week's hours with today in bold. Status is computed in the browser from the restaurant's own time zone, on load and whenever the tab becomes visible again.
- **Inline preview art.** Every card carries a small inline AVIF image, with a remote image fallback on some cards.
- **Responsive grid.** Two columns on wider screens, one column on phones.
- **Installable.** A web app manifest and icons let the page install to a home screen.

## Stack

- Plain HTML and CSS, plus one small script (`hours.js`) for open/closed status. No framework, no dependencies, no build step.
- Web app manifest (`manifest.webmanifest`) and app icons.
- GitHub Pages with `.nojekyll`.

## Run locally

Serve the repo root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening `index.html` straight from disk also works.

Run the [hours tests](hours.test.js) after changing the hours parser or card data. The suite uses Node.js 18 or newer and has no package install step.

```bash
node --test
```

## Hours data

Hours live on each card as a `data-hours` JSON attribute:

```html
<details class="card" data-hours='{"tz":"America/New_York","d":{"0":[["11:00","21:00"]],"1":[],"2":[["11:00","14:00"],["17:00","22:00"]],"3":[["17:00","02:00"]],"4":[],"5":[],"6":[]}}'>
```

- `tz` is the restaurant's IANA time zone.
- `d` keys run `0` (Sunday) to `6` (Saturday). Each day is a list of `[open, close]` local 24h times.
- `[]` means closed that day. A close at or before the open runs past midnight (`["17:00","02:00"]`; `["00:00","00:00"]` is 24 hours).
- Optional `note` is a short line shown under the weekly hours (for example, a later bar close). It does not affect the badge.
- All seven days are required. A card without `data-hours`, or with invalid data, shows Hours unknown.

## Deployment

GitHub Pages serves the `main` branch. Push to `main` and the site updates.

## Structure

```text
steves-restaurants/
  index.html            page markup, styles, and every restaurant card
  hours.js              open/closed and weekly-hours logic (browser and Node)
  hours.test.js         tests for hours.js, run with `node --test`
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

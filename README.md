# The Watchlist

A personal TV watchlist app. Same dark-gold editorial look as the HTML file it was built from, but it now saves your list, installs on your phone and works offline.

## What's in this folder

```
index.html              the whole app (HTML + CSS + JS in one file, no build step)
manifest.webmanifest    app name, icons, standalone display
sw.js                   service worker: offline cache for the app and its fonts
icons/                  app icons: 192, 512, maskable 192 and 512, apple-touch-icon (180),
                        favicon (64), plus icon.svg and icon-maskable.svg sources
README.md               this file
```

## Run it

**On your phone or computer, straight from the file.** Open `index.html` in any browser. Everything works except installing it as an app, which browsers only allow over `https`.

**From a local server** (needed to test the installable version):

```bash
cd the-watchlist
python3 -m http.server 8080
```

Then open `http://localhost:8080` (or `http://<your-computer-ip>:8080` from your phone on the same Wi-Fi).

## Deploy on Netlify

No build step, no dependencies. Pick either route.

**Drag and drop (fastest)**

1. Go to https://app.netlify.com/drop
2. Drag the whole `the-watchlist` folder onto the page.
3. Netlify gives you a URL like `https://your-name-123.netlify.app`. That's it, it's live over HTTPS.

**Netlify CLI**

```bash
npm install -g netlify-cli
cd the-watchlist
netlify deploy --prod --dir .
```

**From a Git repo**

Push this folder to GitHub, then in Netlify choose "Add new site" → "Import an existing project". Leave the build command empty and set the publish directory to `/` (the folder root). Nothing to compile.

**Custom domain:** in Netlify, Site configuration → Domain management → Add a domain.

## Install it on your phone

- **iPhone (Safari):** open the Netlify URL → Share → Add to Home Screen.
- **Android (Chrome):** open the URL → menu (⋮) → Install app (or "Add to Home screen").

It then opens full screen, with no browser bars, and keeps working with no signal.

## Your data

The list lives in the browser's local storage on the device and origin you use it on. It survives closing the app, restarting the phone and going offline. It does not sync between devices.

Two things follow from that:

- **Export** writes a JSON file with every show, the comfort pick and your design settings. **Import** reads one back and replaces the current list.
- A list opened from a file (`file://`) and a list opened from your Netlify URL are two separate stores. Moving between them is what Export/Import is for. Export before you switch.

Clearing site data in the browser deletes the list, so export now and then if you care about it.

## Using it

- **Tabs:** Tonight, Watched, Watching, To Watch, On Hold, Dropped, Someday Shelf, Map, Dark Map. The number next to a tab is how many shows are in it.
- **Tonight** shows your in-progress shows (up to three slots), the comfort-show fallback, and the queue filtered by streaming service.
- **To Watch** batches the queue by platform.
- **Watched** shows the stats strip, genre chips (with a Teen sub-chip), and a sort by rating, A to Z or recently added.
- **Add / edit / delete:** the `+ Add show` button, or tap any card. Fields: title, list, platforms, genre, rating out of ten, total episodes, one-line note, actors, comfort-show flag.
- **Actors** are comma separated. Every actor you add becomes a hub on the map, and two shows sharing one are linked automatically.
- **Map / Dark Map:** drag a node to move it, tap a show to open it, tap empty space to expand. The chips toggle genre, platform and actor hubs.
- **Search** filters by title, note, genre, platform and actor.
- **◐** switches light and dark. By default it follows your phone's setting; tapping it picks one and remembers the choice.
- **Edit** opens the design panel (fonts, colours, corners, spacing, tint, glow, per-genre colours) if you want to change the look.

## Notes

- The list ships with the same 95 shows the original file had. Four of them (House of the Dragon, Outer Banks, The Walking Dead, Elite) were missing a field in the original file's data, so they showed up in Watched with a stray "hold"/"dropped" actor name. They now sit in On Hold and Dropped, which is what those rows meant. That moves the Watched count from 87 to 83.
- No accounts, no tracking, no network calls except Google Fonts. If the fonts can't load (offline, or a blocked request) the app falls back to Georgia and the system UI font, so the layout stays the same.
- The service worker caches the app on first visit over HTTPS, so it opens offline after that.

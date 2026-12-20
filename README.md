# The Watchlist

A personal TV watchlist app. Dark-gold editorial look, one HTML file, no build step. Your list, your favourites and your posters live in the browser's storage on your device, and the app installs on your phone and works offline.

## What's in this folder

```
index.html              the whole app (HTML + CSS + JS in one file, no build step)
manifest.webmanifest    app name, icons, standalone display
sw.js                   service worker: offline cache for the app and its fonts
icons/                  app icons (192, 512, maskable, apple-touch-icon, favicon, SVG sources)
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

## Install it on your phone

- **iPhone (Safari):** open the site → Share → Add to Home Screen.
- **Android (Chrome):** open the site → menu (⋮) → Install app (or "Add to Home screen").

It then opens full screen, with no browser bars, and keeps working with no signal.

## Using it

- **Pages:** Tonight, ♥ Favorites, Watched, Watching, To Watch, On Hold, Dropped, Someday Shelf. The number next to a page is how many shows are on it.
- **Swipe:** drag sideways on the list and the page follows your finger; let go past about a quarter of the screen, or flick, and it snaps to the next or previous page. Otherwise it springs back. Scrolling, tapping a card, the tab strip, the genre chips and the search box all keep working normally. On a computer the left and right arrow keys do the same thing.
- **♥ Favorites:** a wall of posters for the shows you love. Open any show and give it hearts (1 to 5) to move it up the wall. **Make a photo** renders the whole wall as one image you can save and share.
- **Posters:** 22 shows ship with a poster. Any show without one shows its genre colour instead. Every show opens on its picture page; the link under the picture ("Add a picture" / "Change or remove picture") opens the phone's photo picker in one tap, and the picture is saved the moment it is picked. It is stored on your device only.
- **Tonight** shows your in-progress shows (up to three slots), the comfort-show fallback, and the queue filtered by streaming service.
- **To Watch** batches the queue by platform. **Watched** shows the stats strip, genre chips (with a Teen sub-chip), and a sort by rating, A to Z, recently added or longest.
- **Add / edit / delete:** the `+ Add show` button, or tap any card. Fields: title, list, platforms, genre, rating out of ten, total episodes, one-line note, actors, comfort-show flag, hearts.
- **Search** filters by title, note, genre, platform and actor.
- **◐** switches light and dark. By default it follows your phone's setting; tapping it picks one and remembers the choice.
- **Edit** opens the design panel (fonts, colours, corners, spacing, tint, glow, per-genre colours) if you want to change the look.

## Your data

The list lives in the browser's local storage on the device and origin you use it on. It survives closing the app, restarting the phone and going offline. It does not sync between devices, and nothing is sent anywhere.

- **Export** writes a JSON file with every show, the comfort pick, your favourites and your design settings. **Import** reads one back and replaces the current list. Export files from older versions, including ones with a map section, still import.
- A list opened from a file (`file://`) and a list opened from your URL are two separate stores. Moving between them is what Export/Import is for. Export before you switch.
- Clearing site data in the browser deletes the list, so export now and then if you care about it.

## Notes

- The list ships with the same 95 shows the original file had.
- No accounts, no tracking, no network calls except Google Fonts. If the fonts can't load (offline, or a blocked request) the app falls back to Georgia and the system UI font, so the layout stays the same.
- The service worker caches the app on first visit over HTTPS, so it opens offline after that. When a new version is pushed the cache version changes and the next load picks it up.

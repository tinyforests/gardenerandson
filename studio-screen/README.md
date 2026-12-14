# Studio window display

Open `/studio-screen/` on the studio iMac, move the browser to the Samsung display, and click Fullscreen (or press F). The 1920 × 1080 layout scales to the screen. Arrow keys move slides; Space pauses. Controls disappear after four seconds without input. Reduced-motion settings disable fades.

## Current rotation

The base playlist mixes opening, place, garden projects, after the build, studio and beginning a garden. Eight base slides last 24 seconds each; the Heirloom photograph brings the continuously repeating rotation to nine slides over three minutes and 30 seconds. The wall posters are paused and preserved in `wall-posters.json`, which the player does not load.

Image-based slides use a portrait panel beside the text on a green background. `imageSide` selects `left` or `right`; the current image slides alternate sides. Panels sit 60 pixels inside the frame and clip their crops. The studio portrait keeps both founders centred within its panel, so its enlarged image cannot spill into the slide margins. Project facts and status labels, including “In design”, are retained. Review crops and footpath readability on the physical screen.

The player does not load journal headlines, features or images. It also removes journal entries from older saved playlists before restoring them, including when offline. QR scripts and QR rendering are no longer loaded; website actions remain readable, keyboard-accessible text links. Historic journal files remain in the repository but are independent of the display.

## Live data slides

`{"type":"live","page":"…","duration":N}` shows a live, data-driven page in a frame; the page paces itself to the slide length. Pages come from a fixed list in `player.js` (`LIVE_PAGES`), never from a URL in the playlist:

- `lookups` — Find My EVC lookups played onto a map one at a time (ecologicalregistry.org/studio/lookups). Addresses are never shown; points are rounded to about 1 km.
- `registry` — registered gardens appear one by one with score and rating, from the live ledger (ecologicalregistry.org/studio/registry). Provisional records are marked and left out of the average.
- `boroondara` — the City of Boroondara on the Registry: boundary, each registered garden with its score, median score, species recorded and EVC lookups from Boroondara addresses (counts only, no lookup points). Test-named records are left out (ecologicalregistry.org/studio/boroondara).
- `flowering` — indigenous plants in flower this month, from the plant library, with photo credits (ecologicalregistry.org/studio/flowering).
- `signals` — recent public notes from registered gardens (ecologicalregistry.org/studio/signals).
- `plantsofplace` — the Plants of Place homepage (plantsofplace.com) with its grassland film, shown as the live site so it always matches what's published. Placed after `flowering`, 30 seconds.
- `weather` — Hawthorn weather, the week's rain, topsoil moisture and a planting note (`live/weather.html`, Open-Meteo).

Registry pages are served from ecologicalregistry.org so they read the ledger, and the referrer-restricted lookup sheet, from their own origin. Live slides are skipped while the iMac is offline.

## Lookup chime

`chime.js` plays a soft two-note bell and shows a short note ("Someone in Boroondara just looked up their EVC.") each time a new Find My EVC lookup lands, over whatever slide is showing. A hidden frame on `ecologicalregistry.org/studio/ping` watches the lookup log every 30 seconds and sends only the council and vegetation class, never an address. Loading the screen never replays old lookups.

- Browsers keep sound off until someone presses a key or clicks on the screen once after it loads.
- **M** or the **Sound** button turns the bell on or off (remembered on this screen).
- Quiet hours 9pm–7am Melbourne time: the note still shows, the bell stays silent.
- **Plant-list unlocks** on Find My Ecological Garden get their own brighter four-note rise and the note "Someone just unlocked their plant list." The watcher reads the gate's read-only `?feed=unlocks` (time and vegetation class only) every minute.

## Film slides

`{"type":"video","video":"media/<file>.mp4","duration":N,"alt":"…"}` plays a film edge to edge from the top, silent unless `"sound": true`. Set `duration` to the film's length in seconds (8–120). Keep films 1080p H.264 with the index at the front (`ffmpeg -c copy -movflags +faststart`) and under ~50 MB. The service worker keeps one full copy of each film in its own cache (`gardener-studio-media-v1`), downloaded in the background the first time it plays, and serves it from there, so films keep playing if the connection drops.

Current films, both marked `"edition": "film"` so they only play in the film edition:

- Anthropic, *What We Make of This Moment* (72 s), after the studio slide.
- Gardener & Son, *A garden by itself* (84 s), before the closing slide.

## Two editions

- **gardenerandson.com/studio-screen/**: the standard rotation.
- **gardenerandson.com/studio-screen/?film**: the same rotation, plus any slide marked `"edition": "film"`.

Both read the same `playlist.json`, so every other change shows up in both. Each edition keeps its own saved copy of the rotation, so switching between them on the iMac is safe.

## Publishing content

Edit `playlist.json` and `photos.json` on a branch and review before merging. Increment `version` for each change. The display checks these two sources every five minutes and applies a complete, image-tested update at the end of the rotation. Each slide has a `type` (brand, statement, image, website) and `duration` in seconds (8–120). Keep titles under 110 characters, labels under 90 characters and provide meaningful `alt` for images. Image paths must be same-origin JPEG, PNG or WebP. Use `dark: true` for dark screens.

Website slides are an editorial snapshot of root `index.html`. Keep their text, facts and status labels in step with the website when editing. Each slide has a `section` and a `layout`: `hero`, `place`, `garden`, `care`, `studio`, `begin` or `poster`. `body` is limited to 240 characters, `facts` to six label/value pairs, and `emphasis` must occur in the title. Newlines create deliberate line breaks; emphasis renders as `<em>`, which inherits the heading face and colour.

Poster slides also specify `phase` (`discover`, `plant` or `measure`), `bodyEmphasis` (a phrase present in the body) and a footer `caption`.

The opening and place slides have no prompts or links. Their primary headlines use Abril Fatface in one colour, with no italic or coloured emphasis; section headings use Literata. Most other website slides have one `links` entry. The care slide contains only its headline and introductory text, with no cards or links. Destinations are restricted to the studio website, Find My EVC, Find My Ecological Garden and the Ecological Registry. The seasonal reading uses the homepage's southern-hemisphere month rules. `website-slides.js` and `website-slides.css` define these layouts.

`photos.json` selects additional studio photographs. Add local photographs, include an image entry and increment its version. Publish `"slides": []` with a new version to remove all selected photographs. Invalid entries or unavailable images retain the last working rotation.

This playlist is the selection point: working files do not automatically become public display content. Review client imagery before publication.

## Offline behaviour

Serve from HTTPS or localhost. After a successful initial installation, the service worker caches the player, layouts, fonts and images. Successful subsequent requests are also cached. A validated rotation is saved locally. Playback and refresh start independently of cache installation; offline reload requires a successful cache and retained browser data. Test this on the studio iMac before unattended use.

Include newly selected images in the service worker's `core` list and increment `CACHE` for first-install offline caching.

## Local preview and checks

From the repository root, run `python3 -m http.server 8080`, then open `http://localhost:8080/studio-screen/`. Run `node studio-screen/tests/player.cjs` for rotation, journal-removal, cache-restoration and validation checks. The site needs no build step or framework.

## iMac setup

Use an extended display and move the browser onto the Samsung. Configure the iMac to stay awake during display hours and open the page after login. Fullscreen is not a substitute for macOS power settings. The page does not change those settings.

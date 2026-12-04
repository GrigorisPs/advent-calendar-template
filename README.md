# Advent gift calendar (template)

A private, mobile-first gift page for December: one door opens per day from 1 to 24 December (photo memory, reason, coupon, quiz or song), and a letter opens on the 25th. A splash screen starts the background song when the recipient taps it. Static site, no build step, no dependencies.

Everything in `public/content.js` and `public/photos/` is **sample content**: names and the song are "Insert …" placeholders, texts are examples and photos are placeholders. The rest is the real code.

For the full picture (features, hosting, access control, gotchas and what it takes to white-label it), read [docs/white-label-handoff.md](docs/white-label-handoff.md).

## Run it

```bash
cd public && python3 -m http.server 8000
```

- `http://localhost:8000/`: the real behaviour, where only doors up to today's date in December open.
- `http://localhost:8000/#preview`: every door unlocked, for checking content and styling.
- Reset opened doors: in the DevTools console run `localStorage.clear()` and reload.

Opening `index.html` straight from disk works too, except YouTube embeds, which need an http origin.

## Files

| File | What it holds |
|---|---|
| `public/content.js` | Names, dates, songs and the 25 cards. The only file that changes per recipient |
| `public/photos/` | Card photos. Samples are SVG placeholders; real ones are JPG, about 1400 px on the long edge |
| `public/app.js` | All behaviour, vanilla JS |
| `public/style.css` | All styling. Colours and fonts are tokens in `:root` |
| `public/index.html` | Page structure and the fixed UI text |
| `wrangler.jsonc` | Cloudflare Workers static-assets config: serves `./public` only |

## Rules for contributions

- **Code changes** go in `app.js`, `style.css` and `index.html`. Keep them generic: no names, dates or texts of a real person.
- **Sample content** in `content.js` and `photos/` must stay fictional. Never commit real photos here.
- **UI text is in Greek** and hard-coded in `app.js` and `index.html`. Moving it to a translation dictionary is a welcome change; see section 7 of the handoff doc.
- **Before a pull request,** check the page in `#preview` on a phone-sized window (390 px wide) and on desktop. Then check one card of each type: photo, reason, coupon, quiz, song, and the letter on day 25.

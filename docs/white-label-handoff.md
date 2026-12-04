# Advent gift calendar: white-label handoff

**What it is.** A private, mobile-first web page that one person gives another in December. One "door" unlocks per day from 1 to 24 December, each revealing a small gift: a photo memory, a reason "why I love you", a coupon, a quiz or a song. On 25 December a letter opens. The recipient signs in with a one-time code sent to their email.

**Where it stands.** One copy was built and shipped in December 2026 for a single couple, in Greek, and is live. It is a static site with no build step and no backend, hosted at zero cost on Cloudflare Workers behind Cloudflare Access. This document covers everything needed to rebuild it as a product that anyone can configure for their own recipient: how it behaves, the content model, hosting and access control, the problems hit along the way, and what has to change to white-label it.

The original code is in a private repository that contains personal photos and texts, so it is not shared as-is. A sanitised template (same code, placeholder content) can be produced on request.

---

## 1. What the recipient experiences

1. **Splash screen.** It shows "A gift for {name}", a gift icon and an "Open it" button. The tap starts the background song, because browsers only allow sound after a user gesture, and reveals the site.
2. **Hero.** The recipient's name in a gold script font, falling snow (canvas) and three counters that count up:
   - days together, counted from the anniversary date,
   - days left until Christmas,
   - days until the next anniversary, with an ordinal ("3rd").

   A one-line note sits under the counters.
3. **Tree.** An SVG Christmas tree with twinkling lights. Every opened door hangs an ornament in a fixed slot (empty slots show as faint dashed circles). The star lights up when door 25 is opened. A counter reads "n / 24 ornaments".
4. **Calendar grid.** 24 doors in a shuffled, fixed order, plus a full-width 25th door. Four colour variants. Each door has one of these states:
   - **locked:** dimmed, with a lock icon. A tap shakes the door and shows a toast such as "Opens on 12 December" or "Opens tomorrow".
   - **ready:** gold outline, and the door swings slightly on hover.
   - **today:** pulsing glow and a "Today" badge.
   - **open:** the door has swung open in 3D, revealing the card-type emoji and a photo thumbnail if the card has one.
5. **Opening a door.** A small confetti burst, the ornament "pops" onto the tree, then a modal opens with the day's card.
6. **Card types:**

   | type | content |
   |---|---|
   | `photo` | Title, a polaroid-style photo and a short caption |
   | `reason` | Heart, title and a quoted sentence; photo optional |
   | `coupon` | A ticket with notches and a dashed border. Title, text and a fixed footer ("Valid forever · redeem with a kiss"); photo optional |
   | `quiz` | Question and three options. Wrong picks are struck through and disabled; the right one triggers confetti and a reveal text |
   | `song` | Text and a YouTube or Spotify embed. A card can set its own song; otherwise it uses the site's main song |
   | `letter` | Day 25 only. A floating envelope that opens with an animation into a ruled-paper letter with a script signature |

7. **Music.**
   - A floating ♪ button opens a small player panel. The main song loops in the background and the button spins while it plays.
   - When a card has its own player, the background song pauses. It resumes when the card closes.
8. **Preview mode.** Adding `#preview` to the URL unlocks every door so the giver can proofread. It uses a separate storage key, so it does not affect the real progress.
9. **Accessibility.** With `prefers-reduced-motion`, there is no snow and animations are cut to near zero. Doors are buttons with labels and the modal is a native `<dialog>`.

## 2. Tech and file layout

```
repo/
├─ wrangler.jsonc        # Cloudflare Workers static-assets config (serves ./public only)
├─ .gitignore
└─ public/
   ├─ index.html         # ~70 lines: structure and the fixed UI text
   ├─ style.css          # ~890 lines: all styling; design tokens in :root
   ├─ app.js             # ~580 lines: vanilla JS in an IIFE, no dependencies
   ├─ content.js         # everything personal: names, dates, songs, the 25 cards
   ├─ robots.txt         # Disallow: /  (plus <meta name="robots" content="noindex">)
   └─ photos/dayNN.jpg
```

- There is no framework, bundler or build step. Opening `index.html` works for everything except YouTube embeds, which need an http origin (see section 6).
- External resources:
  - Google Fonts: EB Garamond for text, Great Vibes for the script name, Manrope for the UI.
  - Embeds from `youtube-nocookie.com` and `open.spotify.com`.
- `app.js` modules, in order: DOM helpers, date logic, opened-doors state (localStorage), effects (toast, confetti, snow), hero stats, tree, grid, music, splash, card builders, modal, init.

## 3. Content model (`content.js`)

All personal content lives in one object. The other files contain no personal data, although they do contain the fixed UI text (see section 7).

```js
window.SITE = {
  name: 'Alex',                    // recipient, shown on splash, hero, title and footer
  from: 'Sam',                     // giver, used to sign the letter and in the footer
  year: 2026,                      // doors unlock in December of this year
  together: '2023-09-01',          // anniversary (YYYY-MM-DD), drives the counters
  heroNote: 'Together since 1 September 2023',

  song: {                          // background song; YouTube preferred (see section 6)
    title: 'Song title', artist: 'Artist',
    youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX',
    spotify: '',
  },

  days: {
    1:  { type: 'photo',  title: 'Where it started', photo: 'photos/day01.jpg', text: 'Caption…' },
    2:  { type: 'reason', title: 'Reason #1', text: 'Your laugh.' },
    4:  { type: 'coupon', title: 'Movie night', text: 'You pick, I bring snacks.' },
    6:  { type: 'quiz',   title: 'Quiz!', question: 'When is our anniversary?',
          options: ['1 August', '1 September', '1 October'], answer: 1, reveal: '1 September!' },
    12: { type: 'song',   title: 'Our song', text: 'Press play.',
          song: { title: 'Other song', artist: 'Other artist', youtube: '…' } }, // per-card override
    // … one entry per day, 1–24 …
    25: { type: 'letter', title: 'Merry Christmas', text: `Multi-paragraph letter.\n\nBlank line = new paragraph.` },
  },
};
```

**Rules:**
- **Text:** a blank line inside `text` starts a new paragraph. All text is set with `textContent`, never parsed as HTML.
- **Photos:** any day can carry an optional `photo`. If the file is missing, the card shows a "missing photo" placeholder instead of breaking.
- **Unlocking:** door N unlocks at local midnight on N December `year`, using the visitor's device clock and timezone. This is not tamper-proof, by design in the original (see section 8).
- **Opened doors:** they are saved in `localStorage` under the key `advent-opened-{year}`, separately on each device.
- **Counters:** they are computed on every load and also when the tab becomes visible again, so a new door unlocks after midnight without a reload.

**What the original contained:**
- 10 photo memories,
- 6 reasons,
- 4 coupons: movie night, breakfast in bed, a surprise date where she picks the day, and a piggyback ride,
- 3 quizzes: anniversary date, "our song", and number of days together,
- 1 song card and 1 letter.

Coupons are real promises the giver has to keep, which is worth saying in the product's onboarding.

## 4. Hosting and access control (what actually worked)

**Repository.** It must be **private**, because it contains intimate photos. GitHub Pages was rejected: on the free plan it needs a public repo, and Pages sites are public in any case.

**Cloudflare Workers, static assets, Git integration:**
- The Cloudflare dashboard's "Create application" now creates a *Worker*, not a Pages project. That is fine for a static site.
- `wrangler.jsonc`:
  ```jsonc
  { "name": "christmas-site", "compatibility_date": "2026-11-01", "assets": { "directory": "./public" } }
  ```
  The `name` must match the Worker's name in the dashboard.
- Settings in the dashboard: build command empty, deploy command `npx wrangler deploy`, production branch `main`.
- Every push to `main` redeploys in about one minute.
- Check locally with `npx wrangler deploy --dry-run`. It prints how many asset files it would upload.

**Cloudflare Access, so that only the recipient and the giver can open it:**
1. Enable Zero Trust on the **Free** plan.
2. Add the **One-time PIN** login method: Zero Trust → Integrations → Identity providers → Add → One-time PIN.
   - Without it, the login page only offers "Sign in with Cloudflare", which the recipient cannot use.
3. Create a reusable policy: Zero Trust → Access controls → Policies.
   - Action Allow, Include → Emails (recipient and giver), session duration 1 month.
4. On the Worker, open the Access tab → Protect this Worker:
   - Set Scope to **All traffic**. The default, "Previews only", leaves the production URL public.
   - Attach the policy.
   - The pre-configured "Email domain" policy would admit every Gmail user if the domain is gmail.com, so do not use it.
5. Verify from a signed-out client:
   - `/`, a photo URL and `content.js` must each return **302** to `{team}.cloudflareaccess.com`, never 200.
   - Then sign in with a real address to confirm the PIN email arrives. Tell the recipient to check Spam or Promotions.

## 5. Photo pipeline

- **Input.** The original inputs were phone *screenshots* of photos: 1170×2532 frames with black letterbox bars, and sometimes iOS banners (for example "AirPods connected") inside the bars.
- **Steps:**
  1. Find the content box: the largest continuous run of rows in which more than 2% of pixels are not near-black, then the same for columns.
  2. Crop to that box.
  3. Resize so the long edge is 1400 px.
  4. Save as JPEG at quality 80, about 220–620 KB per photo and about 4 MB for 12 photos.
  5. Strip metadata and check that no GPS or EXIF remains.
- **Tools used.** The original used macOS `sips` plus a small pure-Python BMP scan, because no image library was installed.
- **For the product.** Do this in the browser with canvas (re-encoding through canvas drops EXIF) or on the server. Let the giver adjust the crop.

## 6. Lessons and gotchas

**Audio and embeds**
- **Autoplay.** No browser plays sound on page load. The splash button gives the needed gesture. In the tap handler the YouTube iframe is created with `autoplay=1`.
- **iOS Safari** still blocks YouTube iframe playback after the gesture. The fallback keeps the player panel open with "If you can't hear it, press ▶". For reliable audio on iPhone, use a self-hosted audio file in `<audio>` played from the tap, but that raises music licensing.
- **YouTube `postMessage` control, without the IFrame API script:**
  - Embed with `enablejsapi=1&origin=…`.
  - On iframe load, post `{"event":"listening"}`. After that, playback state arrives as `infoDelivery.playerState` or `onStateChange`, where 1 means playing.
  - Control playback with `{"event":"command","func":"pauseVideo"|"playVideo","args":[]}`.
  - Filter incoming messages by `event.source`, because each card iframe talks too.
- **Looping one video** requires `loop=1&playlist={id}`.
- **Embedding permission.** Some music videos forbid embedding. Check a link before accepting it with oEmbed (`https://www.youtube.com/oembed?url=…`): 200 means embeddable, 401 means it is not. Fan or lyric uploads can disappear later.
- **Local testing.** YouTube embeds fail when the page is opened from `file://`, because there is no referrer. Test through a local http server.
- **Keeping music alive.** Hiding the player panel with the `hidden` attribute keeps the iframe, so the music keeps playing.

**Layout and styling**
- `background-attachment: fixed` is unreliable on iOS and in full-page screenshots. Use a `position: fixed` pseudo-element instead.
- **3D doors.** The door front needs a z-index above the inside, otherwise a positioned emoji behind it bleeds through.
- **Ruled-paper letter.** Padding and paragraph margins must be multiples of the line-height for text to sit on the lines.
- **Tree ornament animation** needs `transform-box: fill-box` on SVG groups.

**Deployment**
- Serving the repo root and excluding files with `.assetsignore` gave a confusing asset count. A dedicated `public/` folder is simpler and keeps `.git` out of the site for certain.

**Content**
- **Captions.** The first-pass captions sounded "AI-written" and the giver rejected them. Plain, short, slightly funny lines in the giver's own voice worked much better The product should offer short, plain templates and push the giver to write their own words, especially the letter.
- **Progress per device.** Progress is stored separately on each device, so opening doors on a phone and then on a laptop shows different progress. Tell the recipient to use one device, or store progress on a server.

## 7. White-labelling: what has to change

| Area | In the original | Needed for a product |
|---|---|---|
| **UI text** | About 35 Greek strings hard-coded in `app.js` (counter labels, toasts, coupon labels, quiz hint, letter signature, month names) and about 12 in `index.html` (splash, headings, buttons) | One i18n dictionary. Month names from `Intl.DateTimeFormat`, plurals and ordinals from `Intl.PluralRules` |
| **Grammatical gender** | Greek text assumes a female recipient and a romantic relationship | Per-language variants for recipient gender and relationship (partner, friend, child, parent) |
| **Occasion** | Fixed to 1–25 December, a Christmas tree and Christmas wording | Abstract "event": start date, number of doors, finale day, theme. The same engine fits a Valentine's countdown, a birthday week, an anniversary or a kids' advent calendar |
| **Counters** | Assume a couple and an anniversary | Optional and configurable |
| **Romantic fixed text** | Coupon footer "redeem with a kiss", letter sign-off | Configurable per theme or language |
| **Quiz answers** | One answer (days together on 20 Dec) was computed by hand | Compute dynamic answers from the data |
| **Theme** | Design tokens already in `:root` (colours, fonts, radius, shadow) | A theme picker built on those tokens |
| **Tenancy** | One repo, one deploy and one Access policy per recipient | See the options below |
| **Editing** | The giver edits `content.js` by hand and checks with `#preview` | An editor: upload, crop, reorder, live preview, and validation that every day is filled |
| **Delivery** | The giver sends the link by hand | Optional daily nudge ("Door 12 is open") by email or push |

**Tenancy options:**
- **A. Generator with per-tenant deploys.**
  - How it works: a form produces `content.js` and the photos, then deploys a Worker per customer with its own subdomain and its own Access app.
  - Pros: simplest path, strong isolation, no backend code.
  - Limit: Cloudflare Zero Trust Free allows **50 users per account**. Every giver and recipient counts, so this only suits small scale or a paid plan.
- **B. Multi-tenant app.**
  - How it works: one Worker, content in D1 or KV, photos in R2 behind signed URLs, and its own email magic-link or PIN login instead of Access.
  - When: needed at any real scale.
  - Benefits: lets the server hold back future days' content (see section 8) and store progress across devices.

**Privacy and legal for a product:**
- Intimate photos need private storage, deletion on request and GDPR compliance for EU users, which applied to the original as well.
- Do not host copyrighted audio unless it is licensed. Rely on YouTube or Spotify embeds and check embeddability.
- Keep `noindex` and `robots.txt`. They keep the site out of search engines, but they do not protect it; only authentication does.

## 8. Known limitations of the original

- **Client-side unlocking.** `content.js` ships every day's content, so a signed-in recipient could read future days in DevTools, and changing the device clock opens doors early. That was acceptable for a gift; a product should serve each day's card from the server only after it unlocks.
- **No backend.** No analytics, no notifications, no cross-device progress.
- **No automated tests.** Checks were manual, with Playwright screenshots of the splash, the grid, each card type and the music pause and resume.
- **iPhone audio** needs one extra tap (see section 6).

## 9. Run it locally

```bash
cd public && python3 -m http.server 8000
# open http://localhost:8000/#preview   (all doors unlocked)
# reset progress: in DevTools console run  localStorage.clear()
```

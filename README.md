# Advent gift calendar (template)

A private, mobile-first gift page for December: one door opens per day from 1 to 24 December (photo memory, reason, coupon, quiz or song), and a letter opens on the 25th. A splash screen starts the background song when the recipient taps it. Static site, no build step, no dependencies.

Everything in `public/content.js` and `public/photos/` is **sample content**: names and the song are "Insert …" placeholders, texts are examples and photos are placeholders. The rest is the real code.

For the full picture (features, hosting, access control, gotchas and what it takes to white-label it), read [docs/white-label-handoff.md](docs/white-label-handoff.md).

Free to use, change, share and sell under the [MIT License](LICENSE).

## Make your own gift

1. **Copy the repo as a private repository.**
   - Click **Use this template** → **Create a new repository** and choose **Private**.
   - Your copy will hold personal photos, so it must not be public. A *fork* of a public repo is always public, so do not fork it for your own gift.
2. **Fill in `public/content.js`.**
   - Replace every `Insert …` placeholder.
   - Set `year` and `together` (your anniversary, `YYYY-MM-DD`).
   - Rewrite the 25 cards. Short, plain sentences in your own words work best, and the letter on day 25 matters most.
   - Song: paste a YouTube link, check that it plays inside the page (some music videos block embedding), and fix the quiz answer on day 20 if you changed `together`.
3. **Add your photos.**
   - Put them in `public/photos/` and point each card's `photo` at its file, for example `photos/day01.jpg`.
   - Resize them to about 1400 px on the long edge and remove location data. Most phones' "export" or "share" options can drop location, or you can screenshot the photo and crop it.
4. **Check everything** locally with `#preview` (see below), on a phone-sized window too.
5. **Deploy it for free and lock it to the recipient's email** (see "Deploy" below), then send the link.

## Run it

```bash
cd public && python3 -m http.server 8000
```

- `http://localhost:8000/`: the real behaviour, where only doors up to today's date in December open.
- `http://localhost:8000/#preview`: every door unlocked, for checking content and styling.
- Reset opened doors: in the DevTools console run `localStorage.clear()` and reload.

Opening `index.html` straight from disk works too, except YouTube embeds, which need an http origin.

## Deploy (free, private)

The page is static, so any static host works. To keep the photos private, use Cloudflare Workers together with Cloudflare Access:

1. **Name the Worker.** In `wrangler.jsonc`, set `"name"` to the Worker name you will use, for example `my-advent-gift`.
2. **Create the Worker.**
   - In the Cloudflare dashboard: Workers & Pages → Create → Import a repository → your private repo.
   - Build command: empty. Deploy command: `npx wrangler deploy`.
   - Every push to `main` then redeploys in about a minute.
3. **Allow sign-in by email.** In Zero Trust (Free plan), add the **One-time PIN** login method: Integrations → Identity providers → Add. Without it, the recipient cannot sign in.
4. **Create a policy.** Zero Trust → Access controls → Policies. Allow, Include → Emails: the recipient's email and yours. Session duration: 1 month.
5. **Lock the Worker.** On the Worker, open the Access tab → Protect → set Scope to **All traffic** (the default, "Previews only", leaves the site public) and attach the policy.
   - Do not use the pre-made "Email domain" policy with gmail.com or hotmail.com addresses: it would let in every user of that provider.
6. **Test the lock.** Open the site in a private window. You should see the Cloudflare sign-in page, not the site.

Section 4 of the [handoff doc](docs/white-label-handoff.md) has more detail and the problems you may hit.

## Files

| File | What it holds |
|---|---|
| `public/content.js` | Names, dates, songs and the 25 cards. The only file that changes per recipient |
| `public/photos/` | Card photos. Samples are SVG placeholders; real ones are JPG, about 1400 px on the long edge |
| `public/app.js` | All behaviour, vanilla JS |
| `public/style.css` | All styling. Colours and fonts are tokens in `:root` |
| `public/index.html` | Page structure and the fixed UI text |
| `wrangler.jsonc` | Cloudflare Workers static-assets config: serves `./public` only |

## Contributing

`main` is protected. Nobody pushes to it directly; every change goes through a pull request.

1. **Create a branch.**
   - Collaborators: create a branch in this repo, named after the change, e.g. `feature/english-translation` or `fix/ios-audio`.
   - Anyone else: fork the repo and branch in your fork.
2. **Push the branch and open a pull request** into `main`. Describe what changed and how you checked it.
3. **Review.** The maintainer reviews it, and once approved it is merged.

### Preview your branch online (optional)

To share a live link of your branch, for example in the pull request, deploy it to **your own free Cloudflare account**. The maintainer's account is not involved. The sample content is fictional, so these previews need no access lock.

You need [Node.js](https://nodejs.org) 22.12 or later.

```bash
# once: sign in to your own Cloudflare account (opens the browser)
npx wrangler login

# from the repo root, with your branch checked out:
npx wrangler deploy --name advent-<short-name>
#   e.g. --name advent-english    (letters, digits and dashes only)
```

- **Link.** Wrangler prints a link like `https://advent-english.<your-subdomain>.workers.dev`. Paste it into the pull request.
- **Updates.** Run the same command again after new commits to update that preview.
- **One Worker per change.** Use a different `--name` for each change, so previews don't overwrite each other.
- **Cleanup.** After the pull request is merged or closed, delete the preview with `npx wrangler delete advent-english`.
- **Real photos.** Never deploy a preview with real photos: it is public.

Rules:
- **Code changes** go in `app.js`, `style.css` and `index.html`. Keep them generic: no names, dates or texts of a real person.
- **Sample content** in `content.js` and `photos/` must stay fictional. **Never commit real photos here**: this repository is public.
- **UI text is in Greek** and hard-coded in `app.js` and `index.html`. Moving it to a translation dictionary is a welcome change; see section 7 of the handoff doc.
- **Before a pull request,** check the page in `#preview` on a phone-sized window (390 px wide) and on desktop. Then check one card of each type: photo, reason, coupon, quiz, song, and the letter on day 25.

## License

[MIT](LICENSE): use it, change it, share it or sell it, for any purpose. Keep the copyright notice in copies of the code.

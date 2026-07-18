# Onam Dress Code Poll

A one-page poll: vote for your favourite Onam group dress code colour
(Navy Blue, Peacock Blue, Cherry Red, Lavender, Emerald Green, Sunset Orange).
Results are shared — everyone who votes sees the same live totals, shown as
a pookalam-style radial chart.

## What's inside
- `index.html`, `style.css`, `script.js` — the static page (no build step)
- `images/` — the six reference photos
- `api/vote.js` — serverless function, records a vote
- `api/results.js` — serverless function, returns current totals
- Votes are stored in **Vercel KV** (a free Redis database) so the count is
  shared across everyone, not just your own browser.

## Deploy to Vercel

**1. Push this folder to a GitHub repo** (or use the Vercel CLI directly — see below).

**2. Import the project in Vercel**
- Go to https://vercel.com/new and import the repo.
- Framework preset: leave as **Other** — no build command needed.

**3. Add a Vercel KV database (required for shared results)**
- In your new project on vercel.com, go to **Storage → Create Database → KV**.
- Create it and choose **Connect to Project** for this project.
- Vercel automatically adds the `KV_REST_API_URL` / `KV_REST_API_TOKEN`
  environment variables — you don't need to set anything yourself.
- Redeploy once after connecting KV (Vercel usually prompts you to).

**4. That's it** — open your `*.vercel.app` URL and vote. Refresh from another
device/browser and you'll see the same shared totals.

### Deploying via CLI instead of GitHub
```bash
npm install -g vercel
cd onam-poll
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```
Then add the KV database from the Vercel dashboard as in step 3 and redeploy
(`vercel --prod` again) so the API routes pick up the new environment variables.

## Notes
- Each browser can vote once (tracked with `localStorage`); it's a fun poll,
  not a secure ballot — someone could clear storage or use another browser to
  vote again.
- If KV isn't connected yet, the page still loads and shows 0 votes for
  everything instead of erroring.
- Want to swap in different photos or colours? Edit the `COLORS` array at the
  top of `script.js` and drop matching images into `images/`.

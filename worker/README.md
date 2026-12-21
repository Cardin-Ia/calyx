# Calyx planner Worker (optional, free-only)

Calyx works fully without this. The Worker only lets visitors who opt in send a typed description to a free model when the on-device planner can't build it. It can also draw the reference pictures for AI 3D models. It accepts text only, never photos. It returns a validated scene recipe or one picture, and it isn't a general proxy.

**Cost rule.** Use only accounts on genuine free plans, with **no payment method and no billing enabled**. Never upgrade, attach a card or enable pay-as-you-go to raise a limit. If a free tier becomes unavailable or its terms change, leave that provider disabled. Every provider ships disabled (`*_ENABLED: "false"`).

## What it enforces

- POST `/plan` only, JSON body `{ "v": 1, "text": "…" }`, at most 2 KB and 400 characters, no URLs. Also `GET /health`.
- Requests must come from an origin listed in `ALLOWED_ORIGINS`. CORS alone isn't protection, so the following budgets also apply:
  - the Workers rate-limiting binding (`RATE_LIMITER`, 4 requests per minute per hashed IP, best effort per location);
  - `PER_IP_DAILY` (default 20);
  - a global `DAILY_LIMIT` (default 200), kept exact if you bind the optional `BUDGET` KV namespace, otherwise approximate per isolate.
- The provider order is Gemini, then Groq, then Workers AI. The Worker stops at the first valid recipe. Each provider has a 14 s timeout within a 30 s total, and `Retry-After` cooldowns are honoured. A 401 or 403 disables that provider. A safety refusal stops the chain. Output that fails Calyx's schema moves on to the next provider.
- It never logs or stores request text. Keys are Worker secrets only.

## Reference pictures (`/picture`)

POST `/picture` with `{ "v": 1, "text": "…", "seed": 7 }` returns one image. It uses [FLUX.2 klein 4B](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/) (about 104 neurons), then [FLUX.1 schnell](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) (about 58) if the first is unavailable. Workers Free includes 10,000 neurons a day and stops there. All visitors share it, so `PICTURE_DAILY` (default 80) and `PICTURE_PER_IP` (default 20) apply.

To turn it on in the dashboard:

1. Open the Worker, select **Edit code**, replace everything with [`calyx-planner.bundle.js`](calyx-planner.bundle.js) and select **Deploy**.
2. Open **Bindings → Add binding → Workers AI**. Set the variable name to `AI` and deploy.
3. `/health` should show `"pictures":true`.

It is on whenever the `AI` binding exists. Set `PICTURES_ENABLED` to `false` to turn it off (`wrangler.jsonc` ships with it off). The site finds the route from `VITE_CALYX_PLANNER_URL`.

## Quickest setup: Groq key, nothing to install

You need a free Cloudflare account (no card) and your Groq key. Keep the key out of chat, Git and the website.

1. Sign in at https://dash.cloudflare.com and open **Workers & Pages → Create → Create Worker** (the *Hello World* starter). Name it `calyx-planner` and select **Deploy**.
2. Select **Edit code**. Delete everything in `worker.js` and paste the whole of [`calyx-planner.bundle.js`](calyx-planner.bundle.js). To copy it, open the file on GitHub and use **Raw**. Select **Deploy**.
3. Open the Worker's **Settings → Variables and Secrets** and add:
   - `GROQ_API_KEY`, type **Secret**, value: your Groq key;
   - `GROQ_ENABLED`, type **Text**, value `true`;
   - `ALLOWED_ORIGINS`, type **Text**, value `https://cardin-ia.github.io`.

   Save and deploy.
4. Open `https://calyx-planner.<your-subdomain>.workers.dev/health`. It should show `{"providers":["Groq"],...}`.
5. Send that `…workers.dev` address to whoever builds the site, or rebuild with `VITE_CALYX_PLANNER_URL=https://calyx-planner.<your-subdomain>.workers.dev/plan`. The address is public and contains no secret.

Without the optional rate-limit and KV bindings, the Worker still applies `PER_IP_DAILY` and `DAILY_LIMIT` (defaults 20 and 200) on its own. Regenerate `calyx-planner.bundle.js` with `npm run bundle:worker` after changing `worker/src`.

## Set up (each step on free tiers)

1. **Cloudflare (Workers Free).** Create an account at dash.cloudflare.com without adding a payment method. Confirm **Workers & Pages → Plans** shows *Free*. Workers AI's free allocation is 10,000 neurons per day. Check the current numbers at https://developers.cloudflare.com/workers-ai/platform/pricing/ before enabling it.
2. **Groq (optional).** Sign up at console.groq.com on the Free plan without billing. Create an API key. Check the free limits for `openai/gpt-oss-120b` at https://console.groq.com/docs/rate-limits (the project handoff recorded 10 RPM, 100 requests/day, 8K TPM and 200K tokens/day; whichever is reached first applies, so re-check).
3. **Gemini (optional).** In Google AI Studio, create a key on a **dedicated project with no Cloud Billing account linked**. Check that `GEMINI_MODEL` is a current free-tier model at https://ai.google.dev/gemini-api/docs/models and check its limits at https://ai.google.dev/gemini-api/docs/rate-limits. Read https://ai.google.dev/gemini-api/terms: unpaid-tier inputs may be used to improve Google products, and some regions are excluded. Enable Gemini only if those terms are acceptable for a public site in your region.
4. Install and deploy:

   ```sh
   cd worker
   npm install
   npx wrangler login
   npx wrangler secret put GROQ_API_KEY      # paste in the terminal, never in chat or Git
   npx wrangler secret put GEMINI_API_KEY    # optional
   npx wrangler deploy
   ```

5. Enable only the providers you verified, by setting the matching `"…_ENABLED": "true"` in `wrangler.jsonc` and deploying again. Keep the rest `"false"`.
6. Check `GET https://calyx-planner.<subdomain>.workers.dev/health`. It lists only the enabled provider names.
7. Build the site with `VITE_CALYX_PLANNER_URL=https://calyx-planner.<subdomain>.workers.dev/plan` and deploy it.

To turn the planner off, set every `*_ENABLED` to `"false"` and deploy, or delete the Worker. The site keeps working locally.

No hosted API is unlimited. When the free quota runs out, visitors see that online planning is resting and local planning continues.

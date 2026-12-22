# Deploying DarkCodes

Two free services:

| Part | Host | What it runs |
|---|---|---|
| Web app | Cloudflare Pages | The static build of `apps/web` |
| Collaboration server | Render (free web service) | `node apps/server/src/index.ts` |

The web app works on its own (editing, folders, autosave). The server is needed only for live rooms.

## 1. Server on Render

1. Sign in to [render.com](https://render.com) with GitHub.
2. **New → Blueprint**, pick the DarkCodes repository. Render reads `render.yaml` and proposes the `darkcodes-server` service.
3. When it asks for `ALLOWED_ORIGINS`, enter `https://placeholder.invalid` for now. You will set the real value in step 3.
4. Create it. The first deploy takes 2–3 minutes.
5. Open `https://<your-service>.onrender.com/api/health`. You should see `{"ok":true,"rooms":0,...}`.

Note the server URL; the web app needs it.

## 2. Web app on Cloudflare Pages

1. Sign in to Cloudflare → **Workers & Pages → Create → Pages → Connect to Git**, pick the repository.
2. Build settings:

   | Setting | Value |
   |---|---|
   | Framework preset | None |
   | Build command | `npm ci && npm run build` |
   | Build output directory | `apps/web/dist` |
   | Root directory | *(leave empty)* |

3. Environment variables (Production):

   | Variable | Value |
   |---|---|
   | `NODE_VERSION` | `22.18.0` |
   | `VITE_SERVER_URL` | `https://<your-service>.onrender.com` (no trailing slash) |

4. Save and deploy. Your site is at `https://<project>.pages.dev`.

## 3. Connect the two

1. In Render → your service → **Environment**, set `ALLOWED_ORIGINS` to your Pages URL, e.g. `https://darkcodes.pages.dev`. Several origins are comma-separated.
2. Render redeploys by itself. Check `/api/health` again.
3. Optional, stricter: in `apps/web/public/_headers`, replace `https://*.onrender.com wss://*.onrender.com` with your exact server host, then push.

## 4. Check it works

1. Open the Pages URL, choose **Try the samples**.
2. Open the Live panel → **Share workspace**. Copy the editor link.
3. Open the link in a private window. Type in both windows; both should update.

The first share after the server has been idle can take up to a minute: Render's free plan sleeps after 15 minutes without traffic.

## Every later deploy

Merging to `main` deploys both: Cloudflare Pages and Render each watch the branch.
CI runs on the pull request first; merge only when it is green.

## Optional monitoring

- **Uptime:** add `https://<your-service>.onrender.com/api/health` to a free monitor such as UptimeRobot. Note that pinging it every few minutes also keeps the free server from sleeping.
- **Repository settings → Code security:** turn on Dependabot alerts and Secret scanning. `.github/dependabot.yml` already asks for weekly update PRs.

## Troubleshooting

| What you see | Cause | Fix |
|---|---|---|
| Server log: `DarkCodes server config is invalid:` followed by a variable name | An environment variable has a bad value | The message names the variable and what it expects. Fix it in Render → Environment |
| Server log: `ALLOWED_ORIGINS: each entry must be a full origin` | A value without `https://`, or with a path | Use the bare origin: `https://darkcodes.pages.dev` |
| Sharing fails; browser console shows a CORS error on `/api/rooms` | The Pages URL is not in `ALLOWED_ORIGINS` | Add it exactly, including `https://`, no trailing slash |
| WebSocket closes immediately with code 1008 | Same as above, for the socket | Same fix |
| Sharing does nothing on the live site but works locally | `VITE_SERVER_URL` missing at build time | Set it in Pages → Settings → Environment variables, then **Retry deployment** (it is baked into the build) |
| Browser console: `Refused to connect` (CSP) | `_headers` `connect-src` does not include your server | Add your server's `https://` and `wss://` host to `connect-src` |
| Room link says "This room does not exist or has ended" | The server restarted or slept, and rooms live in memory | Share again; everyone's files are still in their own browser |
| "This room is full" | 10 editors or 40 people are already in the room | Use a viewer link, or raise `MAX_EDITORS_PER_ROOM` / `MAX_PEOPLE_PER_ROOM` |
| Render build: `Unsupported engine` or `ERR_UNKNOWN_FILE_EXTENSION ".ts"` | Node older than 22.18 | Set `NODE_VERSION` to `22.18.0` or newer |
| `Port 8787 is already in use` (local) | Another server is running | Stop it, or start with `PORT=8790 npm start` |
| Quick open (Ctrl+P) ignores the first keys typed | Was a real bug when panels became lazy-loaded; the palette now loads up front | If it comes back, check `focusOnMount` in `apps/web/src/components/focus.ts` |

# DarkCodes

A collaborative code editor for the browser, built on its own text engine.

**Status:** project skeleton. CI, hosting and a health check are in place; the
engine, editor and collaboration arrive in the next stages.

## Run locally

```bash
npm ci
npm run check     # lint + typecheck + tests + build + bundle budget
npm start         # health check on http://127.0.0.1:8787/api/health
```

Requires Node 22.18 or newer.

## Deploy

See [`docs/deploy.md`](docs/deploy.md). At this stage the server answers
`/api/health` and the web app shows a placeholder page.

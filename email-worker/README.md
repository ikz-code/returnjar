# ReturnJar inbound email Worker

Receives inbound mail through Cloudflare Email Routing, posts raw MIME to the existing Railway endpoint using HMAC-SHA256, and forwards every message to the already-verified Gmail destination.

## Variables

- `BACKEND_URL`: `https://api.returnjar.com`
- `EMAIL_DOMAIN`: `returnjar.com`
- `GMAIL_FORWARD_TO`: existing verified Gmail destination
- `INGEST_SIGNING_KEY`: secret shared with Railway as `RETURNS_EMAIL_SIGNING_KEY`

## Deploy

```sh
npx wrangler deploy --config email-worker/wrangler.jsonc
```

After deploying, set the Email Routing catch-all action to the Worker `returnjar-email-ingest`.

# ADU Levenue → abg-lead-intake contract

Pairs with `clone-view-exact` branch `cursor/abg-lead-intake-hardening-663b`.

## Cloudflare Pages (Production)

| Remove | Add |
|--------|-----|
| `VITE_ABG_INTAKE_SECRET` | `VITE_RECAPTCHA_SITE_KEY` |
| — | `VITE_SUPABASE_URL` (optional; fallback URL in code) |

## Request shape

- **URL:** `{VITE_SUPABASE_URL}/functions/v1/abg-lead-intake`
- **Method:** POST JSON
- **Headers:** `Content-Type: application/json`, `x-recaptcha-token`
- **No** `x-abg-secret`, no browser-shared intake secret

## reCAPTCHA

Use v3 site key with action aligned to edge `ABG_INTAKE_RECAPTCHA_ACTION` (default `abg_lead_intake`).
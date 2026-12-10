# Alessia creator funnel

Production: https://alessialions.vip (routes `/`, `/alessia`, `/go/alessia`, `/privacy-policy`).

## Configuration (`config/site.config.json`)

- `url_destinazione`: Fanvue link behind the 18+ confirmation (CSS only, no script needed).
- `foto_a`, `foto_b`: photos in `public/`.
- `apri_nel_browser`: shows the "Open in your browser" card inside Instagram (`public/inapp.js`). The card cannot be closed. Set to `false` to switch it off.
- `tracking_attivo`: off by default. When off, no event is sent or recorded.
- `email_contatto`: replace the placeholder before publishing; the privacy page hides `@example.com` addresses.

## Rules

- The Content-Security-Policy allows no inline scripts. Keep `assetsInlineLimit: 0`.
- Serve the same pages and links to every visitor. No bot or reviewer filtering: Meta treats it as cloaking.
- `api/age-confirm.js` and `AgeModal.astro` are not used by the current pages.

## Instagram pages

- Stories link: `/now`, one page whose button leads to `https://bouncy.ai/Ale`.
- Bio link: `/hi` → `/here`. The button on `/here` starts on a YouTube video and is switched to `https://bouncy.ai/Ale` on request.
- These pages show no social links. Their footer links to a privacy page that names no company or service: `/info` (back to `/now`) and `/policy` (back to `/hi`), both from `src/components/NeutralPrivacy.astro`.
- The existing pages (`/`, `/alessia`, `/go/alessia`, `/privacy-policy`) are unchanged.

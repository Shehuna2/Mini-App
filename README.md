<!-- file: README.md -->
# BaseSite (MVP)

BaseSite is a Base Mini App creator tool that lets anyone publish a Base-friendly Mini App experience for their website.

## What it does
- Create a Mini App from a website URL (https only)
- Review → Publish flow
- Opens inside Base App
- Embed-first (iframe) with a safe Open fallback
- Pretty links: `/app/:slug` (portable share uses `?c=`)

## Local dev
```bash
npm install
cp .env.example .env.local
npm run dev

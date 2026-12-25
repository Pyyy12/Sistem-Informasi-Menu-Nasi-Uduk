# Nami — Next.js frontend starter

Frontend prototype inspired by the supplied reference video. It currently uses local React state only; Supabase is intentionally not connected yet.

## Run locally

1. Install Node.js LTS.
2. Open this folder in terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

## Main files
- `app/page.tsx`: page sections, carousel, dish selection, plate animation, bag drawer.
- `app/globals.css`: full visual styling and responsive layout.
- `lib/menu.ts`: menu items and temporary prices.

## Before connecting Supabase
Replace the temporary prices, outlet details, and image URLs with confirmed business data. Cart and selections currently live only in browser state and reset on refresh.

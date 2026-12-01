# AgriDirect Marketplace

A farmer-to-buyer agricultural marketplace prototype with farmer OTP demo sign-in, a multilingual AI assistant, and a live-bidding dashboard interface.

## Run locally

- Install Node.js 18.17+.
- Run `npm install`, then `npm run dev` and open http://localhost:3000.
- Demo sign-in accepts any valid 10-digit Indian mobile number and OTP `123456`. Demo OTP is shown in the UI; no SMS is sent. The demo session and optional profile name are stored in that browser only. This is not production authentication.
- For AI answers, copy `.env.example` to `.env.local`, set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`), then restart the dev server. The key is read only by the serverless API route, never bundled into browser code. Without it, the assistant displays a configuration error rather than silently failing.

## Deploy to Vercel

Import the repository as a Next.js project. Add `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) under Project Settings → Environment Variables, then redeploy. Never use a `NEXT_PUBLIC_` prefix for the model key. The `/api/assistant` route validates input, applies the selected scheduled language and farmer-market context, and returns visible errors for configuration, provider, and network failures.

## Scope and data notes

The dashboard shows illustrative sample listings and bids to demonstrate the interface; it does not connect to a real marketplace, payment ledger, SMS provider, or live market-price feed. Wire these features to authenticated transactional services before production use. Suggested agricultural data sources for a future integration include Agmarknet, eNAM, and data.gov.in; AI4Bharat and Bhashini offer relevant Indian-language resources. AI recommendations are informational and do not place bids or change balances.

# JAX Pastries

A mobile-first weekly drop bakery site built with Next.js. It includes:

- A branded homepage
- A weekly drop mini shop
- Cart and checkout flow
- Stripe Checkout for card, Apple Pay, and Cash App Pay
- Inventory-aware order placement
- An admin portal for updating products, pricing, ordering status, and sold-out states

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.example .env
```

3. Start development:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Admin portal

Visit `/admin` and sign in with the values from `.env`.

## Stripe setup

Add these values to `.env` before testing live payments:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_SITE_URL`

Cash App Pay and Apple Pay are handled through Stripe Checkout. Enable those payment methods in your Stripe Dashboard for the account and domain you plan to use.

## Product photos

Current product art uses polished placeholder graphics so the site is launchable immediately. Replace product images in `public/products/` and update each product image path in `src/data/store.json` whenever you have final bakery photography ready.

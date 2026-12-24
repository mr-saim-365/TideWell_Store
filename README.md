# Tidewell Supply Co. storefront

A Shopify-style clothing store, custom-coded in React, with four connected systems:

1. **24/7 AI shopping assistant**: the chat bubble on every store page.
2. **Storefront**: built for mobile, with colour swatches that switch photos, a size guide, trust blocks, a slide-out cart with upsells, and a one-page checkout.
3. **Cart recovery and order tracking**: abandoned-checkout nudges by email and WhatsApp, a recover link, self-service tracking by order number and email, and post-purchase updates.
4. **Sales and support analytics**: the `/admin` dashboard.

Everything runs in the browser. Data is saved in this browser's local storage, and open tabs stay in sync live. For example, a shopper chat in one tab shows up in the admin support inbox in another.

## Run it

```bash
npm install
npm run dev        # http://localhost:5181
npm run build      # production build in dist/
```

To deploy on Vercel, import the repo. `vercel.json` already sends every route to `index.html`.

## Where things are

| Path | What it is |
|---|---|
| `/` | Home |
| `/collections/:handle` | Collections: `all`, `tops`, `outerwear`, `bottoms`, `accessories`, `cold-weather`. Filters by size in stock, colour and price, with sorting. |
| `/products/:handle` | Product page: gallery, swatches, size guide, low-stock note, sticky add-to-cart on mobile |
| `/checkout` | One-page checkout in test mode (card `4242 4242 4242 4242`) |
| `/track` | Order tracking by order number and email (try `TW-10044` / `jordan.ellis@example.com`) |
| `/recover/:token` | Restores an abandoned cart, with COMEBACK10 applied after the third nudge |
| `/unsubscribe?c=email&to=…` | Unsubscribe page linked from every message |
| `/admin` | Staff dashboard, orders, support inbox, cart recovery, inventory (see `CREDENTIALS.md`) |

## How the pieces connect

- **Assistant** (`src/lib/assistant.js`):
  - Recommends products from the catalog by use, budget, colour and size, and lets the shopper add them to the cart from the chat.
  - Answers shipping, returns, sizing, care, payment and warranty questions only from `POLICIES` in `src/data/catalog.js`, and labels each answer with the policy it came from.
  - Suggests a size from the shopper's height, and checks stock.
  - Logs every question. Requests it can't match are logged as catalog gaps.
  - "Talk to a person" opens a support ticket. The agent's reply appears live in the shopper's chat.
- **Recovery** (`tick()` in `src/store.js`, runs every 5 seconds):
  - A checkout counts as abandoned once the shopper has entered an email and gone quiet.
  - Nudges go out only on channels the shopper agreed to at checkout: reminder, then low stock or social proof, then 10% off.
  - A purchase or an unsubscribe cancels the remaining nudges.
  - Timing is set on the Cart recovery page: **Minutes** for testing the whole flow in one sitting (abandoned after 1 minute, nudges at 1, 3 and 6 minutes), or **Hours** for a live store (abandoned after 30 minutes, nudges at 1 h, 24 h and 72 h).
- **Order updates**: orders placed in the store move to the next stage by themselves (every 90 seconds with Minutes timing), or when staff click *Mark …* in Orders. Each step messages the shopper by email or WhatsApp if they opted in.
- **Dashboard**: revenue, orders, conversion, AOV, assisted checkouts, recovered revenue, support resolution, first response time, top questions, catalog gaps, recovery funnel, low stock and a live order feed, for 24 hours, 7 days or 30 days.

## Going live with Shopify and a real AI model

The data layer has the same shape as Shopify's (products → variants with SKU and inventory, carts, checkouts, orders), so each piece can be swapped one at a time:

| Here | Replace with |
|---|---|
| `src/data/catalog.js` products | Shopify **Storefront API** `products` / `collections` queries (GraphQL) |
| Cart and checkout in `src/store.js` | Storefront API `cartCreate` / `cartLinesAdd`, then redirect to `cart.checkoutUrl` (Shopify Checkout) |
| Abandoned checkouts and `tick()` | Shopify `checkouts/create` and `checkouts/update` webhooks into a small server or queue, sent through an email provider and the WhatsApp Business API |
| Order tracking | Admin API `orders` and `fulfillments` (tracking number and status), plus `fulfillments/update` webhooks for updates |
| `reply()` in `src/lib/assistant.js` | An LLM call with the catalog and `POLICIES` as tools or context. Keep the same return shape (`text`, `products`, `source`, `escalate`) so the chat UI doesn't change |
| Support tickets | A help desk inbox, or keep this one on a database |

Keys go in environment variables, never in the browser bundle. See `.env.example`.

# Loyal Qatar

Bilingual (English / Arabic with full RTL) local-delivery marketplace for Doha, run by Loyal General Trading (`loyal.com.qa`). Built with Next.js (App Router), TypeScript, Tailwind CSS, Zustand, Zod, and Prisma (SQLite).

---

## Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` as needed:

   ```env
   DATABASE_URL="file:./dev.db"
   ADMIN_PASSWORD="loyal-admin-2026"
   PAYMENTS_ENABLED=false
   COD_ENABLED=false
   ```

3. **Set up & seed the database**

   ```bash
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

   *(Note: `/api/catalog` also auto-seeds on first boot if the database is empty.)*

4. **Run the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`:
   - **Shop**: `/`
   - **Track order**: `/track`
   - **Delivery desk**: `/desk` (password from `ADMIN_PASSWORD`)

---

## Feature Flags & Payment ("Coming Soon")

Payments are intentionally held behind feature flags so the checkout UI matches the production design while online gateways are not live yet:

| Flag | Default | Behavior |
| --- | --- | --- |
| `PAYMENTS_ENABLED` | `false` | All four payment options (Cash on delivery, Credit/debit card, NAPS, Apple Pay) are shown in the Checkout payment section with a **Coming soon** badge, greyed out and `aria-disabled="true"`. The top banner reads *"Online payment is coming soon. We'll let you know when it's available."* and the submit button is disabled with *"Online payment coming soon"*. |
| `COD_ENABLED` | `false` | Optional test override. When `COD_ENABLED=true` (with `PAYMENTS_ENABLED=false`), **Cash on delivery** becomes selectable so you can place orders and test the full Checkout → `/track` → `/desk` flow end-to-end. |

### Payment Integration TODO (`src/lib/payments/`)

Payment logic is isolated behind `PaymentProvider` (`src/lib/payments/types.ts`) and `StubPaymentProvider` (`src/lib/payments/stub.ts`):

- [ ] Implement a real `PaymentProvider` (e.g., `QPayNapsProvider` / `StripeProvider`) handling:
  - [ ] Card (Visa / Mastercard) tokenization & 3DS redirect session creation
  - [ ] Qatar NAPS debit gateway redirect & callback signature verification
  - [ ] Apple Pay merchant domain verification & payment token authorization
- [ ] Add `/api/payments/webhook` route handler with signature verification to mark `Order.paid = true`
- [ ] Wire `getPaymentProvider()` in `src/lib/payments/index.ts` to select the live provider when `PAYMENTS_ENABLED=true`
- [ ] Flip `PAYMENTS_ENABLED=true` in `.env`

---

## Swapping SQLite to PostgreSQL

1. Update `provider = "postgresql"` in `prisma/schema.prisma`.
2. Point `DATABASE_URL` in `.env` to your Postgres connection string.
3. Run `npx prisma db push && npx tsx prisma/seed.ts`.

---

## Verification Test Checklist

Run through each check in both **English (LTR)** and **Arabic (RTL)**:

1. **Empty / invalid checkout form**
   - Set `COD_ENABLED=true`, add an item, open **Checkout**, and click **Place order** with empty fields.
   - Expected: Inline translated errors under **Full name**, **Mobile number**, and **Street, building, unit** linked via `aria-describedby`, toast *"Please complete the highlighted fields."*, and focus moves to the first invalid field.
   - Enter phone `12345678` and blur: shows *"Enter an 8-digit Qatar mobile number starting with 3, 4, 5, 6 or 7."*
   - Submit an expired delivery slot (e.g., via API payload): returns `400` `errSlotPassed` (*"That delivery time slot has already passed. Choose another time."*).
2. **Payment "Coming soon" mode (`PAYMENTS_ENABLED=false`, `COD_ENABLED=false`)**
   - Open **Checkout**: top banner displays *"Online payment is coming soon. We'll let you know when it's available."*, all 4 payment cards have `"Coming soon"` badges and `aria-disabled="true"`, and button reads `"Online payment coming soon"` (`disabled`).
3. **Promo code states**
   - In **Basket drawer**, click **Apply** with empty input → *"Enter a promo code first."*
   - Enter `BADCODE` → *"That code is not valid."*
   - Enter `LOYAL10` → applies 10% off (capped at QAR 20 per store); clicking **Apply** again → *"Code LOYAL10 is already applied."*
4. **Empty cart at checkout**
   - Clear items or open checkout with an empty cart → closes checkout, redirects to `/`, and shows *"Your basket is empty. Add items before checking out."*
5. **Search & filter empty states**
   - Search `"zzzzz"` on `/` → displays *"Nothing matches 'zzzzz'. Try another word, check the spelling, or clear the filters."* with a **Clear filters** button that restores all stores and items.
6. **Offline mode**
   - Toggle browser DevTools to **Offline** → top banner appears (*"You're offline. Check your connection."*) and auto-hides when back **Online**. API calls while offline fail cleanly with a friendly offline message.
7. **Bad URL (404)**
   - Visit `/does-not-exist` → renders custom bilingual 404 page with **Shop** and **Track order** links.
8. **Delivery desk auth & error handling (`/desk`)**
   - Visit `/desk` without signing in → renders staff password prompt (*"This page is for staff only. Enter the staff password to continue."*). Unauthenticated requests to `GET /api/orders` or `PATCH /api/zones` return `401`.
   - Enter wrong password → shows *"Incorrect staff password. Please try again."*
   - Enter negative or non-numeric zone fee/ETA → shows inline error and reverts input to the last valid value.
   - Set all drivers offline and advance a `Ready for pickup` (`2`) order → drivers panel highlights (*"No drivers are online. Set a driver online to assign orders."*) and toast shows *"No driver available. Bring one online first."*
9. **Arabic RTL switch**
   - Click `العربية` in the header → `<html lang="ar" dir="rtl">`, Noto Kufi Arabic font activates, drawer slides from the left (`inset-inline-end`), and all labels, errors, empty states, and `Payment: coming soon` strings appear in Arabic.

# CampusMart — Multi-Vendor Campus Marketplace

CSC337 Advanced Web Technologies lab terminal project by
**Hasan Farooq Baloch (SP24-BAI-022)**, COMSATS University Islamabad.
Instructor: Aamir Pare.

CampusMart is a Next.js (App Router, TypeScript) marketplace where student
societies, small student-run shops and individual sellers (vendors) list
products and services, buyers browse/search/reserve/review them, and an
admin moderates vendors and listings. The central design challenge is
choosing the right rendering strategy per page: SSG help centre, ISR
catalogue/product/vendor pages with tag-based on-demand revalidation,
dynamic (SSR) account/vendor/admin areas, a CSR live-stock badge, and
streamed reviews inside the static product shell.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- PostgreSQL 17 (Docker locally) with Drizzle ORM and migrations
- Tailwind CSS 4, next/font (self-hosted Inter), next/image
- bcryptjs password hashing, HMAC-signed HTTP-only session cookies
- Zod validation in every Server Action and Route Handler

## Quick start (local)

Prerequisites: Node.js 20.9+ and Docker.

```bash
npm install
cp .env.example .env.local   # fill in the values below
docker compose up -d          # PostgreSQL on localhost:5433
npm run db:migrate            # apply Drizzle migrations
npm run db:seed               # 600 users, 60 vendors, 2,500 products, 6,000 orders
npm run build
npm run start                 # http://localhost:3000
```

For development use `npm run dev` instead of build/start.

### Real product photographs

Seeded listings use 37 real photographs (books, clothing, electronics,
accessories and services) stored locally in `public/products`, matched to
each product title by `src/lib/product-images.ts` and served through
`next/image`, so the demo works offline. Sources are Pexels photographs
(free to use, attribution not required; provenance in
`public/products/ATTRIBUTION.md`). Re-download them with `npm run photos`;
point an existing database at them without reseeding with
`npm run db:images`.

### Demo accounts (seed data only)

| Role   | Email                    | Password   |
| ------ | ------------------------ | ---------- |
| Buyer  | buyer@campusmart.test    | Passw0rd!  |
| Vendor | vendor@campusmart.test   | Passw0rd!  |
| Admin  | admin@campusmart.test    | Passw0rd!  |

Change or remove these before any real deployment.

## Environment variables

Copy `.env.example` to `.env.local`. Never commit `.env.local`.

| Variable              | Purpose                                                       |
| --------------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`| Canonical site URL for metadata, sitemap and Open Graph.      |
| `DATABASE_URL`        | PostgreSQL connection string. Use the **pooled** string on serverless hosts. |
| `SESSION_SECRET`      | Long random secret signing session cookies (32+ characters).  |
| `REVALIDATE_SECRET`   | Shared secret for `POST /api/revalidate` (`x-revalidate-secret` header). |
| `UPLOAD_DIR`          | Folder for vendor product images (default `public/uploads`).  |

Only `NEXT_PUBLIC_*` values reach the browser bundle.

## Scripts

| Command                  | What it does                                             |
| ------------------------ | -------------------------------------------------------- |
| `npm run dev`            | Development server                                       |
| `npm run build`          | Production build (shows static/ISR/dynamic route table)  |
| `npm run start`          | Production server                                        |
| `npm run lint`           | ESLint                                                   |
| `npm run typecheck`      | Route type generation + `tsc --noEmit`                   |
| `npm test`               | 11 unit tests (node:test): redirects, sessions, money, cursor, validation, uploads |
| `npm run test:e2e`       | Playwright flow: register → browse → reserve → order → other buyer 404 (server must be running; `npx playwright install chromium` once) |
| `npm run db:generate`    | Generate a Drizzle migration from the schema             |
| `npm run db:migrate`     | Apply migrations                                         |
| `npm run db:seed`        | Reset and seed demo/performance data                     |
| `npm run photos`         | Download the 37 real product photographs from Pexels     |
| `npm run db:images`      | Point existing product images at the real photographs    |
| `npm run test:concurrency` | Concurrent last-unit reservation test                  |
| `npm run perf:evidence`  | N+1 query counts and keyset vs OFFSET timing             |
| `npm run analyze`        | Bundle analysis build (`ANALYZE=true`)                   |

## Features by milestone

- **M1 Routing/layouts:** full route map, route groups `(marketing) (shop)
  (auth) (dashboard)`, catch-all categories, optional catch-all help,
  persistent dashboard sidebars, one `template.tsx` (enter animation),
  skeleton loading, error boundaries with retry, not-found pages,
  active-link navbar, debounced search with CSR suggestions.
- **M2 Data/rendering:** PostgreSQL + Drizzle, seeded performance data,
  rendering matrix (SSG/ISR/SSR/CSR/streamed reviews), tag-based cache
  invalidation (`products`, `product:<id>`, `vendor:<slug>`), metadata,
  sitemap, robots, JSON-LD Product schema.
- **M3 Full-stack/security:** email/password auth with roles
  (buyer/vendor/admin), two-level protection (proxy + server-side role and
  ownership checks), validated Server Actions (product CRUD, wishlist,
  reviews for completed orders only, order status), atomic reservation
  (conditional UPDATE, exactly one winner for the last unit), redirects and
  the `/s/:slug` rewrite, image uploads (max 5, type/size validated),
  login rate limiting, safe `next` redirect validation.
- **M4 Performance/delivery:** composite partial + trigram indexes with
  EXPLAIN ANALYZE evidence, N+1 fixed by batched image query, keyset
  pagination, connection pooling (`max: 10`, pooled URL in production),
  structured JSON logging with request duration, `/api/health` DB ping,
  pg_stat_statements, Lighthouse + bundle analysis.

## API

| Route                          | Purpose                                             |
| ------------------------------ | --------------------------------------------------- |
| `GET /api/products?q=&category=&cursor=` | Cursor-paginated JSON search (search suggestions) |
| `GET /api/products/[id]/stock` | Live stock, never cached                            |
| `POST /api/revalidate`         | Tag/path revalidation, `x-revalidate-secret` header |
| `GET /api/health`              | Health check including database ping                |

Errors use one shape: `{ "error": { "code": "...", "message": "..." } }`
with 400/401/404/409/503 status codes as appropriate.

## Deployment

Not yet deployed: deployment needs the owner's Vercel and Neon (or similar)
accounts. To deploy:

1. Create a Neon PostgreSQL database and copy its **pooled** connection
   string.
2. Import this repository into Vercel.
3. Set the environment variables above in Vercel (production values;
   `NEXT_PUBLIC_SITE_URL` = the deployed URL).
4. Run `npm run db:migrate` and `npm run db:seed` once against the
   production database.
5. Deploy, then verify `/api/health`, ISR and `POST /api/revalidate` on the
   public URL.

Note: uploaded images are stored on the local uploads volume, which suits a
Docker/VPS host; on serverless hosting move uploads to object storage
(e.g. Vercel Blob or S3) — validation code stays the same.

## AI declaration

Substantial parts of this codebase were written with AI assistance and then
reviewed, corrected and tested by the author, as declared in the technical
report and in the git commit history. The author can explain every part of
the code in the viva.

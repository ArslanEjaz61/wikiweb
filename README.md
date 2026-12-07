# Pearson Estimating — Website

Marketing site and quote-request system for Pearson Estimating, built with Next.js 16 (App Router), Tailwind CSS v4 and PostgreSQL.

## Pages

| Route | Content |
| --- | --- |
| `/` | Hero, stats, process, trades, pricing, brands, portfolio, about, contact |
| `/services` | Service list + process |
| `/trades` | All 16 CSI divisions |
| `/pricing` | Pricing plans |
| `/portfolio` | Sample PDF markups and Excel estimates |
| `/about` | Company info |
| `/contact` | Quote request form with plan upload |
| `POST /api/quote` | Saves a quote request to PostgreSQL and stores uploaded plans on disk |

## Local setup

```bash
npm install
cp .env.example .env.local      # then set DATABASE_URL
createdb pearson_estimating      # or create it in pgAdmin
npm run db:migrate               # creates the tables
npm run dev                      # http://localhost:3000
```

## Editing content

All text, prices, stats, contact details and portfolio items are in [`src/content/site.ts`](src/content/site.ts).

- **Stats** (`stats`): replace the placeholder figures with real numbers.
- **Portfolio downloads**: put files in `public/samples/` and set `file: "/samples/<name>.pdf"` on the matching item. Without a file, the card shows a "Request this sample" link.

## Quote requests

Submitted requests are stored in the `quote_requests` table, and their files in `quote_files`. The uploaded files themselves are saved under `storage/uploads/<quote-id>/` (outside `public/`, so they can't be downloaded from the web).

```sql
select created_at, name, email, trade, plan from quote_requests order by created_at desc;
```

Upload rules: up to 5 files, 25 MB each (80 MB total). Accepted types: PDF, DWG, DXF, ZIP, PNG and JPG, checked by extension and by file signature. The endpoint is rate-limited to 5 requests per IP every 10 minutes.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (standalone output) |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | Apply `db/schema.sql` |

## Deployment

`next.config.ts` uses `output: "standalone"`, so the build runs on any Node.js 20+ host, such as a Hostinger VPS or Node.js hosting. Set `DATABASE_URL` (and optionally `UPLOAD_DIR`) in the host's environment, run `npm run db:migrate` once, then `npm run build && npm start`.

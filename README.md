# Pearson Estimating — Website & Admin Panel

Marketing site, quote-request system and admin panel for Pearson Estimating. Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4 and PostgreSQL.

## Public website

| Route | Content |
| --- | --- |
| `/` | Hero, stats, process, trades, pricing, brands, portfolio, about, contact |
| `/services` `/trades` `/pricing` `/portfolio` `/about` | Dedicated pages |
| `/contact` | Quote request form with plan upload |
| `POST /api/quote` | Saves a quote request and its uploaded plans |
| `/files/portfolio/:id/pdf\|xlsx` | Public download of a published portfolio sample |

## Admin panel — `/admin`

| Section | What it does |
| --- | --- |
| **Dashboard** | Open requests, requests this month, quoted pipeline value, win rate, urgent alerts, recent requests |
| **Quote Requests** | Filter by status, search, see client and project details, download uploaded plans, set status (New → Reviewing → Quoted → Won/Lost/Archived), quoted amount and internal notes, email/call/WhatsApp the client |
| **Portfolio & Samples** | Upload a PDF markup + Excel estimate per project, edit, replace files, publish/hide, order, delete. Changes appear on the website immediately. |
| **Site Settings** | Edit the four homepage statistics |
| **Account & Admins** | Change password, add other admin users |

Security: scrypt password hashing, DB-backed sessions in httpOnly cookies, every page, action and file download re-checks the session, login rate limiting, file type and signature validation, and private file storage outside `public/`.

## Local setup

```bash
npm install
cp .env.example .env.local                                   # set DATABASE_URL
npm run db:migrate                                           # create tables
npm run admin:create -- you@example.com "Your Name"          # prompts for a password
npm run dev                                                  # http://localhost:3000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run db:migrate` | Apply `db/schema.sql` (safe to re-run) |
| `npm run admin:create -- <email> "<name>"` | Create an admin, or reset an existing admin's password |

## Content in code

Text, prices, services and contact details live in [`src/content/site.ts`](src/content/site.ts). Portfolio items and homepage stats are managed from the admin panel. The site falls back to the built-in samples when the database is empty.

## Deployment — Ubuntu VPS (current: AWS EC2)

Layout on the server: app in `/srv/pearson/app` (runs as system user `pearson`), private files in
`/srv/pearson/storage`, local PostgreSQL database `pearson_estimating`, systemd unit `pearson`
([deploy/pearson.service](deploy/pearson.service)) on `127.0.0.1:3000`, Nginx in front
([deploy/nginx.conf](deploy/nginx.conf)). Secrets live only in `/srv/pearson/app/.env.local`.

- **Redeploy:** `SSH_KEY=… SSH_HOST=ubuntu@<ip> ./deploy/deploy.sh` — builds locally (the server
  has 1 GB RAM), uploads, installs production deps, migrates and restarts.
- **Logs / status:** `sudo journalctl -u pearson -f`, `systemctl status pearson nginx postgresql`.
- **Domain + HTTPS:** point the domain's A record to the server, set `server_name` in the Nginx
  config, then `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx -d <domain>`.
  The admin session cookie becomes `Secure` automatically once requests arrive over HTTPS.
- Ports 80 and 443 must be open in the cloud firewall (AWS Security Group).

## Deployment — generic Node.js hosting

1. Node.js 20+ and PostgreSQL 13+.
2. Set `DATABASE_URL` (and optionally `STORAGE_DIR`) in the environment.
3. `npm ci && npm run db:migrate && npm run build`
4. `npm run admin:create -- <email> "<name>"`
5. `npm start` (keep it running with PM2 or the host's Node app manager), behind HTTPS.

`STORAGE_DIR` (default `./storage`) holds customer uploads and portfolio files. It must be on persistent disk and backed up along with the database.

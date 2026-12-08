# Rakitin — PC Builder

**Build your dream PC. Zero compatibility drama.**

Rakitin is an English-language PC builder web app for assembling a complete
desktop from **240 curated components** across eight categories. Pick parts,
get instant socket/RAM/case/PSU compatibility checks, see a live power estimate,
compare Tokopedia market prices, save builds to an account, and inspect the
finished rig in an interactive 3D preview.

**Live demo:** <https://rakitin-pc-builder.vercel.app>

![Rakitin landing page](docs/screenshots/landing.png)

## Highlights

- **240 components, 30 per category** — CPU, motherboard, RAM, GPU, storage, PSU,
  case, and cooler.
- **Live compatibility engine** — CPU socket, RAM type, motherboard form factor,
  GPU clearance, cooler socket/TDP support, and PSU headroom.
- **Price tracking** — median Tokopedia listing prices with per-component price
  history; refresh one part or the whole catalog from the admin panel.
- **Six verified presets** — Starter 1080p, Entry AM5, Sweet Spot 1440p, Creator
  Studio, Flagship 4K, and AM4 Value.
- **Auto build** — assemble the cheapest compatible parts in one click.
- **Accounts & saved builds** — cookie sessions, scrypt password hashes, and
  snapshot-based saved builds that stay readable after catalog changes.
- **Admin panel** — component CRUD, stock/price edits, and bulk price refresh.
- **Interactive 3D preview** — orbit controls, auto-rotate, exploded view, part
  labels, and one-click PNG export.
- **Guest-friendly** — start building before signing in; drafts persist in
  `localStorage`.

## Screenshots

| Builder workspace | 3D preview |
| --- | --- |
| ![Builder workspace](docs/screenshots/builder.png) | ![3D preview](docs/screenshots/3d-preview.png) |

## Development timeline

| Date | Milestone |
| --- | --- |
| 2026-11-11 | Foundation: catalog, compatibility engine, builder, auth, saved builds, admin |
| 2026-11-12 | Tokopedia price refresh, price history, presets, catalog expansion |
| 2026-11-17 | Interactive 3D preview and builder integration |
| 2026-11-25 | Catalog expanded to 240 parts, 3D lighting/labels/PNG export |
| 2026-11-26 | MySQL dump, screenshots, README, CI, and v1.0.0 release |
| 2026-12-02 | 3D preview visual upgrade: dark studio, rounded parts, polished camera |

See **[CHANGELOG.md](CHANGELOG.md)** for the detailed feature history and the
commit conventions used for future progress.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| 3D | Three.js |
| Language | TypeScript |
| Auth | HMAC-signed cookie sessions, scrypt password hashing |
| Demo data store | JSON file with an atomic write queue (`data/db.json`) |
| Database deliverable | MySQL 8 / MariaDB dump in `database/rakitin.sql` |
| Prices | Server-side Tokopedia search scraper |

## Quick start

Requirements: **Node.js 20+** and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The app creates `data/db.json` from
`data/seed.json` on first run.

Production build:

```bash
npm run build
npm start
```

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@rakitin.id` | `admin123` |
| User | `user@rakitin.id` | `user123` |

## Database

The running demo uses a zero-config JSON store so it can start without a
database server. The same data model is exported as a **MySQL 8 / MariaDB**
dump for the database deliverable:

```bash
mysql -u root -p < database/rakitin.sql
```

Or import `database/rakitin.sql` through phpMyAdmin (XAMPP). The dump includes:

- `users`, `components`, `component_price_history`, `builds`, and `build_parts`
- 240 catalog rows and 433 price-history points
- `v_catalog_overview` and `v_build_summary` views
- Demo accounts with matching password hashes

See **[database/README.md](database/README.md)** for the ERD, import steps, and
design notes. Example reports and compatibility joins are in
**[database/queries.sql](database/queries.sql)**.

Regenerate the dump after a price refresh:

```bash
npm run db:sql
```

## How compatibility works

The engine in `src/lib/compatibility.ts` checks:

- CPU socket vs. motherboard socket and cooler socket support
- RAM type (DDR4/DDR5) vs. motherboard memory type
- Motherboard form factor vs. case supported form factors
- GPU length vs. case maximum GPU clearance
- Cooler TDP rating vs. CPU TDP
- Estimated system power vs. PSU wattage, with recommended headroom

Errors and warnings appear in the summary panel as parts are selected. Presets
and the auto-build flow only return combinations that pass the checks.

## Project structure

```text
src/
  app/                 Pages and API routes
    builder/           Builder workspace
    builds/            Saved builds
    admin/             Admin panel
    api/               Auth, components, builds, price refresh
  components/
    builder/           Builder UI and Three.js preview
    landing/           Landing page sections
    admin/             Admin UI
    auth/              Login/register forms
  lib/
    compatibility.ts   Compatibility and auto-build engine
    presets.ts         Six curated builds
    db.ts              JSON database + atomic writes
    price-provider.ts  Tokopedia price lookup
data/
  seed.json            Catalog seed (240 components)
  db.json              Local runtime database (git-ignored)
database/
  rakitin.sql          MySQL schema + seed data
  queries.sql          Example reports
  README.md            ERD and import guide
docs/screenshots/      README screenshots
scripts/               Catalog, price, SQL, and export utilities
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:sql` | Regenerate the MySQL dump from `data/db.json` |
| `node scripts/refresh-prices.mjs` | Refresh catalog prices from Tokopedia |
| `node scripts/export-for-claude.mjs` | Build a compact project bundle for AI review |

## Environment

```bash
AUTH_SECRET=replace-with-a-long-random-secret
```

If unset, the app uses a local development secret. Set a real secret in
production. See `.env.example`.

## Price data

Prices are the median of Tokopedia search results and are stored in IDR. A
failed refresh keeps the previous price. Always confirm stock and seller before
buying. The catalog mixes scraped prices with clearly marked estimates where a
listing could not be matched reliably.

## Notes

- The JSON store is intentional for the live demo: it keeps setup to
  `npm install && npm run dev`. The SQL dump mirrors the same model for the
  database requirement and for anyone who wants to run it in MySQL.
- The 3D preview is generated from component metadata, not from manufacturer CAD
  files; it is a visual aid, not a physical fit guarantee.
- All product names and trademarks belong to their respective owners.

---

Built as a web development course project. Contributions and bug reports are
welcome.

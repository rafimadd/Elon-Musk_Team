# Changelog

All notable changes to Rakitin are documented here. The project was built
locally in phases; this file reconstructs the milestone history so reviewers can
follow the progression.

## [Unreleased]

### Added

- Public Vercel deployment at <https://rakitin-pc-builder.vercel.app>. The
  serverless build stores the JSON demo database in writable temporary storage,
  so user data resets when the function instance is recycled.

### Changed

- 3D preview visual upgrade: dark studio backdrop, rounded case and part
  geometry, stronger key lighting, clearer glass reflections, smoother camera
  intro, and larger part labels.

## [1.0.0] — 2026-11-26

### Added

- MySQL database deliverable: `database/rakitin.sql` with schema, 240 catalog
  rows, 433 price-history points, demo users, two views, and an ERD.
- Example reporting and compatibility queries in `database/queries.sql`.
- README with landing, builder, and 3D screenshots.
- GitHub Actions CI workflow for lint and production build.
- `.env.example` and a clean-install setup guide.
- `CARA-PAKAI.txt` for sharing the project with other students.

### Changed

- Final 3D studio pass: brighter materials, transparent panels, darker stage,
  stronger key light, part labels, and PNG export.
- Landing and login counters now report the full 240-component catalog.
- `three` is resolved from the npm registry so a fresh `npm ci` works.

### Fixed

- Stale "160 parts ready" text on the landing page.
- Local file dependency that broke clean installs outside the original machine.

## [0.4.0] — 2026-11-25

### Added

- 80 new catalog entries, bringing the catalog to **240 components**
  (30 per category) while preserving every existing component ID.
- Idempotent `scripts/add-extra-components.mjs` generator.
- Estimated IDR pricing, market-match tokens, and price history for new parts.
- Interactive 3D upgrades: labels, exploded view, auto-rotate, contact shadow,
  interior lighting, PSU shroud, cables, fans, and storage detail.
- Save PNG export from the 3D preview.
- SQL export script and database documentation.

### Changed

- Seed catalog and runtime database synchronized to the same 240 components.
- 3D camera, stage, glass, and metal materials tuned for visibility.

## [0.3.0] — 2026-11-17

### Added

- First interactive 3D PC preview with orbit controls.
- 3D modal integration in the builder, including auto-open for complete builds.
- Builder layout polish and responsive summary panel.
- Saved-build snapshots and build detail pages.

### Changed

- Builder interactions and category navigation refined.

## [0.2.0] — 2026-11-12

### Added

- Tokopedia market-price scraper with median price calculation.
- Per-component price history and bulk refresh from the admin panel.
- Six verified build presets.
- Catalog expansion with AM4 and AM5 budget options.
- Compatibility filters and one-click auto build.

### Changed

- Price refresh caching reduced repeated requests.

## [0.1.0] — 2026-11-11

### Added

- Next.js 15 + React 19 + TypeScript project scaffold.
- Initial 96-component catalog (12 per category).
- Compatibility engine for sockets, RAM type, form factor, GPU clearance,
  cooler TDP, and PSU headroom.
- Interactive builder workspace with live totals and power estimate.
- Cookie-based authentication with scrypt password hashing.
- Saved builds, guest drafts, and an admin CRUD panel.
- JSON database with atomic writes and seed data.

---

## How progress is tracked

- Each milestone above is a logical development phase, not a fabricated commit
  date. The Git history starts from the Create Next App scaffold and continues
  with the feature, documentation, and release commits in this repository.
- Future changes should be committed in small units with clear messages, for
  example `feat: add MySQL adapter`, `fix: correct AM5 cooler filter`, or
  `docs: update setup guide`.
- Release tags follow semantic versioning (`v1.0.0`, `v1.1.0`, …).

#!/usr/bin/env node
/**
 * Export the project into a folder with <= 20 files, formatted so it can be
 * uploaded to Claude (or any chat) as project knowledge.
 *
 * Run: node scripts/export-for-claude.mjs
 * Output: ../pc-builder-claude/ (next to the app folder)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.resolve(ROOT, "..", "pc-builder-claude");

const GROUPS = [
  {
    file: "01-config.md",
    title: "Config & package files",
    paths: [
      "package.json",
      "next.config.ts",
      "tsconfig.json",
      "postcss.config.mjs",
      "eslint.config.mjs",
      ".gitignore",
      "next-env.d.ts",
    ],
  },
  {
    file: "02-app-core.md",
    title: "App shell: layout, global CSS, landing page",
    paths: ["src/app/layout.tsx", "src/app/globals.css", "src/app/page.tsx"],
  },
  {
    file: "03-app-builder-auth.md",
    title: "Pages: builder, login, register",
    paths: ["src/app/builder/page.tsx", "src/app/login/page.tsx", "src/app/register/page.tsx"],
  },
  {
    file: "04-app-builds-admin.md",
    title: "Pages: saved builds, build detail, admin",
    paths: ["src/app/builds/page.tsx", "src/app/builds/[id]/page.tsx", "src/app/admin/page.tsx"],
  },
  {
    file: "05-api-auth-components.md",
    title: "API routes: auth, components, price refresh",
    paths: [
      "src/app/api/auth/login/route.ts",
      "src/app/api/auth/logout/route.ts",
      "src/app/api/auth/me/route.ts",
      "src/app/api/auth/register/route.ts",
      "src/app/api/components/route.ts",
      "src/app/api/components/[id]/route.ts",
      "src/app/api/prices/refresh/route.ts",
    ],
  },
  {
    file: "06-api-builds.md",
    title: "API routes: builds",
    paths: ["src/app/api/builds/route.ts", "src/app/api/builds/[id]/route.ts"],
  },
  {
    file: "07-components-builder.md",
    title: "Components: builder UI",
    paths: [
      "src/components/builder/builder-client.tsx",
      "src/components/builder/category-rail.tsx",
      "src/components/builder/part-card.tsx",
      "src/components/builder/save-modal.tsx",
      "src/components/builder/summary-panel.tsx",
    ],
  },
  {
    file: "08-components-admin-auth.md",
    title: "Components: admin & auth forms",
    paths: ["src/components/admin/admin-client.tsx", "src/components/auth/auth-form.tsx"],
  },
  {
    file: "09-components-landing-shell.md",
    title: "Components: landing page, header/footer, brand, tower",
    paths: [
      "src/components/landing/category-grid.tsx",
      "src/components/landing/hero-showcase.tsx",
      "src/components/landing/preset-card.tsx",
      "src/components/site-header.tsx",
      "src/components/site-footer.tsx",
      "src/components/logo.tsx",
      "src/components/category-icon.tsx",
      "src/components/icons.tsx",
      "src/components/pc-tower.tsx",
    ],
  },
  {
    file: "10-components-ui.md",
    title: "Components: shared UI",
    paths: [
      "src/components/ui/modal.tsx",
      "src/components/ui/number-flow.tsx",
      "src/components/ui/time-ago.tsx",
      "src/components/ui/toast.tsx",
      "src/components/builds/delete-build-button.tsx",
    ],
  },
  {
    file: "11-lib-core.md",
    title: "Lib: types, formatting, compatibility, presets, catalog metadata",
    paths: [
      "src/lib/types.ts",
      "src/lib/format.ts",
      "src/lib/compatibility.ts",
      "src/lib/presets.ts",
      "src/lib/catalog-meta.ts",
      "src/lib/catalog.ts",
      "src/lib/cn.ts",
    ],
  },
  {
    file: "12-lib-backend.md",
    title: "Lib: database, auth, password, component input, price provider",
    paths: [
      "src/lib/db.ts",
      "src/lib/auth.ts",
      "src/lib/password.ts",
      "src/lib/component-input.ts",
      "src/lib/price-provider.ts",
    ],
  },
  {
    file: "15-scripts.md",
    title: "Scripts: price refresh, catalog expansion, search debug",
    paths: [
      "scripts/refresh-prices.mjs",
      "scripts/expand-catalog.mjs",
      "scripts/expand-catalog-2.mjs",
      "scripts/debug-search.mjs",
    ],
  },
  {
    file: "16-public-assets.md",
    title: "Public assets (SVG files)",
    paths: [
      "public/file.svg",
      "public/globe.svg",
      "public/next.svg",
      "public/vercel.svg",
      "public/window.svg",
    ],
  },
];

const LANG = {
  ".ts": "ts",
  ".tsx": "tsx",
  ".js": "js",
  ".mjs": "js",
  ".json": "json",
  ".css": "css",
  ".md": "md",
  ".svg": "xml",
  ".sh": "bash",
};

function fenceFor(text) {
  let fence = "```";
  while (text.includes(fence)) fence += "`";
  return fence;
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
}

function buildBundle(group) {
  const lines = [
    `# ${group.title}`,
    "",
    "This file is a bundle. Each section is marked with `<!-- file:start PATH -->` and `<!-- file:end -->`.",
    "",
  ];
  for (const rel of group.paths) {
    const content = read(rel);
    const lang = LANG[path.extname(rel)] ?? "text";
    const fence = fenceFor(content);
    lines.push(`## ${rel}`, "", `<!-- file:start ${rel} -->`, `${fence}${lang}`, content.replace(/\n$/, ""), fence, "<!-- file:end -->", "");
  }
  return lines.join("\n");
}

const TREE = `pc-builder-web/
├── data/
│   ├── db.json                  # runtime database (160 components, 2 users, saved builds)
│   └── seed.json                # seed catalog (160 components)
├── public/                      # SVG icons
├── scripts/
│   ├── debug-search.mjs         # print Tokopedia search results for a query
│   ├── expand-catalog-2.mjs     # add 64 components (second expansion)
│   ├── expand-catalog.mjs       # add 32 components (first expansion)
│   └── refresh-prices.mjs       # scrape Tokopedia prices
├── src/
│   ├── app/
│   │   ├── admin/page.tsx
│   │   ├── api/
│   │   │   ├── auth/{login,logout,me,register}/route.ts
│   │   │   ├── builds/route.ts
│   │   │   ├── builds/[id]/route.ts
│   │   │   ├── components/route.ts
│   │   │   ├── components/[id]/route.ts
│   │   │   └── prices/refresh/route.ts
│   │   ├── builder/page.tsx
│   │   ├── builds/page.tsx
│   │   ├── builds/[id]/page.tsx
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── admin/admin-client.tsx
│   │   ├── auth/auth-form.tsx
│   │   ├── builder/{builder-client,category-rail,part-card,save-modal,summary-panel}.tsx
│   │   ├── builds/delete-build-button.tsx
│   │   ├── landing/{category-grid,hero-showcase,preset-card}.tsx
│   │   ├── ui/{modal,number-flow,time-ago,toast}.tsx
│   │   ├── category-icon.tsx
│   │   ├── icons.tsx
│   │   ├── logo.tsx
│   │   ├── pc-tower.tsx
│   │   ├── site-footer.tsx
│   │   └── site-header.tsx
│   └── lib/
│       ├── auth.ts
│       ├── catalog-meta.ts
│       ├── catalog.ts
│       ├── cn.ts
│       ├── compatibility.ts
│       ├── component-input.ts
│       ├── db.ts
│       ├── format.ts
│       ├── password.ts
│       ├── presets.ts
│       ├── price-provider.ts
│       └── types.ts
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json`;

const README = `# Rakitin PC Builder — source bundle for Claude

This folder contains the complete source of **Rakitin**, a Next.js PC builder web app.
It is split into **18 files** (under Claude's 20-file project limit) so the whole
project can be uploaded at once. Total size is under 1 MB.

## What the app does

- 160 real PC components, 20 per category: CPU, motherboard, RAM, GPU, storage, PSU, case, cooler.
- Step-by-step builder with compatibility checks (socket, RAM type, PSU wattage, GPU length, cooler TDP).
- Live price estimates in IDR, scraped from Tokopedia with a local cache/price history.
- Saved builds per user, public build detail pages, and an admin CRUD panel.
- Six one-click presets (including an AM4 value build).
- English UI, local JSON database (no external DB required).

## Tech stack

- Next.js 15.5 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Local JSON database at \`data/db.json\`
- Cookie session auth with scrypt password hashing
- Tokopedia HTML scraping for prices

## Run it

\`\`\`bash
npm install
npm run dev
# open http://localhost:3000
\`\`\`

Production build:

\`\`\`bash
npm run build
npm run start
\`\`\`

## Demo accounts

| Role  | Email               | Password   |
|-------|---------------------|------------|
| Admin | admin@rakitin.id    | admin123   |
| User  | user@rakitin.id     | user123    |

## How this bundle is organized

| File | Contents |
|------|----------|
| \`00-README.md\` | This overview and file map |
| \`01-config.md\` | package.json, Next/TS/Tailwind/ESLint config, .gitignore |
| \`02-app-core.md\` | Root layout, global CSS, landing page |
| \`03-app-builder-auth.md\` | Builder page, login page, register page |
| \`04-app-builds-admin.md\` | Saved builds, build detail, admin page |
| \`05-api-auth-components.md\` | Auth, components, and price-refresh API routes |
| \`06-api-builds.md\` | Builds API routes |
| \`07-components-builder.md\` | Builder UI components |
| \`08-components-admin-auth.md\` | Admin client and auth form |
| \`09-components-landing-shell.md\` | Landing sections, header/footer, logo, icons, tower |
| \`10-components-ui.md\` | Shared UI components |
| \`11-lib-core.md\` | Types, formatting, compatibility, presets, catalog metadata |
| \`12-lib-backend.md\` | DB, auth, password, input validation, price provider |
| \`13-data-seed.json\` | Seed catalog (160 components) |
| \`14-data-db.json\` | Runtime database (components, users, saved builds) |
| \`15-scripts.md\` | Price scraper and catalog expansion scripts |
| \`16-public-assets.md\` | Public SVG assets |
| \`17-rebuild.sh\` | Rebuilds a runnable project from these bundles |

## Rebuilding a runnable project

\`\`\`bash
./17-rebuild.sh rakitin-rebuilt
cd rakitin-rebuilt
npm install
npm run dev
\`\`\`

The script reads the \`<!-- file:start PATH -->\` markers in bundles 01–12, 15, and 16,
writes each file to its original path, and copies the two JSON databases into \`data/\`.

## Full file tree

\`\`\`text
${TREE}
\`\`\`

## Notes / current state

- All prices are stored in IDR. \`priceSource\` is \`tokopedia\` for scraped items and
  \`estimated\` for items that could not be scraped.
- The scraper uses public Tokopedia search pages; if Tokopedia rate-limits, prices
  keep their last known value.
- \`data/db.json\` is the live database. Delete it to re-seed from \`data/seed.json\`
  (see \`src/lib/db.ts\`).
- \`package-lock.json\` and \`node_modules\` are intentionally not bundled; run
  \`npm install\` to regenerate them.
`;

const REBUILD = `#!/usr/bin/env bash
# Rebuild a runnable Rakitin project from the bundled markdown files.
# Usage: ./17-rebuild.sh [target-directory]
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="\${1:-rakitin-rebuilt}"
mkdir -p "$TARGET"

python3 - "$HERE" "$TARGET" <<'PY'
import pathlib
import re
import shutil
import sys

here = pathlib.Path(sys.argv[1])
target = pathlib.Path(sys.argv[2])

marker = re.compile(r"^<!-- file:start (.+) -->$")
written = 0

for bundle in sorted(here.glob("*.md")):
    lines = bundle.read_text(encoding="utf-8").splitlines()
    i = 0
    while i < len(lines):
        match = marker.match(lines[i])
        if not match:
            i += 1
            continue
        rel = match.group(1)
        i += 1
        # Skip the opening code fence (\`\`\`lang).
        if i < len(lines) and lines[i].startswith("\`\`\`"):
            i += 1
        content = []
        while i < len(lines) and not lines[i].startswith("\`\`\`"):
            content.append(lines[i])
            i += 1
        # Skip closing fence and end marker.
        i += 1
        if i < len(lines) and lines[i].strip() == "<!-- file:end -->":
            i += 1
        out = target / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text("\\n".join(content) + "\\n", encoding="utf-8")
        written += 1

for src_name, dest_name in [("13-data-seed.json", "data/seed.json"), ("14-data-db.json", "data/db.json")]:
    src = here / src_name
    if src.exists():
        dest = target / dest_name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)
        written += 1

print(f"Rebuilt {written} files into {target}")
PY

echo "Next: cd $TARGET && npm install && npm run dev"
`;

function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  fs.writeFileSync(path.join(OUT, "00-README.md"), README);
  for (const group of GROUPS) {
    fs.writeFileSync(path.join(OUT, group.file), buildBundle(group));
  }
  fs.copyFileSync(path.join(ROOT, "data", "seed.json"), path.join(OUT, "13-data-seed.json"));
  fs.copyFileSync(path.join(ROOT, "data", "db.json"), path.join(OUT, "14-data-db.json"));

  const rebuildPath = path.join(OUT, "17-rebuild.sh");
  fs.writeFileSync(rebuildPath, REBUILD);
  fs.chmodSync(rebuildPath, 0o755);

  const files = fs.readdirSync(OUT).filter((name) => !name.startsWith("."));
  const total = files.reduce((sum, name) => sum + fs.statSync(path.join(OUT, name)).size, 0);
  console.log(`Exported ${files.length} files (${(total / 1024).toFixed(0)} KB) to ${OUT}`);
  for (const name of files.sort()) {
    console.log(`- ${name}`);
  }
  if (files.length > 20) {
    console.error("ERROR: more than 20 files!");
    process.exit(1);
  }
}

main();

# Rakitin database (MySQL)

This folder contains the relational version of the Rakitin catalog. It mirrors
the data used by the running demo: **240 components** (30 per category), the two
demo accounts, and any saved builds.

| File | Purpose |
| --- | --- |
| `rakitin.sql` | Full MySQL 8 / MariaDB 10.6 dump: schema, views, and seed data. |
| `queries.sql` | Example reporting and compatibility queries for the assignment demo. |

## Import

### Terminal

```bash
mysql -u root -p < database/rakitin.sql
```

The dump creates the `rakitin` database if it does not exist and switches to it.

### phpMyAdmin / XAMPP

1. Start Apache and MySQL.
2. Open <http://localhost/phpmyadmin>.
3. Create a database named `rakitin` (utf8mb4_unicode_ci).
4. Select it, open **Import**, choose `database/rakitin.sql`, then **Go**.

If your hosting account cannot run `CREATE DATABASE`, delete the
`CREATE DATABASE ...` and `USE ...` lines first, then import into the database
you already created.

### TablePlus / DBeaver

Create a MySQL connection, open `rakitin.sql`, and run the whole script.

## Schema

| Table | Rows in the dump | Description |
| --- | ---: | --- |
| `users` | 2 | Demo admin and customer accounts. Passwords are stored as scrypt hashes. |
| `components` | 240 | Catalog with category-specific specs (socket, RAM type, wattage, etc.). |
| `component_price_history` | 433 | Price snapshots collected from Tokopedia. |
| `builds` | 0 | Saved builds owned by a user. The app creates these at runtime. |
| `build_parts` | 0 | Snapshot of the eight parts inside a saved build. |

Two views are included:

- `v_catalog_overview` — component count, minimum, average, and maximum price per category.
- `v_build_summary` — build owner, total price, total power, and part count.

### ERD

```mermaid
erDiagram
    USERS ||--o{ BUILDS : owns
    BUILDS ||--|{ BUILD_PARTS : contains
    COMPONENTS ||--o{ COMPONENT_PRICE_HISTORY : tracks
    COMPONENTS ||--o{ BUILD_PARTS : "snapshot source"

    USERS {
        varchar id PK
        varchar name
        varchar email UK
        enum role
        varchar password_hash
        datetime created_at
    }

    COMPONENTS {
        varchar id PK
        varchar name
        varchar brand
        enum category
        int price
        smallint power
        smallint stock
        varchar socket
        varchar ram_type
        varchar form_factor
        smallint wattage
        smallint tdp
        tinyint igpu
        json match_tokens
        json exclude_tokens
        datetime price_updated_at
        varchar price_source
    }

    COMPONENT_PRICE_HISTORY {
        bigint id PK
        varchar component_id FK
        int price
        datetime recorded_at
    }

    BUILDS {
        varchar id PK
        varchar user_id FK
        varchar name
        int total_price
        smallint total_power
        datetime created_at
    }

    BUILD_PARTS {
        bigint id PK
        varchar build_id FK
        tinyint position
        enum category
        varchar component_id
        varchar name
        int price
        smallint power
        varchar spec
    }
```

## Design notes

- **Prices are integers in IDR**, so there are no floating-point rounding errors.
- **Timestamps are UTC** and stored as `DATETIME(3)`.
- **Category-specific fields are nullable** because one table holds eight product
  types. This keeps the catalog query simple while still allowing the
  compatibility engine to filter on `socket`, `ram_type`, `form_factor`,
  `wattage`, and `max_gpu_length`.
- **`build_parts` is a snapshot, not a live reference.** A saved build must stay
  readable after an admin deletes or changes a component, so `component_id` has
  no foreign key to `components`.
- **`match_tokens` / `exclude_tokens` are JSON arrays** used by the price scraper
  to match the right Tokopedia listing.

## Regenerate the dump

After refreshing prices or editing the catalog:

```bash
npm run db:sql
```

The script reads `data/db.json` (or `data/seed.json` when the local database has
not been created yet) and rewrites `database/rakitin.sql`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@rakitin.id` | `admin123` |
| User | `user@rakitin.id` | `user123` |

The hashes in the dump match the demo passwords, so the accounts also work if
you later connect a MySQL-backed login flow.

#!/usr/bin/env node
/**
 * Export the local JSON database to a MySQL 8 / MariaDB 10.6 SQL dump.
 *
 * Run: npm run db:sql
 * Output: database/rakitin.sql
 *
 * The dump contains the schema, all catalog rows, price history, users, and
 * saved builds. It is safe to re-run: the generated file replaces the old one.
 */
import fs from "node:fs";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";

const ROOT = process.cwd();
const DB_PATH = path.join(ROOT, "data", "db.json");
const SEED_PATH = path.join(ROOT, "data", "seed.json");
const OUT_DIR = path.join(ROOT, "database");
const OUT_PATH = path.join(OUT_DIR, "rakitin.sql");

const CATEGORIES = [
  "CPU",
  "MOTHERBOARD",
  "RAM",
  "GPU",
  "STORAGE",
  "PSU",
  "CASE",
  "COOLER",
];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function demoUsers() {
  const now = new Date().toISOString();
  const make = (id, name, email, role, password) => {
    const salt = randomBytes(16).toString("hex");
    const derived = scryptSync(password, salt, 64).toString("hex");
    return {
      id,
      name,
      email,
      role,
      createdAt: now,
      passwordHash: `${salt}:${derived}`,
    };
  };
  return [
    make("user-admin", "Admin Rakitin", "admin@rakitin.id", "admin", "admin123"),
    make("user-demo", "Raka Pratama", "user@rakitin.id", "user", "user123"),
  ];
}

const hasDb = fs.existsSync(DB_PATH);
const source = hasDb
  ? readJson(DB_PATH)
  : { users: [], components: readJson(SEED_PATH).components ?? [], builds: [] };

const users = Array.isArray(source.users) && source.users.length ? source.users : demoUsers();
const components = Array.isArray(source.components) ? source.components : [];
const builds = Array.isArray(source.builds) ? source.builds : [];

for (const component of components) {
  if (!CATEGORIES.includes(component.category)) {
    throw new Error(`Unknown category "${component.category}" on ${component.id}`);
  }
}

function sqlString(value) {
  if (value === null || value === undefined) return "NULL";
  const escaped = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "''")
    .replace(/\0/g, "\\0")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
  return `'${escaped}'`;
}

function sqlJson(value) {
  if (value === null || value === undefined) return "NULL";
  return sqlString(JSON.stringify(value));
}

function sqlInt(value, fallback = "NULL") {
  return typeof value === "number" && Number.isFinite(value)
    ? String(Math.trunc(value))
    : fallback;
}

function sqlDate(value) {
  if (!value) return "NULL";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "NULL";
  return `'${date.toISOString().slice(0, 23).replace("T", " ")}'`;
}

function insertRows(table, columns, rows, chunkSize = 40) {
  if (!rows.length) return `-- ${table}: no rows\n`;
  const columnList = columns.map((column) => `\`${column}\``).join(", ");
  const statements = [];
  for (let index = 0; index < rows.length; index += chunkSize) {
    const chunk = rows.slice(index, index + chunkSize);
    statements.push(
      `INSERT INTO \`${table}\` (${columnList}) VALUES\n${chunk.join(",\n")};`
    );
  }
  return `${statements.join("\n\n")}\n`;
}

const componentRows = components.map((component) => {
  const row = [
    sqlString(component.id),
    sqlString(component.name),
    sqlString(component.brand ?? "Unknown"),
    sqlString(component.category),
    sqlInt(component.price, "0"),
    sqlInt(component.power, "0"),
    sqlString(component.description ?? ""),
    sqlInt(component.stock, "0"),
    sqlString(component.socket),
    sqlString(component.ramType),
    sqlString(component.formFactor),
    sqlJson(component.supportedFormFactors),
    sqlInt(component.gpuLength),
    sqlInt(component.maxGpuLength),
    sqlInt(component.wattage),
    sqlString(component.efficiency),
    sqlInt(component.tdp),
    sqlJson(component.supportedSockets),
    sqlInt(component.maxTdp),
    sqlString(component.capacity),
    component.igpu === true ? "1" : "0",
    sqlString(component.marketQuery),
    sqlJson(component.matchTokens),
    sqlJson(component.excludeTokens),
    sqlDate(component.priceUpdatedAt),
    sqlString(component.priceSource ?? "manual"),
    sqlString(component.priceSourceUrl),
  ];
  return `(${row.join(", ")})`;
});

const priceRows = [];
for (const component of components) {
  for (const point of component.priceHistory ?? []) {
    const at = sqlDate(point?.at);
    if (typeof point?.price !== "number" || at === "NULL") continue;
    priceRows.push(`(${sqlString(component.id)}, ${sqlInt(point.price, "0")}, ${at})`);
  }
}

const userRows = users.map((user) => {
  const row = [
    sqlString(user.id),
    sqlString(user.name),
    sqlString(user.email),
    sqlString(user.role === "admin" ? "admin" : "user"),
    sqlString(user.passwordHash),
    sqlDate(user.createdAt) === "NULL" ? sqlDate(new Date().toISOString()) : sqlDate(user.createdAt),
  ];
  return `(${row.join(", ")})`;
});

const userIds = new Set(users.map((user) => user.id));
const buildRows = [];
const buildPartRows = [];

for (const build of builds) {
  if (!userIds.has(build.userId)) {
    console.warn(`Skipping build ${build.id}: owner ${build.userId} does not exist.`);
    continue;
  }
  buildRows.push(
    `(${[
      sqlString(build.id),
      sqlString(build.userId),
      sqlString(build.name),
      sqlInt(build.totalPrice, "0"),
      sqlInt(build.totalPower, "0"),
      sqlDate(build.createdAt) === "NULL" ? sqlDate(new Date().toISOString()) : sqlDate(build.createdAt),
    ].join(", ")})`
  );

  (build.parts ?? []).forEach((part, index) => {
    if (!CATEGORIES.includes(part.category)) return;
    buildPartRows.push(
      `(${[
        sqlString(build.id),
        String(index),
        sqlString(part.category),
        sqlString(part.componentId),
        sqlString(part.name),
        sqlString(part.brand ?? "Unknown"),
        sqlInt(part.price, "0"),
        sqlInt(part.power, "0"),
        sqlString(part.spec ?? ""),
      ].join(", ")})`
    );
  });
}

const generatedAt = new Date().toISOString();
const counts = {
  users: users.length,
  components: components.length,
  builds: buildRows.length,
  pricePoints: priceRows.length,
  buildParts: buildPartRows.length,
};

const sql = `-- ===========================================================================
-- Rakitin PC Builder - MySQL database dump
-- ===========================================================================
-- Generated : ${generatedAt}
-- Source    : ${hasDb ? "data/db.json" : "data/seed.json"}
-- Engine    : MySQL 8.0+ / MariaDB 10.6+ (InnoDB, utf8mb4)
--
-- Contents  : ${counts.users} users, ${counts.components} components,
--             ${counts.builds} saved builds, ${counts.buildParts} build parts,
--             ${counts.pricePoints} price-history points
--
-- Import (terminal):
--   mysql -u root -p < database/rakitin.sql
--
-- Import (phpMyAdmin):
--   Import -> choose database/rakitin.sql -> Go
--
-- Demo accounts:
--   admin@rakitin.id / admin123  (admin)
--   user@rakitin.id  / user123   (user)
-- ===========================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS \`rakitin\`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE \`rakitin\`;

DROP VIEW IF EXISTS \`v_build_summary\`;
DROP VIEW IF EXISTS \`v_catalog_overview\`;
DROP TABLE IF EXISTS \`build_parts\`;
DROP TABLE IF EXISTS \`builds\`;
DROP TABLE IF EXISTS \`component_price_history\`;
DROP TABLE IF EXISTS \`components\`;
DROP TABLE IF EXISTS \`users\`;

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
CREATE TABLE \`users\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`name\` VARCHAR(120) NOT NULL,
  \`email\` VARCHAR(190) NOT NULL,
  \`role\` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`created_at\` DATETIME(3) NOT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_users_email\` (\`email\`),
  KEY \`idx_users_role\` (\`role\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- components
-- ---------------------------------------------------------------------------
CREATE TABLE \`components\` (
  \`id\` VARCHAR(100) NOT NULL,
  \`name\` VARCHAR(190) NOT NULL,
  \`brand\` VARCHAR(80) NOT NULL,
  \`category\` ENUM('CPU', 'MOTHERBOARD', 'RAM', 'GPU', 'STORAGE', 'PSU', 'CASE', 'COOLER') NOT NULL,
  \`price\` INT UNSIGNED NOT NULL DEFAULT 0,
  \`power\` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  \`description\` TEXT NOT NULL,
  \`stock\` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  \`socket\` VARCHAR(40) DEFAULT NULL,
  \`ram_type\` VARCHAR(20) DEFAULT NULL,
  \`form_factor\` VARCHAR(40) DEFAULT NULL,
  \`supported_form_factors\` JSON DEFAULT NULL,
  \`gpu_length\` SMALLINT UNSIGNED DEFAULT NULL,
  \`max_gpu_length\` SMALLINT UNSIGNED DEFAULT NULL,
  \`wattage\` SMALLINT UNSIGNED DEFAULT NULL,
  \`efficiency\` VARCHAR(40) DEFAULT NULL,
  \`tdp\` SMALLINT UNSIGNED DEFAULT NULL,
  \`supported_sockets\` JSON DEFAULT NULL,
  \`max_tdp\` SMALLINT UNSIGNED DEFAULT NULL,
  \`capacity\` VARCHAR(80) DEFAULT NULL,
  \`igpu\` TINYINT(1) NOT NULL DEFAULT 0,
  \`market_query\` VARCHAR(255) DEFAULT NULL,
  \`match_tokens\` JSON DEFAULT NULL,
  \`exclude_tokens\` JSON DEFAULT NULL,
  \`price_updated_at\` DATETIME(3) DEFAULT NULL,
  \`price_source\` VARCHAR(40) NOT NULL DEFAULT 'manual',
  \`price_source_url\` VARCHAR(512) DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`idx_components_category\` (\`category\`),
  KEY \`idx_components_brand\` (\`brand\`),
  KEY \`idx_components_price\` (\`price\`),
  FULLTEXT KEY \`ft_components_search\` (\`name\`, \`description\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- component_price_history
-- ---------------------------------------------------------------------------
CREATE TABLE \`component_price_history\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`component_id\` VARCHAR(100) NOT NULL,
  \`price\` INT UNSIGNED NOT NULL,
  \`recorded_at\` DATETIME(3) NOT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`idx_price_history_component\` (\`component_id\`, \`recorded_at\`),
  CONSTRAINT \`fk_price_history_component\`
    FOREIGN KEY (\`component_id\`) REFERENCES \`components\` (\`id\`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- builds
-- ---------------------------------------------------------------------------
CREATE TABLE \`builds\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`user_id\` VARCHAR(64) NOT NULL,
  \`name\` VARCHAR(80) NOT NULL,
  \`total_price\` INT UNSIGNED NOT NULL DEFAULT 0,
  \`total_power\` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  \`created_at\` DATETIME(3) NOT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`idx_builds_user_created\` (\`user_id\`, \`created_at\`),
  CONSTRAINT \`fk_builds_user\`
    FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- build_parts
-- Saved builds keep a snapshot of each part, so component_id intentionally has
-- no foreign key: a saved build must stay readable after a part is deleted.
-- ---------------------------------------------------------------------------
CREATE TABLE \`build_parts\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`build_id\` VARCHAR(64) NOT NULL,
  \`position\` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  \`category\` ENUM('CPU', 'MOTHERBOARD', 'RAM', 'GPU', 'STORAGE', 'PSU', 'CASE', 'COOLER') NOT NULL,
  \`component_id\` VARCHAR(100) NOT NULL,
  \`name\` VARCHAR(190) NOT NULL,
  \`brand\` VARCHAR(80) NOT NULL,
  \`price\` INT UNSIGNED NOT NULL DEFAULT 0,
  \`power\` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  \`spec\` VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_build_parts_position\` (\`build_id\`, \`position\`),
  KEY \`idx_build_parts_component\` (\`component_id\`),
  CONSTRAINT \`fk_build_parts_build\`
    FOREIGN KEY (\`build_id\`) REFERENCES \`builds\` (\`id\`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Views
-- ---------------------------------------------------------------------------
CREATE VIEW \`v_catalog_overview\` AS
SELECT
  \`category\`,
  COUNT(*) AS \`component_count\`,
  MIN(\`price\`) AS \`min_price\`,
  ROUND(AVG(\`price\`)) AS \`avg_price\`,
  MAX(\`price\`) AS \`max_price\`
FROM \`components\`
GROUP BY \`category\`;

CREATE VIEW \`v_build_summary\` AS
SELECT
  b.\`id\`,
  b.\`name\`,
  u.\`name\` AS \`owner_name\`,
  u.\`email\` AS \`owner_email\`,
  b.\`total_price\`,
  b.\`total_power\`,
  COUNT(bp.\`id\`) AS \`part_count\`,
  b.\`created_at\`
FROM \`builds\` b
JOIN \`users\` u ON u.\`id\` = b.\`user_id\`
LEFT JOIN \`build_parts\` bp ON bp.\`build_id\` = b.\`id\`
GROUP BY b.\`id\`, b.\`name\`, u.\`name\`, u.\`email\`, b.\`total_price\`, b.\`total_power\`, b.\`created_at\`;

-- ---------------------------------------------------------------------------
-- Data
-- ---------------------------------------------------------------------------
START TRANSACTION;

${insertRows("users", ["id", "name", "email", "role", "password_hash", "created_at"], userRows, 20)}
${insertRows(
  "components",
  [
    "id",
    "name",
    "brand",
    "category",
    "price",
    "power",
    "description",
    "stock",
    "socket",
    "ram_type",
    "form_factor",
    "supported_form_factors",
    "gpu_length",
    "max_gpu_length",
    "wattage",
    "efficiency",
    "tdp",
    "supported_sockets",
    "max_tdp",
    "capacity",
    "igpu",
    "market_query",
    "match_tokens",
    "exclude_tokens",
    "price_updated_at",
    "price_source",
    "price_source_url",
  ],
  componentRows,
  20
)}
${insertRows("component_price_history", ["component_id", "price", "recorded_at"], priceRows, 60)}
${insertRows(
  "builds",
  ["id", "user_id", "name", "total_price", "total_power", "created_at"],
  buildRows,
  20
)}
${insertRows(
  "build_parts",
  ["build_id", "position", "category", "component_id", "name", "brand", "price", "power", "spec"],
  buildPartRows,
  40
)}
COMMIT;

SET FOREIGN_KEY_CHECKS = 1;

-- End of dump.
`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_PATH, sql, "utf8");

const relative = path.relative(ROOT, OUT_PATH);
console.log(`Wrote ${relative} (${(Buffer.byteLength(sql) / 1024).toFixed(1)} KB)`);
console.log(
  `Contents: ${counts.users} users, ${counts.components} components, ${counts.builds} builds, ${counts.pricePoints} price points.`
);

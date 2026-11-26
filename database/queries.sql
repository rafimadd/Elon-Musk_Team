-- ===========================================================================
-- Rakitin PC Builder - example queries
-- Run after importing database/rakitin.sql
-- ===========================================================================
USE `rakitin`;

-- 1. Catalog size and price range per category
SELECT
  `category`,
  COUNT(*) AS `component_count`,
  CONCAT('Rp', FORMAT(MIN(`price`), 0)) AS `cheapest`,
  CONCAT('Rp', FORMAT(ROUND(AVG(`price`)), 0)) AS `average`,
  CONCAT('Rp', FORMAT(MAX(`price`), 0)) AS `most_expensive`
FROM `components`
GROUP BY `category`
ORDER BY FIELD(`category`, 'CPU', 'MOTHERBOARD', 'RAM', 'GPU', 'STORAGE', 'PSU', 'CASE', 'COOLER');

-- 2. Ten most expensive components
SELECT `id`, `name`, `brand`, `category`, `price`
FROM `components`
ORDER BY `price` DESC
LIMIT 10;

-- 3. AM5 CPU + motherboard combinations (socket compatibility)
SELECT
  c.`name` AS `cpu`,
  m.`name` AS `motherboard`,
  c.`price` + m.`price` AS `combined_price`
FROM `components` c
JOIN `components` m
  ON m.`category` = 'MOTHERBOARD'
 AND m.`socket` = c.`socket`
WHERE c.`category` = 'CPU'
  AND c.`socket` = 'AM5'
ORDER BY `combined_price`
LIMIT 10;

-- 4. Saved build summary
SELECT * FROM `v_build_summary`
ORDER BY `created_at` DESC;

-- 5. Components that have never been saved into a build
SELECT c.`id`, c.`name`, c.`category`
FROM `components` c
LEFT JOIN `build_parts` bp ON bp.`component_id` = c.`id`
WHERE bp.`id` IS NULL
ORDER BY c.`category`, c.`name`
LIMIT 25;

-- 6. Latest price drops (MySQL 8 / MariaDB 10.2+ window functions)
WITH `ranked` AS (
  SELECT
    `component_id`,
    `price`,
    `recorded_at`,
    LAG(`price`) OVER (
      PARTITION BY `component_id`
      ORDER BY `recorded_at`
    ) AS `previous_price`
  FROM `component_price_history`
)
SELECT
  c.`name`,
  r.`previous_price`,
  r.`price` AS `new_price`,
  r.`previous_price` - r.`price` AS `drop_amount`,
  r.`recorded_at`
FROM `ranked` r
JOIN `components` c ON c.`id` = r.`component_id`
WHERE r.`previous_price` IS NOT NULL
  AND r.`price` < r.`previous_price`
ORDER BY `drop_amount` DESC
LIMIT 10;

-- 7. Brands with at least three components, ranked by average price
SELECT
  `brand`,
  COUNT(*) AS `component_count`,
  CONCAT('Rp', FORMAT(ROUND(AVG(`price`)), 0)) AS `average_price`
FROM `components`
GROUP BY `brand`
HAVING COUNT(*) >= 3
ORDER BY AVG(`price`) DESC
LIMIT 15;

-- 8. PSUs that cover a 450 W build with 30% headroom
SELECT `id`, `name`, `wattage`, `efficiency`, `price`
FROM `components`
WHERE `category` = 'PSU'
  AND `wattage` >= 450 * 1.3
ORDER BY `wattage`, `price`
LIMIT 10;

-- 9. Full-text search for DDR5 memory
SELECT `id`, `name`, `brand`, `price`
FROM `components`
WHERE `category` = 'RAM'
  AND MATCH(`name`, `description`) AGAINST ('DDR5' IN NATURAL LANGUAGE MODE)
ORDER BY `price`
LIMIT 10;

-- 10. CPUs with integrated graphics
SELECT `id`, `name`, `brand`, `price`, `socket`
FROM `components`
WHERE `category` = 'CPU'
  AND `igpu` = 1
ORDER BY `price`;

-- 11. Price history for one component
SELECT `price`, `recorded_at`
FROM `component_price_history`
WHERE `component_id` = 'cpu-r5-5500'
ORDER BY `recorded_at`;

-- 12. Catalog overview view
SELECT * FROM `v_catalog_overview`
ORDER BY `component_count` DESC;

#!/usr/bin/env node
/**
 * Second catalog expansion: adds 64 more real components (8 per category),
 * bringing the catalog to 160 models (20 per category).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SEED_PATH = path.join(ROOT, "data", "seed.json");
const DB_PATH = path.join(ROOT, "data", "db.json");
const now = new Date().toISOString();

const excludesCommon = ["tray", "laptop", "pc", "build", "rakitan"];

function cpu(id, name, price, power, description, socket, tdp, capacity, igpu, query, tokens) {
  return {
    id, name, brand: name.startsWith("AMD") ? "AMD" : "Intel", category: "CPU",
    price, power, description, stock: 6, socket, tdp, capacity, igpu,
    marketQuery: query, matchTokens: tokens, excludeTokens: excludesCommon,
  };
}
function motherboard(id, name, brand, price, power, description, socket, ramType, formFactor, query, tokens) {
  return {
    id, name, brand, category: "MOTHERBOARD", price, power, description, stock: 6,
    socket, ramType, formFactor, marketQuery: query, matchTokens: tokens,
    excludeTokens: ["pc", "build", "rakitan"],
  };
}
function ram(id, name, brand, price, power, description, ramType, capacity, query, tokens, excludeTokens) {
  return {
    id, name, brand, category: "RAM", price, power, description, stock: 8,
    ramType, capacity, marketQuery: query, matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["sodimm", "laptop"],
  };
}
function gpu(id, name, brand, price, power, description, gpuLength, capacity, query, tokens, excludeTokens) {
  return {
    id, name, brand, category: "GPU", price, power, description, stock: 5,
    gpuLength, capacity, marketQuery: query, matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["laptop", "pc", "rakitan", "bekas", "build"],
  };
}
function storage(id, name, brand, price, power, description, capacity, query, tokens, excludeTokens) {
  return {
    id, name, brand, category: "STORAGE", price, power, description, stock: 9,
    capacity, marketQuery: query, matchTokens: tokens, excludeTokens: excludeTokens ?? [],
  };
}
function psu(id, name, brand, price, description, wattage, efficiency, query, tokens) {
  return {
    id, name, brand, category: "PSU", price, power: 0, description, stock: 6,
    wattage, efficiency, marketQuery: query, matchTokens: tokens,
    excludeTokens: ["pc", "rakitan", "build"],
  };
}
function pcCase(id, name, brand, price, description, supportedFormFactors, maxGpuLength, query, tokens, excludeTokens) {
  return {
    id, name, brand, category: "CASE", price, power: 5, description, stock: 6,
    supportedFormFactors, maxGpuLength, marketQuery: query, matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["fan", "pc", "build", "rakitan"],
  };
}
function cooler(id, name, brand, price, power, description, supportedSockets, maxTdp, query, tokens, excludeTokens) {
  return {
    id, name, brand, category: "COOLER", price, power, description, stock: 8,
    supportedSockets, maxTdp, marketQuery: query, matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["laptop"],
  };
}

const NEW_COMPONENTS = [
  // CPUs
  cpu("cpu-r5-7600", "AMD Ryzen 5 7600", 3600000, 65,
    "Six Zen 4 cores with integrated graphics. A balanced AM5 entry for gaming and everyday work.",
    "AM5", 65, "6C/12T", true, "amd ryzen 5 7600 box", ["7600"]),
  cpu("cpu-r7-7700", "AMD Ryzen 7 7700", 4800000, 65,
    "Eight efficient Zen 4 cores for gaming and content creation. Comes with a stock cooler.",
    "AM5", 65, "8C/16T", true, "amd ryzen 7 7700 box", ["7700"]),
  cpu("cpu-r9-7950x3d", "AMD Ryzen 9 7950X3D", 10500000, 120,
    "Sixteen cores with 3D V-Cache. A previous-gen flagship that still excels at gaming and rendering.",
    "AM5", 120, "16C/32T", true, "amd ryzen 9 7950x3d box", ["7950x3d"]),
  cpu("cpu-i5-14600k", "Intel Core i5-14600K", 4500000, 125,
    "Fourteen cores with high clocks for gaming and multitasking. Needs a capable cooler and Z790/B760 board.",
    "LGA1700", 125, "14C/20T", true, "intel core i5 14600k box", ["14600k"]),
  cpu("cpu-i7-14700k", "Intel Core i7-14700K", 5800000, 125,
    "Twenty cores for heavy productivity and high-refresh gaming. A strong LGA1700 all-rounder.",
    "LGA1700", 125, "20C/28T", true, "intel core i7 14700k box", ["14700k"]),
  cpu("cpu-i5-12400f", "Intel Core i5-12400F", 1900000, 65,
    "A proven budget six-core CPU for 1080p gaming. No integrated graphics, so pair it with a GPU.",
    "LGA1700", 65, "6C/12T", false, "intel core i5 12400f box", ["12400f"]),
  cpu("cpu-r5-5500", "AMD Ryzen 5 5500", 1300000, 65,
    "The most affordable six-core AM4 option. Great for entry gaming with a dedicated graphics card.",
    "AM4", 65, "6C/12T", false, "amd ryzen 5 5500 box", ["5500"]),
  cpu("cpu-r7-5800x3d", "AMD Ryzen 7 5800X3D", 4200000, 105,
    "The original AM4 3D V-Cache gaming chip. A huge upgrade for older Ryzen platforms.",
    "AM4", 105, "8C/16T", false, "amd ryzen 7 5800x3d box", ["5800x3d"]),

  // Motherboards
  motherboard("mb-b650e-strix", "ASUS ROG Strix B650E-F Gaming WiFi", "ASUS", 4500000, 35,
    "Premium B650E ATX with PCIe 5.0, strong VRM, and WiFi 6E. Built for high-end AM5 gaming.",
    "AM5", "DDR5", "ATX", "asus rog strix b650e-f gaming wifi", ["b650e", "strix"]),
  motherboard("mb-b650m-ds3h", "Gigabyte B650M DS3H", "Gigabyte", 1900000, 30,
    "A dependable budget B650M with DDR5 and PCIe 4.0. A smart base for compact AM5 builds.",
    "AM5", "DDR5", "mATX", "gigabyte b650m ds3h", ["b650m", "ds3h"]),
  motherboard("mb-x870-pro-rs", "ASRock X870 Pro RS WiFi", "ASRock", 4200000, 40,
    "X870 ATX with USB4, PCIe 5.0, and WiFi 7. A modern foundation for Ryzen 9000.",
    "AM5", "DDR5", "ATX", "asrock x870 pro rs wifi", ["x870", "pro rs"]),
  motherboard("mb-b760-tomahawk-d4", "MSI MAG B760 Tomahawk WiFi DDR4", "MSI", 3200000, 30,
    "A beefy B760 ATX board with DDR4 support. Great for Intel 12th–14th gen value builds.",
    "LGA1700", "DDR4", "ATX", "msi mag b760 tomahawk wifi ddr4", ["b760", "tomahawk"]),
  motherboard("mb-z790-ud-ax", "Gigabyte Z790 UD AX", "Gigabyte", 3800000, 35,
    "Z790 ATX with DDR5, WiFi 6E, and room for overclocking. A solid Intel performance base.",
    "LGA1700", "DDR5", "ATX", "gigabyte z790 ud ax", ["z790", "ud ax"]),
  motherboard("mb-h610m-e-d4", "ASUS Prime H610M-E D4", "ASUS", 1100000, 25,
    "A budget H610M with DDR4. Enough for office PCs and entry gaming builds.",
    "LGA1700", "DDR4", "mATX", "asus prime h610m-e d4", ["h610m"]),
  motherboard("mb-b550m-pro4", "ASRock B550M Pro4", "ASRock", 1400000, 30,
    "A proven AM4 mATX board with solid I/O and PCIe 4.0. Affordable and reliable.",
    "AM4", "DDR4", "mATX", "asrock b550m pro4", ["b550m", "pro4"]),
  motherboard("mb-b550-aorus-elite", "Gigabyte B550 Aorus Elite V2", "Gigabyte", 1800000, 35,
    "Full-size B550 with a strong VRM and clean layout. A long-lived AM4 foundation.",
    "AM4", "DDR4", "ATX", "gigabyte b550 aorus elite v2", ["b550", "aorus elite"]),

  // RAM
  ram("ram-ddr5-16-beast", "Kingston Fury Beast 16GB DDR5-5600", "Kingston", 3200000, 6,
    "16GB DDR5-5600 with a low-profile heatsink. A clean fit for compact AM5 builds.",
    "DDR5", "16 GB (2x8)", "kingston fury beast 16gb ddr5 5600", ["fury", "16gb", "ddr5"],
    ["sodimm", "laptop", "32gb"]),
  ram("ram-ddr5-32-dominator", "Corsair Dominator Titanium 32GB DDR5-6000", "Corsair", 9500000, 8,
    "Premium 32GB DDR5-6000 with DHX cooling and RGB. For showcase builds and overclocking.",
    "DDR5", "32 GB (2x16)", "corsair dominator titanium 32gb ddr5 6000", ["dominator", "32gb"],
    ["sodimm", "laptop", "64gb"]),
  ram("ram-ddr5-32-trident-6400", "G.Skill Trident Z5 RGB 32GB DDR5-6400", "G.Skill", 8500000, 8,
    "32GB DDR5-6400 with tight timings and RGB. High bandwidth for gaming and creative apps.",
    "DDR5", "32 GB (2x16)", "gskill trident z5 rgb 32gb ddr5 6400", ["trident", "32gb"],
    ["sodimm", "laptop", "64gb"]),
  ram("ram-ddr5-16-delta", "TeamGroup T-Force Delta RGB 16GB DDR5-6000", "TeamGroup", 3800000, 6,
    "A 16GB DDR5-6000 RGB kit. Enough for 1080p and 1440p gaming with a clean look.",
    "DDR5", "16 GB (2x8)", "t-force delta 16gb ddr5 6000", ["delta", "16gb"],
    ["sodimm", "laptop", "32gb"]),
  ram("ram-ddr4-16-vengeance-3600", "Corsair Vengeance LPX 16GB DDR4-3600", "Corsair", 1800000, 6,
    "16GB DDR4-3600 with low-profile heatspreaders. A fast, affordable AM4 or LGA1700 DDR4 kit.",
    "DDR4", "16 GB (2x8)", "corsair vengeance lpx 16gb ddr4 3600", ["vengeance", "16gb", "ddr4"],
    ["sodimm", "laptop", "32gb", "ddr5"]),
  ram("ram-ddr4-32-fury-3600", "Kingston Fury Beast 32GB DDR4-3600", "Kingston", 3500000, 8,
    "32GB DDR4-3600 for heavy multitasking and gaming. A strong value upgrade for AM4.",
    "DDR4", "32 GB (2x16)", "kingston fury beast 32gb ddr4 3600", ["fury", "32gb", "ddr4"],
    ["sodimm", "laptop", "16gb", "ddr5"]),
  ram("ram-ddr4-32-ripjaws-3600", "G.Skill Ripjaws V 32GB DDR4-3600", "G.Skill", 3300000, 8,
    "A proven 32GB DDR4-3600 kit with a classic low-profile design. Great for AM4 workstations.",
    "DDR4", "32 GB (2x16)", "gskill ripjaws v 32gb ddr4 3600", ["ripjaws", "32gb", "ddr4"],
    ["sodimm", "laptop", "16gb", "ddr5"]),
  ram("ram-ddr4-16-vulcan-z", "TeamGroup T-Force Vulcan Z 16GB DDR4-3200", "TeamGroup", 1600000, 5,
    "A budget 16GB DDR4-3200 kit with a clean heatsink. A dependable entry choice.",
    "DDR4", "16 GB (2x8)", "t-force vulcan z 16gb ddr4 3200", ["vulcan", "16gb", "ddr4"],
    ["sodimm", "laptop", "32gb", "ddr5"]),

  // GPUs
  gpu("gpu-rtx4080s", "NVIDIA GeForce RTX 4080 Super 16GB", "NVIDIA", 22000000, 320,
    "Previous-gen flagship with 16GB VRAM. Excellent 4K raster and ray tracing performance.",
    310, "16 GB GDDR6X", "nvidia rtx 4080 super 16gb", ["4080", "super"]),
  gpu("gpu-rtx4070tis", "NVIDIA GeForce RTX 4070 Ti Super 16GB", "NVIDIA", 15500000, 285,
    "16GB Ada card for high-refresh 1440p and entry 4K. A strong creator and gaming GPU.",
    305, "16 GB GDDR6X", "nvidia rtx 4070 ti super 16gb", ["4070", "ti", "super"]),
  gpu("gpu-rtx4060", "NVIDIA GeForce RTX 4060 8GB", "NVIDIA", 5500000, 115,
    "Efficient 1080p card with DLSS 3. Great for esports and compact gaming builds.",
    245, "8 GB GDDR6", "nvidia rtx 4060 8gb", ["4060", "8gb"], ["laptop", "pc", "rakitan", "bekas", "build", "ti"]),
  gpu("gpu-rx7900xtx", "AMD Radeon RX 7900 XTX 24GB", "AMD", 16500000, 355,
    "RDNA 3 flagship with 24GB VRAM. Powerful for 4K gaming and heavy rendering.",
    320, "24 GB GDDR6", "amd radeon rx 7900 xtx 24gb", ["7900", "xtx"]),
  gpu("gpu-rx7800xt", "AMD Radeon RX 7800 XT 16GB", "AMD", 9500000, 263,
    "16GB RDNA 3 card for 1440p high settings. Excellent value per frame.",
    280, "16 GB GDDR6", "amd radeon rx 7800 xt 16gb", ["7800", "xt"], ["laptop", "pc", "rakitan", "bekas", "build", "xtx"]),
  gpu("gpu-rx6600", "AMD Radeon RX 6600 8GB", "AMD", 3800000, 132,
    "A budget 1080p RDNA 2 card. Efficient and easy to fit in smaller cases.",
    220, "8 GB GDDR6", "amd radeon rx 6600 8gb", ["6600", "8gb"]),
  gpu("gpu-arc-a750", "Intel Arc A750 8GB", "Intel", 3500000, 225,
    "Intel's 8GB value card with strong media engines. A capable 1080p alternative.",
    270, "8 GB GDDR6", "intel arc a750 8gb", ["a750"]),
  gpu("gpu-rtx3060", "NVIDIA GeForce RTX 3060 12GB", "NVIDIA", 4500000, 170,
    "A dependable 12GB card for 1080p gaming and content creation. Still a solid value.",
    242, "12 GB GDDR6", "nvidia rtx 3060 12gb", ["3060", "12gb"], ["laptop", "pc", "rakitan", "bekas", "build", "ti"]),

  // Storage
  storage("storage-990pro-4tb", "Samsung 990 Pro 4TB", "Samsung", 6500000, 8,
    "Flagship Gen4 NVMe with 4TB capacity. For huge game libraries and 4K editing.",
    "4 TB NVMe Gen4", "samsung 990 pro 4tb", ["990", "pro", "4tb"], ["1tb", "2tb"]),
  storage("storage-sn850x-4tb", "WD Black SN850X 4TB", "Western Digital", 6800000, 8,
    "Enthusiast Gen4 NVMe with 4TB of space. Built for large projects and fast loading.",
    "4 TB NVMe Gen4", "wd black sn850x 4tb", ["sn850x", "4tb"], ["1tb", "2tb"]),
  storage("storage-p3plus-2tb", "Crucial P3 Plus 2TB", "Crucial", 1900000, 6,
    "Affordable 2TB Gen4 NVMe. Plenty of room for games and media without breaking the bank.",
    "2 TB NVMe Gen4", "crucial p3 plus 2tb", ["p3", "2tb"], ["1tb", "4tb"]),
  storage("storage-kc3000", "Kingston KC3000 1TB", "Kingston", 1600000, 6,
    "High-performance Gen4 NVMe with DRAM. A fast, reliable boot drive.",
    "1 TB NVMe Gen4", "kingston kc3000 1tb", ["kc3000", "1tb"], ["2tb", "4tb"]),
  storage("storage-barracuda-4tb", "Seagate Barracuda 4TB HDD", "Seagate", 1600000, 8,
    "A 4TB magnetic drive for archives and bulk storage. Not intended as a boot drive.",
    "4 TB HDD 5400rpm", "seagate barracuda 4tb", ["barracuda", "4tb"], ["2tb", "8tb"]),
  storage("storage-wdblue-2tb", "WD Blue 2TB HDD", "Western Digital", 1100000, 7,
    "A reliable 2TB HDD for backups, photos, and extra storage.",
    "2 TB HDD 7200rpm", "wd blue 2tb hdd", ["blue", "2tb"], ["1tb", "4tb"]),
  storage("storage-870qvo", "Samsung 870 QVO 1TB SATA", "Samsung", 1300000, 3,
    "A 1TB SATA SSD for older systems and extra storage. Quiet and dependable.",
    "1 TB SATA", "samsung 870 qvo 1tb", ["870", "qvo", "1tb"], ["2tb", "4tb"]),
  storage("storage-extremepro", "SanDisk Extreme Pro 1TB NVMe", "SanDisk", 1800000, 6,
    "A fast Gen4 NVMe drive for gaming and creative work. Compact and efficient.",
    "1 TB NVMe Gen4", "sandisk extreme pro 1tb nvme", ["extreme", "pro", "1tb"], ["2tb", "4tb"]),

  // PSUs
  psu("psu-rm850x", "Corsair RM850x 850W 80+ Gold", "Corsair", 2300000,
    "850W fully modular Gold with a quiet fan and generous headroom for high-end GPUs.",
    850, "80+ Gold", "corsair rm850x 850w", ["rm850x"]),
  psu("psu-prime-gx850", "Seasonic Prime GX-850 850W 80+ Gold", "Seasonic", 2800000,
    "Premium 850W Gold with Seasonic's Prime platform. Stable and efficient.",
    850, "80+ Gold", "seasonic prime gx-850 850w", ["gx-850"]),
  psu("psu-pure-power-12m-850", "be quiet! Pure Power 12 M 850W 80+ Gold", "be quiet!", 2200000,
    "Quiet 850W Gold with modular cables and ATX 3.0 support.",
    850, "80+ Gold", "be quiet pure power 12 m 850w", ["pure", "power", "850w"]),
  psu("psu-mpg-a850g", "MSI MPG A850G PCIE5 850W 80+ Gold", "MSI", 2100000,
    "850W Gold with native PCIe 5.0 support. A practical choice for modern GPUs.",
    850, "80+ Gold", "msi mpg a850g pcie5", ["a850g"]),
  psu("psu-mwe750", "Cooler Master MWE 750 V2 750W 80+ Bronze", "Cooler Master", 1000000,
    "750W Bronze with a durable design. Enough for mid-range gaming builds.",
    750, "80+ Bronze", "cooler master mwe 750 v2", ["mwe", "750"]),
  psu("psu-cx650", "Corsair CX650 650W 80+ Bronze", "Corsair", 900000,
    "A reliable 650W Bronze unit for 1080p builds with mid-range graphics.",
    650, "80+ Bronze", "corsair cx650 650w", ["cx650"]),
  psu("psu-gf-a3-850", "Thermaltake Toughpower GF A3 850W 80+ Gold", "Thermaltake", 1700000,
    "850W Gold with ATX 3.0 and a 12VHPWR cable. Ready for modern high-end cards.",
    850, "80+ Gold", "thermaltake toughpower gf a3 850w", ["gf", "a3", "850w"]),
  psu("psu-edge1000", "Lian Li Edge 1000W 80+ Platinum", "Lian Li", 2800000,
    "1000W Platinum with side-mounted connectors. A clean choice for showcase builds.",
    1000, "80+ Platinum", "lian li edge 1000w", ["edge", "1000w"]),

  // Cases
  pcCase("case-lancool3", "Lian Li Lancool III", "Lian Li", 2400000,
    "A spacious airflow-focused mid-tower with flexible fan and radiator support.",
    ["ATX", "mATX", "ITX"], 435, "lian li lancool iii", ["lancool", "iii"], ["fan", "pc", "build", "rakitan", "216"]),
  pcCase("case-h9flow", "NZXT H9 Flow", "NZXT", 2700000,
    "A dual-chamber panorama case with excellent airflow and room for large GPUs.",
    ["ATX", "mATX", "ITX"], 435, "nzxt h9 flow", ["h9", "flow"], ["fan", "pc", "build", "rakitan", "h7"]),
  pcCase("case-5000d", "Corsair 5000D Airflow", "Corsair", 2500000,
    "A roomy mid-tower with a mesh front and extensive cooling options.",
    ["ATX", "mATX", "ITX"], 420, "corsair 5000d airflow", ["5000d", "airflow"], ["fan", "pc", "build", "rakitan", "4000d"]),
  pcCase("case-meshify2", "Fractal Design Meshify 2", "Fractal Design", 2800000,
    "A modular mid-tower with a mesh front and superb airflow. Built for big builds.",
    ["ATX", "mATX", "ITX"], 460, "fractal design meshify 2", ["meshify", "2"], ["fan", "pc", "build", "rakitan", "mini", "nano"]),
  pcCase("case-td500-v2", "Cooler Master TD500 Mesh V2", "Cooler Master", 1500000,
    "Mesh front, three ARGB fans, and a clean build-friendly interior.",
    ["ATX", "mATX", "ITX"], 410, "cooler master td500 mesh v2", ["td500", "v2"], ["fan", "pc", "build", "rakitan"]),
  pcCase("case-sky2", "Montech Sky Two", "Montech", 1300000,
    "A panoramic dual-chamber case with four fans and strong value.",
    ["ATX", "mATX", "ITX"], 400, "montech sky two", ["sky", "two"], ["fan", "pc", "build", "rakitan"]),
  pcCase("case-purebase500dx", "be quiet! Pure Base 500DX", "be quiet!", 1600000,
    "A quiet mid-tower with ARGB lighting and a mesh front for airflow.",
    ["ATX", "mATX", "ITX"], 369, "be quiet pure base 500dx", ["pure", "base", "500dx"], ["fan", "pc", "build", "rakitan"]),
  pcCase("case-ch560", "DeepCool CH560 Digital", "DeepCool", 1200000,
    "A mesh-front ATX case with digital temperature display and four fans.",
    ["ATX", "mATX", "ITX"], 380, "deepcool ch560 digital", ["ch560"], ["fan", "pc", "build", "rakitan"]),

  // Coolers
  cooler("cooler-assassin-x120", "Thermalright Assassin X 120 R SE", "Thermalright", 350000, 5,
    "A budget single-tower cooler with excellent value for 65W–125W CPUs.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 180, "thermalright assassin x 120 r se", ["assassin", "120"]),
  cooler("cooler-ls520", "DeepCool LS520 SE 240mm AIO", "DeepCool", 900000, 10,
    "A 240mm AIO with RGB and solid cooling for mid-range to high-end CPUs.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 250, "deepcool ls520 se", ["ls520"]),
  cooler("cooler-kraken240", "NZXT Kraken 240", "NZXT", 2200000, 12,
    "A 240mm AIO with an LCD display and clean NZXT design.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 280, "nzxt kraken 240", ["kraken", "240"], ["laptop", "360"]),
  cooler("cooler-h150i", "Corsair iCUE H150i Elite 360", "Corsair", 2800000, 16,
    "A 360mm AIO with RGB and strong cooling for flagship CPUs.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 350, "corsair icue h150i elite", ["h150i"]),
  cooler("cooler-darkrock4", "be quiet! Dark Rock 4", "be quiet!", 1200000, 6,
    "A quiet single-tower air cooler with premium build quality.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 200, "be quiet dark rock 4", ["dark", "rock", "4"]),
  cooler("cooler-ml240l", "Cooler Master ML240L V2", "Cooler Master", 800000, 10,
    "A 240mm AIO with RGB. A budget entry into liquid cooling.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 250, "cooler master ml240l v2", ["ml240l"]),
  cooler("cooler-se214xt", "ID-Cooling SE-214-XT", "ID-Cooling", 300000, 5,
    "A 4-heatpipe tower cooler with RGB. Great value for entry builds.",
    ["AM4", "AM5", "LGA1700", "LGA1200"], 180, "id-cooling se-214-xt", ["se-214"]),
  cooler("cooler-nhu12s", "Noctua NH-U12S Redux", "Noctua", 900000, 5,
    "A compact 120mm tower cooler with Noctua reliability and low noise.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"], 180, "noctua nh-u12s redux", ["nh-u12s"]),
];

const CATEGORY_ORDER = ["CPU", "MOTHERBOARD", "RAM", "GPU", "STORAGE", "PSU", "CASE", "COOLER"];

function withTimestamps(component) {
  return {
    ...component,
    priceUpdatedAt: now,
    priceSource: "estimated",
    priceHistory: [{ price: component.price, at: now }],
  };
}

const seed = JSON.parse(fs.readFileSync(SEED_PATH, "utf8"));
const existingIds = new Set(seed.components.map((component) => component.id));
for (const component of NEW_COMPONENTS) {
  if (existingIds.has(component.id)) continue;
  seed.components.push(withTimestamps(component));
  existingIds.add(component.id);
}
seed.components.sort((a, b) => {
  const categoryDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
  return categoryDiff !== 0 ? categoryDiff : a.price - b.price;
});
seed.generatedAt = now;
fs.writeFileSync(SEED_PATH, JSON.stringify(seed, null, 2) + "\n");

const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
const dbById = new Map(db.components.map((component) => [component.id, component]));
const preservedPriceFields = ["price", "stock", "priceUpdatedAt", "priceSource", "priceSourceUrl", "priceHistory"];
for (const seedComponent of seed.components) {
  const existing = dbById.get(seedComponent.id);
  if (!existing) {
    db.components.push({ ...seedComponent });
    continue;
  }
  const preserved = Object.fromEntries(
    preservedPriceFields.filter((field) => existing[field] !== undefined).map((field) => [field, existing[field]])
  );
  Object.assign(existing, seedComponent, preserved);
}
db.components.sort((a, b) => {
  const categoryDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
  return categoryDiff !== 0 ? categoryDiff : a.price - b.price;
});
fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2) + "\n");

console.log(`Catalog expanded: seed=${seed.components.length}, db=${db.components.length}, users=${db.users.length}, builds=${db.builds.length}`);

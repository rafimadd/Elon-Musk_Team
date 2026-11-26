#!/usr/bin/env node
/**
 * One-off catalog expansion: translates existing descriptions and adds 48 new
 * components (12 per category) to data/seed.json and data/db.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SEED_PATH = path.join(ROOT, "data", "seed.json");
const DB_PATH = path.join(ROOT, "data", "db.json");

const now = new Date().toISOString();

const DESCRIPTIONS = {
  "cpu-r7-9800x3d":
    "The gaming king with second-gen 3D V-Cache. The highest FPS on AM5 for no-compromise builds.",
  "cpu-r7-9700x":
    "Eight cool, power-efficient Zen 5 cores. Great for gaming, editing, and heavy multitasking.",
  "cpu-ultra5-245k":
    "Arrow Lake processor with 14 cores and integrated graphics. Needs a Z890/B860 motherboard and a capable cooler.",
  "cpu-r5-9600x":
    "A highly efficient Ryzen 9000 chip. A balanced choice for 1440p gaming and productivity.",
  "cpu-i5-14400f":
    "A balanced 10-core processor for 1080p gaming and daily work. No integrated graphics, so a graphics card is required.",
  "cpu-r5-7500f":
    "The most affordable AM5 entry for gaming. Six fast, efficient cores without integrated graphics.",
  "mb-z890-a":
    "Premium Z890 for Core Ultra 200S: top-tier VRM, PCIe 5.0, and full connectivity.",
  "mb-b850-tuf":
    "A durable B850 ATX board with PCIe 5.0, WiFi 6E, and a beefy VRM. Ready for Ryzen 9000X3D.",
  "mb-b650-gaming-plus":
    "B650 ATX with WiFi 6E, a strong VRM, and plenty of expansion room. A long-term AM5 foundation.",
  "mb-b650m-a":
    "A fully featured B650M with WiFi and DDR5. A versatile foundation for Ryzen 7000/9000 in compact cases.",
  "mb-b760m-a":
    "B760M with WiFi 6, DDR5, and a VRM that comfortably handles Core i5/i7.",
  "mb-b760m-k-d4":
    "A budget-friendly mATX board for Intel 12th–14th gen. Uses DDR4 to keep the build affordable.",
  "ram-ddr5-64":
    "64GB capacity for workstations, rendering, and VMs. Titanium heatspreader with a premium build.",
  "ram-ddr5-32-trident":
    "32GB DDR5 CL30 with tight timings and RGB. Built for AM5 Ryzen and light overclocking.",
  "ram-ddr5-32-tforce":
    "A 32GB DDR5-6000 kit with RGB. Ideal for heavy gaming, editing, and multitasking.",
  "ram-ddr5-32-fury":
    "32GB DDR5-6000 with EXPO/XMP profiles. A clean, no-RGB choice for understated builds.",
  "ram-ddr5-16":
    "16GB dual-channel DDR5 for modern AM5/LGA1700 builds. Enough for gaming and everyday work.",
  "ram-ddr4-16":
    "A 16GB DDR4 kit with a low-profile heatsink. A budget choice for DDR4 LGA1700 platforms.",
  "gpu-rtx5080":
    "Flagship Blackwell GPU for 4K, heavy ray tracing, and rendering. Needs a roomy case and a big PSU.",
  "gpu-rtx5060ti":
    "RTX 5060 Ti with 16GB VRAM and DLSS 4. Comfortable at 1440p high settings and local AI.",
  "gpu-rx9060xt-16":
    "16GB VRAM for uncompromising 1440p textures. The sweet spot for modern gaming and content creation.",
  "gpu-rtx5060":
    "A 1080p graphics card with DLSS 4 Multi Frame Generation. Efficient and easy to fit in small cases.",
  "gpu-rx9060xt-8":
    "RDNA 4 with FSR 4 and much-improved ray tracing. A value pick for 1080p high refresh.",
  "gpu-rtx5050":
    "Entry-level Blackwell GPU with DLSS 4. Great for 1080p esports and media centers.",
  "storage-990pro":
    "Flagship SSD with speeds up to 7,450 MB/s. For workstations and loading-screen-free gaming.",
  "storage-sn850x":
    "Enthusiast-grade Gen4 NVMe with an optional heatsink. Great for large game libraries and 4K editing.",
  "storage-980":
    "A reliable Gen3 NVMe SSD for OS and games. Stable performance at a mid-range price.",
  "storage-p3plus":
    "Affordable 1TB Gen4 NVMe. Game loads and file transfers are much faster than SATA.",
  "storage-barracuda":
    "A 2TB magnetic drive for archives, photos, and large files. Not intended as a boot drive.",
  "storage-a400":
    "A budget SATA SSD for light operating systems, office PCs, or extra storage.",
  "psu-edge1200":
    "1200W Platinum with side-mounted connectors. An extreme choice for RTX 5080/5090 builds.",
  "psu-pure1000":
    "A quiet modular 1000W with a 12V-2x6 cable. For high-end GPUs with generous headroom.",
  "psu-gx850":
    "Premium 850W with Japanese components and a long warranty. A safe foundation for flagship builds.",
  "psu-rm750e":
    "Fully modular 750W, 80+ Gold, with a quiet fan mode. Ready for mid-to-high-end GPUs.",
  "psu-a650bn":
    "650W with basic protections and a full cable set. A safe baseline for most 1080p builds.",
  "psu-cv550":
    "A 550W Bronze-certified PSU for power-efficient builds with mid-range GPUs.",
  "case-6500x":
    "Dual-chamber panorama with glass on two sides. The perfect stage for a show-off build.",
  "case-north":
    "A case with a walnut wood panel and serious airflow. Stand out without sacrificing performance.",
  "case-lancool216":
    "Two 160mm front fans and outstanding airflow. One of the best cases in its price class.",
  "case-td500":
    "Mesh front with three ARGB fans. Roomy enough for long GPUs and 360mm radiators.",
  "case-h5flow":
    "A mid-tower with bottom-focused airflow and NZXT's clean design. Supports long GPUs.",
  "case-trinity":
    "A compact mATX case with a glass panel. Fits GPUs up to 300mm for everyday builds.",
  "cooler-kraken360":
    "360mm AIO with an LCD screen and RGB fans. Premium cooling and a centerpiece for the build.",
  "cooler-lf3-360":
    "360mm AIO with top-tier cooling performance and VRM fans. For hot flagship CPUs.",
  "cooler-le520":
    "A 240mm liquid cooler with RGB. For hot CPUs and cases with radiator support.",
  "cooler-pa120":
    "Dual-tower, dual-fan cooler with outstanding performance. Rivals 240mm AIOs at a much lower price.",
  "cooler-ag400":
    "A 4-heatpipe tower with a 120mm fan and easy mounting. A workhorse for mid-range builds.",
  "cooler-se224":
    "A 4-heatpipe tower cooler with performance beyond its price. A budget pick for 65W CPUs.",
};

const commonExcludes = ["tray", "laptop", "pc", "build", "rakitan"];

function cpu(id, name, price, power, description, socket, tdp, capacity, igpu, query, tokens) {
  return {
    id,
    name,
    brand: name.startsWith("AMD") ? "AMD" : "Intel",
    category: "CPU",
    price,
    power,
    description,
    stock: 6,
    socket,
    tdp,
    capacity,
    igpu,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: commonExcludes,
  };
}

function motherboard(id, name, brand, price, power, description, socket, ramType, formFactor, query, tokens) {
  return {
    id,
    name,
    brand,
    category: "MOTHERBOARD",
    price,
    power,
    description,
    stock: 6,
    socket,
    ramType,
    formFactor,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: ["pc", "build", "rakitan"],
  };
}

function ram(id, name, brand, price, power, description, ramType, capacity, query, tokens, excludeTokens) {
  return {
    id,
    name,
    brand,
    category: "RAM",
    price,
    power,
    description,
    stock: 8,
    ramType,
    capacity,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["sodimm", "laptop"],
  };
}

function gpu(id, name, brand, price, power, description, gpuLength, capacity, query, tokens, excludeTokens) {
  return {
    id,
    name,
    brand,
    category: "GPU",
    price,
    power,
    description,
    stock: 5,
    gpuLength,
    capacity,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["laptop", "pc", "rakitan", "bekas", "build"],
  };
}

function storage(id, name, brand, price, power, description, capacity, query, tokens, excludeTokens) {
  return {
    id,
    name,
    brand,
    category: "STORAGE",
    price,
    power,
    description,
    stock: 9,
    capacity,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: excludeTokens ?? [],
  };
}

function psu(id, name, brand, price, description, wattage, efficiency, query, tokens) {
  return {
    id,
    name,
    brand,
    category: "PSU",
    price,
    power: 0,
    description,
    stock: 6,
    wattage,
    efficiency,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: ["pc", "rakitan", "build"],
  };
}

function pcCase(id, name, brand, price, description, supportedFormFactors, maxGpuLength, query, tokens, excludeTokens) {
  return {
    id,
    name,
    brand,
    category: "CASE",
    price,
    power: 5,
    description,
    stock: 6,
    supportedFormFactors,
    maxGpuLength,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["fan", "pc", "build", "rakitan"],
  };
}

function cooler(id, name, brand, price, power, description, supportedSockets, maxTdp, query, tokens, excludeTokens) {
  return {
    id,
    name,
    brand,
    category: "COOLER",
    price,
    power,
    description,
    stock: 8,
    supportedSockets,
    maxTdp,
    marketQuery: query,
    matchTokens: tokens,
    excludeTokens: excludeTokens ?? ["laptop"],
  };
}

const NEW_COMPONENTS = [
  cpu(
    "cpu-r9-9950x3d",
    "AMD Ryzen 9 9950X3D",
    13500000,
    170,
    "A 16-core flagship with second-gen 3D V-Cache. The ultimate AM5 chip for 4K gaming and heavy production work.",
    "AM5",
    170,
    "16C/32T",
    true,
    "amd ryzen 9 9950x3d box",
    ["9950x3d"]
  ),
  cpu(
    "cpu-r9-9900x",
    "AMD Ryzen 9 9900X",
    7500000,
    120,
    "Twelve Zen 5 cores for creators who game. Excellent multi-core performance with reasonable power draw.",
    "AM5",
    120,
    "12C/24T",
    true,
    "amd ryzen 9 9900x box",
    ["9900x"]
  ),
  cpu(
    "cpu-r7-7800x3d",
    "AMD Ryzen 7 7800X3D",
    6500000,
    120,
    "The previous-generation 3D V-Cache favorite. Still one of the best value gaming CPUs on AM5.",
    "AM5",
    120,
    "8C/16T",
    true,
    "amd ryzen 7 7800x3d box",
    ["7800x3d"]
  ),
  cpu(
    "cpu-ultra7-265k",
    "Intel Core Ultra 7 265K",
    6300000,
    125,
    "Arrow Lake with 20 cores for gaming and heavy multitasking. Pair with Z890/B860 and a strong cooler.",
    "LGA1851",
    125,
    "20C/20T",
    true,
    "intel core ultra 7 265k box",
    ["265k"]
  ),
  cpu(
    "cpu-r5-5600",
    "AMD Ryzen 5 5600",
    1750000,
    65,
    "A budget AM4 classic. Six efficient cores for 1080p gaming when paired with a dedicated GPU.",
    "AM4",
    65,
    "6C/12T",
    false,
    "amd ryzen 5 5600 box",
    ["5600"]
  ),
  cpu(
    "cpu-r7-5700x3d",
    "AMD Ryzen 7 5700X3D",
    2500000,
    105,
    "AM4's 3D V-Cache upgrade path. Huge gaming gains for older platforms without changing motherboards.",
    "AM4",
    105,
    "8C/16T",
    false,
    "amd ryzen 7 5700x3d box",
    ["5700x3d"]
  ),

  motherboard(
    "mb-b850-tomahawk",
    "MSI MAG B850 Tomahawk MAX WIFI",
    "MSI",
    4800000,
    40,
    "A serious B850 ATX board with a strong VRM, PCIe 5.0, and WiFi 7. Built for high-end Ryzen 9000 builds.",
    "AM5",
    "DDR5",
    "ATX",
    "msi mag b850 tomahawk max wifi",
    ["b850", "tomahawk"]
  ),
  motherboard(
    "mb-b650m-riptide",
    "ASRock B650M PG Riptide",
    "ASRock",
    2200000,
    30,
    "Compact B650M with solid power delivery and DDR5 support. A smart base for mATX AM5 gaming builds.",
    "AM5",
    "DDR5",
    "mATX",
    "asrock b650m pg riptide",
    ["b650m", "riptide"]
  ),
  motherboard(
    "mb-b860m-a",
    "MSI PRO B860M-A WIFI",
    "MSI",
    2800000,
    30,
    "B860M with WiFi, DDR5, and modern I/O for Core Ultra 200S. A clean foundation for compact builds.",
    "LGA1851",
    "DDR5",
    "mATX",
    "msi pro b860m-a wifi",
    ["b860m"]
  ),
  motherboard(
    "mb-b760m-plus-d4",
    "ASUS TUF Gaming B760M-PLUS D4",
    "ASUS",
    2300000,
    30,
    "TUF-grade B760M with DDR4 support. A durable, budget-friendly base for Intel 12th–14th gen.",
    "LGA1700",
    "DDR4",
    "mATX",
    "asus tuf gaming b760m-plus d4",
    ["b760m", "d4"]
  ),
  motherboard(
    "mb-b550m-pro-vdh",
    "MSI B550M PRO-VDH WIFI",
    "MSI",
    1300000,
    30,
    "A proven AM4 mATX board with WiFi and DDR4. Affordable and reliable for Ryzen 5000 builds.",
    "AM4",
    "DDR4",
    "mATX",
    "msi b550m pro-vdh wifi",
    ["b550m", "pro-vdh"]
  ),
  motherboard(
    "mb-b550-plus-tuf",
    "ASUS TUF Gaming B550-PLUS",
    "ASUS",
    1900000,
    35,
    "Full-size B550 with TUF durability, PCIe 4.0, and room to expand. A long-lived AM4 foundation.",
    "AM4",
    "DDR4",
    "ATX",
    "asus tuf gaming b550-plus",
    ["b550", "tuf"]
  ),

  ram(
    "ram-ddr5-32-flare",
    "G.Skill Flare X5 32GB DDR5-6000 CL30",
    "G.Skill",
    7500000,
    8,
    "32GB DDR5-6000 CL30 tuned for AM5. Low-profile heatspreaders and EXPO support.",
    "DDR5",
    "32 GB (2x16)",
    "gskill flare x5 32gb ddr5 6000",
    ["flare", "32gb"],
    ["sodimm", "laptop", "64gb", "2x32gb"]
  ),
  ram(
    "ram-ddr5-16-vulcan",
    "TeamGroup T-Force Vulcan 16GB DDR5-6000",
    "TeamGroup",
    3800000,
    6,
    "A 16GB DDR5-6000 kit with a clean look. Enough for 1080p/1440p gaming and daily work.",
    "DDR5",
    "16 GB (2x8)",
    "t-force vulcan 16gb ddr5 6000",
    ["vulcan", "16gb"],
    ["sodimm", "laptop", "32gb"]
  ),
  ram(
    "ram-ddr5-32-lancer",
    "ADATA XPG Lancer Blade 32GB DDR5-6000",
    "ADATA",
    6500000,
    8,
    "Slim 32GB DDR5-6000 with a low-profile design. Great for air coolers and tight builds.",
    "DDR5",
    "32 GB (2x16)",
    "xpg lancer blade 32gb ddr5 6000",
    ["lancer", "32gb"],
    ["sodimm", "laptop", "64gb", "2x32gb"]
  ),
  ram(
    "ram-ddr5-64-tcreate",
    "TeamGroup T-Create Expert 64GB DDR5-6000",
    "TeamGroup",
    14000000,
    10,
    "A 64GB DDR5-6000 kit for 4K editing, VMs, and heavy multitasking. Stable and understated.",
    "DDR5",
    "64 GB (2x32)",
    "t-create expert 64gb ddr5 6000",
    ["t-create", "64gb"],
    ["sodimm", "laptop", "32gb"]
  ),
  ram(
    "ram-ddr4-32-vengeance",
    "Corsair Vengeance LPX 32GB DDR4-3200",
    "Corsair",
    3800000,
    6,
    "32GB DDR4-3200 with a low-profile heatsink. A proven upgrade for AM4 and DDR4 Intel builds.",
    "DDR4",
    "32 GB (2x16)",
    "corsair vengeance lpx 32gb ddr4 3200",
    ["vengeance", "32gb", "ddr4"],
    ["sodimm", "laptop", "ddr5"]
  ),
  ram(
    "ram-ddr4-16-ripjaws",
    "G.Skill Ripjaws V 16GB DDR4-3200",
    "G.Skill",
    1900000,
    5,
    "16GB DDR4-3200 in a classic dual-channel kit. A dependable budget choice for AM4 and LGA1700 DDR4.",
    "DDR4",
    "16 GB (2x8)",
    "gskill ripjaws v 16gb ddr4 3200",
    ["ripjaws", "16gb", "ddr4"],
    ["sodimm", "laptop", "32gb", "ddr5"]
  ),

  gpu(
    "gpu-rtx5090",
    "NVIDIA GeForce RTX 5090 32GB",
    "NVIDIA",
    33000000,
    575,
    "The fastest consumer GPU for 4K, ray tracing, and AI. Demands a large case and a 1000W+ PSU.",
    304,
    "32 GB GDDR7",
    "nvidia rtx 5090 32gb",
    ["5090"]
  ),
  gpu(
    "gpu-rtx5070ti",
    "NVIDIA GeForce RTX 5070 Ti 16GB",
    "NVIDIA",
    16500000,
    300,
    "16GB Blackwell for high-refresh 1440p and entry 4K. DLSS 4 makes demanding games comfortable.",
    304,
    "16 GB GDDR7",
    "nvidia rtx 5070 ti 16gb",
    ["5070", "ti", "16gb"],
    ["laptop", "pc", "rakitan", "bekas", "build", "5070 12gb"]
  ),
  gpu(
    "gpu-rtx5070",
    "NVIDIA GeForce RTX 5070 12GB",
    "NVIDIA",
    10500000,
    250,
    "12GB Blackwell with DLSS 4. A strong 1440p card for high settings and creator workloads.",
    290,
    "12 GB GDDR7",
    "nvidia rtx 5070 12gb",
    ["5070", "12gb"],
    ["laptop", "pc", "rakitan", "bekas", "build", "ti"]
  ),
  gpu(
    "gpu-rx9070xt",
    "AMD Radeon RX 9070 XT 16GB",
    "AMD",
    12000000,
    304,
    "RDNA 4 flagship with 16GB and strong raster performance. Excellent value for 1440p and 4K.",
    330,
    "16 GB GDDR6",
    "amd radeon rx 9070 xt 16gb",
    ["9070", "16gb"]
  ),
  gpu(
    "gpu-rx7600",
    "AMD Radeon RX 7600 8GB",
    "AMD",
    4500000,
    165,
    "An efficient 1080p RDNA 3 card. Great for esports, high-refresh gaming, and compact builds.",
    220,
    "8 GB GDDR6",
    "amd radeon rx 7600 8gb",
    ["7600", "8gb"]
  ),
  gpu(
    "gpu-arc-b580",
    "Intel Arc B580 12GB",
    "Intel",
    4800000,
    190,
    "Intel's 12GB value GPU with modern media engines. A solid alternative for 1080p and 1440p gaming.",
    272,
    "12 GB GDDR6",
    "intel arc b580 12gb",
    ["b580"]
  ),

  storage(
    "storage-990evo-plus",
    "Samsung 990 EVO Plus 1TB",
    "Samsung",
    2300000,
    6,
    "Gen4 NVMe with excellent efficiency and speed. A reliable boot drive for modern builds.",
    "1 TB NVMe Gen4",
    "samsung 990 evo plus 1tb",
    ["990", "evo", "1tb"],
    ["2tb", "4tb", "heatsink"]
  ),
  storage(
    "storage-sn770",
    "WD Black SN770 1TB",
    "Western Digital",
    1600000,
    5,
    "Fast, affordable Gen4 NVMe. A great everyday drive for games and creative apps.",
    "1 TB NVMe Gen4",
    "wd black sn770 1tb",
    ["sn770", "1tb"],
    ["2tb", "4tb"]
  ),
  storage(
    "storage-t500",
    "Crucial T500 2TB",
    "Crucial",
    3500000,
    8,
    "High-performance Gen4 NVMe with DRAM. Built for heavy editing and large game libraries.",
    "2 TB NVMe Gen4",
    "crucial t500 2tb",
    ["t500", "2tb"],
    ["1tb", "4tb"]
  ),
  storage(
    "storage-nv3",
    "Kingston NV3 1TB",
    "Kingston",
    1300000,
    5,
    "A budget Gen4 NVMe for everyday storage. Quick boot times without spending much.",
    "1 TB NVMe Gen4",
    "kingston nv3 1tb",
    ["nv3", "1tb"],
    ["2tb", "4tb"]
  ),
  storage(
    "storage-ironwolf",
    "Seagate IronWolf 4TB HDD",
    "Seagate",
    2300000,
    8,
    "A 4TB NAS-grade HDD for archives, backups, and media libraries. Built for 24/7 use.",
    "4 TB HDD 5400rpm",
    "seagate ironwolf 4tb",
    ["ironwolf", "4tb"],
    ["2tb", "8tb", "laptop"]
  ),
  storage(
    "storage-870evo",
    "Samsung 870 EVO 1TB SATA",
    "Samsung",
    1900000,
    3,
    "A dependable SATA SSD for older systems, extra storage, or a simple boot drive.",
    "1 TB SATA",
    "samsung 870 evo 1tb",
    ["870", "evo", "1tb"],
    ["2tb", "4tb", "500gb"]
  ),

  psu(
    "psu-rm1000e",
    "Corsair RM1000e 1000W 80+ Gold",
    "Corsair",
    2700000,
    "1000W fully modular Gold with a 12V-2x6 cable. Quiet operation and plenty of headroom.",
    1000,
    "80+ Gold",
    "corsair rm1000e 1000w",
    ["rm1000e"]
  ),
  psu(
    "psu-gx750",
    "Seasonic Focus GX-750 750W 80+ Gold",
    "Seasonic",
    1800000,
    "750W Gold with Seasonic reliability and a compact chassis. Ideal for mid-range gaming builds.",
    750,
    "80+ Gold",
    "seasonic focus gx-750 750w",
    ["gx-750"]
  ),
  psu(
    "psu-a750gl",
    "MSI MAG A750GL PCIE5 750W 80+ Gold",
    "MSI",
    1300000,
    "750W Gold with PCIe 5.0 support. A practical choice for modern GPUs without overspending.",
    750,
    "80+ Gold",
    "msi mag a750gl pcie5",
    ["a750gl"]
  ),
  psu(
    "psu-mwe650",
    "Cooler Master MWE 650 V2 650W 80+ Bronze",
    "Cooler Master",
    800000,
    "650W Bronze with a durable design. Enough for 1080p builds with mid-range graphics.",
    650,
    "80+ Bronze",
    "cooler master mwe 650 v2",
    ["mwe", "650"]
  ),
  psu(
    "psu-gf3-1000",
    "Thermaltake Toughpower GF3 1000W 80+ Gold",
    "Thermaltake",
    2600000,
    "1000W Gold with native 12VHPWR. Ready for high-end RTX 40/50 series cards.",
    1000,
    "80+ Gold",
    "thermaltake toughpower gf3 1000w",
    ["gf3", "1000w"]
  ),
  psu(
    "psu-sf750",
    "Corsair SF750 750W 80+ Platinum",
    "Corsair",
    2400000,
    "750W Platinum SFX for small-form-factor builds. Big power in a tiny footprint.",
    750,
    "80+ Platinum",
    "corsair sf750 750w",
    ["sf750"]
  ),

  pcCase(
    "case-o11d-evo",
    "Lian Li O11 Dynamic EVO",
    "Lian Li",
    2700000,
    "A dual-chamber showcase with flexible layout options. Made for water cooling and display builds.",
    ["ATX", "mATX", "ITX"],
    420,
    "lian li o11 dynamic evo",
    ["o11", "evo"],
    ["fan", "pc", "build", "rakitan", "xl", "mini"]
  ),
  pcCase(
    "case-h7flow",
    "NZXT H7 Flow",
    "NZXT",
    1900000,
    "A clean mid-tower with mesh airflow and room for large GPUs and radiators.",
    ["ATX", "mATX", "ITX"],
    400,
    "nzxt h7 flow",
    ["h7", "flow"],
    ["fan", "pc", "build", "rakitan", "h5"]
  ),
  pcCase(
    "case-popair",
    "Fractal Design Pop Air",
    "Fractal Design",
    1200000,
    "A compact ATX case with a mesh front and a touch of color. Great airflow for the price.",
    ["ATX", "mATX", "ITX"],
    405,
    "fractal design pop air",
    ["pop", "air"],
    ["fan", "pc", "build", "rakitan", "mini", "silent", "xl"]
  ),
  pcCase(
    "case-4000d",
    "Corsair 4000D Airflow",
    "Corsair",
    1400000,
    "Corsair's airflow-focused mid-tower. Clean lines, easy cable management, and solid cooling.",
    ["ATX", "mATX", "ITX"],
    360,
    "corsair 4000d airflow",
    ["4000d", "airflow"]
  ),
  pcCase(
    "case-nr200p",
    "Cooler Master NR200P",
    "Cooler Master",
    1500000,
    "A compact ITX case that fits full-size GPUs and a 240mm radiator. Small but capable.",
    ["ITX"],
    330,
    "cooler master nr200p",
    ["nr200p"]
  ),
  pcCase(
    "case-air903",
    "Montech AIR 903 MAX",
    "Montech",
    1000000,
    "A mesh-front ATX case with four fans included. Excellent value for airflow-focused builds.",
    ["ATX", "mATX", "ITX"],
    400,
    "montech air 903 max",
    ["air", "903"]
  ),

  cooler(
    "cooler-phantom-spirit",
    "Thermalright Phantom Spirit 120 SE",
    "Thermalright",
    650000,
    6,
    "A dual-tower, seven-heatpipe cooler that punches far above its price. A top air-cooling value.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    280,
    "thermalright phantom spirit 120 se",
    ["phantom", "spirit"]
  ),
  cooler(
    "cooler-nhd15",
    "Noctua NH-D15",
    "Noctua",
    1800000,
    6,
    "Noctua's legendary dual-tower cooler. Quiet, reliable, and still a benchmark for air cooling.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    250,
    "noctua nh-d15",
    ["nh-d15"]
  ),
  cooler(
    "cooler-ak620",
    "DeepCool AK620",
    "DeepCool",
    800000,
    6,
    "A dual-tower cooler with a clean design and strong performance for high-wattage CPUs.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    260,
    "deepcool ak620",
    ["ak620"],
    ["laptop", "digital"]
  ),
  cooler(
    "cooler-hyper212",
    "Cooler Master Hyper 212 Black Edition",
    "Cooler Master",
    450000,
    5,
    "The classic budget tower cooler, now in black. Fine for 65W–125W CPUs with modest overclocking.",
    ["AM4", "AM5", "LGA1700", "LGA1200"],
    150,
    "cooler master hyper 212 black",
    ["hyper", "212"],
    ["laptop", "rgb", "led"]
  ),
  cooler(
    "cooler-lf3-240",
    "Arctic Liquid Freezer III 240",
    "Arctic",
    1500000,
    12,
    "A 240mm AIO with excellent performance per rupiah. Fits compact cases with radiator support.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    300,
    "arctic liquid freezer iii 240",
    ["liquid", "freezer", "240"],
    ["laptop", "360", "420"]
  ),
  cooler(
    "cooler-galahad2-360",
    "Lian Li Galahad II Trinity 360",
    "Lian Li",
    2400000,
    18,
    "A 360mm AIO with a striking infinity-mirror pump and strong cooling for flagship CPUs.",
    ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    350,
    "lian li galahad ii trinity 360",
    ["galahad", "trinity", "360"],
    ["laptop", "240"]
  ),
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
for (const component of seed.components) {
  const description = DESCRIPTIONS[component.id];
  if (description) component.description = description;
}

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
const preservedPriceFields = [
  "price",
  "stock",
  "priceUpdatedAt",
  "priceSource",
  "priceSourceUrl",
  "priceHistory",
];

for (const seedComponent of seed.components) {
  const existing = dbById.get(seedComponent.id);
  if (!existing) {
    db.components.push({ ...seedComponent });
    continue;
  }
  const preserved = Object.fromEntries(
    preservedPriceFields
      .filter((field) => existing[field] !== undefined)
      .map((field) => [field, existing[field]])
  );
  Object.assign(existing, seedComponent, preserved);
}

db.components.sort((a, b) => {
  const categoryDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
  return categoryDiff !== 0 ? categoryDiff : a.price - b.price;
});

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2) + "\n");

console.log(
  `Catalog expanded: seed=${seed.components.length}, db=${db.components.length}, users=${db.users.length}, builds=${db.builds.length}`
);

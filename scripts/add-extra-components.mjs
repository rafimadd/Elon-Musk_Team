import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbPath = path.join(root, "data", "db.json");
const seedPath = path.join(root, "data", "seed.json");

const db = JSON.parse(readFileSync(dbPath, "utf8"));
const seed = JSON.parse(readFileSync(seedPath, "utf8"));
const now = new Date().toISOString();

function base({
  id,
  name,
  brand,
  category,
  price,
  power,
  description,
  stock = 6,
  marketQuery,
  matchTokens,
  excludeTokens = [],
}) {
  return {
    id,
    name,
    brand,
    category,
    price,
    power,
    description,
    stock,
    marketQuery,
    matchTokens,
    excludeTokens,
    priceUpdatedAt: now,
    priceSource: "estimated",
    priceHistory: [{ price, at: now }],
  };
}

const components = [
  // ---------------------------------------------------------------------------
  // CPU
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "cpu-r3-4100",
      name: "AMD Ryzen 3 4100",
      brand: "AMD",
      category: "CPU",
      price: 950000,
      power: 65,
      description:
        "A budget quad-core AM4 chip for light gaming and everyday tasks. Pair it with an entry-level GPU.",
      stock: 8,
      marketQuery: "amd ryzen 3 4100 box",
      matchTokens: ["4100"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "AM4",
    tdp: 65,
    capacity: "4C/8T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-r5-4500",
      name: "AMD Ryzen 5 4500",
      brand: "AMD",
      category: "CPU",
      price: 1150000,
      power: 65,
      description:
        "Six cores on the AM4 platform at a low price. A solid step up for 1080p gaming.",
      stock: 7,
      marketQuery: "amd ryzen 5 4500 box",
      matchTokens: ["4500"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "AM4",
    tdp: 65,
    capacity: "6C/12T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-r5-8400f",
      name: "AMD Ryzen 5 8400F",
      brand: "AMD",
      category: "CPU",
      price: 2550000,
      power: 65,
      description:
        "Affordable AM5 six-core for new DDR5 builds. Needs a dedicated graphics card.",
      stock: 6,
      marketQuery: "amd ryzen 5 8400f box",
      matchTokens: ["8400f"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "AM5",
    tdp: 65,
    capacity: "6C/12T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-r7-8700f",
      name: "AMD Ryzen 7 8700F",
      brand: "AMD",
      category: "CPU",
      price: 3850000,
      power: 65,
      description:
        "Eight Zen 4 cores for productivity and high-refresh gaming on the AM5 platform.",
      stock: 5,
      marketQuery: "amd ryzen 7 8700f box",
      matchTokens: ["8700f"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "AM5",
    tdp: 65,
    capacity: "8C/16T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-i3-12100f",
      name: "Intel Core i3-12100F",
      brand: "Intel",
      category: "CPU",
      price: 1150000,
      power: 58,
      description:
        "One of the best budget gaming CPUs. Four fast cores and a low power draw.",
      stock: 8,
      marketQuery: "intel core i3 12100f box",
      matchTokens: ["12100f"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "LGA1700",
    tdp: 58,
    capacity: "4C/8T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-i3-14100f",
      name: "Intel Core i3-14100F",
      brand: "Intel",
      category: "CPU",
      price: 1350000,
      power: 58,
      description:
        "A refreshed budget quad-core with slightly higher clocks for 1080p gaming.",
      stock: 7,
      marketQuery: "intel core i3 14100f box",
      matchTokens: ["14100f"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "LGA1700",
    tdp: 58,
    capacity: "4C/8T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-i5-12600kf",
      name: "Intel Core i5-12600KF",
      brand: "Intel",
      category: "CPU",
      price: 2650000,
      power: 125,
      description:
        "Ten cores with unlocked multipliers for budget overclocking and strong gaming value.",
      stock: 5,
      marketQuery: "intel core i5 12600kf box",
      matchTokens: ["12600kf"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "LGA1700",
    tdp: 125,
    capacity: "10C/16T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-i5-13400f",
      name: "Intel Core i5-13400F",
      brand: "Intel",
      category: "CPU",
      price: 2350000,
      power: 65,
      description:
        "A balanced 10-core chip for gaming and multitasking without a high power bill.",
      stock: 7,
      marketQuery: "intel core i5 13400f box",
      matchTokens: ["13400f"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "LGA1700",
    tdp: 65,
    capacity: "10C/16T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-i7-12700kf",
      name: "Intel Core i7-12700KF",
      brand: "Intel",
      category: "CPU",
      price: 3650000,
      power: 125,
      description:
        "Twelve cores for heavier workloads and high-end gaming on LGA1700.",
      stock: 4,
      marketQuery: "intel core i7 12700kf box",
      matchTokens: ["12700kf"],
      excludeTokens: ["tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "LGA1700",
    tdp: 125,
    capacity: "12C/20T",
    igpu: false,
  },
  {
    ...base({
      id: "cpu-r9-7900",
      name: "AMD Ryzen 9 7900",
      brand: "AMD",
      category: "CPU",
      price: 6250000,
      power: 65,
      description:
        "A 12-core AM5 CPU with integrated graphics and excellent efficiency for creators.",
      stock: 4,
      marketQuery: "amd ryzen 9 7900 box",
      matchTokens: ["7900"],
      excludeTokens: ["7900x", "7900x3d", "tray", "laptop", "pc", "build", "rakitan"],
    }),
    socket: "AM5",
    tdp: 65,
    capacity: "12C/24T",
    igpu: true,
  },

  // ---------------------------------------------------------------------------
  // Motherboard
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "mb-b450m-hdv",
      name: "ASRock B450M-HDV R4.0",
      brand: "ASRock",
      category: "MOTHERBOARD",
      price: 850000,
      power: 25,
      description:
        "A simple AM4 board for budget builds. Supports Ryzen 5000 after a BIOS update.",
      stock: 8,
      marketQuery: "asrock b450m-hdv r4.0",
      matchTokens: ["b450m", "hdv"],
      excludeTokens: ["b550", "b650", "pc", "rakitan", "build"],
    }),
    socket: "AM4",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b450m-a-pro-max",
      name: "MSI B450M-A Pro Max II",
      brand: "MSI",
      category: "MOTHERBOARD",
      price: 900000,
      power: 25,
      description:
        "A dependable AM4 micro-ATX board with M.2 storage and basic RGB support.",
      stock: 8,
      marketQuery: "msi b450m-a pro max ii",
      matchTokens: ["b450m", "pro", "max"],
      excludeTokens: ["b550", "b650", "pc", "rakitan", "build"],
    }),
    socket: "AM4",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b550m-k",
      name: "ASUS Prime B550M-K",
      brand: "ASUS",
      category: "MOTHERBOARD",
      price: 1150000,
      power: 30,
      description:
        "PCIe 4.0 and M.2 support for AM4 builds in a compact micro-ATX layout.",
      stock: 7,
      marketQuery: "asus prime b550m-k",
      matchTokens: ["b550m", "k"],
      excludeTokens: ["b650", "wifi", "pc", "rakitan", "build"],
    }),
    socket: "AM4",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b550m-k-gigabyte",
      name: "Gigabyte B550M K",
      brand: "Gigabyte",
      category: "MOTHERBOARD",
      price: 1050000,
      power: 30,
      description:
        "A no-frills B550 board with PCIe 4.0 and room for a fast NVMe drive.",
      stock: 7,
      marketQuery: "gigabyte b550m k",
      matchTokens: ["b550m", "k"],
      excludeTokens: ["aorus", "b650", "pc", "rakitan", "build"],
    }),
    socket: "AM4",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b760m-hdv-d4",
      name: "ASRock B760M-HDV/M.2 D4",
      brand: "ASRock",
      category: "MOTHERBOARD",
      price: 1450000,
      power: 30,
      description:
        "A budget B760 board for 12th–14th gen Intel CPUs with DDR4 memory.",
      stock: 6,
      marketQuery: "asrock b760m-hdv m.2 d4",
      matchTokens: ["b760m", "hdv", "d4"],
      excludeTokens: ["ddr5", "b650", "pc", "rakitan", "build"],
    }),
    socket: "LGA1700",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b760m-p-ddr4",
      name: "MSI PRO B760M-P DDR4",
      brand: "MSI",
      category: "MOTHERBOARD",
      price: 1550000,
      power: 30,
      description:
        "A stable B760 micro-ATX board for office and gaming builds with DDR4.",
      stock: 7,
      marketQuery: "msi pro b760m-p ddr4",
      matchTokens: ["b760m", "p", "ddr4"],
      excludeTokens: ["ddr5", "wifi", "pc", "rakitan", "build"],
    }),
    socket: "LGA1700",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b760m-ds3h-ax-d4",
      name: "Gigabyte B760M DS3H AX DDR4",
      brand: "Gigabyte",
      category: "MOTHERBOARD",
      price: 1850000,
      power: 35,
      description:
        "Adds Wi-Fi 6E and Bluetooth to a compact B760 DDR4 platform.",
      stock: 6,
      marketQuery: "gigabyte b760m ds3h ax ddr4",
      matchTokens: ["b760m", "ds3h", "ax", "ddr4"],
      excludeTokens: ["ddr5", "b650", "pc", "rakitan", "build"],
    }),
    socket: "LGA1700",
    ramType: "DDR4",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b650m-k",
      name: "ASUS Prime B650M-K",
      brand: "ASUS",
      category: "MOTHERBOARD",
      price: 1950000,
      power: 35,
      description:
        "An affordable AM5 board with DDR5 and PCIe 4.0 for new Ryzen builds.",
      stock: 6,
      marketQuery: "asus prime b650m-k",
      matchTokens: ["b650m", "k"],
      excludeTokens: ["wifi", "b850", "pc", "rakitan", "build"],
    }),
    socket: "AM5",
    ramType: "DDR5",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b650m-p",
      name: "MSI PRO B650M-P",
      brand: "MSI",
      category: "MOTHERBOARD",
      price: 1850000,
      power: 35,
      description:
        "A clean AM5 micro-ATX board with M.2 slots and solid power delivery.",
      stock: 6,
      marketQuery: "msi pro b650m-p",
      matchTokens: ["b650m", "p"],
      excludeTokens: ["wifi", "b850", "pc", "rakitan", "build"],
    }),
    socket: "AM5",
    ramType: "DDR5",
    formFactor: "mATX",
  },
  {
    ...base({
      id: "mb-b650m-pro-rs-wifi",
      name: "ASRock B650M Pro RS WiFi",
      brand: "ASRock",
      category: "MOTHERBOARD",
      price: 2350000,
      power: 40,
      description:
        "A feature-rich AM5 board with Wi-Fi 6E, 2.5G LAN, and PCIe 5.0 storage.",
      stock: 5,
      marketQuery: "asrock b650m pro rs wifi",
      matchTokens: ["b650m", "pro", "rs", "wifi"],
      excludeTokens: ["b850", "pc", "rakitan", "build"],
    }),
    socket: "AM5",
    ramType: "DDR5",
    formFactor: "mATX",
  },

  // ---------------------------------------------------------------------------
  // RAM
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "ram-ddr4-16-vulcan-3600",
      name: "TeamGroup T-Force Vulcan Z 16GB DDR4-3600",
      brand: "TeamGroup",
      category: "RAM",
      price: 780000,
      power: 5,
      description:
        "A 16GB DDR4-3600 kit with a low-profile heat spreader for budget gaming.",
      stock: 8,
      marketQuery: "t-force vulcan z 16gb ddr4 3600",
      matchTokens: ["vulcan", "16gb", "ddr4", "3600"],
      excludeTokens: ["sodimm", "laptop", "32gb", "ddr5"],
    }),
    ramType: "DDR4",
    capacity: "16 GB (2x8)",
  },
  {
    ...base({
      id: "ram-ddr4-16-ripjaws-3600",
      name: "G.Skill Ripjaws V 16GB DDR4-3600",
      brand: "G.Skill",
      category: "RAM",
      price: 780000,
      power: 5,
      description:
        "Fast DDR4-3600 with a classic heat spreader, ideal for Ryzen 5000 builds.",
      stock: 8,
      marketQuery: "g.skill ripjaws v 16gb ddr4 3600",
      matchTokens: ["ripjaws", "v", "16gb", "ddr4", "3600"],
      excludeTokens: ["sodimm", "laptop", "32gb", "ddr5"],
    }),
    ramType: "DDR4",
    capacity: "16 GB (2x8)",
  },
  {
    ...base({
      id: "ram-ddr4-16-delta-3600",
      name: "TeamGroup T-Force Delta RGB 16GB DDR4-3600",
      brand: "TeamGroup",
      category: "RAM",
      price: 850000,
      power: 5,
      description:
        "A 16GB RGB kit with bold lighting and 3600 MT/s speed.",
      stock: 7,
      marketQuery: "t-force delta rgb 16gb ddr4 3600",
      matchTokens: ["delta", "rgb", "16gb", "ddr4", "3600"],
      excludeTokens: ["sodimm", "laptop", "32gb", "ddr5"],
    }),
    ramType: "DDR4",
    capacity: "16 GB (2x8)",
  },
  {
    ...base({
      id: "ram-ddr4-32-vengeance-3600",
      name: "Corsair Vengeance LPX 32GB DDR4-3600",
      brand: "Corsair",
      category: "RAM",
      price: 1450000,
      power: 6,
      description:
        "A 32GB low-profile kit for gaming and content creation on DDR4.",
      stock: 6,
      marketQuery: "corsair vengeance lpx 32gb ddr4 3600",
      matchTokens: ["vengeance", "lpx", "32gb", "ddr4", "3600"],
      excludeTokens: ["sodimm", "laptop", "16gb", "ddr5"],
    }),
    ramType: "DDR4",
    capacity: "32 GB (2x16)",
  },
  {
    ...base({
      id: "ram-ddr4-32-fury-3200",
      name: "Kingston Fury Beast 32GB DDR4-3200",
      brand: "Kingston",
      category: "RAM",
      price: 1350000,
      power: 6,
      description:
        "A reliable 32GB DDR4-3200 kit with a subtle black heat spreader.",
      stock: 7,
      marketQuery: "kingston fury beast 32gb ddr4 3200",
      matchTokens: ["fury", "beast", "32gb", "ddr4", "3200"],
      excludeTokens: ["sodimm", "laptop", "16gb", "ddr5", "3600"],
    }),
    ramType: "DDR4",
    capacity: "32 GB (2x16)",
  },
  {
    ...base({
      id: "ram-ddr5-32-vengeance-6000",
      name: "Corsair Vengeance 32GB DDR5-6000 CL36",
      brand: "Corsair",
      category: "RAM",
      price: 1750000,
      power: 6,
      description:
        "A 32GB DDR5-6000 kit tuned for modern Intel and AMD platforms.",
      stock: 6,
      marketQuery: "corsair vengeance 32gb ddr5 6000 cl36",
      matchTokens: ["vengeance", "32gb", "ddr5", "6000"],
      excludeTokens: ["sodimm", "laptop", "16gb", "64gb", "ddr4"],
    }),
    ramType: "DDR5",
    capacity: "32 GB (2x16)",
  },
  {
    ...base({
      id: "ram-ddr5-32-trident-6000",
      name: "G.Skill Trident Z5 RGB 32GB DDR5-6000 CL30",
      brand: "G.Skill",
      category: "RAM",
      price: 2050000,
      power: 6,
      description:
        "Low-latency DDR5-6000 with bright RGB diffusers for high-end builds.",
      stock: 5,
      marketQuery: "g.skill trident z5 rgb 32gb ddr5 6000 cl30",
      matchTokens: ["trident", "z5", "rgb", "32gb", "ddr5", "6000"],
      excludeTokens: ["sodimm", "laptop", "16gb", "64gb", "ddr4", "6400"],
    }),
    ramType: "DDR5",
    capacity: "32 GB (2x16)",
  },
  {
    ...base({
      id: "ram-ddr5-32-delta-6000",
      name: "TeamGroup T-Force Delta RGB 32GB DDR5-6000 CL30",
      brand: "TeamGroup",
      category: "RAM",
      price: 1950000,
      power: 6,
      description:
        "A 32GB RGB DDR5 kit with 6000 MT/s and a striking angled design.",
      stock: 6,
      marketQuery: "t-force delta rgb 32gb ddr5 6000 cl30",
      matchTokens: ["delta", "rgb", "32gb", "ddr5", "6000"],
      excludeTokens: ["sodimm", "laptop", "16gb", "64gb", "ddr4"],
    }),
    ramType: "DDR5",
    capacity: "32 GB (2x16)",
  },
  {
    ...base({
      id: "ram-ddr5-64-fury-6000",
      name: "Kingston Fury Renegade 64GB DDR5-6000",
      brand: "Kingston",
      category: "RAM",
      price: 3850000,
      power: 8,
      description:
        "A 64GB DDR5-6000 kit for heavy multitasking, VMs, and creative work.",
      stock: 4,
      marketQuery: "kingston fury renegade 64gb ddr5 6000",
      matchTokens: ["fury", "renegade", "64gb", "ddr5", "6000"],
      excludeTokens: ["sodimm", "laptop", "16gb", "32gb", "ddr4"],
    }),
    ramType: "DDR5",
    capacity: "64 GB (2x32)",
  },
  {
    ...base({
      id: "ram-ddr5-32-flare-6000",
      name: "G.Skill Flare X5 32GB DDR5-6000 CL32",
      brand: "G.Skill",
      category: "RAM",
      price: 1850000,
      power: 6,
      description:
        "EXPO-tuned DDR5 for AMD AM5 systems with a low-profile heat spreader.",
      stock: 6,
      marketQuery: "g.skill flare x5 32gb ddr5 6000 cl32",
      matchTokens: ["flare", "x5", "32gb", "ddr5", "6000"],
      excludeTokens: ["sodimm", "laptop", "16gb", "64gb", "ddr4"],
    }),
    ramType: "DDR5",
    capacity: "32 GB (2x16)",
  },

  // ---------------------------------------------------------------------------
  // GPU
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "gpu-rtx3050-6",
      name: "NVIDIA GeForce RTX 3050 6GB",
      brand: "NVIDIA",
      category: "GPU",
      price: 2850000,
      power: 70,
      description:
        "A compact 1080p card that runs on PCIe power alone. Great for small builds.",
      stock: 7,
      marketQuery: "nvidia rtx 3050 6gb",
      matchTokens: ["3050", "6gb"],
      excludeTokens: ["laptop", "pc", "rakitan", "bekas", "build", "8gb"],
    }),
    gpuLength: 170,
    capacity: "6 GB GDDR6",
  },
  {
    ...base({
      id: "gpu-rx6600xt",
      name: "AMD Radeon RX 6600 XT 8GB",
      brand: "AMD",
      category: "GPU",
      price: 3550000,
      power: 160,
      description:
        "A strong 1080p performer with efficient power draw and mature drivers.",
      stock: 6,
      marketQuery: "amd radeon rx 6600 xt 8gb",
      matchTokens: ["6600xt"],
      excludeTokens: ["laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 240,
    capacity: "8 GB GDDR6",
  },
  {
    ...base({
      id: "gpu-arc-b570",
      name: "Intel Arc B570 10GB",
      brand: "Intel",
      category: "GPU",
      price: 4150000,
      power: 150,
      description:
        "A 10GB Arc card with modern media engines and strong value for 1080p.",
      stock: 6,
      marketQuery: "intel arc b570 10gb",
      matchTokens: ["b570"],
      excludeTokens: ["laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 250,
    capacity: "10 GB GDDR6",
  },
  {
    ...base({
      id: "gpu-rtx4060ti",
      name: "NVIDIA GeForce RTX 4060 Ti 8GB",
      brand: "NVIDIA",
      category: "GPU",
      price: 6250000,
      power: 160,
      description:
        "DLSS 3 and frame generation make this a capable 1440p card.",
      stock: 6,
      marketQuery: "nvidia rtx 4060 ti 8gb",
      matchTokens: ["4060", "ti"],
      excludeTokens: ["16gb", "laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 240,
    capacity: "8 GB GDDR6",
  },
  {
    ...base({
      id: "gpu-rx7700xt",
      name: "AMD Radeon RX 7700 XT 12GB",
      brand: "AMD",
      category: "GPU",
      price: 6950000,
      power: 245,
      description:
        "A 1440p Radeon with 12GB of VRAM and strong raster performance.",
      stock: 5,
      marketQuery: "amd radeon rx 7700 xt 12gb",
      matchTokens: ["7700", "xt"],
      excludeTokens: ["laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 267,
    capacity: "12 GB GDDR6",
  },
  {
    ...base({
      id: "gpu-rtx4070",
      name: "NVIDIA GeForce RTX 4070 12GB",
      brand: "NVIDIA",
      category: "GPU",
      price: 8950000,
      power: 200,
      description:
        "Efficient 1440p gaming with DLSS 3 and a relatively compact cooler.",
      stock: 5,
      marketQuery: "nvidia rtx 4070 12gb",
      matchTokens: ["4070"],
      excludeTokens: ["super", "ti", "laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 244,
    capacity: "12 GB GDDR6X",
  },
  {
    ...base({
      id: "gpu-rtx4070s",
      name: "NVIDIA GeForce RTX 4070 Super 12GB",
      brand: "NVIDIA",
      category: "GPU",
      price: 10250000,
      power: 220,
      description:
        "A faster 4070 for high-refresh 1440p gaming and creator workloads.",
      stock: 4,
      marketQuery: "nvidia rtx 4070 super 12gb",
      matchTokens: ["4070", "super"],
      excludeTokens: ["ti", "laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 244,
    capacity: "12 GB GDDR6X",
  },
  {
    ...base({
      id: "gpu-rx7900xt",
      name: "AMD Radeon RX 7900 XT 20GB",
      brand: "AMD",
      category: "GPU",
      price: 11500000,
      power: 315,
      description:
        "A 20GB Radeon for 4K gaming and memory-hungry creative apps.",
      stock: 4,
      marketQuery: "amd radeon rx 7900 xt 20gb",
      matchTokens: ["7900", "xt"],
      excludeTokens: ["xtx", "laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 276,
    capacity: "20 GB GDDR6",
  },
  {
    ...base({
      id: "gpu-rtx4090",
      name: "NVIDIA GeForce RTX 4090 24GB",
      brand: "NVIDIA",
      category: "GPU",
      price: 27500000,
      power: 450,
      description:
        "The flagship 4K gaming card with 24GB of VRAM and massive performance.",
      stock: 3,
      marketQuery: "nvidia rtx 4090 24gb",
      matchTokens: ["4090"],
      excludeTokens: ["laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 336,
    capacity: "24 GB GDDR6X",
  },
  {
    ...base({
      id: "gpu-rx9070",
      name: "AMD Radeon RX 9070 16GB",
      brand: "AMD",
      category: "GPU",
      price: 9250000,
      power: 220,
      description:
        "RDNA 4 performance with 16GB of VRAM for 1440p and 4K gaming.",
      stock: 5,
      marketQuery: "amd radeon rx 9070 16gb",
      matchTokens: ["9070"],
      excludeTokens: ["xt", "laptop", "pc", "rakitan", "bekas", "build"],
    }),
    gpuLength: 267,
    capacity: "16 GB GDDR6",
  },

  // ---------------------------------------------------------------------------
  // Storage
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "storage-a400-240",
      name: "Kingston A400 240GB SATA",
      brand: "Kingston",
      category: "STORAGE",
      price: 285000,
      power: 2,
      description: "A cheap boot drive for office PCs and basic builds.",
      stock: 10,
      marketQuery: "kingston a400 240gb sata",
      matchTokens: ["a400", "240gb"],
      excludeTokens: ["480gb", "pc", "rakitan", "build"],
    }),
    capacity: "240 GB SATA SSD",
  },
  {
    ...base({
      id: "storage-sn350-480",
      name: "WD Green SN350 480GB NVMe",
      brand: "Western Digital",
      category: "STORAGE",
      price: 450000,
      power: 3,
      description:
        "An entry NVMe drive that is faster than SATA at a similar price.",
      stock: 9,
      marketQuery: "wd green sn350 480gb nvme",
      matchTokens: ["sn350", "480gb"],
      excludeTokens: ["1tb", "2tb", "pc", "rakitan", "build"],
    }),
    capacity: "480 GB NVMe SSD",
  },
  {
    ...base({
      id: "storage-bx500-1tb",
      name: "Crucial BX500 1TB SATA",
      brand: "Crucial",
      category: "STORAGE",
      price: 750000,
      power: 2,
      description:
        "A dependable 1TB SATA SSD for storage upgrades and older laptops.",
      stock: 9,
      marketQuery: "crucial bx500 1tb sata",
      matchTokens: ["bx500", "1tb"],
      excludeTokens: ["2tb", "pc", "rakitan", "build"],
    }),
    capacity: "1 TB SATA SSD",
  },
  {
    ...base({
      id: "storage-sn580-1tb",
      name: "WD Blue SN580 1TB NVMe",
      brand: "Western Digital",
      category: "STORAGE",
      price: 1050000,
      power: 4,
      description:
        "A fast, efficient PCIe 4.0 drive for everyday gaming and productivity.",
      stock: 8,
      marketQuery: "wd blue sn580 1tb nvme",
      matchTokens: ["sn580", "1tb"],
      excludeTokens: ["2tb", "pc", "rakitan", "build"],
    }),
    capacity: "1 TB NVMe SSD",
  },
  {
    ...base({
      id: "storage-nm790-2tb",
      name: "Lexar NM790 2TB NVMe",
      brand: "Lexar",
      category: "STORAGE",
      price: 1850000,
      power: 5,
      description:
        "A high-speed 2TB PCIe 4.0 drive with excellent sustained performance.",
      stock: 6,
      marketQuery: "lexar nm790 2tb nvme",
      matchTokens: ["nm790", "2tb"],
      excludeTokens: ["1tb", "4tb", "pc", "rakitan", "build"],
    }),
    capacity: "2 TB NVMe SSD",
  },
  {
    ...base({
      id: "storage-990evo-1tb",
      name: "Samsung 990 EVO 1TB NVMe",
      brand: "Samsung",
      category: "STORAGE",
      price: 1450000,
      power: 5,
      description:
        "A versatile PCIe 4.0/5.0 drive with low power consumption.",
      stock: 7,
      marketQuery: "samsung 990 evo 1tb nvme",
      matchTokens: ["990", "evo", "1tb"],
      excludeTokens: ["plus", "pro", "2tb", "4tb", "pc", "rakitan", "build"],
    }),
    capacity: "1 TB NVMe SSD",
  },
  {
    ...base({
      id: "storage-barracuda-8tb",
      name: "Seagate Barracuda 8TB HDD",
      brand: "Seagate",
      category: "STORAGE",
      price: 2150000,
      power: 8,
      description: "Massive bulk storage for media libraries and backups.",
      stock: 5,
      marketQuery: "seagate barracuda 8tb hdd",
      matchTokens: ["barracuda", "8tb"],
      excludeTokens: ["2tb", "4tb", "pc", "rakitan", "build"],
    }),
    capacity: "8 TB HDD 5400rpm",
  },
  {
    ...base({
      id: "storage-redplus-4tb",
      name: "WD Red Plus 4TB NAS HDD",
      brand: "Western Digital",
      category: "STORAGE",
      price: 1750000,
      power: 5,
      description:
        "A NAS-rated drive built for 24/7 operation and RAID arrays.",
      stock: 6,
      marketQuery: "wd red plus 4tb nas hdd",
      matchTokens: ["red", "plus", "4tb"],
      excludeTokens: ["2tb", "8tb", "pc", "rakitan", "build"],
    }),
    capacity: "4 TB HDD 5400rpm",
  },
  {
    ...base({
      id: "storage-t500-1tb",
      name: "Crucial T500 1TB NVMe",
      brand: "Crucial",
      category: "STORAGE",
      price: 1350000,
      power: 5,
      description:
        "A fast PCIe 4.0 drive with DRAM cache for responsive everyday use.",
      stock: 7,
      marketQuery: "crucial t500 1tb nvme",
      matchTokens: ["t500", "1tb"],
      excludeTokens: ["2tb", "pc", "rakitan", "build"],
    }),
    capacity: "1 TB NVMe SSD",
  },
  {
    ...base({
      id: "storage-870evo-500",
      name: "Samsung 870 EVO 500GB SATA",
      brand: "Samsung",
      category: "STORAGE",
      price: 650000,
      power: 2,
      description:
        "A reliable SATA SSD for boot drives and secondary storage.",
      stock: 9,
      marketQuery: "samsung 870 evo 500gb sata",
      matchTokens: ["870", "evo", "500gb"],
      excludeTokens: ["1tb", "2tb", "4tb", "pc", "rakitan", "build"],
    }),
    capacity: "500 GB SATA SSD",
  },

  // ---------------------------------------------------------------------------
  // PSU
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "psu-cv450",
      name: "Corsair CV450 450W 80+ Bronze",
      brand: "Corsair",
      category: "PSU",
      price: 450000,
      power: 0,
      description:
        "A basic 450W unit for low-power office and entry gaming builds.",
      stock: 9,
      marketQuery: "corsair cv450 450w",
      matchTokens: ["cv450"],
      excludeTokens: ["pc", "rakitan", "build"],
    }),
    wattage: 450,
    efficiency: "80+ Bronze",
  },
  {
    ...base({
      id: "psu-mwe550",
      name: "Cooler Master MWE 550 V2 550W 80+ Bronze",
      brand: "Cooler Master",
      category: "PSU",
      price: 550000,
      power: 0,
      description:
        "A budget 550W PSU with a quiet fan and essential protections.",
      stock: 8,
      marketQuery: "cooler master mwe 550 v2",
      matchTokens: ["mwe", "550"],
      excludeTokens: ["650", "750", "pc", "rakitan", "build"],
    }),
    wattage: 550,
    efficiency: "80+ Bronze",
  },
  {
    ...base({
      id: "psu-systempower10-650",
      name: "be quiet! System Power 10 650W 80+ Bronze",
      brand: "be quiet!",
      category: "PSU",
      price: 750000,
      power: 0,
      description: "A quiet 650W Bronze unit for mainstream builds.",
      stock: 7,
      marketQuery: "be quiet system power 10 650w",
      matchTokens: ["system", "power", "10", "650"],
      excludeTokens: ["850", "pc", "rakitan", "build"],
    }),
    wattage: 650,
    efficiency: "80+ Bronze",
  },
  {
    ...base({
      id: "psu-rm650e",
      name: "Corsair RM650e 650W 80+ Gold",
      brand: "Corsair",
      category: "PSU",
      price: 1250000,
      power: 0,
      description:
        "Fully modular 650W Gold with ATX 3.0 support and a zero-RPM mode.",
      stock: 7,
      marketQuery: "corsair rm650e 650w",
      matchTokens: ["rm650e"],
      excludeTokens: ["750", "850", "pc", "rakitan", "build"],
    }),
    wattage: 650,
    efficiency: "80+ Gold",
  },
  {
    ...base({
      id: "psu-focus-gx650",
      name: "Seasonic Focus GX-650 650W 80+ Gold",
      brand: "Seasonic",
      category: "PSU",
      price: 1350000,
      power: 0,
      description:
        "A compact, fully modular Gold unit with a 10-year warranty.",
      stock: 6,
      marketQuery: "seasonic focus gx-650 650w",
      matchTokens: ["focus", "gx", "650"],
      excludeTokens: ["750", "850", "pc", "rakitan", "build"],
    }),
    wattage: 650,
    efficiency: "80+ Gold",
  },
  {
    ...base({
      id: "psu-hydro-g-pro-750",
      name: "FSP Hydro G Pro 750W 80+ Gold",
      brand: "FSP",
      category: "PSU",
      price: 1550000,
      power: 0,
      description:
        "A fully modular 750W Gold PSU with strong ripple suppression.",
      stock: 6,
      marketQuery: "fsp hydro g pro 750w",
      matchTokens: ["hydro", "g", "pro", "750"],
      excludeTokens: ["850", "1000", "pc", "rakitan", "build"],
    }),
    wattage: 750,
    efficiency: "80+ Gold",
  },
  {
    ...base({
      id: "psu-leadex3-850",
      name: "Super Flower Leadex III 850W 80+ Gold",
      brand: "Super Flower",
      category: "PSU",
      price: 1850000,
      power: 0,
      description:
        "A high-quality 850W Gold platform with excellent load regulation.",
      stock: 5,
      marketQuery: "super flower leadex iii 850w",
      matchTokens: ["leadex", "iii", "850"],
      excludeTokens: ["750", "1000", "pc", "rakitan", "build"],
    }),
    wattage: 850,
    efficiency: "80+ Gold",
  },
  {
    ...base({
      id: "psu-hx1000i",
      name: "Corsair HX1000i 1000W 80+ Platinum",
      brand: "Corsair",
      category: "PSU",
      price: 3150000,
      power: 0,
      description:
        "A 1000W Platinum unit with digital monitoring and a silent fan curve.",
      stock: 4,
      marketQuery: "corsair hx1000i 1000w",
      matchTokens: ["hx1000i"],
      excludeTokens: ["1200", "pc", "rakitan", "build"],
    }),
    wattage: 1000,
    efficiency: "80+ Platinum",
  },
  {
    ...base({
      id: "psu-darkpower13-1000",
      name: "be quiet! Dark Power 13 1000W 80+ Titanium",
      brand: "be quiet!",
      category: "PSU",
      price: 4250000,
      power: 0,
      description:
        "Titanium efficiency and very low noise for premium builds.",
      stock: 4,
      marketQuery: "be quiet dark power 13 1000w",
      matchTokens: ["dark", "power", "13", "1000"],
      excludeTokens: ["850", "1200", "pc", "rakitan", "build"],
    }),
    wattage: 1000,
    efficiency: "80+ Titanium",
  },
  {
    ...base({
      id: "psu-rog-thor-1200",
      name: "ASUS ROG Thor 1200W 80+ Platinum II",
      brand: "ASUS",
      category: "PSU",
      price: 4850000,
      power: 0,
      description:
        "A 1200W Platinum PSU with an OLED display and ROG styling.",
      stock: 3,
      marketQuery: "asus rog thor 1200w platinum ii",
      matchTokens: ["thor", "1200"],
      excludeTokens: ["1000", "pc", "rakitan", "build"],
    }),
    wattage: 1200,
    efficiency: "80+ Platinum",
  },

  // ---------------------------------------------------------------------------
  // Case
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "case-matrexx40",
      name: "DeepCool Matrexx 40 3FS",
      brand: "DeepCool",
      category: "CASE",
      price: 550000,
      power: 5,
      description:
        "A compact mATX case with three pre-installed fans and a tempered glass side.",
      stock: 8,
      marketQuery: "deepcool matrexx 40 3fs",
      matchTokens: ["matrexx", "40"],
      excludeTokens: ["pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["mATX", "ITX"],
    maxGpuLength: 320,
  },
  {
    ...base({
      id: "case-air100",
      name: "Montech Air 100 ARGB",
      brand: "Montech",
      category: "CASE",
      price: 650000,
      power: 5,
      description:
        "A small airflow-focused case with ARGB fans and a mesh front.",
      stock: 8,
      marketQuery: "montech air 100 argb",
      matchTokens: ["air", "100", "argb"],
      excludeTokens: ["903", "pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["mATX", "ITX"],
    maxGpuLength: 330,
  },
  {
    ...base({
      id: "case-lancool205",
      name: "Lian Li Lancool 205 Mesh",
      brand: "Lian Li",
      category: "CASE",
      price: 950000,
      power: 5,
      description:
        "A compact mesh case with excellent airflow and clean cable management.",
      stock: 7,
      marketQuery: "lian li lancool 205 mesh",
      matchTokens: ["lancool", "205", "mesh"],
      excludeTokens: ["216", "pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["mATX", "ITX"],
    maxGpuLength: 350,
  },
  {
    ...base({
      id: "case-3000d",
      name: "Corsair 3000D Airflow",
      brand: "Corsair",
      category: "CASE",
      price: 1050000,
      power: 5,
      description:
        "A compact ATX airflow case with room for long GPUs and 360mm radiators.",
      stock: 7,
      marketQuery: "corsair 3000d airflow",
      matchTokens: ["3000d", "airflow"],
      excludeTokens: ["4000d", "5000d", "pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["ATX", "mATX", "ITX"],
    maxGpuLength: 360,
  },
  {
    ...base({
      id: "case-popair-rgb",
      name: "Fractal Design Pop Air RGB",
      brand: "Fractal Design",
      category: "CASE",
      price: 1350000,
      power: 5,
      description:
        "A stylish ATX case with RGB fans, a mesh front, and hidden storage.",
      stock: 6,
      marketQuery: "fractal design pop air rgb",
      matchTokens: ["pop", "air", "rgb"],
      excludeTokens: ["pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["ATX", "mATX", "ITX"],
    maxGpuLength: 405,
  },
  {
    ...base({
      id: "case-h5flow-rgb",
      name: "NZXT H5 Flow RGB",
      brand: "NZXT",
      category: "CASE",
      price: 1550000,
      power: 5,
      description:
        "The H5 Flow with added RGB fans and a clean tempered-glass showcase.",
      stock: 6,
      marketQuery: "nzxt h5 flow rgb",
      matchTokens: ["h5", "flow", "rgb"],
      excludeTokens: ["h7", "h9", "pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["ATX", "mATX", "ITX"],
    maxGpuLength: 365,
  },
  {
    ...base({
      id: "case-xtpro-ultra",
      name: "Phanteks XT Pro Ultra",
      brand: "Phanteks",
      category: "CASE",
      price: 1150000,
      power: 5,
      description:
        "An airflow-first ATX case with four fans and a spacious interior.",
      stock: 7,
      marketQuery: "phanteks xt pro ultra",
      matchTokens: ["xt", "pro", "ultra"],
      excludeTokens: ["pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["ATX", "mATX", "ITX"],
    maxGpuLength: 400,
  },
  {
    ...base({
      id: "case-king95-pro",
      name: "Montech King 95 Pro",
      brand: "Montech",
      category: "CASE",
      price: 1850000,
      power: 5,
      description:
        "A dual-chamber showcase case with six ARGB fans and curved glass.",
      stock: 5,
      marketQuery: "montech king 95 pro",
      matchTokens: ["king", "95", "pro"],
      excludeTokens: ["pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["ATX", "mATX", "ITX"],
    maxGpuLength: 420,
  },
  {
    ...base({
      id: "case-y70-touch",
      name: "HYTE Y70 Touch",
      brand: "HYTE",
      category: "CASE",
      price: 4250000,
      power: 5,
      description:
        "A premium panoramic case with an integrated touchscreen and dual-chamber layout.",
      stock: 3,
      marketQuery: "hyte y70 touch",
      matchTokens: ["y70", "touch"],
      excludeTokens: ["pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["ATX", "mATX", "ITX"],
    maxGpuLength: 390,
  },
  {
    ...base({
      id: "case-o11-evo-xl",
      name: "Lian Li O11 Dynamic EVO XL",
      brand: "Lian Li",
      category: "CASE",
      price: 3250000,
      power: 5,
      description:
        "A huge dual-chamber showcase for custom loops and the longest GPUs.",
      stock: 4,
      marketQuery: "lian li o11 dynamic evo xl",
      matchTokens: ["o11", "evo", "xl"],
      excludeTokens: ["pc", "build", "rakitan", "fan"],
    }),
    supportedFormFactors: ["E-ATX", "ATX", "mATX", "ITX"],
    maxGpuLength: 460,
  },

  // ---------------------------------------------------------------------------
  // Cooler
  // ---------------------------------------------------------------------------
  {
    ...base({
      id: "cooler-ak400",
      name: "DeepCool AK400",
      brand: "DeepCool",
      category: "COOLER",
      price: 450000,
      power: 5,
      description:
        "A sleek single-tower cooler with strong value for 65W–125W CPUs.",
      stock: 8,
      marketQuery: "deepcool ak400",
      matchTokens: ["ak400"],
      excludeTokens: ["digital", "plus", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 220,
  },
  {
    ...base({
      id: "cooler-se226xt",
      name: "ID-Cooling SE-226-XT",
      brand: "ID-Cooling",
      category: "COOLER",
      price: 550000,
      power: 5,
      description:
        "A thick single-tower cooler with a 120mm fan for higher heat loads.",
      stock: 8,
      marketQuery: "id-cooling se-226-xt",
      matchTokens: ["se-226", "xt"],
      excludeTokens: ["argb", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 250,
  },
  {
    ...base({
      id: "cooler-darkrock5",
      name: "be quiet! Dark Rock 5",
      brand: "be quiet!",
      category: "COOLER",
      price: 1050000,
      power: 5,
      description:
        "A quiet premium tower cooler with a brushed black finish.",
      stock: 6,
      marketQuery: "be quiet dark rock 5",
      matchTokens: ["dark", "rock", "5"],
      excludeTokens: ["pro", "4", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 210,
  },
  {
    ...base({
      id: "cooler-nhu12a",
      name: "Noctua NH-U12A chromax.black",
      brand: "Noctua",
      category: "COOLER",
      price: 1650000,
      power: 5,
      description:
        "A high-performance 120mm tower with premium fans and a black finish.",
      stock: 5,
      marketQuery: "noctua nh-u12a chromax black",
      matchTokens: ["nh-u12a", "chromax"],
      excludeTokens: ["pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 220,
  },
  {
    ...base({
      id: "cooler-lf3-280",
      name: "Arctic Liquid Freezer III 280",
      brand: "Arctic",
      category: "COOLER",
      price: 1450000,
      power: 8,
      description:
        "A 280mm AIO with a thick radiator and excellent price-to-performance.",
      stock: 6,
      marketQuery: "arctic liquid freezer iii 280",
      matchTokens: ["liquid", "freezer", "iii", "280"],
      excludeTokens: ["240", "360", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 300,
  },
  {
    ...base({
      id: "cooler-kraken-elite-240",
      name: "NZXT Kraken Elite 240",
      brand: "NZXT",
      category: "COOLER",
      price: 2750000,
      power: 8,
      description:
        "A 240mm AIO with an LCD display for custom images and system stats.",
      stock: 4,
      marketQuery: "nzxt kraken elite 240",
      matchTokens: ["kraken", "elite", "240"],
      excludeTokens: ["360", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 280,
  },
  {
    ...base({
      id: "cooler-h100i-elite-xt",
      name: "Corsair iCUE H100i Elite Capellix XT",
      brand: "Corsair",
      category: "COOLER",
      price: 2250000,
      power: 8,
      description:
        "A 240mm AIO with bright Capellix LEDs and iCUE software control.",
      stock: 5,
      marketQuery: "corsair icue h100i elite capellix xt",
      matchTokens: ["h100i", "elite", "capellix", "xt"],
      excludeTokens: ["h150i", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 250,
  },
  {
    ...base({
      id: "cooler-lt720",
      name: "DeepCool LT720 360",
      brand: "DeepCool",
      category: "COOLER",
      price: 1950000,
      power: 8,
      description:
        "A 360mm AIO with an infinity-mirror pump and strong cooling headroom.",
      stock: 5,
      marketQuery: "deepcool lt720 360",
      matchTokens: ["lt720"],
      excludeTokens: ["240", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 330,
  },
  {
    ...base({
      id: "cooler-ak500",
      name: "DeepCool AK500",
      brand: "DeepCool",
      category: "COOLER",
      price: 650000,
      power: 5,
      description:
        "A larger single-tower cooler for 125W–150W CPUs with low noise.",
      stock: 7,
      marketQuery: "deepcool ak500",
      matchTokens: ["ak500"],
      excludeTokens: ["digital", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 240,
  },
  {
    ...base({
      id: "cooler-fuma3",
      name: "Scythe Fuma 3",
      brand: "Scythe",
      category: "COOLER",
      price: 950000,
      power: 5,
      description:
        "A dual-tower cooler with a compact footprint and excellent memory clearance.",
      stock: 6,
      marketQuery: "scythe fuma 3",
      matchTokens: ["fuma", "3"],
      excludeTokens: ["2", "pc", "build", "rakitan"],
    }),
    supportedSockets: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1851"],
    maxTdp: 240,
  },
];

const existingIds = new Set(db.components.map((component) => component.id));
const existingNames = new Set(db.components.map((component) => component.name));
const incomingIds = new Set();
const incomingNames = new Set();
const additions = [];

for (const component of components) {
  if (existingIds.has(component.id)) {
    console.log(`skip existing id: ${component.id}`);
    continue;
  }
  if (existingNames.has(component.name) || incomingNames.has(component.name)) {
    throw new Error(`duplicate component name: ${component.name}`);
  }
  if (incomingIds.has(component.id)) {
    throw new Error(`duplicate component id: ${component.id}`);
  }
  incomingIds.add(component.id);
  incomingNames.add(component.name);
  additions.push(component);
}

db.components.push(...additions);

seed.components = db.components.map((component) => ({ ...component }));
seed.generatedAt = now;

writeFileSync(dbPath, `${JSON.stringify(db, null, 2)}\n`);
writeFileSync(seedPath, `${JSON.stringify(seed, null, 2)}\n`);

const counts = {};
for (const component of db.components) {
  counts[component.category] = (counts[component.category] ?? 0) + 1;
}

console.log(`added ${additions.length} components`);
console.log(`total ${db.components.length}`);
console.log(counts);

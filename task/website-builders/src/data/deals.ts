import type { Deal } from "./types";

export const deals: Deal[] = [
  {
    id: "hostwave",
    name: "Hostwave Cloud",
    description: "Managed cloud hosting with free SSL, staging sites and daily backups.",
    tags: ["40% off", "Limited time"],
    price: 2.99,
    was: 4.99,
    unit: "/mo",
    art: { from: "#1e3fd1", to: "#7dd3fc", shape: "cloud" },
  },
  {
    id: "domainly",
    name: "Domainly",
    description: "Register a .com, .shop or .studio domain with free privacy protection.",
    tags: ["First year", "Free privacy"],
    price: 1.0,
    was: 12.99,
    unit: "/yr",
    art: { from: "#0f8a6a", to: "#bef264", shape: "globe" },
  },
  {
    id: "pixelkit",
    name: "Pixelkit Templates",
    description: "120 premium templates and UI kits compatible with every builder on this list.",
    tags: ["20% off", "Lifetime access"],
    price: 39.96,
    was: 49.95,
    unit: " once",
    art: { from: "#7c3aed", to: "#f0abfc", shape: "grid" },
  },
];

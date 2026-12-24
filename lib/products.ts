export type ProductCategory = "Central Control" | "Security" | "Lighting" | "Climate Control";

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  /** Sample price in US cents (server source of truth for Stripe test-mode checkout). */
  priceCents: number;
  image: string;
  description: string;
  features: string[];
  inStock: boolean;
}

/**
 * Sample catalog data for the SmartHome Pro store.
 * Prices are placeholder sample values — Stripe checkout is locked to test mode only.
 * No unverified ratings, review counts, badges, or savings claims are stored here.
 */
export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Smart Hub Pro",
    category: "Central Control",
    priceCents: 29999,
    image: "/assets/Descubre los dispositivos inteligentes más….jpeg",
    description:
      "Central controller for organizing rooms, schedules, and rule-based automations across compatible smart devices.",
    features: ["Room Grouping", "Scheduled Scenes", "Local WebSocket Gateway", "MQTT Topic Support"],
    inStock: true,
  },
  {
    id: 2,
    name: "Smart Security System",
    category: "Security",
    priceCents: 44999,
    image: "/assets/_Smart Thermostat Control your home.jpeg",
    description:
      "Bundle of cameras, motion sensors, and alarm controls designed to work with role-based permissions and unlock confirmations.",
    features: ["Camera Feed View", "Motion Sensors", "Home & Away Alarm", "Security Log"],
    inStock: true,
  },
  {
    id: 3,
    name: "Smart Lighting Kit",
    category: "Lighting",
    priceCents: 15999,
    image: "/assets/Create a seamless smart home experience with….jpeg",
    description:
      "Dimmable, colour-adjustable smart lights with per-room toggles and schedule support.",
    features: ["Colour Picker", "Brightness Dimming", "Room Floor Plan", "Scheduled On/Off"],
    inStock: true,
  },
  {
    id: 4,
    name: "Smart Thermostat Pro",
    category: "Climate Control",
    priceCents: 24999,
    image: "/assets/Transform your living space with these 13….jpeg",
    description:
      "Room temperature control supporting cool, heat, and auto target set points between 16°C and 30°C.",
    features: ["Cool / Heat / Auto", "Target Set Point", "Live Readout", "Remote Toggle"],
    inStock: true,
  },
  {
    id: 5,
    name: "Smart Door Lock",
    category: "Security",
    priceCents: 19999,
    image: "/assets/smart home for green and sustainable home.jpeg",
    description:
      "Connected door lock with battery status reporting, owner/family permission checks, and confirmation before unlocking.",
    features: ["Unlock Confirmation", "Role Permissions", "Battery Readout", "Auto-Lock Scene"],
    inStock: false,
  },
  {
    id: 6,
    name: "Smart Smoke Detector",
    category: "Security",
    priceCents: 8999,
    image: "/assets/Looking to declutter and elevate your home_ This….jpeg",
    description:
      "Sample sensor listing for monitoring room status and triggering dashboard notifications.",
    features: ["Room Assignment", "Status Alerts", "Battery Reporting", "MQTT Ready"],
    inStock: true,
  },
];

export const PRODUCT_CATEGORIES: ("All" | ProductCategory)[] = [
  "All",
  "Central Control",
  "Security",
  "Lighting",
  "Climate Control",
];

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

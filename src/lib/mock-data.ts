import type { Product, Order, Customer, AppNotification } from "@/types";

const CATEGORIES = ["Electronics", "Apparel", "Home", "Beauty", "Sports", "Books"];
const PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
  "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80",
  "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80",
  "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600&q=80",
];

const PRODUCT_NAMES = [
  "Aurora Wireless Headphones", "Nimbus Smartwatch Pro", "Helix Running Shoes",
  "Vertex Leather Jacket", "Orbit Coffee Maker", "Lumen Desk Lamp",
  "Pulse Fitness Tracker", "Echo Bluetooth Speaker", "Forge Chef Knife",
  "Glide Yoga Mat", "Drift Sunglasses", "Bloom Skincare Set",
  "Quartz Ceramic Mug", "Summit Backpack", "Velvet Throw Blanket",
  "Atlas Travel Suitcase", "Ember Scented Candle", "Mosaic Wall Art",
  "Nova Mechanical Keyboard", "Cipher Gaming Mouse", "Stratus Office Chair",
  "Loom Knit Sweater", "Cascade Water Bottle", "Prism Notebook Set",
];

const FIRST_NAMES = ["Olivia", "Liam", "Emma", "Noah", "Ava", "Ethan", "Sophia", "Mason", "Isabella", "Lucas", "Mia", "Logan", "Charlotte", "James", "Amelia", "Aiden", "Harper", "Elijah", "Evelyn", "Benjamin"];
const LAST_NAMES = ["Carter", "Bennett", "Reed", "Hayes", "Morgan", "Parker", "Brooks", "Foster", "Hughes", "Sullivan", "Reyes", "Cooper", "Bailey", "Rivera", "Coleman", "Ward", "Murphy", "Patel", "Nguyen", "Kim"];
const CITIES = ["New York, US", "London, UK", "Berlin, DE", "Tokyo, JP", "Paris, FR", "Sydney, AU", "Toronto, CA", "Madrid, ES", "Amsterdam, NL", "Dubai, AE"];

const STATUSES: Order["status"][] = ["pending", "processing", "shipped", "delivered", "cancelled"];

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function id(prefix: string) { return `${prefix}_${Math.random().toString(36).slice(2, 10)}`; }
function daysAgo(d: number) {
  const date = new Date();
  date.setDate(date.getDate() - d);
  return date.toISOString();
}

export function generateProducts(): Product[] {
  return PRODUCT_NAMES.map((name, i) => {
    const price = randInt(20, 600);
    return {
      id: id("p"),
      name,
      sku: `SKU-${1000 + i}`,
      category: rand(CATEGORIES),
      price,
      cost: Math.round(price * 0.55),
      stock: randInt(0, 250),
      status: Math.random() > 0.1 ? "active" : "draft",
      image: PRODUCT_IMAGES[i % PRODUCT_IMAGES.length],
      description: `${name} — premium quality, built to last. Designed for everyday excellence.`,
      createdAt: daysAgo(randInt(1, 180)),
    };
  });
}

export function generateCustomers(): Customer[] {
  return Array.from({ length: 32 }, () => {
    const first = rand(FIRST_NAMES);
    const last = rand(LAST_NAMES);
    return {
      id: id("c"),
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
      phone: `+1 ${randInt(200, 999)}-${randInt(100, 999)}-${randInt(1000, 9999)}`,
      location: rand(CITIES),
      joinedAt: daysAgo(randInt(5, 365)),
    };
  });
}

export function generateOrders(products: Product[], customers: Customer[]): Order[] {
  return Array.from({ length: 80 }, (_, i) => {
    const customer = rand(customers);
    const itemCount = randInt(1, 4);
    const items: Order["items"] = Array.from({ length: itemCount }, () => {
      const p = rand(products);
      const qty = randInt(1, 3);
      return { productId: p.id, name: p.name, price: p.price, quantity: qty };
    });
    const total = items.reduce((s, it) => s + it.price * it.quantity, 0);
    return {
      id: `#ORD-${10000 + i}`,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      items,
      total,
      status: rand(STATUSES),
      paymentMethod: rand(["card", "paypal", "bank"] as const),
      createdAt: daysAgo(randInt(0, 120)),
      shippingAddress: customer.location,
    };
  });
}

export function generateNotifications(): AppNotification[] {
  return [
    { id: id("n"), title: "New order received", message: "Order #ORD-10042 placed by Olivia Carter", type: "success", read: false, createdAt: daysAgo(0) },
    { id: id("n"), title: "Low stock alert", message: "Aurora Wireless Headphones is running low (8 left)", type: "warning", read: false, createdAt: daysAgo(0) },
    { id: id("n"), title: "Payment failed", message: "Order #ORD-10031 payment declined", type: "error", read: false, createdAt: daysAgo(1) },
    { id: id("n"), title: "New customer", message: "Liam Bennett just signed up", type: "info", read: true, createdAt: daysAgo(2) },
  ];
}

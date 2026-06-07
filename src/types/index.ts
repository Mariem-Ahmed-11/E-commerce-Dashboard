export type Role = "admin" | "manager";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  status: "active" | "draft" | "archived";
  image: string;
  description: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: "card" | "paypal" | "bank";
  createdAt: string;
  shippingAddress: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  joinedAt: string;
  avatar?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "success" | "warning" | "info" | "error";
  read: boolean;
  createdAt: string;
}

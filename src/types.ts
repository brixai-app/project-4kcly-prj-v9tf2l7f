export type ID = string;

export interface Category {
  id: ID;
  name: string;
  slug: string;
  description?: string | null;
}

export interface Product {
  id: ID;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency?: string;
  image: string;
  gallery?: string[];
  categoryId: ID;
  categoryName?: string;
  featured?: boolean;
  inStock?: boolean;
  rating?: number;
  reviewCount?: number;
  sku?: string;
  color?: string;
  material?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  id: ID;
  productId: ID;
  product: Product;
  quantity: number;
  price: number;
  addedAt?: string;
}

export interface UserProfile {
  id: ID;
  name: string;
  email: string;
  avatar?: string | null;
  phone?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  id: ID;
  productId: ID;
  productName: string;
  image?: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: ID;
  userId: ID;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  shippingAddress?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  paymentMethod: "card" | "cod" | "upi";
}

export interface FilterState {
  query: string;
  categoryId: string;
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: "featured" | "newest" | "price-asc" | "price-desc";
  inStockOnly: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateCartItemPayload {
  productId: ID;
  quantity?: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface CreateOrderPayload {
  items: Array<{
    productId: ID;
    quantity: number;
  }>;
  checkout: CheckoutFormValues;
}

export interface AuthPayload {
  email: string;
  password: string;
  name?: string;
}

export interface SessionUser {
  id: ID;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export default {};
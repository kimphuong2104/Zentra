export type Role = "CUSTOMER" | "ADMIN";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
};

export type Tokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: string;
};

export type Category = { id: string; name: string; slug: string; type: "LAPTOP" | "PHONE" | "TABLET" | "ACCESSORY" };
export type Brand = { id: string; name: string; slug: string };

export type Variant = {
  id: string;
  sku: string;
  name: string;
  attributes: { ram?: number; ssd?: number; storage?: number; color?: string };
  price: number;
  compareAtPrice: number | null;
  stock: number;
};

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  description: string;
  baseSpecs: Record<string, string>;
  ratingAvg: string | number;
  reviewCount: number;
  soldCount: number;
  isPublished: boolean;
  brand: Brand;
  category: Category;
  image: { url: string; alt: string | null } | null;
  priceFrom: number | null;
  compareAtPrice: number | null;
  stock: number;
  variants: Variant[];
};

export type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { fullName: string };
};

export type ProductDetail = ProductCard & {
  images: { id: string; url: string; alt: string | null }[];
  reviews: Review[];
};

export type ProductList = { data: ProductCard[]; meta: { page: number; limit: number; total: number } };

export type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  ward: string | null;
  district: string | null;
  city: string;
  isDefault: boolean;
};

export type CartItem = {
  id: string;
  quantity: number;
  variant: Variant & {
    product: { name: string; slug: string; images: { url: string; alt: string | null }[] };
  };
};

export type Cart = { items: CartItem[]; subtotal: number; count: number };

export type OrderStatus = "PENDING" | "CONFIRMED" | "PACKING" | "SHIPPING" | "DELIVERED" | "CANCELLED";

export type OrderItem = {
  id: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  review: { id: string; rating: number } | null;
  units: { id: string; imei: string | null; serialNumber: string | null; status: string }[];
  variant: { id: string; productId: string; product?: { slug: string } };
};

export type Order = {
  id: string;
  orderCode: string;
  status: OrderStatus;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  subtotal: number;
  discount: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
  payment: { method: string; status: string; amount: number } | null;
  user?: { id: string; email: string; fullName: string };
};

export type PaymentResult = {
  payment: { id: string; method: "COD" | "VIETQR"; status: string; amount: number; transactionRef: string | null; orderId: string };
  vietqr: {
    bank: string;
    accountNumber: string;
    accountName: string;
    amount: number;
    content: string;
    transactionRef: string | null;
  } | null;
};

export type ProductUnit = { id: string; imei: string | null; serialNumber: string | null; status: string };

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Chờ thanh toán",
  CONFIRMED: "Đã xác nhận",
  PACKING: "Đang đóng gói",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
};

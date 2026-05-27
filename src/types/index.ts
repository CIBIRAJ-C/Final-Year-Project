// Product Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // Price in ETH
  priceUSD: number; // Price in USD
  image: string;
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  tags: string[];
}

// Order Types
export interface Order {
  orderId: number;
  buyer: string;
  productIds: string[];
  quantities: number[];
  totalAmount: string; // In ETH
  timestamp: number;
  status: OrderStatus;
  shippingAddress: string;
  contactEmail: string;
  transactionHash: string;
}

// Order Status as const object instead of enum
export const OrderStatus = {
  Pending: 0,
  Paid: 1,
  Processing: 2,
  Shipped: 3,
  Delivered: 4,
  Cancelled: 5,
  Refunded: 6,
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export const OrderStatusLabels: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: 'Pending',
  [OrderStatus.Paid]: 'Paid',
  [OrderStatus.Processing]: 'Processing',
  [OrderStatus.Shipped]: 'Shipped',
  [OrderStatus.Delivered]: 'Delivered',
  [OrderStatus.Cancelled]: 'Cancelled',
  [OrderStatus.Refunded]: 'Refunded',
};

export const OrderStatusColors: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: 'bg-yellow-500',
  [OrderStatus.Paid]: 'bg-blue-500',
  [OrderStatus.Processing]: 'bg-purple-500',
  [OrderStatus.Shipped]: 'bg-indigo-500',
  [OrderStatus.Delivered]: 'bg-green-500',
  [OrderStatus.Cancelled]: 'bg-red-500',
  [OrderStatus.Refunded]: 'bg-gray-500',
};

// User Types
export interface User {
  address: string;
  balance: string;
  orders: number[];
}

// Navigation Types
export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

// Animation Types
export interface ScrollAnimationProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  duration?: number;
}

// API Types
export interface ProductAPIResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
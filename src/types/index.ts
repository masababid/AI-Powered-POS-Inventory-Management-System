export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'cashier';
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  total: number;
  cashierId: string;
  cashierName: string;
  createdAt: string;
  receiptNumber: string;
}

export interface DashboardStats {
  todaySales: number;
  totalProducts: number;
  lowStockCount: number;
  totalRevenue: number;
}

export interface SalesReport {
  period: 'daily' | 'weekly' | 'monthly';
  sales: Array<{
    date: string;
    amount: number;
    transactions: number;
  }>;
  topProducts: Array<{
    productId: string;
    productName: string;
    totalSold: number;
    revenue: number;
  }>;
}
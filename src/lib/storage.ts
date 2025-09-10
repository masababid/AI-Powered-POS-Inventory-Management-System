import { User, Product, Sale, DashboardStats } from '@/types';

// Local storage keys
const STORAGE_KEYS = {
  CURRENT_USER: 'pos_current_user',
  PRODUCTS: 'pos_products',
  SALES: 'pos_sales',
  USERS: 'pos_users',
} as const;

// Initialize default data
const initializeDefaultData = () => {
  // Default admin user
  const defaultUsers: User[] = [
    {
      id: '1',
      email: 'admin@pos.com',
      name: 'Admin User',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      email: 'cashier@pos.com',
      name: 'Cashier User',
      role: 'cashier',
      createdAt: new Date().toISOString(),
    },
  ];

  // Default products
  const defaultProducts: Product[] = [
    {
      id: '1',
      name: 'Classic Burger',
      category: 'Food',
      price: 12.99,
      stock: 50,
      description: 'Juicy beef patty with lettuce, tomato, and cheese',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'French Fries',
      category: 'Food',
      price: 4.99,
      stock: 75,
      description: 'Crispy golden fries',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      name: 'Coca Cola',
      category: 'Beverages',
      price: 2.99,
      stock: 100,
      description: 'Refreshing soft drink',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '4',
      name: 'Chicken Wings',
      category: 'Food',
      price: 8.99,
      stock: 30,
      description: 'Spicy buffalo wings',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(defaultProducts));
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify([]));
  }
};

// User management
export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export const authenticateUser = (email: string, password: string): User | null => {
  const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  // Simple auth - in real app this would be proper authentication
  const user = users.find(u => u.email === email);
  return user || null;
};

// Product management
export const getProducts = (): Product[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
};

export const addProduct = (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
  const products = getProducts();
  const newProduct: Product = {
    ...product,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  products.push(newProduct);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  return newProduct;
};

export const updateProduct = (id: string, updates: Partial<Product>): Product | null => {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;
  
  products[index] = { ...products[index], ...updates, updatedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  return products[index];
};

export const deleteProduct = (id: string): boolean => {
  const products = getProducts();
  const filtered = products.filter(p => p.id !== id);
  if (filtered.length === products.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
  return true;
};

// Sales management
export const getSales = (): Sale[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]');
};

export const addSale = (sale: Omit<Sale, 'id' | 'createdAt' | 'receiptNumber'>): Sale => {
  const sales = getSales();
  const newSale: Sale = {
    ...sale,
    id: Date.now().toString(),
    receiptNumber: `RCP-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  
  sales.push(newSale);
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  
  // Update product stocks
  const products = getProducts();
  sale.items.forEach(item => {
    const productIndex = products.findIndex(p => p.id === item.productId);
    if (productIndex !== -1) {
      products[productIndex].stock -= item.quantity;
    }
  });
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  
  return newSale;
};

// Dashboard stats
export const getDashboardStats = (): DashboardStats => {
  const sales = getSales();
  const products = getProducts();
  
  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales
    .filter(sale => sale.createdAt.startsWith(today))
    .reduce((sum, sale) => sum + sale.total, 0);
  
  const lowStockCount = products.filter(p => p.stock < 10).length;
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  
  return {
    todaySales,
    totalProducts: products.length,
    lowStockCount,
    totalRevenue,
  };
};

// Initialize data on app start
initializeDefaultData();
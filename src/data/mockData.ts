import { Product, Customer, Employee, Sale, Offer, DashboardStats } from '../types/common';
import { ClientInfo } from '../types/common';

export const mockClientInfo: ClientInfo = {
  id: 'client-001',
  businessName: 'SITALAYA',
  logo: 'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
  primaryColor: '#9333ea',
  address: 'Kodavasal Taluk, Tamil Nadu',
  phone: '+91 9876543210',
  email: 'info@sitalaya.com',
  gstNumber: '29ABCDE1234F1Z5',
  subscriptionPlan: 'Pro',
  isActive: true
};

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Banarasi Red Saree',
    category: 'Sarees',
    price: 2800,
    stock: 12,
    vendor: 'Chennai Saree House',
    barcode: 'SITA001',
    lowStockThreshold: 5,
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-15')
  },
  {
    id: '2',
    name: 'Gold-plated Necklace',
    category: 'Jewelry',
    price: 1199,
    stock: 25,
    vendor: 'Bombay Bling Co.',
    barcode: 'GPN2025-45',
    lowStockThreshold: 10,
    createdAt: new Date('2025-01-02'),
    updatedAt: new Date('2025-01-15')
  },
  {
    id: '3',
    name: 'Designer Handbag',
    category: 'Handbags',
    price: 1500,
    stock: 8,
    vendor: 'Delhi Bags Co.',
    barcode: 'DHB-2025-03',
    lowStockThreshold: 5,
    createdAt: new Date('2025-01-03'),
    updatedAt: new Date('2025-01-15')
  },
  {
    id: '4',
    name: 'Silk Nightie',
    category: 'Nightwear',
    price: 899,
    stock: 15,
    vendor: 'Comfort Wear Ltd.',
    barcode: 'SNW-2025-04',
    lowStockThreshold: 8,
    createdAt: new Date('2025-01-04'),
    updatedAt: new Date('2025-01-15')
  },
  {
    id: '5',
    name: 'Lakme Lipstick',
    category: 'Makeup',
    price: 450,
    stock: 3,
    vendor: 'Beauty Supplies Inc.',
    barcode: 'LAK-LIP-05',
    lowStockThreshold: 10,
    createdAt: new Date('2025-01-05'),
    updatedAt: new Date('2025-01-15')
  }
];

export const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'Mrs. Geetha',
    mobile: '9876543210',
    email: 'geetha@email.com',
    address: 'Kodavasal, Tamil Nadu',
    totalSpend: 12300,
    visitCount: 5,
    isVIP: true,
    createdAt: new Date('2024-12-15')
  },
  {
    id: '2',
    name: 'Ms. Priya',
    mobile: '9876543211',
    address: 'Thanjavur, Tamil Nadu',
    totalSpend: 8500,
    visitCount: 3,
    isVIP: false,
    createdAt: new Date('2024-12-20')
  },
  {
    id: '3',
    name: 'Mrs. Lakshmi',
    mobile: '9876543212',
    email: 'lakshmi@email.com',
    address: 'Trichy, Tamil Nadu',
    totalSpend: 15600,
    visitCount: 8,
    isVIP: true,
    createdAt: new Date('2024-11-10')
  }
];

export const mockEmployees: Employee[] = [
  {
    id: '1',
    name: 'Ms. Revathi',
    role: 'Billing Staff',
    email: 'revathi@sitalaya.com',
    phone: '9876543213',
    monthlySales: 78000,
    totalSales: 234000,
    isActive: true,
    createdAt: new Date('2024-06-01')
  },
  {
    id: '2',
    name: 'Ms. Aarthi',
    role: 'Stock Manager',
    email: 'aarthi@sitalaya.com',
    phone: '9876543214',
    monthlySales: 45000,
    totalSales: 180000,
    isActive: true,
    createdAt: new Date('2024-08-15')
  },
  {
    id: '3',
    name: 'Admin',
    role: 'Admin',
    email: 'admin@sitalaya.com',
    phone: '9876543215',
    monthlySales: 0,
    totalSales: 0,
    isActive: true,
    createdAt: new Date('2024-01-01')
  }
];

export const mockOffers: Offer[] = [
  {
    id: '1',
    name: 'Festive Discount',
    type: 'percentage',
    value: 10,
    category: 'Sarees',
    isActive: true,
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-01-31')
  },
  {
    id: '2',
    name: 'Buy 2 Handbags',
    type: 'percentage',
    value: 15,
    category: 'Handbags',
    minAmount: 2500,
    isActive: true,
    startDate: new Date('2025-01-15'),
    endDate: new Date('2025-02-15')
  },
  {
    id: '3',
    name: 'Flat 500 Off',
    type: 'flat',
    value: 500,
    minAmount: 5000,
    isActive: false,
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-01-20')
  }
];

export const mockDashboardStats: DashboardStats = {
  todaySales: 23450,
  monthlySales: 156780,
  totalCustomers: 142,
  lowStockItems: 3,
  topSellingProducts: [
    { name: 'Banarasi Red Saree', sold: 28 },
    { name: 'Gold-plated Necklace', sold: 22 },
    { name: 'Designer Handbag', sold: 18 },
    { name: 'Silk Nightie', sold: 15 }
  ],
  topEmployees: [
    { name: 'Ms. Revathi', sales: 78000 },
    { name: 'Ms. Aarthi', sales: 45000 }
  ],
  salesByCategory: [
    { category: 'Sarees', amount: 45000 },
    { category: 'Jewelry', amount: 32000 },
    { category: 'Handbags', amount: 28000 },
    { category: 'Nightwear', amount: 18000 },
    { category: 'Makeup', amount: 12000 }
  ]
};
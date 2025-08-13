// All dates are strings because Supabase returns timestamptz as ISO strings
// All numeric types from DB are 'number' in TS, but we'll use 'numeric(10,2)' for DB precision.

export interface Product {
  id: string;
  client_id: string;
  name: string;
  description: string | null;
  category_id: string | null; // FK to categories
  price: number; // Base price from product, variants can have their own price if needed
  cost_price: number | null; // Base cost price
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
  // Removed: barcode, stock, low_stock_threshold - these are now on ProductVariant
}

export interface ProductVariant {
  id: string;
  product_id: string; // FK to products table
  client_id: string;
  size: string;
  color: string;
  sku: string | null;
  barcode: string | null;
  stock: number; // int4
  low_stock_threshold: number; // int4
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

// Customer interface is in src/components/Customers/types/index.ts

export interface Employee {
  id: string;
  client_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role_id: string; 
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
  user_id?: string | null;
  username?: string;
  roles?: { name: string };
}


export interface Offer {
  id: string;
  client_id: string;
  name: string;
  description: string | null;
  type: 'percentage' | 'flat_amount' | 'buy_x_get_y'; // Matches DB text
  value: number; // numeric(10,2)
  min_amount: number; // numeric(10,2) - Ensure this is number in TS
  min_quantity: number; // int4 - Ensure this is number in TS
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface Sale {
  id: string;
  client_id: string;
  customer_id: string;
  employee_id: string | null;
  offer_id: string | null;
  sale_date: string;
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  payment_method: 'Cash' | 'Card' | 'UPI' | 'Points';
  points_redeemed: number;
  transaction_status: 'Completed' | 'Refunded' | 'Pending';
  created_at: string;
  updated_at: string | null;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string; // THIS NOW REFERS TO product_variants.id
  client_id: string;
  quantity: number;
  price_at_sale: number; // Price of the specific variant at sale
  total_price: number;
  created_at: string;
  updated_at: string | null;
}

export interface RewardPointTransaction {
  id: string;
  customer_id: string;
  client_id: string;
  sale_id: string | null;
  points_earned: number | null;
  points_redeemed: number | null;
  transaction_type: 'EARN' | 'REDEEM' | 'EXPIRE';
  expiry_date: string | null;
  created_at: string;
}

export interface Supplier {
  id: string;
  client_id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  gst_number: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface PurchaseOrder {
  id: string;
  client_id: string;
  employee_id: string | null;
  supplier_id: string | null;
  order_date: string;
  expected_delivery_date: string | null;
  total_amount: number;
  status: 'Pending' | 'Ordered' | 'Received' | 'Cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface PurchaseOrderItem {
  id: string;
  purchase_order_id: string;
  product_id: string; // THIS NOW REFERS TO product_variants.id
  client_id: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_cost: number;
  total_cost: number;
  created_at: string;
  updated_at: string | null;
}

export interface ClientInfo {
  id: string;
  business_name: string;
  logo_url: string | null;
  primary_color: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  gst_number: string | null;
  subscription_plan: 'Basic' | 'Pro' | 'Enterprise';
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface DashboardStats {
  todaySales: number;
  monthlySales: number;
  totalCustomers: number;
  lowStockItems: number;
  topSellingProducts: { name: string; sold: number }[];
  topEmployees: { name: string; sales: number }[];
  salesByCategory: { category: string; amount: number }[];
}

export interface Category {
  id: string;
  client_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string | null;
}
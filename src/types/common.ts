// All dates are strings because Supabase returns timestamptz as ISO strings
// All numeric types from DB are 'number' in TS, but we'll use 'numeric(10,2)' for DB precision.

export interface Product {
  id: string;
  client_id: string;
  name: string;
  description: string | null;
  category_id: string | null;
  price: number;
  cost_price: number | null;
  wholesale_price: number | null; 
  rack: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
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


/**
 * Defines the possible types of offers.
 * - PERCENTAGE: A percentage discount off the item subtotal.
 * - FLAT_AMOUNT: A flat monetary discount per item.
 * - BOGO_X_Y: "Buy X, Get Y Free".
 * - FLAT_OFF_X: "Buy X, Get a flat monetary amount off".
 */
export type OfferType = 'PERCENTAGE' | 'FLAT_AMOUNT' | 'BOGO_X_Y' | 'FLAT_OFF_X';

/**
 * Defines where the offer can be applied.
 * - PRODUCT_SPECIFIC: Can only be applied to specific, linked products.
 * - GENERAL: Can be applied once to the entire cart subtotal.
 */
export type OfferScope = 'PRODUCT_SPECIFIC' | 'GENERAL';

export interface Offer {
  id: string;
  created_at?: string;
  client_id: string;
  name: string;
  description?: string;
  offer_type: OfferType;
  value: number; // Used for PERCENTAGE, FLAT_AMOUNT, and the 'Y' value in FLAT_OFF_X
  application_scope: OfferScope;
  start_date: string; // ISO Date string
  end_date: string; // ISO Date string
  is_active: boolean;

  // --- Fields for specific offer types ---
  buy_quantity?: number;  // Required for BOGO_X_Y and FLAT_OFF_X
  get_quantity?: number;  // Required for BOGO_X_Y only

  // This property is not in the DB table but is added via a join query in usePOS.ts
  product_offers?: { product_id: string }[];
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
  points_earning_threshold?: number;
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

export interface Bill {
  id: string;
  bill_number: string;
  client_id: string;
  customer_id: string | null;
  subtotal: number;
  discount_amount: number;
  final_amount: number;
  payment_method: 'Cash' | 'Card' | 'UPI';
  points_redeemed: number;
  points_earned: number;
  created_at: string;
  created_by: string | null;
  applied_general_offer_id: string | null; // New field
}

export interface BillItem {
  id: string;
  bill_id: string;
  product_variant_id: string;
  quantity: number;
  price_at_sale: number;
  discount_amount: number;
  applied_offer_id: string | null; // New field
}

export interface RewardPointTransaction {
  id: string;
  customer_id: string;
  client_id: string;
  sale_id?: string | null; // Supabase uses sale_id, let's keep it
  bill_id?: string | null; // New field from previous step
  return_id?: string | null; // New field from previous step
  points_earned: number | null;
  points_redeemed: number | null;
  // Add new transaction type
  transaction_type: 'EARN' | 'REDEEM' | 'EXPIRE' | 'RETURN_CREDIT';
  expiry_date: string | null;
  created_at: string;
}
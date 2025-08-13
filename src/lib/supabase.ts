import { createClient } from '@supabase/supabase-js';

console.log("Supabase client is being initialized with sessionStorage...");

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Custom storage adapter that explicitly uses sessionStorage
const customStorageAdapter = {
  getItem: (key: string) => {
    return sessionStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    console.log('setItem CALLED (sessionStorage):', { key });
    sessionStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    sessionStorage.removeItem(key);
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: customStorageAdapter,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Database types (no changes needed below)
export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          business_name: string;
          logo_url: string | null;
          primary_color: string;
          address: string;
          phone: string;
          email: string;
          gst_number: string | null;
          subscription_plan: 'Basic' | 'Pro' | 'Enterprise';
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_name: string;
          logo_url?: string | null;
          primary_color?: string;
          address: string;
          phone: string;
          email: string;
          gst_number?: string | null;
          subscription_plan?: 'Basic' | 'Pro' | 'Enterprise';
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          business_name?: string;
          logo_url?: string | null;
          primary_color?: string;
          address?: string;
          phone?: string;
          email?: string;
          gst_number?: string | null;
          subscription_plan?: 'Basic' | 'Pro' | 'Enterprise';
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          client_id: string;
          name: string;
          category_id: string | null;
          price: number;
          stock: number;
          vendor: string;
          barcode: string;
          low_stock_threshold: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          name: string;
          category_id?: string | null;
          price: number;
          stock: number;
          vendor: string;
          barcode: string;
          low_stock_threshold?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          name?: string;
          category_id?: string | null;
          price?: number;
          stock?: number;
          vendor?: string;
          barcode?: string;
          low_stock_threshold?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      customers: {
        Row: {
          id: string;
          client_id: string;
          name: string;
          mobile: string;
          email: string | null;
          address: string;
          total_spend: number;
          visit_count: number;
          is_vip: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          name: string;
          mobile: string;
          email?: string | null;
          address: string;
          total_spend?: number;
          visit_count?: number;
          is_vip?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          name?: string;
          mobile?: string;
          email?: string | null;
          address?: string;
          total_spend?: number;
          visit_count?: number;
          is_vip?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      employees: {
        Row: {
          id: string;
          client_id: string;
          user_id: string | null;
          name: string;
          role: 'Admin' | 'Billing Staff' | 'Stock Manager';
          email: string;
          phone: string;
          monthly_sales: number;
          total_sales: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          user_id?: string | null;
          name: string;
          role?: 'Admin' | 'Billing Staff' | 'Stock Manager';
          email: string;
          phone: string;
          monthly_sales?: number;
          total_sales?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          user_id?: string | null;
          name?: string;
          role?: 'Admin' | 'Billing Staff' | 'Stock Manager';
          email?: string;
          phone?: string;
          monthly_sales?: number;
          total_sales?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      sales: {
        Row: {
          id: string;
          client_id: string;
          customer_id: string | null;
          employee_id: string | null;
          subtotal: number;
          discount: number;
          total: number;
          payment_method: 'Cash' | 'Card' | 'UPI';
          is_online: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          customer_id?: string | null;
          employee_id?: string | null;
          subtotal: number;
          discount?: number;
          total: number;
          payment_method?: 'Cash' | 'Card' | 'UPI';
          is_online?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          customer_id?: string | null;
          employee_id?: string | null;
          subtotal?: number;
          discount?: number;
          total?: number;
          payment_method?: 'Cash' | 'Card' | 'UPI';
          is_online?: boolean;
          created_at?: string;
        };
      };
      offers: {
        Row: {
          id: string;
          client_id: string;
          name: string;
          type: 'percentage' | 'flat';
          value: number;
          category_id: string | null;
          min_amount: number | null;
          is_active: boolean;
          start_date: string;
          end_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          name: string;
          type: 'percentage' | 'flat';
          value: number;
          category_id?: string | null;
          min_amount?: number | null;
          is_active?: boolean;
          start_date: string;
          end_date: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          name?: string;
          type?: 'percentage' | 'flat';
          value?: number;
          category_id?: string | null;
          min_amount?: number | null;
          is_active?: boolean;
          start_date?: string;
          end_date?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Functions: {
      get_dashboard_stats: {
        Args: { client_uuid: string };
        Returns: any;
      };
    };
  };
}
// This interface now strictly matches your Supabase 'customers' table structure
export interface Customer {
  id: string;
  client_id: string;
  name: string;
  mobile: string;
  email: string | null;
  address: string;
  total_spend: number;
  visit_count: number;
  is_vip: boolean;
  created_at: string; // Supabase returns ISO string for timestamptz
  updated_at: string | null; // Can be null initially
}

// For form data, we might need an interface without auto-generated fields
export type CustomerFormData = Omit<Customer, 'id' | 'client_id' | 'total_spend' | 'visit_count' | 'is_vip' | 'created_at' | 'updated_at'>;

// For updating customer, allow partial
export type CustomerUpdateData = Partial<CustomerFormData>;
// src/components/Customers/types/index.ts

export interface Customer {
  id: string;
  client_id: string;
  name: string;
  mobile: string;
  email: string | null;
  address: string | null;
  is_vip: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
  
  // --- NEW CRM FIELDS ---
  notes: string | null;
  birthday: string | null;
  anniversary: string | null;
  customer_type_id: string | null;
  customer_tag_id: string | null;
  is_blocked: boolean;
  block_reason: string | null;
}

export type CustomerFormData = Pick<
  Customer,
  'name' | 'mobile' | 'email' | 'address' | 'notes' | 'birthday' | 'anniversary' | 'customer_type_id' | 'customer_tag_id'
>;

export type CustomerUpdateData = Partial<CustomerFormData>;

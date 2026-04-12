export interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'agency';
  phone?: string;
  address?: string;
  created_at: string;
  agency_id?: string; // For agency users
  // Agency-specific fields
  company_name?: string;
  business_type?: string;
  business_address?: string;
  tax_id?: string;
  website?: string;
  description?: string;
}

export interface Agency {
  id: string;
  agency_name: string;
  category: string;
  service_types: string[];
  pricing_rules: string;
  min_price: number;
  max_price: number;
  created_at: string;
  owner_id: string;
  description?: string;
  location?: string;
  business_hours?: string;
  contact_email?: string;
  contact_phone?: string;
}

export interface Call {
  id: string;
  agency_id: string;
  customer_id: string;
  customer_name: string;
  phone_number: string;
  address?: string;
  service_requested: string;
  initial_price: number;
  final_price: number;
  negotiation_history: NegotiationStep[];
  call_status: 'pending' | 'completed' | 'failed' | 'scheduled' | 'in_progress';
  call_duration?: number;
  timestamp: string;
  agency_name?: string;
  scheduled_date?: string;
  notes?: string;
  customer_satisfaction?: number;
  lead_quality: 'hot' | 'warm' | 'cold';
  bland_call_id?: string; // Bland AI call ID for tracking
  call_summary?: string;
  transcript?: string;
  updated_at?: string;
}

export interface NegotiationStep {
  timestamp: string;
  price_offered: number;
  response: 'accepted' | 'counter_offered' | 'rejected';
  notes?: string;
}

export interface ServiceBooking {
  id: string;
  call_id: string;
  agency_id: string;
  customer_id: string;
  service_type: string;
  scheduled_date: string;
  scheduled_time: string;
  address: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  final_price: number;
  notes?: string;
  completion_notes?: string;
  rating?: number;
  created_at: string;
}

export interface CallRequest {
  customer_name: string;
  phone_number: string;
  address?: string;
  agency_id: string;
  service_type?: string;
}

export interface BlandAIRequest {
  phone_number: string;
  task: string;
  voice_id?: string;
  reduce_latency?: boolean;
  webhook?: string | null;
  wait_for_greeting?: boolean;
  record?: boolean;
  model?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: 'customer' | 'agency';
  phone?: string;
  address?: string;
  // Agency-specific fields
  company_name?: string;
  business_type?: string;
  business_address?: string;
  tax_id?: string;
  website?: string;
  description?: string;
}
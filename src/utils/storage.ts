import { Agency, Call, User, ServiceBooking } from '../types';

const AGENCIES_KEY = 'quotemate_agencies';
const CALLS_KEY = 'quotemate_calls';
const USERS_KEY = 'quotemate_users';
const BOOKINGS_KEY = 'quotemate_bookings';

// Initialize with sample data
const sampleAgencies: Agency[] = [
  {
    id: '1',
    agency_name: 'Premier Plumbing Solutions',
    category: 'Plumbing',
    service_types: ['Pipe Repair', 'Drain Cleaning', 'Water Heater Installation'],
    pricing_rules: '$100 per pipe repair, $90 per additional pipe, $150 for drain cleaning, minimum $250',
    min_price: 250,
    max_price: 1500,
    created_at: new Date().toISOString(),
    owner_id: 'demo-agency-1',
    description: 'Professional plumbing services with 24/7 emergency support',
    location: 'New York, NY',
    business_hours: 'Mon-Fri 8AM-6PM, Emergency 24/7',
    contact_email: 'contact@premierplumbing.com',
    contact_phone: '+1 (555) 123-4567'
  },
  {
    id: '2',
    agency_name: 'GreenScape Landscaping',
    category: 'Landscaping',
    service_types: ['Lawn Maintenance', 'Tree Trimming', 'Garden Design'],
    pricing_rules: '$50 per hour for maintenance, $200 for tree trimming, $500+ for garden design',
    min_price: 150,
    max_price: 2000,
    created_at: new Date().toISOString(),
    owner_id: 'demo-agency-2',
    description: 'Transform your outdoor space with our expert landscaping services',
    location: 'Los Angeles, CA',
    business_hours: 'Mon-Sat 7AM-5PM',
    contact_email: 'info@greenscape.com',
    contact_phone: '+1 (555) 234-5678'
  },
  {
    id: '3',
    agency_name: 'EliteClean Services',
    category: 'Cleaning',
    service_types: ['House Cleaning', 'Office Cleaning', 'Deep Cleaning'],
    pricing_rules: '$30 per hour for house cleaning, $40 per hour for office, $200 for deep cleaning',
    min_price: 120,
    max_price: 800,
    created_at: new Date().toISOString(),
    owner_id: 'demo-agency-3',
    description: 'Premium cleaning services for homes and businesses',
    location: 'Chicago, IL',
    business_hours: 'Mon-Sun 8AM-8PM',
    contact_email: 'hello@eliteclean.com',
    contact_phone: '+1 (555) 345-6789'
  }
];

const sampleUsers: User[] = [
  {
    id: 'demo-customer-1',
    email: 'customer@demo.com',
    name: 'John Customer',
    role: 'customer',
    phone: '+1 (555) 111-2222',
    address: '123 Main St, New York, NY 10001',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-customer-2',
    email: 'sarah@demo.com',
    name: 'Sarah Wilson',
    role: 'customer',
    phone: '+1 (555) 222-3333',
    address: '456 Oak St, New York, NY 10003',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-customer-3',
    email: 'robert@demo.com',
    name: 'Robert Brown',
    role: 'customer',
    phone: '+1 (555) 444-5555',
    address: '789 Pine St, New York, NY 10004',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-agency-1',
    email: 'agency@demo.com',
    name: 'Mike Johnson',
    role: 'agency',
    phone: '+1 (555) 333-4444',
    created_at: new Date().toISOString(),
    company_name: 'Premier Plumbing Solutions',
    business_type: 'Plumbing',
    business_address: '456 Business Ave, New York, NY 10002',
    tax_id: '12-3456789',
    website: 'https://premierplumbing.com',
    description: 'Professional plumbing services with over 15 years of experience'
  }
];

const sampleCalls: Call[] = [
  {
    id: '1',
    agency_id: '1',
    customer_id: 'demo-customer-1',
    customer_name: 'John Customer',
    phone_number: '+1 (555) 111-2222',
    address: '123 Main St, New York, NY 10001',
    service_requested: 'Pipe Repair',
    initial_price: 350,
    final_price: 300,
    negotiation_history: [
      {
        timestamp: new Date().toISOString(),
        price_offered: 350,
        response: 'counter_offered',
        notes: 'Customer requested discount'
      },
      {
        timestamp: new Date().toISOString(),
        price_offered: 300,
        response: 'accepted',
        notes: 'Final agreed price'
      }
    ],
    call_status: 'completed',
    call_duration: 8,
    timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    agency_name: 'Premier Plumbing Solutions',
    customer_satisfaction: 5,
    lead_quality: 'hot'
  },
  {
    id: '2',
    agency_id: '1',
    customer_id: 'demo-customer-2',
    customer_name: 'Sarah Wilson',
    phone_number: '+1 (555) 222-3333',
    address: '456 Oak St, New York, NY 10003',
    service_requested: 'Drain Cleaning',
    initial_price: 200,
    final_price: 180,
    negotiation_history: [
      {
        timestamp: new Date().toISOString(),
        price_offered: 200,
        response: 'counter_offered',
        notes: 'Customer negotiated for bulk discount'
      },
      {
        timestamp: new Date().toISOString(),
        price_offered: 180,
        response: 'accepted',
        notes: 'Agreed on final price'
      }
    ],
    call_status: 'completed',
    call_duration: 6,
    timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    agency_name: 'Premier Plumbing Solutions',
    customer_satisfaction: 4,
    lead_quality: 'warm'
  },
  {
    id: '3',
    agency_id: '1',
    customer_id: 'demo-customer-3',
    customer_name: 'Robert Brown',
    phone_number: '+1 (555) 444-5555',
    address: '789 Pine St, New York, NY 10004',
    service_requested: 'Water Heater Installation',
    initial_price: 800,
    final_price: 750,
    negotiation_history: [
      {
        timestamp: new Date().toISOString(),
        price_offered: 800,
        response: 'counter_offered',
        notes: 'Customer asked for senior discount'
      },
      {
        timestamp: new Date().toISOString(),
        price_offered: 750,
        response: 'accepted',
        notes: 'Applied senior citizen discount'
      }
    ],
    call_status: 'pending',
    call_duration: 10,
    timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    agency_name: 'Premier Plumbing Solutions',
    lead_quality: 'hot'
  }
];

const sampleBookings: ServiceBooking[] = [
  {
    id: '1',
    call_id: '1',
    agency_id: '1',
    customer_id: 'demo-customer-1',
    service_type: 'Pipe Repair',
    scheduled_date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    scheduled_time: '10:00 AM',
    address: '123 Main St, New York, NY 10001',
    status: 'scheduled',
    final_price: 300,
    notes: 'Kitchen sink pipe repair',
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    call_id: '2',
    agency_id: '1',
    customer_id: 'demo-customer-2',
    service_type: 'Drain Cleaning',
    scheduled_date: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
    scheduled_time: '2:00 PM',
    address: '456 Oak St, New York, NY 10003',
    status: 'scheduled',
    final_price: 180,
    notes: 'Bathroom drain cleaning',
    created_at: new Date().toISOString()
  }
];

// User functions
export const getUsers = (): User[] => {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    localStorage.setItem(USERS_KEY, JSON.stringify(sampleUsers));
    return sampleUsers;
  }
  return JSON.parse(stored);
};

export const addUser = (userData: Omit<User, 'id' | 'created_at'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...userData,
    id: Date.now().toString(),
    created_at: new Date().toISOString()
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return newUser;
};

export const getUserByEmail = (email: string): User | undefined => {
  const users = getUsers();
  return users.find(user => user.email === email);
};

// Agency functions
export const getAgencies = (): Agency[] => {
  const stored = localStorage.getItem(AGENCIES_KEY);
  if (!stored) {
    localStorage.setItem(AGENCIES_KEY, JSON.stringify(sampleAgencies));
    return sampleAgencies;
  }
  return JSON.parse(stored);
};

export const addAgency = (agency: Omit<Agency, 'id' | 'created_at'>): Agency => {
  const agencies = getAgencies();
  const newAgency: Agency = {
    ...agency,
    id: Date.now().toString(),
    created_at: new Date().toISOString()
  };
  agencies.push(newAgency);
  localStorage.setItem(AGENCIES_KEY, JSON.stringify(agencies));
  return newAgency;
};

export const updateAgency = (id: string, agencyData: Partial<Agency>): Agency | null => {
  const agencies = getAgencies();
  const index = agencies.findIndex(agency => agency.id === id);
  if (index !== -1) {
    agencies[index] = { ...agencies[index], ...agencyData };
    localStorage.setItem(AGENCIES_KEY, JSON.stringify(agencies));
    return agencies[index];
  }
  return null;
};

export const getAgency = (id: string): Agency | undefined => {
  const agencies = getAgencies();
  return agencies.find(agency => agency.id === id);
};

export const getAgencyByOwner = (ownerId: string): Agency | undefined => {
  const agencies = getAgencies();
  return agencies.find(agency => agency.owner_id === ownerId);
};

// Call functions
export const getCalls = (): Call[] => {
  const stored = localStorage.getItem(CALLS_KEY);
  if (!stored) {
    localStorage.setItem(CALLS_KEY, JSON.stringify(sampleCalls));
    return sampleCalls;
  }
  return JSON.parse(stored);
};

export const addCall = (call: Omit<Call, 'id' | 'timestamp'>): Call => {
  const calls = getCalls();
  const newCall: Call = {
    ...call,
    id: Date.now().toString(),
    timestamp: new Date().toISOString()
  };
  calls.push(newCall);
  localStorage.setItem(CALLS_KEY, JSON.stringify(calls));
  return newCall;
};

export const updateCall = (id: string, callData: Partial<Call>): Call | null => {
  const calls = getCalls();
  const index = calls.findIndex(call => call.id === id);
  if (index !== -1) {
    calls[index] = { ...calls[index], ...callData };
    localStorage.setItem(CALLS_KEY, JSON.stringify(calls));
    return calls[index];
  }
  return null;
};

export const getCallsByAgency = (agencyId: string): Call[] => {
  const calls = getCalls();
  return calls.filter(call => call.agency_id === agencyId);
};

export const getCallsByCustomer = (customerId: string): Call[] => {
  const calls = getCalls();
  return calls.filter(call => call.customer_id === customerId);
};

// Booking functions
export const getBookings = (): ServiceBooking[] => {
  const stored = localStorage.getItem(BOOKINGS_KEY);
  if (!stored) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(sampleBookings));
    return sampleBookings;
  }
  return JSON.parse(stored);
};

export const addBooking = (booking: Omit<ServiceBooking, 'id' | 'created_at'>): ServiceBooking => {
  const bookings = getBookings();
  const newBooking: ServiceBooking = {
    ...booking,
    id: Date.now().toString(),
    created_at: new Date().toISOString()
  };
  bookings.push(newBooking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  return newBooking;
};

export const updateBooking = (id: string, bookingData: Partial<ServiceBooking>): ServiceBooking | null => {
  const bookings = getBookings();
  const index = bookings.findIndex(booking => booking.id === id);
  if (index !== -1) {
    bookings[index] = { ...bookings[index], ...bookingData };
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    return bookings[index];
  }
  return null;
};

export const getBookingsByAgency = (agencyId: string): ServiceBooking[] => {
  const bookings = getBookings();
  return bookings.filter(booking => booking.agency_id === agencyId);
};

export const getBookingsByCustomer = (customerId: string): ServiceBooking[] => {
  const bookings = getBookings();
  return bookings.filter(booking => booking.customer_id === customerId);
};
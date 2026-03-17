const API_BASE = "/api";
const TOKEN_KEY = "skrapper_auth_token";

type RequestOptions = RequestInit & {
  auth?: boolean;
};

export type AppUser = {
  id: string;
  email: string;
};

export type Profile = {
  id: string;
  credits: number;
  credits_expiry?: string;
  subscription_active: boolean;
  subscription_start?: string;
  subscription_end?: string;
  terms_accepted: boolean;
  terms_accepted_date?: string;
};

export type Order = {
  id: string;
  user_id: string;
  service_type: string;
  package_size: number;
  status: string;
  amount_paid?: number;
  created_at: string;
  completed_at?: string;
  gumroad_link?: string;
  payment_confirmed: boolean;
  spreadsheet_link?: string;
  sample_link?: string;
  notes?: string;
};

export type SubscriptionPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  lead_credits: number;
  validity_days: number;
  features: string[];
  gumroad_link: string;
  featured: boolean;
  is_custom: boolean;
  display_order: number;
};

export type PendingSubscription = {
  id: string;
  plan_id: string;
  plan_name: string;
  status: "pending" | "active" | "rejected";
  created_at: string;
};

export type LeadListing = {
  id: string;
  name: string;
  description: string;
  lead_count: number;
  price: number;
  country?: string;
  industry?: string;
  tags: string[];
  verification_status: string;
  featured: boolean;
  sample_link?: string;
  download_link?: string;
  redirect_url?: string;
};

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);

export const setStoredToken = (token: string | null) => {
  if (!token) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
};

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const token = getStoredToken();

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      setStoredToken(null);
    }
    throw new Error(data?.message || "Request failed");
  }

  return data as T;
}

export const authApi = {
  signIn: (email: string, password: string) =>
    apiRequest<{ token: string; user: AppUser; profile: Profile }>("/auth/signin", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ email, password }),
    }),
  signUp: (email: string, password: string) =>
    apiRequest<{ token: string; user: AppUser; profile: Profile }>("/auth/signup", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ email, password }),
    }),
  me: () => apiRequest<{ user: AppUser; profile: Profile }>("/auth/me"),
  logout: () => apiRequest<{ success: boolean }>("/auth/logout", { method: "POST" }),
};

export const profileApi = {
  me: () => apiRequest<{ profile: Profile }>("/profile/me"),
};

export const ordersApi = {
  list: () => apiRequest<{ orders: Order[] }>("/orders"),
  create: (payload: Partial<Order> & { service_type: string; package_size: number }) =>
    apiRequest<{ order: Order }>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createCreditOrder: (payload: { package_size: number; service_type: string; notes?: string }) =>
    apiRequest<{ order: Order; profile: Profile }>("/orders/credit", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const subscriptionsApi = {
  plans: () => apiRequest<{ plans: SubscriptionPlan[] }>("/subscriptions/plans", { auth: false }),
  pending: () => apiRequest<{ pending: PendingSubscription | null }>("/subscriptions/pending"),
  createPending: (planId: string, expiresAt?: string) =>
    apiRequest<{ pending: PendingSubscription }>("/subscriptions/pending", {
      method: "POST",
      body: JSON.stringify({ plan_id: planId, expires_at: expiresAt }),
    }),
  rejectPending: (historyId?: string) =>
    apiRequest<{ success: boolean }>("/subscriptions/pending/reject", {
      method: "POST",
      body: JSON.stringify({ history_id: historyId }),
    }),
  activate: (payload: { user_id: string; plan_id: string }) =>
    apiRequest<{ profile: Profile }>("/subscriptions/activate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const listingsApi = {
  list: () => apiRequest<{ listings: LeadListing[] }>("/listings"),
};

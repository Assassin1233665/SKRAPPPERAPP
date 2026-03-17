const isoDate = (value) => (value ? new Date(value).toISOString() : undefined);

export const serializeUser = (user) => ({
  id: user._id.toString(),
  email: user.email,
});

export const serializeProfile = (profile) => ({
  id: profile.user_id,
  credits: profile.credits,
  credits_expiry: isoDate(profile.credits_expiry),
  subscription_active: profile.subscription_active,
  subscription_start: isoDate(profile.subscription_start),
  subscription_end: isoDate(profile.subscription_end),
  terms_accepted: profile.terms_accepted,
  terms_accepted_date: isoDate(profile.terms_accepted_date),
});

export const serializeOrder = (order) => ({
  id: order._id.toString(),
  user_id: order.user_id,
  service_type: order.service_type,
  package_size: order.package_size,
  status: order.status,
  amount_paid: order.amount_paid,
  payment_confirmed: order.payment_confirmed,
  gumroad_link: order.gumroad_link,
  spreadsheet_link: order.spreadsheet_link,
  sample_link: order.sample_link,
  notes: order.notes,
  completed_at: isoDate(order.completed_at),
  created_at: isoDate(order.created_at),
  updated_at: isoDate(order.updated_at),
});

export const serializeSubscriptionPlan = (plan) => ({
  id: plan._id.toString(),
  name: plan.name,
  description: plan.description,
  price: plan.price,
  lead_credits: plan.lead_credits,
  validity_days: plan.validity_days,
  features: plan.features ?? [],
  gumroad_link: plan.gumroad_link,
  featured: plan.featured,
  is_custom: plan.is_custom,
  display_order: plan.display_order,
});

export const serializeSubscriptionHistory = (history, planName) => ({
  id: history._id.toString(),
  plan_id: history.plan_id,
  plan_name: planName,
  status: history.status,
  created_at: isoDate(history.created_at),
});

export const serializeListing = (listing) => ({
  id: listing._id.toString(),
  name: listing.name,
  description: listing.description,
  lead_count: listing.lead_count,
  price: listing.price,
  country: listing.country,
  industry: listing.industry,
  tags: listing.tags ?? [],
  verification_status: listing.verification_status,
  featured: listing.featured,
  sample_link: listing.sample_link,
  download_link: listing.download_link,
  redirect_url: listing.redirect_url,
  created_at: isoDate(listing.created_at),
  updated_at: isoDate(listing.updated_at),
});

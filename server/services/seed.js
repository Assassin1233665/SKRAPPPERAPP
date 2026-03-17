import { SubscriptionPlan } from "../models/SubscriptionPlan.js";
import { LeadListing } from "../models/LeadListing.js";

const defaultPlans = [
  {
    name: "1M Monthly Credits",
    description: "Most popular choice",
    price: 550,
    lead_credits: 1000000,
    validity_days: 30,
    features: ["1M Lead Credits", "30-Day Validity", "Premium Support"],
    gumroad_link: "https://skrapper.gumroad.com/l/1Mmonthly",
    featured: true,
    is_custom: false,
    display_order: 1,
  },
  {
    name: "5M Monthly Credits",
    description: "For larger businesses",
    price: 1200,
    lead_credits: 5000000,
    validity_days: 30,
    features: ["5M Lead Credits", "30-Day Validity", "Premium Support"],
    gumroad_link: "https://skrapper.gumroad.com/l/5mmonthly",
    featured: false,
    is_custom: false,
    display_order: 2,
  },
  {
    name: "8M Monthly Credits",
    description: "Enterprise solution",
    price: 1650,
    lead_credits: 8000000,
    validity_days: 30,
    features: ["8M Lead Credits", "30-Day Validity", "Premium Support"],
    gumroad_link: "https://skrapper.gumroad.com/l/8mmonthly",
    featured: false,
    is_custom: false,
    display_order: 3,
  },
  {
    name: "Custom Plan",
    description: "Tailored to your needs",
    price: 0,
    lead_credits: 0,
    validity_days: 30,
    features: ["Custom Lead Volume", "Dedicated Support"],
    gumroad_link: "",
    featured: false,
    is_custom: true,
    display_order: 4,
  },
];

const defaultListing = {
  name: "US SaaS Founders Database",
  description: "Pre-verified SaaS founder leads with work emails and company metadata.",
  lead_count: 5000,
  price: 99,
  country: "United States",
  industry: "SaaS",
  tags: ["founders", "saas", "verified"],
  verification_status: "verified",
  featured: true,
  sample_link: "https://example.com/sample",
  download_link: "",
  redirect_url: "https://skrapper.gumroad.com/l/leadsmonthly",
};

export const ensureSeedData = async () => {
  for (const plan of defaultPlans) {
    await SubscriptionPlan.findOneAndUpdate(
      { name: plan.name },
      { $set: plan },
      { upsert: true, new: true },
    );
  }

  const listingCount = await LeadListing.countDocuments();
  if (listingCount === 0) {
    await LeadListing.create(defaultListing);
  }
};

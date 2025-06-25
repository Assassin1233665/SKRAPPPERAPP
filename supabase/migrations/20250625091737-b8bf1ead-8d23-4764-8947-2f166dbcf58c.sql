
-- Add sample_link column to lead_listings table
ALTER TABLE public.lead_listings ADD COLUMN sample_link text;

-- Add sample_link column to orders table  
ALTER TABLE public.orders ADD COLUMN sample_link text;

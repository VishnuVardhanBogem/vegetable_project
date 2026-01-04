-- Add category column to products table
ALTER TABLE public.products ADD COLUMN category text NOT NULL DEFAULT 'Vegetables';

-- Add policy for admin to insert products
CREATE POLICY "Anyone can insert products" 
ON public.products 
FOR INSERT 
WITH CHECK (true);

-- Add policy for admin to delete products
CREATE POLICY "Anyone can delete products" 
ON public.products 
FOR DELETE 
USING (true);

-- Update existing products with categories
UPDATE public.products SET category = 'Fruits' WHERE name ILIKE '%apple%' OR name ILIKE '%orange%' OR name ILIKE '%banana%' OR name ILIKE '%strawberr%' OR name ILIKE '%mango%' OR name ILIKE '%grape%';
UPDATE public.products SET category = 'Vegetables' WHERE category = 'Vegetables';
-- Create products table
CREATE TABLE public.products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price_per_unit DECIMAL(10,2) NOT NULL
);

-- Create orders table
CREATE TABLE public.orders (
  id SERIAL PRIMARY KEY,
  buyer_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  delivery_address TEXT NOT NULL,
  order_status TEXT NOT NULL DEFAULT 'Pending' CHECK (order_status IN ('Pending', 'Delivered')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Products are publicly readable (no auth needed)
CREATE POLICY "Products are viewable by everyone" 
ON public.products 
FOR SELECT 
USING (true);

-- Orders are publicly readable and insertable (no auth required per spec)
CREATE POLICY "Anyone can view orders" 
ON public.orders 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update orders" 
ON public.orders 
FOR UPDATE 
USING (true);

-- Insert initial product data
INSERT INTO public.products (name, price_per_unit) VALUES
  ('Tomatoes', 2.50),
  ('Carrots', 1.75),
  ('Lettuce', 3.00),
  ('Apples', 2.25),
  ('Bananas', 1.50),
  ('Oranges', 2.00),
  ('Potatoes', 1.25),
  ('Onions', 1.00),
  ('Spinach', 3.50),
  ('Cucumbers', 1.80),
  ('Bell Peppers', 3.25),
  ('Strawberries', 4.50);
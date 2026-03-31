-- ============================================================
-- ShopEase Seed Data (Fixed) - Images Updated to Unsplash
-- ============================================================

-- Categories
INSERT INTO categories (id, name, slug, description, image_url, sort_order) VALUES
  ('a1b2c3d4-0001-0000-0000-000000000001'::uuid, 'Men''s Shoes', 'mens-shoes', 'Premium footwear for men', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop', 1),
  ('a1b2c3d4-0002-0000-0000-000000000002'::uuid, 'Women''s Shoes', 'womens-shoes', 'Stylish footwear for women', 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&h=300&fit=crop', 2),
  ('a1b2c3d4-0003-0000-0000-000000000003'::uuid, 'Men''s Clothing', 'mens-clothing', 'Fashion for modern men', 'https://images.unsplash.com/photo-1594938298603-c8148c4b4571?w=300&h=300&fit=crop', 3),
  ('a1b2c3d4-0004-0000-0000-000000000004'::uuid, 'Women''s Clothing', 'womens-clothing', 'Trendy women''s fashion', 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=300&h=300&fit=crop', 4),
  ('a1b2c3d4-0005-0000-0000-000000000005'::uuid, 'Sneakers', 'sneakers', 'Casual and sports sneakers', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=300&h=300&fit=crop', 5),
  ('a1b2c3d4-0006-0000-0000-000000000006'::uuid, 'Accessories', 'accessories', 'Bags, belts and more', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300&h=300&fit=crop', 6),
  ('a1b2c3d4-0007-0000-0000-000000000007'::uuid, 'Sportswear', 'sportswear', 'Athletic and gym wear', 'https://images.unsplash.com/photo-1598347292189-4df95b8cd998?w=300&h=300&fit=crop', 7),
  ('a1b2c3d4-0008-0000-0000-000000000008'::uuid, 'Kids', 'kids', 'Clothing and shoes for kids', 'https://images.unsplash.com/photo-1553070299-a3469d16e359?w=300&h=300&fit=crop', 8)
ON CONFLICT (slug) DO NOTHING;

-- Admin user
INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, status, email_verified)
VALUES (
  'b1b2c3d4-0000-0000-0000-000000000001'::uuid,
  'Admin', 'ShopEase',
  'admin@shopease.com',
  '+254700000001',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8d7tQmu',
  'admin'::user_role,
  'active'::user_status,
  TRUE
) ON CONFLICT (email) DO NOTHING;

-- Seed 200 customers
INSERT INTO users (first_name, last_name, email, phone, password_hash, role, status, email_verified, created_at)
SELECT
  (ARRAY['James','Mary','John','Patricia','Robert','Jennifer','Michael','Linda','William','Barbara',
         'David','Susan','Richard','Jessica','Joseph','Sarah','Thomas','Karen','Charles','Lisa',
         'Peter','Grace','Samuel','Faith','Daniel','Mercy','George','Esther','Paul','Agnes',
         'Kevin','Alice','Brian','Joyce','Moses','Ruth','Simon','Beatrice','Eric','Caroline'])[((i-1) % 40) + 1],
  (ARRAY['Kamau','Wanjiku','Odhiambo','Achieng','Mwangi','Njeri','Otieno','Wambua','Kimani','Mutua',
         'Karanja','Nyambura','Gitau','Wairimu','Ndung''u','Wangari','Mburu','Kiprotich','Chebet','Lagat',
         'Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Wilson','Moore','Taylor',
         'Smith','Anderson','Thomas','Jackson','White','Harris','Martin','Thompson','Lewis','Walker'])[((i-1) % 40) + 1],
  'customer' || i || '@shopease.com',
  '+2547' || LPAD((10000000 + i)::TEXT, 8, '0'),
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8d7tQmu',
  'customer'::user_role,
  (ARRAY['active','active','active','active','pending','suspended'])[(floor(random() * 6 + 1)::INT)]::user_status,
  TRUE,
  NOW() - (random() * INTERVAL '730 days')
FROM generate_series(1, 200) AS i
ON CONFLICT (email) DO NOTHING;

-- Products: Shoes
INSERT INTO products (name, slug, description, short_description, sku, category_id, brand, price, compare_price, stock_quantity, images, tags, is_active, is_featured, rating_avg, rating_count, total_sold)
SELECT
  brand || ' ' || shoe_name || ' - ' || color,
  LOWER(REPLACE(brand, ' ', '-')) || '-' || LOWER(REPLACE(shoe_name, ' ', '-')) || '-' || LOWER(color) || '-' || i,
  'Premium ' || shoe_name || ' by ' || brand || ' in ' || color || '. Crafted for comfort and style with high-quality materials. Perfect for everyday wear.',
  brand || ' ' || shoe_name || ' in ' || color,
  'SKU-SHOE-' || LPAD(i::TEXT, 5, '0'),
  (ARRAY[
    'a1b2c3d4-0001-0000-0000-000000000001'::uuid,
    'a1b2c3d4-0002-0000-0000-000000000002'::uuid,
    'a1b2c3d4-0005-0000-0000-000000000005'::uuid
  ])[floor(random()*3+1)::INT],
  brand,
  (3500 + floor(random() * 16500))::DECIMAL,
  CASE WHEN random() > 0.4 THEN (4000 + floor(random() * 20000))::DECIMAL ELSE NULL END,
  floor(random() * 200 + 5)::INT,
  jsonb_build_array(
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop', 'alt', shoe_name, 'is_primary', true),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&h=500&fit=crop', 'alt', shoe_name, 'is_primary', false)
  ),
  ARRAY[LOWER(brand), 'shoes', LOWER(shoe_name)],
  TRUE,
  random() > 0.85,
  (3.5 + random() * 1.5)::DECIMAL(3,2),
  floor(random() * 500)::INT,
  floor(random() * 1000)::INT
FROM generate_series(1, 1000) AS i
CROSS JOIN LATERAL (
  SELECT
    (ARRAY['Nike','Adidas','Puma','Reebok','New Balance','Converse','Vans','Timberland','Dr. Martens','ASICS','Skechers','Under Armour','Jordan','Fila','Clarks'])[floor(random()*15+1)::INT] AS brand,
    (ARRAY['Air Max','Ultra Boost','RS-X','Classic','990v5','Chuck Taylor','Old Skool','6-inch Boot','1460 Mono','Gel-Nimbus','Go Walk','HOVR Phantom','Retro High OG','Disruptor','Desert Boot'])[floor(random()*15+1)::INT] AS shoe_name,
    (ARRAY['Black','White','Navy','Red','Grey','Brown','Tan','Olive','Blue','Pink','Cream','Burgundy'])[floor(random()*12+1)::INT] AS color
) t
ON CONFLICT (slug) DO NOTHING;

-- Products: Clothing
INSERT INTO products (name, slug, description, short_description, sku, category_id, brand, price, compare_price, stock_quantity, images, tags, is_active, is_featured, rating_avg, rating_count, total_sold)
SELECT
  brand || ' ' || cloth_name || ' - ' || color,
  LOWER(REPLACE(brand, ' ', '-')) || '-' || LOWER(REPLACE(cloth_name, ' ', '-')) || '-' || LOWER(color) || '-c' || i,
  'Stylish ' || cloth_name || ' from ' || brand || '. Made with premium fabric for maximum comfort and style. ' || color || ' colorway available in multiple sizes.',
  brand || ' ' || cloth_name || ' ' || color,
  'SKU-CLTH-' || LPAD(i::TEXT, 5, '0'),
  (ARRAY[
    'a1b2c3d4-0003-0000-0000-000000000003'::uuid,
    'a1b2c3d4-0004-0000-0000-000000000004'::uuid,
    'a1b2c3d4-0007-0000-0000-000000000007'::uuid
  ])[floor(random()*3+1)::INT],
  brand,
  (800 + floor(random() * 9200))::DECIMAL,
  CASE WHEN random() > 0.4 THEN (1000 + floor(random() * 12000))::DECIMAL ELSE NULL END,
  floor(random() * 300 + 10)::INT,
  jsonb_build_array(
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop', 'alt', cloth_name, 'is_primary', true),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1594938298603-c8148c4b4571?w=500&h=500&fit=crop', 'alt', cloth_name, 'is_primary', false)
  ),
  ARRAY[LOWER(brand), 'clothing', LOWER(cloth_name)],
  TRUE,
  random() > 0.85,
  (3.5 + random() * 1.5)::DECIMAL(3,2),
  floor(random() * 300)::INT,
  floor(random() * 800)::INT
FROM generate_series(1, 1000) AS i
CROSS JOIN LATERAL (
  SELECT
    (ARRAY['Zara','H&M','Gucci','Levi''s','Calvin Klein','Tommy Hilfiger','Ralph Lauren','Versace','Armani','Hugo Boss','Gap','Uniqlo','Topman','ASOS','Burberry'])[floor(random()*15+1)::INT] AS brand,
    (ARRAY['Slim Fit Jeans','Graphic Tee','Oxford Shirt','Hoodie','Bomber Jacket','Chino Trousers','Polo Shirt','Trench Coat','Puffer Jacket','Crew Neck Sweater','Floral Dress','Blazer','Cargo Pants','Denim Jacket','Maxi Skirt'])[floor(random()*15+1)::INT] AS cloth_name,
    (ARRAY['Black','White','Navy','Stone','Olive','Burgundy','Teal','Mustard','Grey','Camel','Ecru','Midnight Blue'])[floor(random()*12+1)::INT] AS color
) t
ON CONFLICT (slug) DO NOTHING;

-- Optional: reset product stock
UPDATE products SET stock_quantity = floor(random() * 200 + 20)::INT;


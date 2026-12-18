-- ============================================================================
-- Inventory-Order: Supabase Migration (Products Table + Pending Orders Support)
-- Run this single SQL file in your Supabase SQL Editor.
-- ============================================================================

-- 1. Create products table (migrated from hardcoded INITIAL_ITEMS)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT,
  image TEXT,
  price NUMERIC(10, 2),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for fast ordered and category-based queries
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products(sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- Enable Row Level Security and grant access to API roles
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public read access to products" ON products;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'products'
      AND policyname = 'Allow all access to products'
  ) THEN
    CREATE POLICY "Allow all access to products" ON products
      FOR ALL
      TO anon, authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- 2. Seed all 36 products (idempotent: safe to re-run)
INSERT INTO products (id, name, category, unit, image, price, sort_order) VALUES
  -- Bakery
  ('1',  'Burger Bun',            'Bakery',                NULL,     'https://natashaskitchen.com/wp-content/uploads/2024/05/Burger-Buns-4.jpg', 6.75, 1),
  ('2',  'Pizza ',                'Bakery',                NULL,     'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKeb7exNWkqx2mBz9hpgLmvlNqI5kUGkRiEosYy_1lMw&s=10', 190.00, 2),
  ('3',  'Jambo',                 'Bakery',                NULL,     'https://www.girlversusdough.com/wp-content/uploads/2025/05/sandwich-bread-two-slices.jpg', 57.00, 3),

  -- Milk Products
  ('4',  'Cheese Block',          'Milk Products',         'box',    'https://5.imimg.com/data5/SELLER/Default/2026/2/582570991/TM/FK/AZ/89400533/image.jpeg', 6798.33, 4),
  ('5',  'Cheese Slice',          'Milk Products',         'box',    'https://www.bbassets.com/media/uploads/p/l/40005949_4-go-cheese-slice-plain.jpg', 5440.01, 5),
  ('6',  'Mozrella Chesse',       'Milk Products',         'packet', 'https://5.imimg.com/data5/SELLER/Default/2022/3/BA/VN/QF/1442638/40126254-2-1-amul-pizza-cheese-mozzarella-diced.jpg', 560.00, 6),
  ('7',  'Gouda',                 'Milk Products',         'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCS0ToFqulGdWqPyEiq9d71Wab962yz7y3UUEAEGLauQ&s', 230.60, 7),

  -- Traditional Sauces
  ('8',  'White Cheese',          'Traditional Sauces',    'box',    'https://m.media-amazon.com/images/I/61i+xZXRZ2L._AC_UF894,1000_QL80_.jpg', 1900.21, 8),
  ('9',  'Schezwan Sauce',        'Traditional Sauces',    'box',    'https://objectstorage.ap-hyderabad-1.oraclecloud.com/n/axg29whcmhb3/b/tbn-prod-assets/o/PRODUCT_1696394336616.webp', 1839.60, 9),
  ('10', 'Thousand Island',       'Traditional Sauces',    'box',    'https://rukminim2.flixcart.com/image/480/640/xif0q/sauce-ketchup/5/m/x/1-thousand-dressing-1kg-pouch-1-sauce-veeba-original-imagucjx5frgqmm9.jpeg?q=90', 2045.11, 10),
  ('11', 'Pizza Sauce',           'Traditional Sauces',    'box',    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPv7HxAHbKAHqCEbh-jFkncUBJnr_GNZTdGJdKHgf5SA&s=10', 1359.67, 11),

  -- Sauces & Dressings
  ('12', 'Momo Sauce',            'Sauces & Dressings',    'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzk0a-EvqPOTuKpLnsD2TdZRRSdwH9Ebwoz2tcXuqQzVScZ8MMKvpQOTtS&s=10', 195.39, 12),
  ('13', 'Creamy Garlic Sauce',   'Sauces & Dressings',    'packet', 'https://5.imimg.com/data5/SELLER/Default/2024/12/471753006/AX/NX/JP/126961935/veeba-garlic-mayonnaise.jpg', 196.39, 13),
  ('14', 'Tandoori Sauce',        'Sauces & Dressings',    'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQ5Ep05V1xQPC-1YtNkOc97Sz02cQW7ukjQEVrAnY9d8Z6Gnc92a-709vV&s=10', 231.85, 14),
  ('15', 'Mexican Sauce',         'Sauces & Dressings',    'packet', 'https://assets.hyperpure.com/data/images/products/76346bedc39b74f0db8927c6c46ab637.png', 220.01, 15),
  ('16', 'Mayonnaise',            'Sauces & Dressings',    'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPTaRmOYiLhFgK5RGEV_CSvEtDpabWyDnT9bzRuQjywTkYuSELABS9fLA&s=10', 102.32, 16),
  ('17', 'Chipotle Sauce',        'Sauces & Dressings',    'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUEhwtmdU1xLZe76akZnCT9EnKgVGBopM-5OD40N2CnCgYeauDuvshysI&s=10', 240.01, 17),
  ('18', 'Customized Sauce',      'Sauces & Dressings',    'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6jvFtBuTjezcbiHQN57KIwm0kjLC35Z1VV4Cr2gNb-KwT2U7n39KjTHE&s=10', 254.71, 18),
  ('19', 'Makhni Sauce',          'Sauces & Dressings',    'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2VcFpI0Yc-44bBng9q-VwAbhGtnYA2QglmdtRDWviLw&s=10', 229.75, 19),
  ('20', 'Peri Peri',             'Sauces & Dressings',    'packet', 'https://assets.hyperpure.com/data/images/products/b119d62ac06254c71c88a59807ee4a23.png', 238.00, 20),
  ('21', 'Korean Sauce',          'Sauces & Dressings',    'packet', 'https://5.imimg.com/data5/SELLER/Default/2025/7/532155818/TV/XZ/LQ/123815550/1kg-korean-barbeque-chilli-sauce.png', NULL, 21),
  ('22', 'Shahi Hyderabadi Sauce','Sauces & Dressings',    'packet', 'https://cdn.rodeodigital.com/common/master/nyork/nyk6243698.jpg', NULL, 22),

  -- Toppings
  ('23', 'Black Olives',          'Toppings',              'jar',    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp3rbaW0gq8v72wtto_EYKtMA1M6LNj5Himn5Exm1JPA&s', 179.90, 23),
  ('24', 'Jalapeno',              'Toppings',              'jar',    'https://www.kiranapoorti.com/image/cache/catalog/SARWAR%20JALAPINOS-225x225.jpeg', 100.00, 24),

  -- Frozen/Prepared Foods
  ('25', 'Tikki',                 'Frozen/Prepared Foods', 'box',    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvjJXD77qjfaFYWCFh_u0R8ge0ClCc21YRtpC_frUI5Q&s=10', 900.00, 25),
  ('26', 'French Fries',          'Frozen/Prepared Foods', 'box',    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS8KIENaZXAqzthNmim8Q0rteZHRZP4zt8XPsjdfSeXkmspBCfCXsBhmcA&s=10', 1481.97, 26),
  ('27', 'Corn',                  'Frozen/Prepared Foods', 'box',    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5nrBTErra1HdFfQQQ6tjjiVd4hB7h9PZA5WQOurHTavnqjEpbEL-CXPS_&s=10', 1260.00, 27),

  -- Packaging/Boxes
  ('28', 'Pizza Box',             'Packaging/Boxes',       'box',    'https://m.media-amazon.com/images/I/717u+nWAaTL._AC_UF894,1000_QL80_.jpg', 475.01, 28),
  ('29', 'Parcel Ketchup',        'Packaging/Boxes',       'box',    'https://m.media-amazon.com/images/I/71nqJAlHjnL._AC_UF894,1000_QL80_.jpg', 1125.00, 29),
  ('30', 'Ketchup',               'Packaging/Boxes',       'can',    'https://www.bbassets.com/media/uploads/p/l/40032979_4-heinz-tomato-ketchup.jpg', 195.00, 30),

  -- Spices/Seasonings
  ('31', 'Peri Peri Masala',      'Spices/Seasonings',     'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1rr9FY5j2eam3mJb62JHrZCQCAv89AXWwX0kwR-Uriw&s=10', 160.50, 31),
  ('32', 'Parcel Oregano',        'Spices/Seasonings',     'packet', 'https://5.imimg.com/data5/DB/RX/ZI/SELLER-1442638/vkl-oregano-seasoning-sachet-0-8gm-pouch.jpg', 172.30, 32),
  ('33', 'Parcel Chilli Flakes',  'Spices/Seasonings',     'packet', 'https://5.imimg.com/data5/SELLER/Default/2023/8/339475399/NY/CM/AW/93581834/chilli-flakes-sachet-500x500.jpg', 162.50, 33),
  ('34', 'Oregano',               'Spices/Seasonings',     'packet', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTt7rE7c01frkhQi4y1iqgvI9NTbB9Oyo3Fw6kf2Y1vQw&s=10', 175.00, 34),
  ('35', 'Chilli Flakes',         'Spices/Seasonings',     'packet', 'https://m.media-amazon.com/images/I/613boUkik6L.jpg', 150.00, 35),

  -- Oils & Fats
  ('36', 'Oil',                   'Oils & Fats',           'box',    'https://m.media-amazon.com/images/I/71XEWRivd9L._AC_UF350,350_QL80_.jpg', 1821.00, 36)
ON CONFLICT (id) DO UPDATE SET
  name       = EXCLUDED.name,
  category   = EXCLUDED.category,
  unit       = EXCLUDED.unit,
  image      = EXCLUDED.image,
  price      = EXCLUDED.price,
  sort_order = EXCLUDED.sort_order;

-- 3. Create categories table for dynamic categories
CREATE TABLE IF NOT EXISTS categories (
  name TEXT PRIMARY KEY,
  emoji TEXT NOT NULL DEFAULT '📦',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order ASC);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories TO anon, authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'categories'
      AND policyname = 'Allow all access to categories'
  ) THEN
    CREATE POLICY "Allow all access to categories" ON categories
      FOR ALL
      TO anon, authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

INSERT INTO categories (name, emoji, sort_order) VALUES
  ('Bakery',                '🥖', 1),
  ('Milk Products',         '🧀', 2),
  ('Traditional Sauces',    '🥫', 3),
  ('Sauces & Dressings',    '🥫', 4),
  ('Toppings',              '🫒', 5),
  ('Frozen/Prepared Foods', '🍟', 6),
  ('Packaging/Boxes',       '📦', 7),
  ('Spices/Seasonings',     '🌶️', 8),
  ('Oils & Fats',           '🧈', 9)
ON CONFLICT (name) DO UPDATE SET
  emoji      = EXCLUDED.emoji,
  sort_order = EXCLUDED.sort_order;

-- 4. Ensure orders table supports Pending status ('Ordered' | 'Pending' | 'Cancelled')
--    and has an index on status for fast Pending/History filtering.
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_status_created_at ON orders(status, created_at DESC);

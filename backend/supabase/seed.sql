-- ShopEase Development Seed Data (Idempotent)

INSERT INTO warehouses (code, name, country, city, address, contact_phone)
VALUES
  ('NG-LOS-01', 'Lagos Fulfilment Hub', 'NG', 'Lagos', '14 Allen Avenue, Ikeja, Lagos', '+234 803 456 7890'),
  ('CN-CAN-01', 'Guangzhou Consolidation Hub', 'CN', 'Guangzhou', 'Baiyun District Logistics Park, Guangzhou', '+86 20 0000 0000')
ON CONFLICT (code) DO NOTHING;

INSERT INTO categories (name, slug, sort_order)
VALUES
  ('Phones & Accessories', 'phones-accessories', 1),
  ('Electronics', 'electronics', 2),
  ('Fashion & Clothing', 'fashion-clothing', 3),
  ('Home & Living', 'home-living', 4),
  ('Beauty & Personal Care', 'beauty-personal-care', 5),
  ('Sports & Outdoors', 'sports-outdoors', 6),
  ('Laptops & Tablets', 'toys-games', 7),
  ('Health & Wellness', 'health-wellness', 8),
  ('Kitchen Tools', 'tools-hardware', 9)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO brands (name, slug)
VALUES
  ('Apple', 'apple'),
  ('Samsung', 'samsung'),
  ('Nike', 'nike'),
  ('Adidas', 'adidas'),
  ('Puma', 'puma'),
  ('Beats', 'beats'),
  ('Dell', 'dell'),
  ('Lenovo', 'lenovo'),
  ('ShopEase Select', 'shopease-select')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO store_settings (key, value)
VALUES
  ('store_profile', '{"name":"ShopEase","tagline":"Shop More. Pay Less.","supportEmail":"support@shopease.ng","phones":["0803 456 7890","0809 123 4567"]}'::jsonb),
  ('currency_config', '{"baseCurrency":"NGN","freeShippingThresholdKobo":3000000}'::jsonb)
ON CONFLICT (key) DO NOTHING;

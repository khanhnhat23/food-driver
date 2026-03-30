SET @r_pho = (SELECT id FROM restaurants WHERE name = 'Pho Ha Noi' LIMIT 1);
SET @r_bun = (SELECT id FROM restaurants WHERE name = 'Bun Bo Hue Ba Tuyet' LIMIT 1);
SET @r_com = (SELECT id FROM restaurants WHERE name = 'Com Tam Sai Gon' LIMIT 1);
SET @r_pizza = (SELECT id FROM restaurants WHERE name = 'Pizza Italia' LIMIT 1);
SET @r_lau = (SELECT id FROM restaurants WHERE name = 'Lau Hai San Bien Dong' LIMIT 1);

-- ORDERS - 2025
INSERT INTO orders (user_id, restaurant_id, shipper_id, total_amount, status, created_at) VALUES
(1, @r_pho, 1, 105000, 'completed', '2025-01-05 11:30:00'),
(2, @r_pho, 2, 60000, 'completed', '2025-01-12 12:00:00'),
(1, @r_com, 3, 55000, 'completed', '2025-01-15 12:30:00'),
(2, @r_pizza, 1, 270000, 'completed', '2025-01-20 19:00:00'),
(1, @r_pho, 2, 50000, 'completed', '2025-02-03 11:00:00'),
(2, @r_bun, 1, 100000, 'completed', '2025-02-10 12:00:00'),
(1, @r_com, 3, 100000, 'completed', '2025-02-14 12:30:00'),
(2, @r_lau, 4, 350000, 'completed', '2025-02-20 18:30:00'),
(1, @r_pizza, 2, 150000, 'completed', '2025-02-25 19:00:00'),
(1, @r_pho, 1, 110000, 'completed', '2025-03-02 11:30:00'),
(2, @r_pho, 3, 45000, 'completed', '2025-03-08 12:00:00'),
(1, @r_bun, 2, 65000, 'completed', '2025-03-12 12:00:00'),
(2, @r_com, 4, 55000, 'completed', '2025-03-18 12:30:00'),
(1, @r_lau, 1, 670000, 'completed', '2025-03-22 18:00:00'),
(2, @r_pizza, 5, 235000, 'completed', '2025-03-28 19:30:00'),
(1, @r_pho, 2, 55000, 'completed', '2025-04-01 11:00:00'),
(2, @r_bun, 3, 85000, 'completed', '2025-04-05 12:00:00'),
(1, @r_com, 1, 95000, 'completed', '2025-04-10 12:30:00'),
(2, @r_pizza, 4, 120000, 'completed', '2025-04-15 19:00:00'),
(1, @r_lau, 2, 350000, 'completed', '2025-04-20 18:30:00'),
(2, @r_pho, 5, 60000, 'completed', '2025-04-25 11:30:00'),
(1, @r_pho, 1, 95000, 'completed', '2025-05-10 11:30:00'),
(2, @r_com, 2, 110000, 'completed', '2025-05-20 12:00:00'),
(1, @r_pizza, 3, 260000, 'completed', '2025-06-05 19:00:00'),
(2, @r_lau, 4, 320000, 'completed', '2025-06-15 18:30:00'),
(1, @r_bun, 1, 50000, 'completed', '2025-06-25 12:00:00'),
(2, @r_pho, 2, 105000, 'completed', '2025-07-08 11:30:00'),
(1, @r_com, 3, 50000, 'completed', '2025-07-18 12:30:00'),
(2, @r_pizza, 5, 150000, 'completed', '2025-08-02 19:00:00'),
(1, @r_lau, 1, 450000, 'completed', '2025-08-15 18:00:00'),
(2, @r_bun, 4, 65000, 'completed', '2025-09-10 12:00:00'),
(1, @r_pho, 2, 60000, 'completed', '2025-09-20 11:00:00'),
(2, @r_com, 3, 55000, 'completed', '2025-10-05 12:30:00'),
(1, @r_pizza, 1, 195000, 'completed', '2025-10-18 19:30:00'),
(2, @r_lau, 5, 280000, 'completed', '2025-11-08 18:30:00'),
(1, @r_pho, 4, 50000, 'completed', '2025-11-22 11:30:00'),
(2, @r_bun, 2, 100000, 'completed', '2025-12-05 12:00:00'),
(1, @r_com, 1, 100000, 'completed', '2025-12-15 12:30:00');

-- ORDERS - 2026
INSERT INTO orders (user_id, restaurant_id, shipper_id, total_amount, status, created_at) VALUES
(1, @r_pho, 3, 110000, 'completed', '2026-01-10 11:30:00'),
(2, @r_bun, 1, 65000, 'completed', '2026-01-20 12:00:00'),
(1, @r_com, 4, 55000, 'completed', '2026-01-25 12:30:00'),
(2, @r_pizza, 2, 270000, 'completed', '2026-02-05 19:00:00'),
(1, @r_lau, 5, 670000, 'completed', '2026-02-14 18:00:00'),
(2, @r_pho, 1, 95000, 'completed', '2026-02-20 11:00:00'),
(1, @r_com, 3, 105000, 'completed', '2026-03-01 12:30:00'),
(2, @r_pizza, 4, 150000, 'completed', '2026-03-10 19:00:00'),
(1, @r_pho, 2, 55000, 'completed', '2026-03-15 11:30:00'),
(2, @r_lau, 1, 350000, 'completed', '2026-03-20 18:30:00');

-- Don chua completed
INSERT INTO orders (user_id, restaurant_id, shipper_id, total_amount, status, created_at) VALUES
(1, @r_pho, NULL, 60000, 'pending', '2026-03-24 11:00:00'),
(2, @r_com, 2, 55000, 'delivering', '2026-03-24 12:30:00'),
(1, @r_pizza, NULL, 120000, 'cancelled', '2026-03-23 19:00:00');

-- ORDER ITEMS
INSERT INTO order_items (order_id, menu_item_id, quantity, price)
SELECT o.id, mi.id, 1, mi.price
FROM orders o
JOIN menu_items mi ON mi.restaurant_id = o.restaurant_id
WHERE o.status = 'completed'
AND mi.id = (SELECT MIN(mi2.id) FROM menu_items mi2 WHERE mi2.restaurant_id = o.restaurant_id);

-- VOUCHERS
INSERT INTO vouchers (code, discount_type, discount_value, min_order, expiry_date, usage_limit, used_count, is_active) VALUES
('WELCOME10', 'percentage', 10.00, 50000, '2026-12-31', 100, 5, TRUE),
('FREESHIP', 'fixed', 15000.00, 30000, '2026-06-30', 200, 23, TRUE),
('SALE20', 'percentage', 20.00, 100000, '2026-04-30', 50, 12, TRUE),
('HOT50K', 'fixed', 50000.00, 200000, '2026-05-31', 30, 8, TRUE),
('EXPIRED01', 'percentage', 15.00, 50000, '2025-01-01', 100, 45, FALSE);

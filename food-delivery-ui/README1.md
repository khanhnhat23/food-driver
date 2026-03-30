# Database Schema - Food Delivery

## Tao database

```sql
CREATE DATABASE IF NOT EXISTS food_delivery;
USE food_delivery;
```

## Tao bang

### 1. users

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  role VARCHAR(10) DEFAULT 'user'
);
```

### 2. restaurants

```sql
CREATE TABLE IF NOT EXISTS restaurants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500),
  phone VARCHAR(20),
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. menu_items

```sql
CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(12, 0) NOT NULL DEFAULT 0,
  is_available TINYINT(1) DEFAULT 1,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);
```

### 4. shippers

```sql
CREATE TABLE IF NOT EXISTS shippers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  vehicle_type VARCHAR(50),
  status ENUM('available', 'busy', 'offline') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 5. orders

```sql
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  restaurant_id INT,
  shipper_id INT,
  total_amount DECIMAL(12, 0) DEFAULT 0,
  status ENUM('pending', 'preparing', 'delivering', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE SET NULL,
  FOREIGN KEY (shipper_id) REFERENCES shippers(id) ON DELETE SET NULL
);
```

### 6. order_items

```sql
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_item_id INT,
  quantity INT DEFAULT 1,
  price DECIMAL(12, 0) DEFAULT 0,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);
```

### 7. vouchers

```sql
CREATE TABLE IF NOT EXISTS vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  discount_type ENUM('percentage', 'fixed') NOT NULL,
  discount_value DECIMAL(12, 2) NOT NULL,
  min_order DECIMAL(12, 0) DEFAULT 0,
  expiry_date DATE,
  usage_limit INT DEFAULT NULL,
  used_count INT DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## Du lieu mau

### Restaurants

```sql
INSERT INTO restaurants (name, address, phone, image_url) VALUES
('Pho Ha Noi', '12 Nguyen Hue, Q1, TP.HCM', '0901111111', 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400'),
('Bun Bo Hue Ba Tuyet', '45 Le Loi, Q3, TP.HCM', '0902222222', 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=400'),
('Com Tam Sai Gon', '78 Hai Ba Trung, Q1, TP.HCM', '0903333333', 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400'),
('Pizza Italia', '100 Dong Khoi, Q1, TP.HCM', '0904444444', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'),
('Lau Hai San Bien Dong', '55 Vo Van Tan, Q3, TP.HCM', '0905555555', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400');
```

### Menu Items

```sql
SET @r_pho = (SELECT id FROM restaurants WHERE name = 'Pho Ha Noi' LIMIT 1);
SET @r_bun = (SELECT id FROM restaurants WHERE name = 'Bun Bo Hue Ba Tuyet' LIMIT 1);
SET @r_com = (SELECT id FROM restaurants WHERE name = 'Com Tam Sai Gon' LIMIT 1);
SET @r_pizza = (SELECT id FROM restaurants WHERE name = 'Pizza Italia' LIMIT 1);
SET @r_lau = (SELECT id FROM restaurants WHERE name = 'Lau Hai San Bien Dong' LIMIT 1);

INSERT INTO menu_items (restaurant_id, name, description, price, is_available) VALUES
-- Pho Ha Noi
(@r_pho, 'Pho Bo Tai', 'Pho bo tai lan, nuoc dung ham xuong 12 tieng', 55000, TRUE),
(@r_pho, 'Pho Bo Chin', 'Pho bo chin mem, rau thom kem theo', 50000, TRUE),
(@r_pho, 'Pho Ga', 'Pho ga ta, thit ga xe nho', 45000, TRUE),
(@r_pho, 'Bun Cha Ha Noi', 'Bun cha nuong than hoa, kem nem ran', 60000, TRUE),
-- Bun Bo Hue Ba Tuyet
(@r_bun, 'Bun Bo Hue Dac Biet', 'Bun bo hue day du gia vi, gio heo, huyet', 65000, TRUE),
(@r_bun, 'Bun Bo Hue Thuong', 'Bun bo hue phan thuong, thit bo', 50000, TRUE),
(@r_bun, 'Banh Beo Hue', 'Banh beo chen, tom chay, hanh phi', 35000, TRUE),
-- Com Tam Sai Gon
(@r_com, 'Com Tam Suon Bi Cha', 'Com tam suon nuong, bi, cha trung', 55000, TRUE),
(@r_com, 'Com Tam Suon', 'Com tam suon nuong than', 45000, TRUE),
(@r_com, 'Com Tam Ga Nuong', 'Com tam ga nuong mat ong', 50000, TRUE),
(@r_com, 'Com Tam Suon Trung', 'Com tam suon nuong, trung op la', 50000, TRUE),
-- Pizza Italia
(@r_pizza, 'Pizza Margherita', 'Pizza truyen thong Italia, pho mai mozzarella', 120000, TRUE),
(@r_pizza, 'Pizza Pepperoni', 'Pizza pepperoni, pho mai kep', 150000, TRUE),
(@r_pizza, 'Pasta Carbonara', 'My Y sot kem, thit xong khoi', 110000, TRUE),
(@r_pizza, 'Salad Caesar', 'Salad Caesar voi ga nuong', 85000, TRUE),
-- Lau Hai San Bien Dong
(@r_lau, 'Lau Thai Hai San', 'Lau Thai chua cay, tom, muc, ca', 350000, TRUE),
(@r_lau, 'Lau Nam Hai San', 'Lau nam thap cam, hai san tuoi', 320000, TRUE),
(@r_lau, 'Tom Hum Nuong', 'Tom hum nuong bo toi', 450000, TRUE),
(@r_lau, 'Cua Rang Me', 'Cua bien rang me chua ngot', 280000, TRUE);
```

### Shippers

```sql
INSERT INTO shippers (name, phone, vehicle_type, status) VALUES
('Nguyen Van A', '0901234567', 'Motorbike', 'available'),
('Tran Van B', '0912345678', 'Motorbike', 'available'),
('Le Van C', '0923456789', 'Car', 'offline'),
('Pham Van D', '0934567890', 'Motorbike', 'available'),
('Hoang Van E', '0945678901', 'Motorbike', 'busy');
```

### Orders (du lieu tu 01/2025 - 03/2026)

```sql
SET @r_pho = (SELECT id FROM restaurants WHERE name = 'Pho Ha Noi' LIMIT 1);
SET @r_bun = (SELECT id FROM restaurants WHERE name = 'Bun Bo Hue Ba Tuyet' LIMIT 1);
SET @r_com = (SELECT id FROM restaurants WHERE name = 'Com Tam Sai Gon' LIMIT 1);
SET @r_pizza = (SELECT id FROM restaurants WHERE name = 'Pizza Italia' LIMIT 1);
SET @r_lau = (SELECT id FROM restaurants WHERE name = 'Lau Hai San Bien Dong' LIMIT 1);

-- 2025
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

-- 2026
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

-- Don chua hoan thanh
INSERT INTO orders (user_id, restaurant_id, shipper_id, total_amount, status, created_at) VALUES
(1, @r_pho, NULL, 60000, 'pending', '2026-03-24 11:00:00'),
(2, @r_com, 2, 55000, 'delivering', '2026-03-24 12:30:00'),
(1, @r_pizza, NULL, 120000, 'cancelled', '2026-03-23 19:00:00');
```

### Order Items

```sql
INSERT INTO order_items (order_id, menu_item_id, quantity, price)
SELECT o.id, mi.id, 1, mi.price
FROM orders o
JOIN menu_items mi ON mi.restaurant_id = o.restaurant_id
WHERE o.status = 'completed'
AND mi.id = (SELECT MIN(mi2.id) FROM menu_items mi2 WHERE mi2.restaurant_id = o.restaurant_id);
```

### Vouchers

```sql
INSERT INTO vouchers (code, discount_type, discount_value, min_order, expiry_date, usage_limit, used_count, is_active) VALUES
('WELCOME10', 'percentage', 10.00, 50000, '2026-12-31', 100, 5, TRUE),
('FREESHIP', 'fixed', 15000.00, 30000, '2026-06-30', 200, 23, TRUE),
('SALE20', 'percentage', 20.00, 100000, '2026-04-30', 50, 12, TRUE),
('HOT50K', 'fixed', 50000.00, 200000, '2026-05-31', 30, 8, TRUE),
('EXPIRED01', 'percentage', 15.00, 50000, '2025-01-01', 100, 45, FALSE);
```

### Tao tai khoan admin

```sql
-- Dang ky tai khoan qua API truoc, sau do cap nhat role:
UPDATE users SET role = 'admin' WHERE email = 'user@gmail.com';
```

---

## Quan he giua cac bang

```
users (1) ──────< orders (N)
restaurants (1) ──────< orders (N)
restaurants (1) ──────< menu_items (N)
shippers (1) ──────< orders (N)
orders (1) ──────< order_items (N)
menu_items (1) ──────< order_items (N)
```

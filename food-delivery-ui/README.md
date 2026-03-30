# Food Delivery UI

## Yeu cau he thong

- **Node.js** >= 18
- **MySQL** 8.0
- **npm**

## Cau truc project

```
food-delivery-ui/
├── backend/                  # Express API server (port 5000)
│   ├── server.js             # Entry point
│   ├── db.js                 # MySQL connection
│   ├── schema.sql            # Database schema (chay 1 lan)
│   ├── middleware/
│   │   ├── auth.js           # JWT auth middleware
│   │   └── admin.js          # Admin role middleware
│   ├── routes/
│   │   ├── auth.js           # Register / Login / Refresh token
│   │   ├── restaurants.js    # CRUD nha hang
│   │   ├── menuItems.js      # CRUD mon an
│   │   ├── shippers.js       # CRUD shipper
│   │   ├── orders.js         # Quan ly don hang
│   │   └── vouchers.js       # CRUD voucher
│   └── utils/
│       └── jwt.js            # JWT token helpers
│
├── src/                      # React frontend (Vite, port 5173)
│   ├── api/
│   │   └── adminApi.js       # Axios helper cho admin API
│   ├── pages/
│   │   ├── Splash.jsx        # Splash screen
│   │   ├── Login.jsx         # Dang nhap
│   │   ├── Register.jsx      # Dang ky
│   │   ├── Home.jsx          # Trang chu (user)
│   │   └── admin/
│   │       ├── AdminLayout.jsx      # Layout + navbar admin
│   │       ├── RestaurantsPage.jsx   # Quan ly nha hang
│   │       ├── RevenuePage.jsx      # Bao cao doanh thu nha hang
│   │       ├── MenuItemsPage.jsx     # Quan ly mon an
│   │       ├── ShippersPage.jsx      # Quan ly shipper
│   │       ├── OrdersPage.jsx        # Quan ly don hang
│   │       └── VouchersPage.jsx      # Quan ly voucher
│   ├── App.jsx               # Router chinh
│   └── main.jsx              # Entry point
└── package.json
```

---

## Cach chay project

### Buoc 1: Tao database (chi chay 1 lan)

Mo MySQL va chay:

```sql
CREATE DATABASE IF NOT EXISTS food_delivery;
```

### Buoc 2: Chay schema (chi chay 1 lan)

```bash
"C:/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe" -u root -proot food_delivery < backend/schema.sql
```

Hoac mo MySQL Workbench, copy noi dung file `backend/schema.sql` va chay.

### Buoc 3: Cai dat dependencies

```bash
# Frontend
npm install

# Backend
cd backend
npm install
cd ..
```

### Buoc 4: Chay backend

```bash
cd backend
node server.js
```

> Backend chay tai: http://localhost:5000

### Buoc 5: Chay frontend (mo terminal moi)

```bash
npm run dev
```

> Frontend chay tai: http://localhost:5173

---

## Cach dung project

Nhan **Ctrl + C** trong terminal dang chay de dung server.

Neu can kill process chay nen:

```bash
# Tim process dang chay tren port
netstat -ano | findstr :5000    # backend
netstat -ano | findstr :5173    # frontend

# Kill bang PID
taskkill /F /PID <so_PID>
```

---

## Tai khoan mac dinh

| Email            | Role  |
|------------------|-------|
| user@gmail.com   | admin |

> De set 1 user thanh admin, chay SQL:
> ```sql
> UPDATE users SET role = 'admin' WHERE id = <user_id>;
> ```

---

## Chuc nang Admin

Dang nhap bang tai khoan admin se tu dong chuyen den `/admin/restaurants`.

| Trang                   | Duong dan              | Chuc nang                                      |
|-------------------------|------------------------|-------------------------------------------------|
| Quan ly nha hang        | /admin/restaurants     | Tao, sua, xoa nha hang                         |
| Bao cao doanh thu       | /admin/restaurants/:id/revenue | Xem doanh thu theo thang hoac nam       |
| Quan ly mon an          | /admin/menu-items      | Tao, sua, xoa mon an (gan voi nha hang)        |
| Quan ly shipper         | /admin/shippers        | Tao, sua, xoa shipper (mock data co san)        |
| Quan ly don hang        | /admin/orders          | Xem don, doi trang thai, gan shipper             |
| Quan ly voucher         | /admin/vouchers        | Tao voucher (% hoac co dinh), han su dung       |

### API Endpoints

```
# Auth
POST   /api/auth/register        # Dang ky
POST   /api/auth/login            # Dang nhap (tra ve role)
POST   /api/auth/refresh          # Refresh token

# Admin - Restaurants
GET    /api/admin/restaurants
POST   /api/admin/restaurants
PUT    /api/admin/restaurants/:id
DELETE /api/admin/restaurants/:id
GET    /api/admin/restaurants/:id/revenue?type=month|year

# Admin - Menu Items
GET    /api/admin/menu-items
GET    /api/admin/menu-items/restaurant/:restaurantId
POST   /api/admin/menu-items
PUT    /api/admin/menu-items/:id
DELETE /api/admin/menu-items/:id

# Admin - Shippers
GET    /api/admin/shippers
POST   /api/admin/shippers
PUT    /api/admin/shippers/:id
DELETE /api/admin/shippers/:id

# Admin - Orders
GET    /api/admin/orders
GET    /api/admin/orders/:id
POST   /api/admin/orders
PUT    /api/admin/orders/:id/status
PUT    /api/admin/orders/:id/assign-shipper

# Admin - Vouchers
GET    /api/admin/vouchers
POST   /api/admin/vouchers
PUT    /api/admin/vouchers/:id
DELETE /api/admin/vouchers/:id
```

> Tat ca API admin yeu cau header: `Authorization: Bearer <accessToken>`

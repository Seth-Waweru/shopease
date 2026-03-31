# 🛍️ ShopEase — Full-Stack E-Commerce Platform

A production-ready e-commerce application built with Node.js, Express, PostgreSQL, React, and Tailwind CSS. Features M-Pesa Daraja STK Push integration, admin analytics dashboard, and 10,000+ seeded records.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Tailwind CSS, Framer Motion, Chart.js, Zustand |
| **Backend** | Node.js, Express.js, Swagger UI |
| **Database** | PostgreSQL 15 (partitioned tables, stored procedures, triggers) |
| **Auth** | JWT + Refresh Tokens |
| **Payments** | M-Pesa Daraja API (STK Push) |
| **Dev Tools** | Vite, Nodemon |

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm or yarn

### 1. Clone & Install

```bash
# Backend
cd backend
cp .env.example .env       # Edit with your DB credentials
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Set Up Database

```sql
-- In psql:
CREATE DATABASE shopease_db;
```

```bash
cd backend
node src/migrations/run.js   # Run schema + seed (10,000+ records)
```

### 3. Start Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm run dev
```

### 4. Access the App

| URL | Description |
|---|---|
| `http://localhost:3000` | Frontend (Customer) |
| `http://localhost:3000/admin` | Admin Panel |
| `http://localhost:5000/api/docs` | Swagger API Docs |

---

## 🔐 Default Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@shopease.com | Admin@123 |
| Customer | customer1@shopease.com | Admin@123 |

---

## 📁 Project Structure

```
shopease/
├── backend/
│   ├── src/
│   │   ├── config/         # Database pool config
│   │   ├── controllers/    # Route handlers (auth, products, orders, cart, payment, admin)
│   │   ├── middleware/     # Auth JWT, error handler
│   │   ├── migrations/     # SQL schema + seed data
│   │   ├── routes/         # Express routes with Swagger JSDoc
│   │   ├── swagger/        # Swagger spec config
│   │   └── server.js       # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/     # ProductCard, etc.
    │   │   └── layout/     # Navbar, Footer, MainLayout, AdminLayout
    │   ├── pages/
    │   │   ├── admin/      # Dashboard, Products, Orders, Users, Reports
    │   │   ├── auth/       # SignIn, SignUp
    │   │   └── user/       # Home, Products, ProductDetail, Cart, Checkout, Orders, Profile, Wishlist
    │   ├── store/          # Zustand state (auth, cart, UI)
    │   ├── utils/          # API client (axios), format helpers
    │   ├── App.jsx         # Routes
    │   └── main.jsx        # Entry point
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🗄️ Database Schema

### Key Tables
- **users** — customers and admins with JWT auth
- **user_profiles** — extended profile data
- **products** — full catalog with images, variants, tags
- **product_variants** — size/color/type variants
- **categories** — hierarchical category tree
- **orders** — **range-partitioned** by `created_at` (2024–2026)
- **order_items** — line items per order
- **payments** — M-Pesa and other payment records
- **carts / cart_items** — persistent shopping cart
- **reviews** — product ratings and reviews
- **wishlists** — saved products
- **coupons** — discount codes
- **audit_logs** — admin action history

### Optimizations
- **Indexes**: 25+ targeted indexes on foreign keys, search fields, date ranges
- **Partitioning**: Orders table partitioned by year for query performance
- **Full-text search**: `pg_trgm` extension for product name/description search
- **Stored Procedures**: `get_sales_report()`, `get_top_products()`, `get_dashboard_summary()`
- **Triggers**:
  - `trg_decrease_stock_on_order` — auto-decrements stock when order is placed
  - `trg_restore_stock_on_cancel` — restores stock when order is cancelled/refunded
  - `trg_update_product_rating` — recalculates avg rating when review is added

---

## 📡 API Endpoints

Full interactive docs at `http://localhost:5000/api/docs`

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | — | Register new account |
| POST | `/api/auth/signin` | — | Sign in |
| POST | `/api/auth/refresh` | — | Refresh JWT |
| GET | `/api/auth/me` | 🔒 | Get current user |
| PUT | `/api/auth/profile` | 🔒 | Update profile |
| PUT | `/api/auth/password` | 🔒 | Change password |

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | — | List all (search, filter, paginate) |
| GET | `/api/products/:id` | — | Get by ID or slug |
| GET | `/api/products/featured` | — | Featured products |
| GET | `/api/products/categories` | — | All categories |
| POST | `/api/products` | 🔒 Admin | Create product |
| PUT | `/api/products/:id` | 🔒 Admin | Update product |
| DELETE | `/api/products/:id` | 🔒 Admin | Soft delete |

### Cart, Orders, Payments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET/POST | `/api/cart` | 🔒 | Get / Add to cart |
| PUT/DELETE | `/api/cart/:itemId` | 🔒 | Update / Remove item |
| POST | `/api/orders` | 🔒 | Place order |
| GET | `/api/orders` | 🔒 | My orders |
| POST | `/api/payments/mpesa/stk-push` | 🔒 | Initiate M-Pesa payment |
| POST | `/api/payments/mpesa/callback` | — | Safaricom webhook |

### Admin (Admin-only)
| Endpoint | Description |
|---|---|
| GET `/api/admin/dashboard` | Full analytics summary |
| GET `/api/admin/sales-report` | Sales by period |
| GET/POST `/api/admin/users` | List / Create users |
| PATCH `/api/admin/users/:id/status` | Activate/Suspend/Ban |
| GET `/api/admin/orders` | All orders |
| PATCH `/api/admin/orders/:id/status` | Update order status |
| GET `/api/admin/product-analytics` | Category & product stats |

---

## 💳 M-Pesa Integration

Uses Safaricom Daraja API (STK Push / Lipa Na M-Pesa Online).

1. Get credentials from [developer.safaricom.co.ke](https://developer.safaricom.co.ke)
2. Set in `.env`:
   ```env
   MPESA_CONSUMER_KEY=...
   MPESA_CONSUMER_SECRET=...
   MPESA_PASSKEY=...
   MPESA_SHORTCODE=174379
   MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/mpesa/callback
   MPESA_ENV=sandbox
   ```
3. For sandbox testing, use the Daraja test credentials and simulate payments in the portal.

---

## 🎨 Frontend Features

- **Animated hero carousel** with auto-advance
- **Real-time search** with popular terms
- **Cart drawer** with live quantity updates
- **Product quick-add** on hover
- **Responsive** across all breakpoints
- **Admin analytics** with Chart.js (Line, Bar, Doughnut)
- **Password strength meter** on signup
- **M-Pesa STK Push** payment flow with polling
- **Framer Motion** page transitions and animations

---

## 🚢 Deployment

### Backend (Railway / Render / EC2)
```bash
npm start
```
Set `NODE_ENV=production` and all env vars.

### Frontend (Vercel / Netlify)
```bash
npm run build
# Deploy the /dist folder
```
Set `VITE_API_URL` to your backend URL.

### Database (Supabase / Railway)
Run the migration files in order:
1. `001_schema.sql`
2. `002_seed.sql`

---

## 📄 License
MIT — Built for ShopEase by a senior developer. Production-ready and fully deployable.

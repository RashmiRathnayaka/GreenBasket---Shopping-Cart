# GreenBasket — Shopping Cart Application (MERN + MVC)

A full-stack online shopping cart application built with the **MERN stack** (MongoDB, Express, React*, Node.js) using an **MVC architecture** on the backend.

> *Note: as requested, this build uses a **plain HTML/CSS/JavaScript** frontend (no React framework) talking to the Express/MongoDB backend over a REST API.

## Features

- **End-user accounts**: sign up & log in with email/password, or "Continue with Google" (OAuth 2.0)
- **Separate Admin login**: a dedicated admin login page/endpoint, completely separate from the user login flow
- **Admin dashboard**:
  - Add / edit / delete products, each with a **cover photo** upload
  - Add / edit / delete categories (Vegetables, Fruits, Cakes, Biscuits, etc.)
- **Shopping experience**:
  - Browse products filtered by category
  - Add items to cart
  - Edit item quantities directly in the cart
  - Remove items from the cart
  - Cart total recalculates dynamically
- **MVC backend architecture**: Models, Controllers, Routes are cleanly separated

## Folder Structure

```
shopping-cart-app/
├── backend/
│   ├── config/          # DB connection + Passport Google OAuth strategy
│   ├── controllers/     # Business logic (Controller layer)
│   ├── models/          # Mongoose schemas (Model layer)
│   ├── routes/          # Express routes (maps URLs -> controllers)
│   ├── middleware/      # JWT auth guard, admin guard, multer file upload
│   ├── uploads/products/  # Uploaded product cover photos are stored here
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html        # Shop / product browsing page
    ├── login.html        # User login
    ├── signup.html        # User signup
    ├── admin-login.html  # Separate admin login
    ├── admin.html        # Admin dashboard (products + categories)
    ├── cart.html         # Shopping cart page
    ├── oauth-success.html # Handles redirect after Google login
    ├── css/style.css
    ├── js/                # config.js, auth.js, main.js, cart.js, admin.js
    └── images/
```

## 1. Prerequisites

- [Node.js](https://nodejs.org/) v18+ installed
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- A modern web browser

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in your own values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopping_cart_db
JWT_SECRET=replace_with_a_long_random_string
SESSION_SECRET=replace_with_another_long_random_string

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

ADMIN_EMAIL=admin@shoppingcart.com
ADMIN_PASSWORD=Admin@123

CLIENT_URL=http://localhost:5501
```

### Getting Google OAuth credentials
1. Go to the [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create an OAuth 2.0 Client ID (Web application)
3. Add `http://localhost:5000/api/auth/google/callback` as an **Authorized redirect URI**
4. Copy the generated Client ID & Client Secret into your `.env`

### Start the backend

```bash
npm run dev    # uses nodemon, auto-restarts on changes
# or
npm start
```

On first run, the server automatically creates a default **admin account** using `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env` file (default: `admin@shoppingcart.com` / `Admin@123`). Use these to log in at the admin login page, then change the password by creating a new admin user manually in the database if needed.

The API will be running at `http://localhost:5000`.

## 3. Frontend Setup

The frontend is plain static HTML/CSS/JS — no build step required. You just need to serve it over a local web server (so things like Google OAuth redirects work correctly).

**Option A — VS Code "Live Server" extension** (easiest)
- Open the `frontend` folder in VS Code
- Right-click `index.html` → "Open with Live Server" (defaults to `http://localhost:5501`)

**Option B — Node's `http-server`**
```bash
cd frontend
npx http-server -p 5501
```

**Option C — Python**
```bash
cd frontend
python3 -m http.server 5501
```

Then visit: `http://localhost:5501/login.html`

> If you serve the frontend on a different port, update `CLIENT_URL` in the backend `.env` and the redirect logic will still work correctly.

## 4. Using the App

- **Sign up** a normal account at `signup.html`, or click **Continue with Google**
- Browse products on the home page, filter by category, and **Add to Cart**
- Go to **Cart** to adjust quantities or remove items — the total updates live
- Go to `admin-login.html` and log in with the seeded admin credentials to access `admin.html`
- In the admin dashboard:
  - **Categories tab** — add categories like Vegetables, Fruits, Cakes, Biscuits
  - **Products tab** — add a product, pick a category, upload a cover photo, set price/stock

## 5. API Overview (MVC Routes)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | User signup (email/password) | Public |
| POST | `/api/auth/login` | User login | Public |
| POST | `/api/auth/admin/login` | Admin login | Public |
| GET | `/api/auth/google` | Start Google OAuth | Public |
| GET | `/api/auth/google/callback` | Google OAuth callback | Public |
| GET | `/api/auth/me` | Current user profile | JWT |
| GET | `/api/categories` | List categories | Public |
| POST/PUT/DELETE | `/api/categories` | Manage categories | Admin |
| GET | `/api/products` | List products (optionally `?category=ID`) | Public |
| POST/PUT/DELETE | `/api/products` | Manage products + cover photo | Admin |
| GET | `/api/cart` | Get logged-in user's cart | JWT |
| POST | `/api/cart` | Add item to cart | JWT |
| PUT | `/api/cart/:itemId` | Update item quantity | JWT |
| DELETE | `/api/cart/:itemId` | Remove item | JWT |
| DELETE | `/api/cart` | Clear cart | JWT |

## 6. Notes & Next Steps

- Payment gateway integration, order history, and invoices are noted as **future enhancements** in the SRS and are not implemented yet (checkout currently just shows a placeholder message).
- Passwords are hashed with bcrypt; sessions use JWTs stored in `localStorage`.
- Product cover photos are stored on the server's local disk under `backend/uploads/products` and served statically — for production, consider swapping this for cloud storage (e.g. S3 / Cloudinary).

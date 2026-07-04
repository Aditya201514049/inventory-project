# Inventory Backend

Small business inventory management backend built with Node.js, Express, MongoDB, and Mongoose.

## Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose
- JWT authentication + bcrypt password hashing
- dotenv for environment variables

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB running locally or a MongoDB Atlas connection string

### Installation

```bash
npm install
```

### Environment

Copy `.env.example` to `.env` and update values as needed:

```bash
cp .env.example .env
```

Required variables:

| Variable             | Description                        |
| -------------------- | ---------------------------------- |
| PORT                 | Server port (e.g. 5000)            |
| NODE_ENV             | environment (development/production) |
| DATABASE_URL         | MongoDB connection string          |
| JWT_SECRET           | Secret used to sign JWT tokens     |
| JWT_EXPIRES_IN       | Token expiry (e.g. 7d)             |
| BCRYPT_SALT_ROUNDS   | bcrypt salt rounds (e.g. 10)       |

### Run

```bash
# development
npm run dev

# production
npm start
```

## Architecture

Modular service-based architecture. Each module contains:

- `*.model.js` - Mongoose schema
- `*.route.js` - endpoint definitions
- `*.controller.js` - request/response handling
- `*.service.js` - business logic
- `*.validation.js` - request validation

Business logic lives in services, not controllers.

## Folder Structure

```
src/
  app.js
  server.js
  config/         # env + db connection
  constants/      # enums + messages
  middlewares/    # auth, error, notFound, validate
  utils/          # catchAsync, AppError, sendResponse, generators
  modules/        # feature modules (auth, shop, product, ...)
  routes/         # route aggregation
```

## Response Format

Success:

```json
{ "success": true, "message": "...", "data": {} }
```

Error:

```json
{ "success": false, "message": "...", "error": {} }
```

## API Base Routes

- `/api/auth` - register, login, profile
- `/api/users` - user profile
- `/api/shops` - shop management
- `/api/categories` - categories
- `/api/products` - products
- `/api/suppliers` - suppliers
- `/api/customers` - customers
- `/api/purchases` - purchases
- `/api/sales` - sales / invoices
- `/api/expenses` - expenses
- `/api/stock-movements` - stock history + manual adjustments
- `/api/reports` - basic reports

## Core Business Rules

- Only one user type: **Shop Owner**. No roles/permissions.
- A user can own multiple shops but can only access their own shops.
- Every business entity references a shop. Shop ownership is validated on every request.
- Purchases increase stock and create `PURCHASE_IN` stock movements.
- Sales decrease stock and create `SALE_OUT` stock movements (stock cannot go negative).
- Manual adjustments update stock and create `ADJUSTMENT_IN` / `ADJUSTMENT_OUT` movements.
- Totals (totalAmount, dueAmount, paymentStatus) are computed on the backend.
- Soft delete via `status: ACTIVE | INACTIVE` is preferred for business records.

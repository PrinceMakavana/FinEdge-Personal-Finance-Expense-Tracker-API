# FinEdge - Personal Finance Expense Tracker API

A comprehensive RESTful API service for managing personal finances, built with Node.js and Express.js. This API enables users to track income and expenses, manage budgets, and gain insights into their financial health through secure and efficient endpoints.

## 🌟 Overview

FinEdge is a modern personal finance management system that helps users take control of their financial life. It features robust user authentication, transaction management with advanced filtering, and financial analytics capabilities - all built with security and scalability in mind.

## ✨ Features

- **🔐 User Authentication** - Secure JWT-based authentication with bcrypt password hashing
- **💰 Transaction Management** - Complete CRUD operations for income and expense tracking
- **🔍 Advanced Filtering** - Filter transactions by type, category, date range, with pagination support
- **📊 Financial Analytics** - Real-time summary with category breakdowns and balance calculations
- **🛡️ Secure API Endpoints** - All transaction routes protected with JWT authentication
- **✅ Input Validation** - Comprehensive validation middleware for all endpoints
- **📝 Error Handling** - Centralized error handling with detailed logging
- **🧪 Fully Tested** - 96 passing test cases covering all functionality

## 📋 Prerequisites

- **Node.js** (>= 18.0.0)
- **npm** (comes with Node.js)
- **PostgreSQL** (>= 12.0) for data persistence

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd FinEdge-Personal-Finance-Expense-Tracker-API
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_here
SALT_ROUNDS=10

# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=finedge
DB_USER=your_db_user
DB_PASSWORD=your_db_password
```

### 3. Start the Server

```bash
npm start
```

The server will start on `http://localhost:3000`

### 4. Run Tests

```bash
npm test
```

Expected output: **96 passing tests** ✅

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication Endpoints

#### Register User
```http
POST /users/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2025-12-07T12:00:00.000Z",
  "updatedAt": "2025-12-07T12:00:00.000Z"
}
```

#### Login User
```http
POST /users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

> **Note:** Copy this token and use it in the `Authorization` header for all transaction requests.

---

### Transaction Endpoints

> **🔒 All transaction endpoints require authentication**  
> Add header: `Authorization: Bearer <your_token>`

#### Create Transaction
```http
POST /transactions
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "expense",        // "income" or "expense"
  "category": "Food",       // any string
  "amount": 50.00,          // positive number
  "date": "2025-12-07"      // optional, defaults to today
}
```

**Response (201):**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "type": "expense",
    "category": "Food",
    "amount": "50.00",
    "date": "2025-12-07",
    "userId": 1,
    "createdAt": "2025-12-07T12:00:00.000Z",
    "updatedAt": "2025-12-07T12:00:00.000Z"
  }
}
```

#### Get All Transactions
```http
GET /transactions
Authorization: Bearer <token>
```

**Optional Query Parameters:**
- `type` - Filter by "income" or "expense"
- `category` - Filter by category name
- `startDate` - Filter from date (YYYY-MM-DD)
- `endDate` - Filter to date (YYYY-MM-DD)
- `limit` - Limit number of results
- `offset` - Skip number of results (pagination)

**Example with filters:**
```http
GET /transactions?type=expense&category=Food&startDate=2025-12-01&endDate=2025-12-31&limit=10
```

**Response (200):**
```json
{
  "status": "success",
  "results": 2,
  "data": [
    {
      "id": 2,
      "type": "expense",
      "category": "Food",
      "amount": "75.00",
      "date": "2025-12-07",
      "userId": 1,
      "createdAt": "2025-12-07T12:30:00.000Z",
      "updatedAt": "2025-12-07T12:30:00.000Z"
    }
  ]
}
```

#### Get Transaction Summary
```http
GET /transactions/summary
Authorization: Bearer <token>
```

**Optional Query Parameters:**
- `startDate` - Summary from date
- `endDate` - Summary to date

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "totalIncome": 5000.00,
    "totalExpense": 1250.50,
    "balance": 3749.50,
    "transactionCount": 15,
    "categoryBreakdown": {
      "Salary": {
        "income": 5000.00,
        "expense": 0
      },
      "Food": {
        "income": 0,
        "expense": 450.50
      },
      "Transport": {
        "income": 0,
        "expense": 800.00
      }
    }
  }
}
```

#### Get Single Transaction
```http
GET /transactions/:id
Authorization: Bearer <token>
```

#### Update Transaction
```http
PATCH /transactions/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 75.00,
  "category": "Groceries"
}
```

> **Note:** You can update any combination of: `type`, `category`, `amount`, `date`

#### Delete Transaction
```http
DELETE /transactions/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Transaction deleted successfully"
}
```

---

### Health Check
```http
GET /health
```

**Response (200):**
```json
{
  "status": "OK",
  "timestamp": "2025-12-07T12:00:00.000Z"
}
```

## 📁 Project Structure

```
FinEdge-Personal-Finance-Expense-Tracker-API/
├── app.js                          # Application entry point
├── config/
│   └── database.js                 # PostgreSQL configuration
├── controllers/
│   ├── usersController.js          # User controller
│   └── transactionsController.js   # Transaction controller
├── middleware/
│   ├── auth.js                     # JWT authentication middleware
│   ├── errorHandler.js             # Global error handler
│   ├── logger.js                   # Request logger
│   └── validator.js                # Input validation (users & transactions)
├── models/
│   ├── usersModel.js               # User model (Sequelize)
│   └── transactionModel.js         # Transaction model (Sequelize)
├── routes/
│   ├── usersRoute.js               # User authentication routes
│   ├── transactionsRoute.js        # Transaction CRUD routes
│   └── healthRoute.js              # Health check route
├── services/
│   ├── usersService.js             # User business logic
│   └── transactionsService.js      # Transaction business logic
├── utils/
│   └── AppError.js                 # Custom error class
├── test/
│   ├── server.test.js              # Comprehensive test suite (96 tests)
├── postmanCollection/
│   └── FinEdge-Transactions-API.postman_collection.json
├── .env                            # Environment variables (not in git)
├── .gitignore
├── package.json
└── README.md
```

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js (>= 18.0.0) |
| **Framework** | Express.js 5.1.0 |
| **Database** | PostgreSQL with Sequelize ORM |
| **Authentication** | JWT (jsonwebtoken) |
| **Password Hashing** | bcrypt |
| **Testing** | Tap (96 passing tests) |
| **HTTP Client** | Supertest |
| **Environment** | dotenv |
| **Logging** | Custom middleware |

## 🗄️ Database Models

### User Model
```javascript
{
  id: INTEGER (Primary Key, Auto-increment),
  name: STRING (Required),
  email: STRING (Unique, Required),
  password: STRING (Hashed, Required),
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP
}
```

### Transaction Model
```javascript
{
  id: INTEGER (Primary Key, Auto-increment),
  type: ENUM('income', 'expense') (Required),
  category: STRING (Required),
  amount: DECIMAL(10,2) (Required, >= 0),
  date: DATEONLY (Required, Default: today),
  userId: INTEGER (Foreign Key -> User.id, Required),
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP
}
```

**Relationships:**
- User `hasMany` Transactions
- Transaction `belongsTo` User

## 🔒 Security Features

1. **Password Security**
   - Passwords hashed using bcrypt with configurable salt rounds
   - Passwords never returned in API responses

2. **JWT Authentication**
   - Tokens expire after 1 hour
   - Secure token verification on protected routes
   - User information embedded in token payload

3. **User Isolation**
   - Users can only access their own transactions
   - User ID extracted from JWT token (not request body)
   - Authorization checks on all transaction operations

4. **Input Validation**
   - Required field validation
   - Type validation (income/expense)
   - Amount validation (positive numbers only)
   - Date format validation

5. **SQL Injection Protection**
   - Sequelize ORM with parameterized queries
   - No raw SQL queries

6. **Error Handling**
   - Sensitive information never exposed in errors
   - Consistent error response format

## ✅ Testing

The project includes a comprehensive test suite with **96 passing tests**:

### Test Coverage
- ✅ User registration validation (5 tests)
- ✅ User login validation (5 tests)
- ✅ Transaction CRUD operations (25+ tests)
- ✅ Authentication requirements (6 tests)
- ✅ Input validation (8 tests)
- ✅ Filtering & pagination (3 tests)
- ✅ Analytics/summary (2 tests)
- ✅ User isolation & security (1 test)

### Run Tests
```bash
npm test
```

**Expected Output:**
```
✅ Test database initialized
✅ Database connection closed

PASS  test/server.test.js 96 OK 1.8s

Asserts:  96 pass  0 fail  96 of 96 complete
Suites:    1 pass  0 fail    1 of 1 complete
```

## 📊 HTTP Status Codes

| Code | Description | Usage |
|------|-------------|-------|
| 200 | OK | Successful GET, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Validation errors, missing fields |
| 401 | Unauthorized | Missing/invalid token |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server errors |

## 🔧 Error Response Format

All errors follow a consistent format:

```json
{
  "status": "fail",
  "message": "Error description here"
}
```

### Common Errors

**401 Unauthorized - No Token:**
```json
{
  "status": "fail",
  "message": "Unauthorized: No token provided"
}
```

**401 Unauthorized - Invalid Token:**
```json
{
  "status": "fail",
  "message": "Unauthorized: Invalid token"
}
```

**400 Bad Request - Validation Error:**
```json
{
  "status": "fail",
  "message": "Type, Category, and Amount are required"
}
```

**404 Not Found:**
```json
{
  "status": "fail",
  "message": "Transaction not found"
}
```

## 📦 Postman Collection

Import the Postman collection for easy testing:

**File:** `postmanCollection/FinEdge-Transactions-API.postman_collection.json`

**Features:**
- ✅ Automatic token management (saves token after login)
- ✅ All endpoints pre-configured
- ✅ Example requests with sample data
- ✅ Authentication test cases

**How to Import:**
1. Open Postman
2. Click "Import"
3. Select the JSON file
4. Start testing!

## 🎯 Usage Example

### Complete Flow

```bash
# 1. Register a user
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'

# 2. Login and get token
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Save the token from response

# 3. Create a transaction
curl -X POST http://localhost:3000/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{"type":"expense","category":"Food","amount":50.00}'

# 4. Get all transactions
curl -X GET http://localhost:3000/transactions \
  -H "Authorization: Bearer <your_token>"

# 5. Get summary
curl -X GET http://localhost:3000/transactions/summary \
  -H "Authorization: Bearer <your_token>"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

ISC

## 👨‍💻 Author

[Prince Makavana](https://princemakavana.com/)

**Built with ❤️ using Node.js and Express.js**
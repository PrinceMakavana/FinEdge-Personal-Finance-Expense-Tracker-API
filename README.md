# FinEdge - Personal Finance Expense Tracker API

A comprehensive RESTful API service for managing personal finances, built with Node.js and Express.js. This API enables users to track income and expenses, manage budgets, and gain insights into their financial health through secure and efficient endpoints.

## Overview

FinEdge is a modern personal finance management system that helps users take control of their financial life. It features robust user authentication, transaction management, budget tracking, and financial analytics capabilities.

## Features

- **User Authentication** - Secure JWT-based authentication system
- **Transaction Management** - Track income and expenses with detailed categorization
- **Budget Tracking** - Set and monitor budgets across different categories
- **Financial Analytics** - Gain insights into spending patterns and financial health
- **Secure API Endpoints** - Protected routes with middleware validation
- **Error Handling** - Comprehensive error handling and logging

## Prerequisites

- Node.js (>= 18.0.0)
- npm (comes with Node.js)
- PostgreSQL (for data persistence)

## Setup Instructions

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Create a `.env` file in the root directory
   - Add the following variables:
     ```
     PORT=3000
     JWT_SECRET=your_jwt_secret_key
     DB_HOST=localhost
     DB_PORT=5432
     DB_NAME=finedge
     DB_USER=your_db_user
     DB_PASSWORD=your_db_password
     ```

3. **Set up the database:**
   ```bash
   npm run db:setup
   ```
   This will run migrations and seed initial data.

4. **Start the server:**
   ```bash
   npm start
   ```

The server will start on the configured port (default: 3000).

## API Endpoints

### Authentication
- **POST /users/signup** - Register a new user
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }
  ```
- **POST /users/login** - Login and receive JWT token
  ```json
  {
    "email": "john@example.com",
    "password": "SecurePass123!"
  }
  ```

### Transactions
- **GET /transactions** - Get all transactions (requires authentication)
- **POST /transactions** - Create a new transaction (requires authentication)
- **GET /transactions/:id** - Get a specific transaction (requires authentication)
- **PUT /transactions/:id** - Update a transaction (requires authentication)
- **DELETE /transactions/:id** - Delete a transaction (requires authentication)

### Health Check
- **GET /health** - Check API health status

## Testing

Run the automated tests using the `tap` testing framework:

```bash
npm test
```

## Project Structure

```
├── app.js                # Application entry point
├── config/              # Configuration files
│   └── database.js      # Database configuration
├── controllers/         # Route controllers
│   └── usersController.js
├── middleware/          # Custom middleware
│   ├── auth.js         # Authentication middleware
│   ├── errorHandler.js # Global error handler
│   ├── logger.js       # Request logger
│   └── validator.js    # Input validation
├── models/             # Database models
│   ├── usersModel.js   # User model
│   └── transactionModel.js # Transaction model
├── routes/             # API routes
│   ├── usersRoute.js   # User routes
│   └── healthRoute.js  # Health check route
├── scripts/            # Database scripts
│   ├── migrate.js      # Run migrations
│   ├── seed.js         # Seed data
│   └── reset.js        # Reset database
├── services/           # Business logic layer
├── utils/              # Utility functions
│   └── AppError.js     # Custom error class
└── test/              # Test files
```

## Tech Stack

- **Runtime**: Node.js (>= 18.0.0)
- **Framework**: Express.js 5.1.0
- **Authentication**: JWT (jsonwebtoken)
- **Database**: PostgreSQL with Sequelize ORM
- **Testing**: Tap
- **Security**: bcrypt for password hashing
- **Environment**: dotenv for configuration management

## Database Models

### User
- `id` - Primary key
- `name` - User's full name
- `email` - Unique email address
- `password` - Hashed password
- `createdAt` - Account creation timestamp
- `updatedAt` - Last update timestamp

### Transaction
- `id` - Primary key
- `type` - Transaction type (income/expense)
- `category` - Transaction category
- `amount` - Transaction amount (decimal)
- `date` - Transaction date
- `userId` - Foreign key to User
- `createdAt` - Record creation timestamp
- `updatedAt` - Last update timestamp

## Error Handling

The API implements standard HTTP status codes:
- **200** - Success
- **201** - Resource Created
- **400** - Bad Request
- **401** - Unauthorized
- **404** - Not Found
- **500** - Internal Server Error

All errors are handled by a centralized error handler middleware that provides consistent error responses.

## Database Scripts

- **`npm run migrate`** - Run database migrations
- **`npm run seed`** - Seed the database with initial data
- **`npm run db:setup`** - Run migrations and seed data
- **`npm run db:reset`** - Reset the database

## Security Features

- Password hashing using bcrypt
- JWT-based authentication
- Protected routes with authentication middleware
- Input validation middleware
- SQL injection protection via Sequelize ORM
- Environment variable management

## License

ISC
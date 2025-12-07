const tap = require('tap');
const supertest = require('supertest');
const sequelize = require('../config/database');
const User = require('../models/usersModel');
const Transaction = require('../models/transactionModel');

// Import app after models are loaded
const app = require('../app');
const server = supertest(app);

const mockUser = {
    name: 'Clark Kent',
    email: 'clark@superman.co',
    password: 'Krypt()n8',
};

let token = '';
let userId = '';

// Setup: Initialize database before all tests
tap.before(async () => {
    try {
        // Sync database (create tables if they don't exist)
        await sequelize.sync({ force: true }); // force: true drops tables first
        console.log('✅ Test database initialized');
    } catch (error) {
        console.error('❌ Database setup failed:', error);
        throw error;
    }
});

// Auth tests

tap.test('POST /users/signup - should create a new user', async (t) => { 
    const response = await server.post('/users/signup').send(mockUser);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(response.body.id, 'Should return user id');
    t.equal(response.body.name, mockUser.name, 'Should return correct name');
    t.equal(response.body.email, mockUser.email, 'Should return correct email');
    t.notOk(response.body.password, 'Should not return password');
    userId = response.body.id;
    t.end();
});

tap.test('POST /users/signup - should fail with duplicate email', async (t) => {
    const response = await server.post('/users/signup').send(mockUser);
    t.equal(response.status, 400, 'Should return 400 for duplicate email');
    t.ok(response.body.message, 'Should return error message');
    t.match(response.body.message, /already in use/i, 'Error should mention email already in use');
    t.end();
});

tap.test('POST /users/signup - should fail with missing email', async (t) => {
    const response = await server.post('/users/signup').send({
        name: mockUser.name,
        password: mockUser.password
    });
    t.equal(response.status, 400, 'Should return 400 for missing email');
    t.ok(response.body.message, 'Should return error message');
    t.end();
});

tap.test('POST /users/signup - should fail with missing password', async (t) => {
    const response = await server.post('/users/signup').send({
        name: 'Test User',
        email: 'test@example.com'
    });
    t.equal(response.status, 400, 'Should return 400 for missing password');
    t.end();
});

tap.test('POST /users/signup - should fail with missing name', async (t) => {
    const response = await server.post('/users/signup').send({
        email: 'test2@example.com',
        password: 'password123'
    });
    t.equal(response.status, 400, 'Should return 400 for missing name');
    t.end();
});

tap.test('POST /users/login - should login successfully', async (t) => { 
    const response = await server.post('/users/login').send({
        email: mockUser.email,
        password: mockUser.password
    });
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(response.body.token, 'Should return a token');
    t.type(response.body.token, 'string', 'Token should be a string');
    token = response.body.token;
    t.end();
});

tap.test('POST /users/login - should fail with wrong password', async (t) => {
    const response = await server.post('/users/login').send({
        email: mockUser.email,
        password: 'wrongpassword'
    });
    t.equal(response.status, 401, 'Should return 401 for wrong password');
    t.ok(response.body.message, 'Should return error message');
    t.match(response.body.message, /invalid password/i, 'Error should mention invalid password');
    t.end();
});

tap.test('POST /users/login - should fail with non-existent email', async (t) => {
    const response = await server.post('/users/login').send({
        email: 'nonexistent@example.com',
        password: 'password123'
    });
    t.equal(response.status, 404, 'Should return 404 for non-existent user');
    t.ok(response.body.message, 'Should return error message');
    t.match(response.body.message, /not found/i, 'Error should mention user not found');
    t.end();
});

tap.test('POST /users/login - should fail with missing email', async (t) => {
    const response = await server.post('/users/login').send({
        password: mockUser.password
    });
    t.equal(response.status, 400, 'Should return 400 for missing email');
    t.end();
});

tap.test('POST /users/login - should fail with missing password', async (t) => {
    const response = await server.post('/users/login').send({
        email: mockUser.email
    });
    t.equal(response.status, 400, 'Should return 400 for missing password');
    t.end();
});

// Transaction tests
let transactionId = '';

tap.test('POST /transactions - should fail without authentication', async (t) => {
    const response = await server.post('/transactions').send({
        type: 'expense',
        category: 'Food',
        amount: 50.00
    });
    t.equal(response.status, 401, 'Should return 401 without token');
    t.ok(response.body.message, 'Should return error message');
    t.match(response.body.message, /unauthorized/i, 'Error should mention unauthorized');
    t.end();
});

tap.test('POST /transactions - should create expense transaction', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'expense',
            category: 'Food',
            amount: 50.00,
            date: '2025-12-07'
        });
    t.equal(response.status, 201, 'Should return 201 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.ok(response.body.data.id, 'Should return transaction id');
    t.equal(response.body.data.type, 'expense', 'Should return correct type');
    t.equal(response.body.data.category, 'Food', 'Should return correct category');
    t.equal(parseFloat(response.body.data.amount), 50.00, 'Should return correct amount');
    t.equal(response.body.data.userId, userId, 'Should be associated with correct user');
    transactionId = response.body.data.id;
    t.end();
});

tap.test('POST /transactions - should create income transaction', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'income',
            category: 'Salary',
            amount: 5000.00,
            date: '2025-12-01'
        });
    t.equal(response.status, 201, 'Should return 201 status');
    t.equal(response.body.data.type, 'income', 'Should return correct type');
    t.equal(response.body.data.category, 'Salary', 'Should return correct category');
    t.equal(parseFloat(response.body.data.amount), 5000.00, 'Should return correct amount');
    t.end();
});

tap.test('POST /transactions - should fail with missing type', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            category: 'Food',
            amount: 50.00
        });
    t.equal(response.status, 400, 'Should return 400 for missing type');
    t.ok(response.body.message, 'Should return error message');
    t.end();
});

tap.test('POST /transactions - should fail with missing category', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'expense',
            amount: 50.00
        });
    t.equal(response.status, 400, 'Should return 400 for missing category');
    t.end();
});

tap.test('POST /transactions - should fail with missing amount', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'expense',
            category: 'Food'
        });
    t.equal(response.status, 400, 'Should return 400 for missing amount');
    t.end();
});

tap.test('POST /transactions - should fail with invalid type', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'invalid',
            category: 'Food',
            amount: 50.00
        });
    t.equal(response.status, 400, 'Should return 400 for invalid type');
    t.match(response.body.message, /income.*expense/i, 'Error should mention valid types');
    t.end();
});

tap.test('POST /transactions - should fail with negative amount', async (t) => {
    const response = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'expense',
            category: 'Food',
            amount: -50.00
        });
    t.equal(response.status, 400, 'Should return 400 for negative amount');
    t.match(response.body.message, /positive/i, 'Error should mention positive number');
    t.end();
});

tap.test('GET /transactions - should fail without authentication', async (t) => {
    const response = await server.get('/transactions');
    t.equal(response.status, 401, 'Should return 401 without token');
    t.end();
});

tap.test('GET /transactions - should get all transactions', async (t) => {
    const response = await server
        .get('/transactions')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.ok(Array.isArray(response.body.data), 'Should return array of transactions');
    t.ok(response.body.results >= 2, 'Should have at least 2 transactions');
    t.end();
});

tap.test('GET /transactions - should filter by type', async (t) => {
    const response = await server
        .get('/transactions?type=expense')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(Array.isArray(response.body.data), 'Should return array');
    response.body.data.forEach(transaction => {
        t.equal(transaction.type, 'expense', 'All transactions should be expenses');
    });
    t.end();
});

tap.test('GET /transactions - should filter by category', async (t) => {
    const response = await server
        .get('/transactions?category=Food')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    response.body.data.forEach(transaction => {
        t.equal(transaction.category, 'Food', 'All transactions should be Food category');
    });
    t.end();
});

tap.test('GET /transactions - should filter by date range', async (t) => {
    const response = await server
        .get('/transactions?startDate=2025-12-01&endDate=2025-12-31')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(Array.isArray(response.body.data), 'Should return array');
    t.end();
});

tap.test('GET /transactions/:id - should get single transaction', async (t) => {
    const response = await server
        .get(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.equal(response.body.data.id, transactionId, 'Should return correct transaction');
    t.equal(response.body.data.type, 'expense', 'Should return correct type');
    t.end();
});

tap.test('GET /transactions/:id - should fail for non-existent transaction', async (t) => {
    const response = await server
        .get('/transactions/99999')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 404, 'Should return 404 for non-existent transaction');
    t.match(response.body.message, /not found/i, 'Error should mention not found');
    t.end();
});

tap.test('GET /transactions/summary - should get transaction summary', async (t) => {
    const response = await server
        .get('/transactions/summary')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.ok(response.body.data.totalIncome !== undefined, 'Should have totalIncome');
    t.ok(response.body.data.totalExpense !== undefined, 'Should have totalExpense');
    t.ok(response.body.data.balance !== undefined, 'Should have balance');
    t.ok(response.body.data.transactionCount !== undefined, 'Should have transactionCount');
    t.ok(response.body.data.categoryBreakdown, 'Should have categoryBreakdown');
    t.equal(response.body.data.totalIncome, 5000, 'Should have correct total income');
    t.equal(response.body.data.totalExpense, 50, 'Should have correct total expense');
    t.equal(response.body.data.balance, 4950, 'Should calculate correct balance');
    t.end();
});

tap.test('GET /transactions/summary - should filter summary by date range', async (t) => {
    const response = await server
        .get('/transactions/summary?startDate=2025-12-01&endDate=2025-12-05')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(response.body.data, 'Should return summary data');
    t.end();
});

tap.test('PATCH /transactions/:id - should update transaction', async (t) => {
    const response = await server
        .patch(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
            amount: 75.00,
            category: 'Groceries'
        });
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.equal(parseFloat(response.body.data.amount), 75.00, 'Should update amount');
    t.equal(response.body.data.category, 'Groceries', 'Should update category');
    t.equal(response.body.data.type, 'expense', 'Should keep original type');
    t.end();
});

tap.test('PATCH /transactions/:id - should fail with invalid type', async (t) => {
    const response = await server
        .patch(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
            type: 'invalid'
        });
    t.equal(response.status, 400, 'Should return 400 for invalid type');
    t.end();
});

tap.test('PATCH /transactions/:id - should fail with negative amount', async (t) => {
    const response = await server
        .patch(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
            amount: -100
        });
    t.equal(response.status, 400, 'Should return 400 for negative amount');
    t.end();
});

tap.test('PATCH /transactions/:id - should fail without authentication', async (t) => {
    const response = await server
        .patch(`/transactions/${transactionId}`)
        .send({
            amount: 100
        });
    t.equal(response.status, 401, 'Should return 401 without token');
    t.end();
});

tap.test('PATCH /transactions/:id - should fail for non-existent transaction', async (t) => {
    const response = await server
        .patch('/transactions/99999')
        .set('Authorization', `Bearer ${token}`)
        .send({
            amount: 100
        });
    t.equal(response.status, 404, 'Should return 404 for non-existent transaction');
    t.end();
});

tap.test('DELETE /transactions/:id - should fail without authentication', async (t) => {
    const response = await server.delete(`/transactions/${transactionId}`);
    t.equal(response.status, 401, 'Should return 401 without token');
    t.end();
});

tap.test('DELETE /transactions/:id - should fail for non-existent transaction', async (t) => {
    const response = await server
        .delete('/transactions/99999')
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 404, 'Should return 404 for non-existent transaction');
    t.end();
});

tap.test('DELETE /transactions/:id - should delete transaction', async (t) => {
    const response = await server
        .delete(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.match(response.body.message, /deleted/i, 'Should confirm deletion');
    
    // Verify transaction is deleted
    const getResponse = await server
        .get(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`);
    t.equal(getResponse.status, 404, 'Deleted transaction should not be found');
    t.end();
});

// Test user isolation - create another user and verify they can't access first user's transactions
tap.test('Transaction isolation - other users cannot access transactions', async (t) => {
    // Create second user
    const user2 = {
        name: 'Bruce Wayne',
        email: 'bruce@batman.com',
        password: 'G0th@mCity'
    };
    
    const signupResponse = await server.post('/users/signup').send(user2);
    t.equal(signupResponse.status, 200, 'Should create second user');
    
    // Login as second user
    const loginResponse = await server.post('/users/login').send({
        email: user2.email,
        password: user2.password
    });
    t.equal(loginResponse.status, 200, 'Should login second user');
    const token2 = loginResponse.body.token;
    
    // Create transaction for second user
    const createResponse = await server
        .post('/transactions')
        .set('Authorization', `Bearer ${token2}`)
        .send({
            type: 'expense',
            category: 'Gadgets',
            amount: 1000000.00
        });
    t.equal(createResponse.status, 201, 'Should create transaction for user 2');
    const user2TransactionId = createResponse.body.data.id;
    
    // Try to access user 2's transaction with user 1's token
    const accessResponse = await server
        .get(`/transactions/${user2TransactionId}`)
        .set('Authorization', `Bearer ${token}`);
    t.equal(accessResponse.status, 404, 'User 1 should not access user 2 transaction');
    
    // Verify user 2 can only see their own transactions
    const listResponse = await server
        .get('/transactions')
        .set('Authorization', `Bearer ${token2}`);
    t.equal(listResponse.status, 200, 'Should get transactions');
    t.equal(listResponse.body.results, 1, 'User 2 should only see their own transaction');
    
    t.end();
});

// Cleanup: Close database connection after all tests
tap.teardown(async () => {
    try {
        await sequelize.close();
        console.log('✅ Database connection closed');
    } catch (error) {
        console.error('❌ Error closing database:', error);
    }
});
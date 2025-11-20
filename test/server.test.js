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

// Cleanup: Close database connection after all tests
tap.teardown(async () => {
    try {
        await sequelize.close();
        console.log('✅ Database connection closed');
    } catch (error) {
        console.error('❌ Error closing database:', error);
    }
});
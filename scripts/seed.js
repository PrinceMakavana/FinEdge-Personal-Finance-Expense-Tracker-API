require('dotenv').config();
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');
const User = require('../models/usersModel');
const Transaction = require('../models/transactionModel');

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🗑️  Clearing existing data...');
    await Transaction.destroy({ where: {}, truncate: true, cascade: true });
    await User.destroy({ where: {}, truncate: true, cascade: true });
    
    // Create sample users
    console.log('👥 Creating sample users...');
    const hashedPassword1 = await bcrypt.hash('password123', 10);
    const hashedPassword2 = await bcrypt.hash('password456', 10);
    const hashedPassword3 = await bcrypt.hash('password789', 10);
    
    const users = await User.bulkCreate([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: hashedPassword1,
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: hashedPassword2,
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: hashedPassword3,
      },
    ]);
    
    console.log(`✅ Created ${users.length} users`);
    
    // Create sample transactions
    console.log('💰 Creating sample transactions...');
    const transactions = await Transaction.bulkCreate([
      // John's transactions
      {
        type: 'income',
        category: 'Salary',
        amount: 5000.00,
        date: '2024-01-01',
        userId: users[0].id,
      },
      {
        type: 'expense',
        category: 'Groceries',
        amount: 150.50,
        date: '2024-01-05',
        userId: users[0].id,
      },
      {
        type: 'expense',
        category: 'Transportation',
        amount: 50.00,
        date: '2024-01-10',
        userId: users[0].id,
      },
      {
        type: 'income',
        category: 'Freelance',
        amount: 1200.00,
        date: '2024-01-15',
        userId: users[0].id,
      },
      
      // Jane's transactions
      {
        type: 'income',
        category: 'Salary',
        amount: 6000.00,
        date: '2024-01-01',
        userId: users[1].id,
      },
      {
        type: 'expense',
        category: 'Rent',
        amount: 1500.00,
        date: '2024-01-01',
        userId: users[1].id,
      },
      {
        type: 'expense',
        category: 'Utilities',
        amount: 200.00,
        date: '2024-01-05',
        userId: users[1].id,
      },
      {
        type: 'expense',
        category: 'Entertainment',
        amount: 75.00,
        date: '2024-01-12',
        userId: users[1].id,
      },
      
      // Bob's transactions
      {
        type: 'income',
        category: 'Salary',
        amount: 4500.00,
        date: '2024-01-01',
        userId: users[2].id,
      },
      {
        type: 'expense',
        category: 'Food',
        amount: 300.00,
        date: '2024-01-03',
        userId: users[2].id,
      },
      {
        type: 'expense',
        category: 'Shopping',
        amount: 250.00,
        date: '2024-01-08',
        userId: users[2].id,
      },
      {
        type: 'income',
        category: 'Investment',
        amount: 500.00,
        date: '2024-01-20',
        userId: users[2].id,
      },
    ]);
    
    console.log(`✅ Created ${transactions.length} transactions`);
    
    console.log('\n📊 Seeding Summary:');
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Transactions: ${transactions.length}`);
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Sample credentials:');
    console.log('   Email: john@example.com | Password: password123');
    console.log('   Email: jane@example.com | Password: password456');
    console.log('   Email: bob@example.com  | Password: password789');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();

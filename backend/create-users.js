const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createUsers() {
    console.log('🔐 Creating users with correct password hashes...\n');

    // Generate hashes
    const adminHash = await bcrypt.hash('admin123', 10);
    const userHash = await bcrypt.hash('user123', 10);

    console.log('Admin password hash:', adminHash);
    console.log('User password hash:', userHash);
    console.log();

    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        user: process.env.MYSQL_UID,
        password: process.env.MYSQL_PWD,
        database: process.env.MYSQL_DATABASE,
        port: process.env.MYSQL_PORT
    });

    try {
        // Delete existing users
        await connection.query('DELETE FROM test_users');
        console.log('✅ Cleared existing users\n');

        // Insert admin
        await connection.query(
            'INSERT INTO test_users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            ['USR_ADMIN_001', 'admin@company.com', adminHash, 'System Administrator', '+91-9876543210', 'admin']
        );
        console.log('✅ Created admin user: admin@company.com / admin123');

        // Insert test user
        await connection.query(
            'INSERT INTO test_users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            ['USR_TEST_001', 'testuser@email.com', userHash, 'Test User', '+91-9876543211', 'user']
        );
        console.log('✅ Created test user: testuser@email.com / user123');

        // Verify
        const [users] = await connection.query('SELECT id, email, role FROM test_users');
        console.log('\n📊 Users in test_users table:');
        users.forEach(u => console.log(`  - ${u.email} (${u.role})`));

        console.log('\n✨ Done! You can now login with the test accounts.\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

createUsers();

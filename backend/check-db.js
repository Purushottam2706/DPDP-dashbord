const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        user: process.env.MYSQL_UID,
        password: process.env.MYSQL_PWD,
        database: process.env.MYSQL_DATABASE,
        port: process.env.MYSQL_PORT
    });

    try {
        console.log('🔍 Checking database tables...\n');

        // Check which tables exist
        const [tables] = await connection.query("SHOW TABLES");
        console.log('Existing tables:');
        tables.forEach(table => {
            console.log(`  - ${Object.values(table)[0]}`);
        });

        // Check users table structure
        console.log('\n📋 Users table structure:');
        try {
            const [columns] = await connection.query("DESCRIBE users");
            columns.forEach(col => {
                console.log(`  - ${col.Field} (${col.Type})`);
            });
        } catch (error) {
            console.log('users table does not exist');
        }

        // Check if any data exists
        console.log('\n📊 Data counts:');
        try {
            const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
            console.log(`  Users: ${userCount[0].count}`);
        } catch (e) {
            console.log('  Users: table does not exist');
        }

        try {
            const [consentCount] = await connection.query('SELECT COUNT(*) as count FROM test_consents');
            console.log(`  Consents: ${consentCount[0].count}`);
        } catch (e) {
            console.log('  Consents: 0 (table may not exist)');
        }

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkDatabase();

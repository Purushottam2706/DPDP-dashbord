const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
    console.log('🔄 Initializing DPDP Database...\n');

    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        user: process.env.MYSQL_UID,
        password: process.env.MYSQL_PWD,
        database: process.env.MYSQL_DATABASE,
        port: process.env.MYSQL_PORT,
        multipleStatements: true
    });

    try {
        console.log('✅ Connected to MySQL database\n');

        // Read and execute schema.sql
        console.log('📋 Creating tables from schema.sql...');
        const schemaSQL = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        await connection.query(schemaSQL);
        console.log('✅ Tables created successfully\n');

        // Read and execute seed.sql
        console.log('🌱 Inserting seed data from seed.sql...');
        const seedSQL = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
        await connection.query(seedSQL);
        console.log('✅ Seed data inserted successfully\n');

        // Verify data was inserted
        console.log('🔍 Verifying database setup...\n');

        const [users] = await connection.query('SELECT id, email, role FROM test_users');
        console.log(`   Users created: ${users.length}`);
        users.forEach(user => {
            console.log(`     - ${user.email} (${user.role})`);
        });

        const [templates] = await connection.query('SELECT COUNT(*) as count FROM test_consent_templates');
        console.log(`   Consent templates: ${templates[0].count}`);

        const [inventory] = await connection.query('SELECT COUNT(*) as count FROM test_data_inventory');
        console.log(`   Data inventory items: ${inventory[0].count}`);

        const [consents] = await connection.query('SELECT COUNT(*) as count FROM test_consents');
        console.log(`   Test consents: ${consents[0].count}\n`);

        console.log('✨ Database initialization complete!\n');
        console.log('You can now login with:');
        console.log('  Admin: admin@company.com / admin123');
        console.log('  User: testuser@email.com / user123\n');

    } catch (error) {
        console.error('❌ Error initializing database:', error.message);
        console.error('\nDetails:', error);
    } finally {
        await connection.end();
    }
}

initializeDatabase();

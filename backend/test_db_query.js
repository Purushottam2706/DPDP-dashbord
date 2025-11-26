import db from './src/config/database.js';

async function testQuery() {
    try {
        console.log('Testing database connection and query...');
        const [templates] = await db.query('SELECT * FROM test_consent_templates WHERE active = TRUE');
        console.log('Query successful!');
        console.log('Templates:', JSON.stringify(templates, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Query failed:', error);
        process.exit(1);
    }
}

testQuery();

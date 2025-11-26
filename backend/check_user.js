import db from './src/config/database.js';

async function checkUser() {
    try {
        const [users] = await db.query('SELECT * FROM test_users WHERE email = ?', ['demo6@example.com']);
        console.log('User found:', users.length > 0 ? users[0] : 'No user found');

        if (users.length > 0) {
            const [consents] = await db.query('SELECT * FROM test_consents WHERE user_id = ?', [users[0].id]);
            console.log('Consents found:', consents.length);
            console.log('Consent details:', JSON.stringify(consents, null, 2));
        }
        process.exit(0);
    } catch (error) {
        console.error('Check failed:', error);
        process.exit(1);
    }
}

checkUser();

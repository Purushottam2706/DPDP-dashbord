import db from '../config/database.js';
import { hashPassword, comparePassword, generateToken } from '../middleware/auth.js';
import { createAuditLog, generateId } from '../utils/helpers.js';

// User Registration
export async function register(req, res) {
    try {
        console.log('Registering user:', req.body.email);
        const { email, password, full_name, phone, consents } = req.body;

        // Check if user exists
        const [existing] = await db.query('SELECT id FROM test_users WHERE email = ?', [email]);
        if (existing.length > 0) {
            console.log('User already exists:', email);
            return res.status(400).json({ error: 'User already exists with this email' });
        }

        // Hash password
        const password_hash = await hashPassword(password);

        // Generate user ID
        const userId = generateId('USR');

        // Insert user
        await db.query(
            'INSERT INTO test_users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, email, password_hash, full_name, phone || null, 'user']
        );

        // Insert consents if provided
        if (consents && consents.length > 0) {
            for (const consent of consents) {
                const consentId = generateId('CNS');
                await db.query(
                    'INSERT INTO test_consents (id, user_id, user_name, email, purpose, data_categories, status, granted_date, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [
                        consentId,
                        userId,
                        full_name,
                        email,
                        consent.purpose,
                        JSON.stringify(consent.data_categories),
                        'active',
                        new Date(),
                        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
                    ]
                );

                // Create audit log
                await createAuditLog(email, 'CONSENT_GRANTED', `Consent ${consentId}`, `User registered with consent for ${consent.purpose}`, 'registration');
            }
        }

        // Generate token
        const token = generateToken({ id: userId, email, role: 'user' });

        console.log('Registration successful for:', email);
        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { id: userId, email, full_name, role: 'user' }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed: ' + error.message });
    }
}

// User Login
export async function login(req, res) {
    try {
        const { email, password } = req.body;

        // Find user
        const [users] = await db.query('SELECT * FROM test_users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = users[0];

        // Check password
        const validPassword = await comparePassword(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate token
        const token = generateToken(user);

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
}

// Get User Profile
export async function getProfile(req, res) {
    try {
        const [users] = await db.query(
            'SELECT id, email, full_name, phone, role, created_at FROM test_users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(users[0]);
    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
}

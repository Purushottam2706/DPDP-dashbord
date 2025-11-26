const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');
const { hashPassword, comparePassword, generateToken, authenticateToken, requireAdmin } = require('./auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ============= AUTHENTICATION APIs =============

// User Registration
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, full_name, phone, consents } = req.body;

        // Check if user exists
        const [existing] = await db.query('SELECT id FROM test_users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'User already exists with this email' });
        }

        // Hash password
        const password_hash = await hashPassword(password);

        // Generate user ID
        const userId = `USR${Date.now()}`;

        // Insert user
        await db.query(
            'INSERT INTO test_users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, email, password_hash, full_name, phone || null, 'user']
        );

        // Insert consents if provided
        if (consents && consents.length > 0) {
            for (const consent of consents) {
                const consentId = `CNS${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
                        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
                    ]
                );

                // Create audit log
                const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                await db.query(
                    'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [auditId, new Date(), email, 'CONSENT_GRANTED', `Consent ${consentId}`, `User registered with consent for ${consent.purpose}`, 'registration', 'success']
                );
            }
        }

        // Generate token
        const token = generateToken({ id: userId, email, role: 'user' });

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { id: userId, email, full_name, role: 'user' }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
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
});

// Get User Profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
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
});

// ============= USER CONSENT MANAGEMENT APIs =============

// Get User's Consents
app.get('/api/user/consents', authenticateToken, async (req, res) => {
    try {
        const [consents] = await db.query(
            'SELECT * FROM test_consents WHERE user_id = ? ORDER BY granted_date DESC',
            [req.user.id]
        );

        // Parse JSON data_categories
        const parsedConsents = consents.map(c => ({
            ...c,
            data_categories: JSON.parse(c.data_categories)
        }));

        res.json(parsedConsents);
    } catch (error) {
        console.error('Error fetching user consents:', error);
        res.status(500).json({ error: 'Failed to fetch consents' });
    }
});

// Add User Consent
app.post('/api/user/consents', authenticateToken, async (req, res) => {
    try {
        const { purpose, data_categories } = req.body;

        const consentId = `CNS${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        await db.query(
            'INSERT INTO test_consents (id, user_id, user_name, email, purpose, data_categories, status, granted_date, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                consentId,
                req.user.id,
                req.user.full_name || 'User',
                req.user.email,
                purpose,
                JSON.stringify(data_categories),
                'active',
                new Date(),
                new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            ]
        );

        // Create audit log
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), req.user.email, 'CONSENT_GRANTED', `Consent ${consentId}`, `User granted consent for ${purpose}`, 'user-portal', 'success']
        );

        res.status(201).json({ message: 'Consent added successfully', id: consentId });
    } catch (error) {
        console.error('Error adding consent:', error);
        res.status(500).json({ error: 'Failed to add consent' });
    }
});

// Withdraw User Consent
app.put('/api/user/consents/:id/withdraw', authenticateToken, async (req, res) => {
    try {
        // Verify consent belongs to user
        const [consents] = await db.query(
            'SELECT * FROM test_consents WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (consents.length === 0) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        // Update consent
        await db.query(
            'UPDATE test_consents SET status = ?, withdrawn_date = ? WHERE id = ?',
            ['withdrawn', new Date(), req.params.id]
        );

        // Create audit log
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), req.user.email, 'CONSENT_WITHDRAWN', `Consent ${req.params.id}`, `User withdrew consent for ${consents[0].purpose}`, 'user-portal', 'success']
        );

        res.json({ message: 'Consent withdrawn successfully' });
    } catch (error) {
        console.error('Error withdrawing consent:', error);
        res.status(500).json({ error: 'Failed to withdraw consent' });
    }
});

// Get Consent Templates
app.get('/api/consent-templates', async (req, res) => {
    try {
        const [templates] = await db.query('SELECT * FROM test_consent_templates WHERE active = TRUE');

        const parsedTemplates = templates.map(t => ({
            ...t,
            data_categories: JSON.parse(t.data_categories)
        }));

        res.json(parsedTemplates);
    } catch (error) {
        console.error('Error fetching templates:', error);
        res.status(500).json({ error: 'Failed to fetch consent templates' });
    }
});

// ============= ADMIN CONSENT MANAGEMENT APIs =============

// Get all consents (Admin)
app.get('/api/consents', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [consents] = await db.query('SELECT * FROM test_consents ORDER BY granted_date DESC');

        const parsedConsents = consents.map(c => ({
            ...c,
            data_categories: JSON.parse(c.data_categories)
        }));

        res.json(parsedConsents);
    } catch (error) {
        console.error('Error fetching consents:', error);
        res.status(500).json({ error: 'Failed to fetch consents' });
    }
});

// Withdraw consent (Admin)
app.put('/api/consents/:id/withdraw', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [consents] = await db.query('SELECT * FROM test_consents WHERE id = ?', [req.params.id]);

        if (consents.length === 0) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        await db.query(
            'UPDATE test_consents SET status = ?, withdrawn_date = ? WHERE id = ?',
            ['withdrawn', new Date(), req.params.id]
        );

        // Create audit log
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), req.user.email, 'CONSENT_WITHDRAWN', `Consent ${req.params.id}`, `Admin withdrew consent for ${consents[0].purpose}`, 'admin-portal', 'success']
        );

        const [updated] = await db.query('SELECT * FROM test_consents WHERE id = ?', [req.params.id]);
        res.json({
            ...updated[0],
            data_categories: JSON.parse(updated[0].data_categories)
        });
    } catch (error) {
        console.error('Error withdrawing consent:', error);
        res.status(500).json({ error: 'Failed to withdraw consent' });
    }
});

// ============= DATA SUBJECT REQUESTS APIs =============

// Get all data subject requests
app.get('/api/data-subject-requests', authenticateToken, async (req, res) => {
    try {
        let query = 'SELECT * FROM test_data_subject_requests';
        let params = [];

        // User can only see their own requests
        if (req.user.role !== 'admin') {
            query += ' WHERE user_id = ?';
            params.push(req.user.id);
        }

        query += ' ORDER BY submitted_date DESC';

        const [requests] = await db.query(query, params);
        res.json(requests);
    } catch (error) {
        console.error('Error fetching requests:', error);
        res.status(500).json({ error: 'Failed to fetch requests' });
    }
});

// Create new data subject request
app.post('/api/data-subject-requests', authenticateToken, async (req, res) => {
    try {
        const { requestType, description } = req.body;

        const requestId = `DSR${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        await db.query(
            'INSERT INTO test_data_subject_requests (id, request_type, user_id, user_name, email, description, status, priority, submitted_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [requestId, requestType, req.user.id, req.user.full_name || 'User', req.user.email, description, 'pending', 'medium', new Date()]
        );

        // Create audit log
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), req.user.email, 'DATA_SUBJECT_REQUEST_CREATED', `Request ${requestId}`, `${requestType} request created`, 'portal', 'success']
        );

        const [newRequest] = await db.query('SELECT * FROM test_data_subject_requests WHERE id = ?', [requestId]);
        res.status(201).json(newRequest[0]);
    } catch (error) {
        console.error('Error creating request:', error);
        res.status(500).json({ error: 'Failed to create request' });
    }
});

// Update request status (Admin only)
app.put('/api/data-subject-requests/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        const updates = { status };
        if (status === 'completed') {
            updates.completed_date = new Date();
        }

        const setClauses = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(updates), req.params.id];

        await db.query(
            `UPDATE test_data_subject_requests SET ${setClauses} WHERE id = ?`,
            values
        );

        // Create audit log
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), req.user.email, 'DATA_SUBJECT_REQUEST_UPDATED', `Request ${req.params.id}`, `Request status updated to ${status}`, 'admin-portal', 'success']
        );

        const [updated] = await db.query('SELECT * FROM test_data_subject_requests WHERE id = ?', [req.params.id]);
        res.json(updated[0]);
    } catch (error) {
        console.error('Error updating request:', error);
        res.status(500).json({ error: 'Failed to update request' });
    }
});

// ============= DATA INVENTORY APIs (Admin only) =============

app.get('/api/data-inventory', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [inventory] = await db.query('SELECT * FROM test_data_inventory');

        const parsedInventory = inventory.map(i => ({
            ...i,
            data_elements: JSON.parse(i.data_elements)
        }));

        res.json(parsedInventory);
    } catch (error) {
        console.error('Error fetching inventory:', error);
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
});

// ============= BREACH MANAGEMENT APIs (Admin only) =============

app.get('/api/breaches', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [breaches] = await db.query('SELECT * FROM test_breach_incidents ORDER BY discovery_date DESC');

        const parsedBreaches = breaches.map(b => ({
            ...b,
            data_types: JSON.parse(b.data_types)
        }));

        res.json(parsedBreaches);
    } catch (error) {
        console.error('Error fetching breaches:', error);
        res.status(500).json({ error: 'Failed to fetch breaches' });
    }
});

app.put('/api/breaches/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        const updates = { status };
        if (status === 'resolved') {
            updates.resolution_date = new Date();
        }

        const setClauses = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(updates), req.params.id];

        await db.query(
            `UPDATE test_breach_incidents SET ${setClauses} WHERE id = ?`,
            values
        );

        // Create audit log
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), req.user.email, 'BREACH_INCIDENT_UPDATED', `Breach ${req.params.id}`, `Breach status updated to ${status}`, 'admin-portal', 'success']
        );

        const [updated] = await db.query('SELECT * FROM test_breach_incidents WHERE id = ?', [req.params.id]);
        res.json({
            ...updated[0],
            data_types: JSON.parse(updated[0].data_types)
        });
    } catch (error) {
        console.error('Error updating breach:', error);
        res.status(500).json({ error: 'Failed to update breach' });
    }
});

// ============= AUDIT LOGS APIs =============

app.get('/api/audit-logs', authenticateToken, async (req, res) => {
    try {
        let query = 'SELECT * FROM test_audit_logs';
        let params = [];

        // User can only see their own logs
        if (req.user.role !== 'admin') {
            query += ' WHERE user = ?';
            params.push(req.user.email);
        }

        query += ' ORDER BY timestamp DESC LIMIT 100';

        const [logs] = await db.query(query, params);
        res.json(logs);
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
});

// ============= COMPLIANCE DASHBOARD APIs (Admin only) =============

app.get('/api/compliance/dashboard', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [consents] = await db.query('SELECT status FROM test_consents');
        const [requests] = await db.query('SELECT status FROM test_data_subject_requests');
        const [breaches] = await db.query('SELECT status FROM test_breach_incidents');
        const [inventory] = await db.query('SELECT sensitivity FROM test_data_inventory');
        const [recentLogs] = await db.query('SELECT * FROM test_audit_logs ORDER BY timestamp DESC LIMIT 5');

        const activeConsents = consents.filter(c => c.status === 'active').length;
        const withdrawnConsents = consents.filter(c => c.status === 'withdrawn').length;

        const pendingRequests = requests.filter(r => r.status === 'pending').length;
        const inProgressRequests = requests.filter(r => r.status === 'in-progress').length;
        const completedRequests = requests.filter(r => r.status === 'completed').length;

        const activeBreaches = breaches.filter(b => b.status === 'under-investigation').length;
        const resolvedBreaches = breaches.filter(b => b.status === 'resolved').length;

        const criticalData = inventory.filter(d => d.sensitivity === 'critical').length;
        const highSensitivityData = inventory.filter(d => d.sensitivity === 'high').length;

        // Calculate compliance score
        let complianceScore = 85;
        complianceScore -= activeBreaches * 5;
        if (withdrawnConsents / consents.length < 0.2) complianceScore += 5;
        if (completedRequests / requests.length > 0.5) complianceScore += 5;
        complianceScore = Math.max(0, Math.min(100, complianceScore));

        res.json({
            complianceScore,
            consents: {
                total: consents.length,
                active: activeConsents,
                withdrawn: withdrawnConsents
            },
            requests: {
                total: requests.length,
                pending: pendingRequests,
                inProgress: inProgressRequests,
                completed: completedRequests
            },
            breaches: {
                total: breaches.length,
                active: activeBreaches,
                resolved: resolvedBreaches
            },
            dataInventory: {
                total: inventory.length,
                critical: criticalData,
                high: highSensitivityData
            },
            recentActivity: recentLogs
        });
    } catch (error) {
        console.error('Error fetching dashboard:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 DPDP Compliance API Server running on http://localhost:${PORT}`);
    console.log('\n📡 Available endpoints:');
    console.log('   AUTH:');
    console.log('     POST   /api/auth/register');
    console.log('     POST   /api/auth/login');
    console.log('     GET    /api/auth/profile');
    console.log('   USER:');
    console.log('     GET    /api/user/consents');
    console.log('     POST   /api/user/consents');
    console.log('     PUT    /api/user/consents/:id/withdraw');
    console.log('   ADMIN:');
    console.log('     GET    /api/consents');
    console.log('     GET    /api/data-subject-requests');
    console.log('     GET    /api/data-inventory');
    console.log('     GET    /api/breaches');
    console.log('     GET    /api/audit-logs');
    console.log('     GET    /api/compliance/dashboard\n');
});

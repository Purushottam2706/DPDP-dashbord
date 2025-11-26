import db from '../config/database.js';
import { createAuditLog, generateId } from '../utils/helpers.js';

// Get Dashboard Metrics (Admin)
export async function getDashboard(req, res) {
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
        if (consents.length > 0 && withdrawnConsents / consents.length < 0.2) complianceScore += 5;
        if (requests.length > 0 && completedRequests / requests.length > 0.5) complianceScore += 5;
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
}

// Get Data Inventory (Admin)
export async function getInventory(req, res) {
    try {
        const [inventory] = await db.query('SELECT * FROM test_data_inventory');
        res.json(inventory);
    } catch (error) {
        console.error('Error fetching inventory:', error);
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
}

// Get Audit Logs
export async function getAuditLogs(req, res) {
    try {
        let query = 'SELECT * FROM test_audit_logs';
        let params = [];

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
}

// Data Subject Requests
export async function getRequests(req, res) {
    try {
        let query = 'SELECT * FROM test_data_subject_requests';
        let params = [];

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
}

export async function createRequest(req, res) {
    try {
        const { requestType, description } = req.body;
        const requestId = generateId('DSR');

        await db.query(
            'INSERT INTO test_data_subject_requests (id, request_type, user_id, user_name, email, description, status, priority, submitted_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [requestId, requestType, req.user.id, req.user.full_name || 'User', req.user.email, description, 'pending', 'medium', new Date()]
        );

        await createAuditLog(req.user.email, 'DATA_SUBJECT_REQUEST_CREATED', `Request ${requestId}`, `${requestType} request created`, 'portal');

        const [newRequest] = await db.query('SELECT * FROM test_data_subject_requests WHERE id = ?', [requestId]);
        res.status(201).json(newRequest[0]);
    } catch (error) {
        console.error('Error creating request:', error);
        res.status(500).json({ error: 'Failed to create request' });
    }
}

export async function updateRequest(req, res) {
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

        await createAuditLog(req.user.email, 'DATA_SUBJECT_REQUEST_UPDATED', `Request ${req.params.id}`, `Request status updated to ${status}`, 'admin-portal');

        const [updated] = await db.query('SELECT * FROM test_data_subject_requests WHERE id = ?', [req.params.id]);
        res.json(updated[0]);
    } catch (error) {
        console.error('Error updating request:', error);
        res.status(500).json({ error: 'Failed to update request' });
    }
}

// Breach Management
export async function getBreaches(req, res) {
    try {
        const [breaches] = await db.query('SELECT * FROM test_breach_incidents ORDER BY discovery_date DESC');
        res.json(breaches);
    } catch (error) {
        console.error('Error fetching breaches:', error);
        res.status(500).json({ error: 'Failed to fetch breaches' });
    }
}

export async function updateBreach(req, res) {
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

        await createAuditLog(req.user.email, 'BREACH_INCIDENT_UPDATED', `Breach ${req.params.id}`, `Breach status updated to ${status}`, 'admin-portal');

        const [updated] = await db.query('SELECT * FROM test_breach_incidents WHERE id = ?', [req.params.id]);
        res.json(updated[0]);
    } catch (error) {
        console.error('Error updating breach:', error);
        res.status(500).json({ error: 'Failed to update breach' });
    }
}

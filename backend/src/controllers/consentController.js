import db from '../config/database.js';
import { createAuditLog, generateId } from '../utils/helpers.js';

// Get User's Consents
export async function getUserConsents(req, res) {
    try {
        const [consents] = await db.query(
            'SELECT * FROM test_consents WHERE user_id = ? ORDER BY granted_date DESC',
            [req.user.id]
        );

        // mysql2 auto-parses JSON columns, so we don't need to parse them again
        res.json(consents);
    } catch (error) {
        console.error('Error fetching user consents:', error);
        res.status(500).json({ error: 'Failed to fetch consents' });
    }
}

// Add User Consent
export async function addConsent(req, res) {
    try {
        const { purpose, data_categories } = req.body;
        const consentId = generateId('CNS');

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

        await createAuditLog(req.user.email, 'CONSENT_GRANTED', `Consent ${consentId}`, `User granted consent for ${purpose}`, 'user-portal');

        res.status(201).json({ message: 'Consent added successfully', id: consentId });
    } catch (error) {
        console.error('Error adding consent:', error);
        res.status(500).json({ error: 'Failed to add consent' });
    }
}

// Withdraw User Consent
export async function withdrawConsent(req, res) {
    try {
        const [consents] = await db.query(
            'SELECT * FROM test_consents WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (consents.length === 0) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        await db.query(
            'UPDATE test_consents SET status = ?, withdrawn_date = ? WHERE id = ?',
            ['withdrawn', new Date(), req.params.id]
        );

        await createAuditLog(req.user.email, 'CONSENT_WITHDRAWN', `Consent ${req.params.id}`, `User withdrew consent for ${consents[0].purpose}`, 'user-portal');

        res.json({ message: 'Consent withdrawn successfully' });
    } catch (error) {
        console.error('Error withdrawing consent:', error);
        res.status(500).json({ error: 'Failed to withdraw consent' });
    }
}

// Get All Consents (Admin)
export async function getAllConsents(req, res) {
    try {
        const [consents] = await db.query('SELECT * FROM test_consents ORDER BY granted_date DESC');
        res.json(consents);
    } catch (error) {
        console.error('Error fetching consents:', error);
        res.status(500).json({ error: 'Failed to fetch consents' });
    }
}

// Admin Withdraw Consent
export async function adminWithdrawConsent(req, res) {
    try {
        const [consents] = await db.query('SELECT * FROM test_consents WHERE id = ?', [req.params.id]);

        if (consents.length === 0) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        await db.query(
            'UPDATE test_consents SET status = ?, withdrawn_date = ? WHERE id = ?',
            ['withdrawn', new Date(), req.params.id]
        );

        await createAuditLog(req.user.email, 'CONSENT_WITHDRAWN', `Consent ${req.params.id}`, `Admin withdrew consent for ${consents[0].purpose}`, 'admin-portal');

        const [updated] = await db.query('SELECT * FROM test_consents WHERE id = ?', [req.params.id]);
        res.json(updated[0]);
    } catch (error) {
        console.error('Error withdrawing consent:', error);
        res.status(500).json({ error: 'Failed to withdraw consent' });
    }
}

// Get Consent Templates
export async function getTemplates(req, res) {
    try {
        console.log('Fetching consent templates...');
        const [templates] = await db.query('SELECT * FROM test_consent_templates WHERE active = TRUE');
        console.log('Fetched templates:', templates);
        res.json(templates);
    } catch (error) {
        console.error('Error fetching templates:', error);
        res.status(500).json({ error: 'Failed to fetch consent templates' });
    }
}

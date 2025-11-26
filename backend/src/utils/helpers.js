import db from '../config/database.js';

// Create audit log entry
export async function createAuditLog(user, action, resource, details, ipAddress = 'system') {
    try {
        const auditId = `AL${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await db.query(
            'INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [auditId, new Date(), user, action, resource, details, ipAddress, 'success']
        );
    } catch (error) {
        console.error('Error creating audit log:', error);
    }
}

// Generate unique ID
export function generateId(prefix) {
    return `${prefix}${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

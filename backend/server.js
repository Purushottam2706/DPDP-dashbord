const express = require('express');
const cors = require('cors');
const data = require('./data');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ============= CONSENT MANAGEMENT APIs =============

// Get all consents
app.get('/api/consents', (req, res) => {
    res.json(data.consents);
});

// Get consent by ID
app.get('/api/consents/:id', (req, res) => {
    const consent = data.consents.find(c => c.id === req.params.id);
    if (consent) {
        res.json(consent);
    } else {
        res.status(404).json({ error: 'Consent not found' });
    }
});

// Withdraw consent
app.put('/api/consents/:id/withdraw', (req, res) => {
    const consent = data.consents.find(c => c.id === req.params.id);
    if (consent) {
        consent.status = 'withdrawn';
        consent.withdrawnDate = new Date().toISOString();

        // Add audit log
        data.auditLogs.unshift({
            id: `AL${String(data.auditLogs.length + 1).padStart(3, '0')}`,
            timestamp: new Date().toISOString(),
            user: 'system',
            action: 'CONSENT_WITHDRAWN',
            resource: `Consent ${consent.id}`,
            details: `User ${consent.userName} withdrew consent for ${consent.purpose}`,
            ipAddress: 'internal',
            status: 'success'
        });

        res.json(consent);
    } else {
        res.status(404).json({ error: 'Consent not found' });
    }
});

// ============= DATA SUBJECT REQUESTS APIs =============

// Get all data subject requests
app.get('/api/data-subject-requests', (req, res) => {
    res.json(data.dataSubjectRequests);
});

// Create new data subject request
app.post('/api/data-subject-requests', (req, res) => {
    const newRequest = {
        id: `DSR${String(data.dataSubjectRequests.length + 1).padStart(3, '0')}`,
        ...req.body,
        status: 'pending',
        submittedDate: new Date().toISOString()
    };

    data.dataSubjectRequests.push(newRequest);

    // Add audit log
    data.auditLogs.unshift({
        id: `AL${String(data.auditLogs.length + 1).padStart(3, '0')}`,
        timestamp: new Date().toISOString(),
        user: req.body.email || 'system',
        action: 'DATA_SUBJECT_REQUEST_CREATED',
        resource: `Request ${newRequest.id}`,
        details: `${req.body.requestType} request created for user ${req.body.userName}`,
        ipAddress: 'internal',
        status: 'success'
    });

    res.status(201).json(newRequest);
});

// Update request status
app.put('/api/data-subject-requests/:id', (req, res) => {
    const request = data.dataSubjectRequests.find(r => r.id === req.params.id);
    if (request) {
        Object.assign(request, req.body);
        if (req.body.status === 'completed') {
            request.completedDate = new Date().toISOString();
        }

        // Add audit log
        data.auditLogs.unshift({
            id: `AL${String(data.auditLogs.length + 1).padStart(3, '0')}`,
            timestamp: new Date().toISOString(),
            user: 'system',
            action: 'DATA_SUBJECT_REQUEST_UPDATED',
            resource: `Request ${request.id}`,
            details: `Request status updated to ${request.status}`,
            ipAddress: 'internal',
            status: 'success'
        });

        res.json(request);
    } else {
        res.status(404).json({ error: 'Request not found' });
    }
});

// ============= DATA INVENTORY APIs =============

// Get all data inventory items
app.get('/api/data-inventory', (req, res) => {
    res.json(data.dataInventory);
});

// Add new inventory item
app.post('/api/data-inventory', (req, res) => {
    const newItem = {
        id: `DI${String(data.dataInventory.length + 1).padStart(3, '0')}`,
        ...req.body
    };

    data.dataInventory.push(newItem);

    // Add audit log
    data.auditLogs.unshift({
        id: `AL${String(data.auditLogs.length + 1).padStart(3, '0')}`,
        timestamp: new Date().toISOString(),
        user: 'admin@company.com',
        action: 'DATA_INVENTORY_ADDED',
        resource: `Inventory ${newItem.id}`,
        details: `New data inventory item added: ${newItem.dataCategory}`,
        ipAddress: 'internal',
        status: 'success'
    });

    res.status(201).json(newItem);
});

// ============= BREACH MANAGEMENT APIs =============

// Get all breach incidents
app.get('/api/breaches', (req, res) => {
    res.json(data.breaches);
});

// Create new breach incident
app.post('/api/breaches', (req, res) => {
    const newBreach = {
        id: `BR${String(data.breaches.length + 1).padStart(3, '0')}`,
        ...req.body,
        discoveryDate: new Date().toISOString(),
        reportedDate: new Date().toISOString(),
        status: 'under-investigation',
        resolutionDate: null
    };

    data.breaches.push(newBreach);

    // Add audit log
    data.auditLogs.unshift({
        id: `AL${String(data.auditLogs.length + 1).padStart(3, '0')}`,
        timestamp: new Date().toISOString(),
        user: 'system',
        action: 'BREACH_INCIDENT_LOGGED',
        resource: `Breach ${newBreach.id}`,
        details: `New data breach incident: ${newBreach.title}`,
        ipAddress: 'internal',
        status: 'success'
    });

    res.status(201).json(newBreach);
});

// Update breach status
app.put('/api/breaches/:id', (req, res) => {
    const breach = data.breaches.find(b => b.id === req.params.id);
    if (breach) {
        Object.assign(breach, req.body);
        if (req.body.status === 'resolved' && !breach.resolutionDate) {
            breach.resolutionDate = new Date().toISOString();
        }

        // Add audit log
        data.auditLogs.unshift({
            id: `AL${String(data.auditLogs.length + 1).padStart(3, '0')}`,
            timestamp: new Date().toISOString(),
            user: 'admin@company.com',
            action: 'BREACH_INCIDENT_UPDATED',
            resource: `Breach ${breach.id}`,
            details: `Breach status updated to ${breach.status}`,
            ipAddress: 'internal',
            status: 'success'
        });

        res.json(breach);
    } else {
        res.status(404).json({ error: 'Breach not found' });
    }
});

// ============= AUDIT LOGS APIs =============

// Get all audit logs
app.get('/api/audit-logs', (req, res) => {
    res.json(data.auditLogs);
});

// ============= COMPLIANCE REPORTS APIs =============

// Get compliance dashboard metrics
app.get('/api/compliance/dashboard', (req, res) => {
    const activeConsents = data.consents.filter(c => c.status === 'active').length;
    const withdrawnConsents = data.consents.filter(c => c.status === 'withdrawn').length;
    const totalConsents = data.consents.length;

    const pendingRequests = data.dataSubjectRequests.filter(r => r.status === 'pending').length;
    const inProgressRequests = data.dataSubjectRequests.filter(r => r.status === 'in-progress').length;
    const completedRequests = data.dataSubjectRequests.filter(r => r.status === 'completed').length;

    const activeBreaches = data.breaches.filter(b => b.status === 'under-investigation').length;
    const resolvedBreaches = data.breaches.filter(b => b.status === 'resolved').length;

    const criticalData = data.dataInventory.filter(d => d.sensitivity === 'critical').length;
    const highSensitivityData = data.dataInventory.filter(d => d.sensitivity === 'high').length;

    // Calculate compliance score (simplified)
    let complianceScore = 85; // Base score

    // Deduct for unresolved breaches
    complianceScore -= activeBreaches * 5;

    // Deduct for pending requests older than 30 days
    const oldPendingRequests = data.dataSubjectRequests.filter(r => {
        if (r.status !== 'pending') return false;
        const daysSinceSubmission = (new Date() - new Date(r.submittedDate)) / (1000 * 60 * 60 * 24);
        return daysSinceSubmission > 30;
    }).length;
    complianceScore -= oldPendingRequests * 3;

    // Add for good practices
    if (withdrawnConsents / totalConsents < 0.2) complianceScore += 5; // Low withdrawal rate
    if (completedRequests / data.dataSubjectRequests.length > 0.5) complianceScore += 5; // High completion rate

    complianceScore = Math.max(0, Math.min(100, complianceScore));

    res.json({
        complianceScore,
        consents: {
            total: totalConsents,
            active: activeConsents,
            withdrawn: withdrawnConsents
        },
        requests: {
            total: data.dataSubjectRequests.length,
            pending: pendingRequests,
            inProgress: inProgressRequests,
            completed: completedRequests
        },
        breaches: {
            total: data.breaches.length,
            active: activeBreaches,
            resolved: resolvedBreaches
        },
        dataInventory: {
            total: data.dataInventory.length,
            critical: criticalData,
            high: highSensitivityData
        },
        recentActivity: data.auditLogs.slice(0, 5)
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`DPDP Compliance API Server running on http://localhost:${PORT}`);
    console.log('\nAvailable endpoints:');
    console.log('  GET    /api/consents');
    console.log('  PUT    /api/consents/:id/withdraw');
    console.log('  GET    /api/data-subject-requests');
    console.log('  POST   /api/data-subject-requests');
    console.log('  GET    /api/data-inventory');
    console.log('  GET    /api/breaches');
    console.log('  POST   /api/breaches');
    console.log('  GET    /api/audit-logs');
    console.log('  GET    /api/compliance/dashboard');
});

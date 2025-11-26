import express from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import {
    getDashboard,
    getInventory,
    getAuditLogs,
    getRequests,
    createRequest,
    updateRequest,
    getBreaches,
    updateBreach
} from '../controllers/complianceController.js';

const router = express.Router();

// Dashboard (Admin only)
router.get('/dashboard', authenticateToken, requireAdmin, getDashboard);

// Data Inventory (Admin only)
router.get('/inventory', authenticateToken, requireAdmin, getInventory);

// Audit Logs (All authenticated users, filtered by backend)
router.get('/audit-logs', authenticateToken, getAuditLogs);

// Data Subject Requests
router.get('/requests', authenticateToken, getRequests);
router.post('/requests', authenticateToken, createRequest);
router.put('/requests/:id', authenticateToken, requireAdmin, updateRequest);

// Breach Management (Admin only)
router.get('/breaches', authenticateToken, requireAdmin, getBreaches);
router.put('/breaches/:id', authenticateToken, requireAdmin, updateBreach);

export default router;

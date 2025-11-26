import express from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import {
    getUserConsents,
    addConsent,
    withdrawConsent,
    getAllConsents,
    adminWithdrawConsent,
    getTemplates
} from '../controllers/consentController.js';

const router = express.Router();

// Public routes
router.get('/templates', getTemplates);

// User routes (protected)
router.get('/user', authenticateToken, getUserConsents);
router.post('/user', authenticateToken, addConsent);
router.put('/user/:id/withdraw', authenticateToken, withdrawConsent);

// Admin routes (protected + admin role)
router.get('/admin/all', authenticateToken, requireAdmin, getAllConsents);
router.put('/admin/:id/withdraw', authenticateToken, requireAdmin, adminWithdrawConsent);

export default router;

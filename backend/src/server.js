import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import consentRoutes from './routes/consents.js';
import complianceRoutes from './routes/compliance.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/consents', consentRoutes);
app.use('/api/compliance', complianceRoutes);

// Backward compatibility routes (old API structure)
app.use('/api/consent-templates', consentRoutes);
app.use('/api/user/consents', consentRoutes);
app.use('/api/data-subject-requests', complianceRoutes);
app.use('/api/data-inventory', complianceRoutes);
app.use('/api/breaches', complianceRoutes);
app.use('/api/audit-logs', complianceRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'DPDP API Server is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 DPDP Compliance API Server running on http://localhost:${PORT}`);
    console.log('\n📡 API Endpoints:');
    console.log('   AUTH:');
    console.log('     POST   /api/auth/register');
    console.log('     POST   /api/auth/login');
    console.log('     GET    /api/auth/profile');
    console.log('\n   USER CONSENTS:');
    console.log('     GET    /api/consents/user');
    console.log('     POST   /api/consents/user');
    console.log('     PUT    /api/consents/user/:id/withdraw');
    console.log('     GET    /api/consents/templates');
    console.log('\n   ADMIN CONSENTS:');
    console.log('     GET    /api/consents/admin/all');
    console.log('     PUT    /api/consents/admin/:id/withdraw');
    console.log('\n   COMPLIANCE:');
    console.log('     GET    /api/compliance/dashboard');
    console.log('     GET    /api/compliance/inventory');
    console.log('     GET    /api/compliance/audit-logs');
    console.log('     GET    /api/compliance/requests');
    console.log('     POST   /api/compliance/requests');
    console.log('     PUT    /api/compliance/requests/:id');
    console.log('     GET    /api/compliance/breaches');
    console.log('     PUT    /api/compliance/breaches/:id\n');
});

export default app;

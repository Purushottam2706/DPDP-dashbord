import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// User Pages
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';

// Admin Pages
import Dashboard from './pages/Dashboard';
import Consents from './pages/Consents';
import DataSubjectRequests from './pages/DataSubjectRequests';
import DataInventory from './pages/DataInventory';
import BreachManagement from './pages/BreachManagement';
import AuditLogs from './pages/AuditLogs';

// Protected Route Component
function ProtectedRoute({ children, requireAdmin = false }) {
    const { isAuthenticated, isAdmin, loading } = useAuth();

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>;
    }

    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    if (requireAdmin && !isAdmin()) {
        return <Navigate to="/user-dashboard" replace />;
    }

    return children;
}

// Admin Layout Component
function AdminLayout() {
    const location = useLocation();
    const { user, logout } = useAuth();

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: '📊' },
        { path: '/admin/consents', label: 'Consent Management', icon: '✅' },
        { path: '/admin/requests', label: 'Data Subject Requests', icon: '📝' },
        { path: '/admin/inventory', label: 'Data Inventory', icon: '🗃️' },
        { path: '/admin/breaches', label: 'Breach Management', icon: '🚨' },
        { path: '/admin/audit-logs', label: 'Audit Logs', icon: '📜' }
    ];

    const getPageTitle = () => {
        const currentNav = navItems.find(item => item.path === location.pathname);
        return currentNav ? currentNav.label : 'Dashboard';
    };

    return (
        <div className="app-container">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="logo-container">
                        <div className="logo-icon">🔒</div>
                        <div className="logo-text">
                            <h2>DPDP Portal</h2>
                            <p>Admin</p>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div style={{ padding: '0 1.5rem', marginTop: 'auto' }}>
                    <div style={{
                        background: 'rgba(255,255,255,0.05)',
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        fontSize: '0.75rem',
                        color: 'var(--color-neutral-300)'
                    }}>
                        <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: 'white' }}>
                            👤 {user?.full_name}
                        </div>
                        <div>{user?.email}</div>
                        <button
                            onClick={logout}
                            style={{
                                marginTop: '0.5rem',
                                width: '100%',
                                padding: '0.5rem',
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '0.375rem',
                                color: 'white',
                                fontSize: '0.75rem',
                                cursor: 'pointer'
                            }}
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                {/* Header */}
                <header className="header">
                    <div className="header-title">
                        <h1>{getPageTitle()}</h1>
                    </div>
                    <div className="header-actions">
                        <span className="badge badge-success">Admin</span>
                    </div>
                </header>

                {/* Content */}
                <main className="content">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/consents" element={<Consents />} />
                        <Route path="/requests" element={<DataSubjectRequests />} />
                        <Route path="/inventory" element={<DataInventory />} />
                        <Route path="/breaches" element={<BreachManagement />} />
                        <Route path="/audit-logs" element={<AuditLogs />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* User Route */}
                    <Route
                        path="/user-dashboard"
                        element={
                            <ProtectedRoute>
                                <UserDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin/*"
                        element={
                            <ProtectedRoute requireAdmin={true}>
                                <AdminLayout />
                            </ProtectedRoute>
                        }
                    />

                    {/* Default Redirect */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;

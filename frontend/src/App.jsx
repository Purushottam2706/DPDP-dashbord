import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Consents from './pages/Consents';
import DataSubjectRequests from './pages/DataSubjectRequests';
import DataInventory from './pages/DataInventory';
import BreachManagement from './pages/BreachManagement';
import AuditLogs from './pages/AuditLogs';

function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

function AppContent() {
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navItems = [
        { path: '/', label: 'Dashboard', icon: '📊' },
        { path: '/consents', label: 'Consent Management', icon: '✅' },
        { path: '/requests', label: 'Data Subject Requests', icon: '📝' },
        { path: '/inventory', label: 'Data Inventory', icon: '🗃️' },
        { path: '/breaches', label: 'Breach Management', icon: '🚨' },
        { path: '/audit-logs', label: 'Audit Logs', icon: '📜' }
    ];

    const getPageTitle = () => {
        const currentNav = navItems.find(item => item.path === location.pathname);
        return currentNav ? currentNav.label : 'Dashboard';
    };

    return (
        <div className="app-container">
            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <div className="logo-container">
                        <div className="logo-icon">🔒</div>
                        <div className="logo-text">
                            <h2>DPDP Portal</h2>
                            <p>Compliance Hub</p>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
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
                            📅 Compliance Status
                        </div>
                        <div>Last Updated: Nov 25, 2024</div>
                        <div style={{ marginTop: '0.5rem' }}>
                            <span style={{ color: '#4ade80', fontWeight: '600' }}>●</span> All Systems Operational
                        </div>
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
                        <button className="btn btn-secondary">
                            👤 Admin User
                        </button>
                        <button className="btn btn-primary">
                            📥 Export Report
                        </button>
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

export default App;

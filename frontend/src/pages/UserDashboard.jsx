import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function UserDashboard() {
    const navigate = useNavigate();
    const { user, token, logout } = useAuth();
    const [consents, setConsents] = useState([]);
    const [consentTemplates, setConsentTemplates] = useState([]);
    const [showAddConsent, setShowAddConsent] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchConsents();
        fetchTemplates();
    }, []);

    const fetchConsents = async () => {
        try {
            const response = await fetch(`${API_URL}/consents/user`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setConsents(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching consents:', error);
            setLoading(false);
        }
    };

    const fetchTemplates = async () => {
        try {
            const response = await fetch(`${API_URL}/consents/templates`);
            const data = await response.json();
            setConsentTemplates(data);
        } catch (error) {
            console.error('Error fetching templates:', error);
        }
    };

    const handleWithdraw = async (consentId) => {
        if (!confirm('Are you sure you want to withdraw this consent?')) return;

        try {
            await fetch(`${API_URL}/consents/user/${consentId}/withdraw`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchConsents(); // Refresh
        } catch (error) {
            console.error('Error withdrawing consent:', error);
            alert('Failed to withdraw consent');
        }
    };

    const handleAddConsent = async () => {
        if (!selectedTemplate) return;

        const template = consentTemplates.find(t => t.id === selectedTemplate);
        if (!template) return;

        try {
            await fetch(`${API_URL}/consents/user`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    purpose: template.purpose,
                    data_categories: template.data_categories
                })
            });
            setShowAddConsent(false);
            setSelectedTemplate('');
            fetchConsents(); // Refresh
        } catch (error) {
            console.error('Error adding consent:', error);
            alert('Failed to add consent');
        }
    };

    const activeConsents = consents.filter(c => c.status === 'active');
    const withdrawnConsents = consents.filter(c => c.status === 'withdrawn');

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-neutral-50)' }}>
            {/* Header */}
            <header style={{
                background: 'linear-gradient(135deg, hsl(240, 45%, 35%), hsl(280, 85%, 55%))',
                color: 'white',
                padding: 'var(--spacing-xl) var(--spacing-2xl)',
                boxShadow: 'var(--shadow-lg)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ color: 'white', marginBottom: 'var(--spacing-xs)' }}>
                            Welcome{user?.full_name ? `, ${user.full_name}` : ''}!
                        </h1>
                        <p style={{ opacity: 0.9, fontSize: 'var(--font-size-sm)' }}>
                            Manage your data privacy and consents
                        </p>
                    </div>
                    <button
                        className="btn btn-secondary"
                        onClick={logout}
                        style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
                    >
                        🚪 Logout
                    </button>
                </div>
            </header>

            {/* Content */}
            <div style={{ padding: 'var(--spacing-2xl)', maxWidth: '1200px', margin: '0 auto' }}>
                {/* Stats */}
                <div className="stats-grid mb-xl">
                    <div className="stat-card">
                        <div className="stat-header">
                            <div>
                                <div className="stat-value">{consents.length}</div>
                                <div className="stat-label">Total Consents</div>
                            </div>
                            <div className="stat-icon primary">📝</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-header">
                            <div>
                                <div className="stat-value">{activeConsents.length}</div>
                                <div className="stat-label">Active</div>
                            </div>
                            <div className="stat-icon success">✅</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-header">
                            <div>
                                <div className="stat-value">{withdrawnConsents.length}</div>
                                <div className="stat-label">Withdrawn</div>
                            </div>
                            <div className="stat-icon danger">🚫</div>
                        </div>
                    </div>
                </div>

                {/* Add Consent Button */}
                <div className="mb-lg">
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowAddConsent(!showAddConsent)}
                    >
                        ➕ Grant New Consent
                    </button>
                </div>

                {/* Add Consent Form */}
                {showAddConsent && (
                    <div className="card mb-lg">
                        <h3 className="mb-md">Select Consent Type</h3>
                        <div className="form-group">
                            <select
                                className="form-select"
                                value={selectedTemplate}
                                onChange={(e) => setSelectedTemplate(e.target.value)}
                            >
                                <option value="">-- Select a consent type --</option>
                                {consentTemplates.map(template => (
                                    <option key={template.id} value={template.id}>
                                        {template.purpose}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedTemplate && (
                            <>
                                <div style={{
                                    background: 'var(--color-neutral-50)',
                                    padding: 'var(--spacing-md)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: 'var(--spacing-md)'
                                }}>
                                    <p style={{ fontSize: 'var(--font-size-sm)', marginBottom: 'var(--spacing-sm)' }}>
                                        {consentTemplates.find(t => t.id === selectedTemplate)?.description}
                                    </p>
                                    <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
                                        {consentTemplates.find(t => t.id === selectedTemplate)?.data_categories.map((cat, idx) => (
                                            <span key={idx} className="badge badge-neutral">{cat}</span>
                                        ))}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                                    <button className="btn btn-success" onClick={handleAddConsent}>
                                        Confirm & Grant Consent
                                    </button>
                                    <button className="btn btn-secondary" onClick={() => {
                                        setShowAddConsent(false);
                                        setSelectedTemplate('');
                                    }}>
                                        Cancel
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* My Consents */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">My Consents</h3>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                            Loading consents...
                        </div>
                    ) : consents.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)', color: 'var(--color-neutral-500)' }}>
                            No consents found. Click "Grant New Consent" to add one.
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                            {consents.map(consent => (
                                <div
                                    key={consent.id}
                                    style={{
                                        padding: 'var(--spacing-lg)',
                                        background: consent.status === 'active' ? 'var(--color-success-100)' : 'var(--color-neutral-100)',
                                        borderRadius: 'var(--radius-md)',
                                        borderLeft: `4px solid ${consent.status === 'active' ? 'var(--color-success-600)' : 'var(--color-neutral-400)'}`
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-sm)' }}>
                                                <h4 style={{ margin: 0 }}>{consent.purpose}</h4>
                                                <span className={`badge ${consent.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                                                    {consent.status}
                                                </span>
                                            </div>

                                            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-600)', marginBottom: 'var(--spacing-sm)' }}>
                                                <strong>Data Categories:</strong>
                                                <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginTop: '4px', flexWrap: 'wrap' }}>
                                                    {consent.data_categories.map((cat, idx) => (
                                                        <span key={idx} className="badge badge-neutral">{cat}</span>
                                                    ))}
                                                </div>
                                            </div>

                                            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-500)' }}>
                                                Granted: {new Date(consent.granted_date).toLocaleDateString()}
                                                {consent.withdrawn_date && (
                                                    <> | Withdrawn: {new Date(consent.withdrawn_date).toLocaleDateString()}</>
                                                )}
                                            </div>
                                        </div>

                                        {consent.status === 'active' && (
                                            <button
                                                className="btn btn-danger"
                                                style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}
                                                onClick={() => handleWithdraw(consent.id)}
                                            >
                                                Withdraw
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default UserDashboard;

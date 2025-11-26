import React, { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function Consents() {
    const { token } = useAuth();
    const [consents, setConsents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (token) {
            fetchConsents();
        }
    }, [token]);

    const fetchConsents = async () => {
        try {
            const response = await fetch(`${API_URL}/consents/admin/all`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch consents');
            const data = await response.json();
            setConsents(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching consents:', error);
            setLoading(false);
        }
    };

    const handleWithdrawConsent = async (id) => {
        if (!confirm('Are you sure you want to withdraw this consent?')) return;

        try {
            const response = await fetch(`${API_URL}/consents/admin/${id}/withdraw`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to withdraw consent');
            const updatedConsent = await response.json();
            setConsents(consents.map(c => c.id === id ? updatedConsent : c));
        } catch (error) {
            console.error('Error withdrawing consent:', error);
        }
    };

    const filteredConsents = filter === 'all'
        ? consents
        : consents.filter(c => c.status === filter);

    const activeCount = consents.filter(c => c.status === 'active').length;
    const withdrawnCount = consents.filter(c => c.status === 'withdrawn').length;

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>⏳ Loading consents...</div>;
    }

    return (
        <div className="fade-in">
            {/* Stats */}
            <div className="stats-grid mb-xl">
                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{consents.length}</div>
                            <div className="stat-label">Total Consents</div>
                        </div>
                        <div className="stat-icon primary">✅</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{activeCount}</div>
                            <div className="stat-label">Active Consents</div>
                        </div>
                        <div className="stat-icon success">🟢</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{withdrawnCount}</div>
                            <div className="stat-label">Withdrawn</div>
                        </div>
                        <div className="stat-icon danger">🔴</div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="card mb-lg">
                <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>Filter by Status:</span>
                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                        <button
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button
                            className={`btn ${filter === 'active' ? 'btn-success' : 'btn-secondary'}`}
                            onClick={() => setFilter('active')}
                        >
                            Active
                        </button>
                        <button
                            className={`btn ${filter === 'withdrawn' ? 'btn-danger' : 'btn-secondary'}`}
                            onClick={() => setFilter('withdrawn')}
                        >
                            Withdrawn
                        </button>
                    </div>
                </div>
            </div>

            {/* Consents Table */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">All Consents</h3>
                    <span className="badge badge-info">{filteredConsents.length} Records</span>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Consent ID</th>
                                <th>User Name</th>
                                <th>Email</th>
                                <th>Purpose</th>
                                <th>Data Categories</th>
                                <th>Status</th>
                                <th>Granted Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredConsents.map((consent) => (
                                <tr key={consent.id}>
                                    <td style={{ fontWeight: '600', color: 'var(--color-accent-500)' }}>
                                        {consent.id}
                                    </td>
                                    <td>{consent.user_name}</td>
                                    <td>{consent.email}</td>
                                    <td>{consent.purpose}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                            {consent.data_categories && consent.data_categories.map((cat, idx) => (
                                                <span key={idx} className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                                                    {cat}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge ${consent.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                                            {consent.status}
                                        </span>
                                    </td>
                                    <td>{new Date(consent.granted_date).toLocaleDateString()}</td>
                                    <td>
                                        {consent.status === 'active' && (
                                            <button
                                                className="btn btn-danger"
                                                style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}
                                                onClick={() => handleWithdrawConsent(consent.id)}
                                            >
                                                Withdraw
                                            </button>
                                        )}
                                        {consent.status === 'withdrawn' && (
                                            <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-400)' }}>
                                                Withdrawn {new Date(consent.withdrawn_date).toLocaleDateString()}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Consents;

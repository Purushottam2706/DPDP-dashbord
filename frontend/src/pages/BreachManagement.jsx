import React, { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function BreachManagement() {
    const { token } = useAuth();
    const [breaches, setBreaches] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            fetchBreaches();
        }
    }, [token]);

    const fetchBreaches = async () => {
        try {
            const response = await fetch(`${API_URL}/compliance/breaches`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch breaches');
            const data = await response.json();
            setBreaches(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching breaches:', error);
            setLoading(false);
        }
    };

    const updateBreachStatus = async (id, status) => {
        try {
            const response = await fetch(`${API_URL}/compliance/breaches/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            if (!response.ok) throw new Error('Failed to update breach');
            const updatedBreach = await response.json();
            setBreaches(breaches.map(b => b.id === id ? updatedBreach : b));
        } catch (error) {
            console.error('Error updating breach:', error);
        }
    };

    const activeCount = breaches.filter(b => b.status === 'under-investigation').length;
    const resolvedCount = breaches.filter(b => b.status === 'resolved').length;
    const criticalCount = breaches.filter(b => b.severity === 'critical').length;

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>⏳ Loading breach incidents...</div>;
    }

    return (
        <div className="fade-in">
            {/* Alert Banner for Active Breaches */}
            {activeCount > 0 && (
                <div style={{
                    background: 'var(--color-danger-100)',
                    border: '2px solid var(--color-danger-500)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--spacing-lg)',
                    marginBottom: 'var(--spacing-xl)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--spacing-md)'
                }}>
                    <div style={{ fontSize: '2rem' }}>⚠️</div>
                    <div>
                        <div style={{ fontWeight: '700', color: 'var(--color-danger-600)', marginBottom: '0.25rem' }}>
                            Active Security Incidents Detected
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--color-danger-600)' }}>
                            {activeCount} breach incident(s) currently under investigation. Immediate action required.
                        </div>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="stats-grid mb-xl">
                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{breaches.length}</div>
                            <div className="stat-label">Total Incidents</div>
                        </div>
                        <div className="stat-icon danger">🚨</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{activeCount}</div>
                            <div className="stat-label">Under Investigation</div>
                        </div>
                        <div className="stat-icon warning">🔍</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{resolvedCount}</div>
                            <div className="stat-label">Resolved</div>
                        </div>
                        <div className="stat-icon success">✅</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{criticalCount}</div>
                            <div className="stat-label">Critical Severity</div>
                        </div>
                        <div className="stat-icon danger">🔴</div>
                    </div>
                </div>
            </div>

            {/* Breach Cards */}
            <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
                {breaches.map((breach) => (
                    <div key={breach.id} className="card" style={{
                        borderLeft: `4px solid ${breach.severity === 'critical' ? 'var(--color-danger-500)' :
                            breach.severity === 'high' ? 'var(--color-warning-500)' :
                                'var(--color-info-500)'
                            }`
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            marginBottom: 'var(--spacing-lg)'
                        }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-sm)' }}>
                                    <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '700', margin: 0 }}>
                                        {breach.title}
                                    </h3>
                                    <span className={`badge ${breach.severity === 'critical' ? 'badge-danger' :
                                        breach.severity === 'high' ? 'badge-warning' :
                                            'badge-info'
                                        }`}>
                                        {breach.severity.toUpperCase()}
                                    </span>
                                    <span className={`badge ${breach.status === 'resolved' ? 'badge-success' : 'badge-warning'
                                        }`}>
                                        {breach.status.replace(/-/g, ' ').toUpperCase()}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600)' }}>
                                    ID: {breach.id} | Discovered: {new Date(breach.discovery_date || breach.discoveryDate).toLocaleString()}
                                </div>
                            </div>

                            <select
                                value={breach.status}
                                onChange={(e) => updateBreachStatus(breach.id, e.target.value)}
                                className="btn btn-secondary"
                                style={{ minWidth: '150px' }}
                            >
                                <option value="under-investigation">Under Investigation</option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </div>

                        <div style={{
                            background: 'var(--color-neutral-50)',
                            padding: 'var(--spacing-md)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: 'var(--spacing-lg)',
                            fontSize: '0.875rem',
                            color: 'var(--color-neutral-700)'
                        }}>
                            {breach.description}
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: 'var(--spacing-lg)',
                            marginBottom: 'var(--spacing-lg)'
                        }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Affected Records
                                </div>
                                <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: '700', color: 'var(--color-danger-600)' }}>
                                    {(breach.affected_records || breach.affectedRecords || 0).toLocaleString()}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Data Types Affected
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
                                    {(breach.data_types || breach.dataTypes || []).map((type, idx) => (
                                        <span key={idx} className="badge badge-neutral">
                                            {type}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Notification Status
                                </div>
                                <div>
                                    <span className={`badge ${(breach.notification_status || breach.notificationStatus) === 'completed' ? 'badge-success' :
                                        (breach.notification_status || breach.notificationStatus) === 'in-progress' ? 'badge-warning' :
                                            'badge-neutral'
                                        }`}>
                                        {(breach.notification_status || breach.notificationStatus || '').replace(/-/g, ' ').toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-sm)', textTransform: 'uppercase' }}>
                                Remediation Actions
                            </div>
                            <div style={{
                                background: breach.status === 'resolved' ? 'var(--color-success-100)' : 'var(--color-warning-100)',
                                padding: 'var(--spacing-md)',
                                borderRadius: 'var(--radius-md)',
                                fontSize: '0.875rem',
                                color: 'var(--color-neutral-700)'
                            }}>
                                {breach.remediation}
                            </div>
                        </div>

                        {(breach.resolution_date || breach.resolutionDate) && (
                            <div style={{
                                marginTop: 'var(--spacing-md)',
                                paddingTop: 'var(--spacing-md)',
                                borderTop: '1px solid var(--color-neutral-100)',
                                fontSize: '0.875rem',
                                color: 'var(--color-success-600)',
                                fontWeight: '600'
                            }}>
                                ✅ Resolved on {new Date(breach.resolution_date || breach.resolutionDate).toLocaleString()}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BreachManagement;

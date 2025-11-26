import React, { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function AuditLogs() {
    const { token } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (token) {
            fetchLogs();
        }
    }, [token]);

    const fetchLogs = async () => {
        try {
            const response = await fetch(`${API_URL}/compliance/audit-logs`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch audit logs');
            const data = await response.json();
            setLogs(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
            setLoading(false);
        }
    };

    const actionTypes = [...new Set(logs.map(log => log.action))];

    const filteredLogs = filter === 'all'
        ? logs
        : logs.filter(log => log.action === filter);

    const getActionIcon = (action) => {
        if (action.includes('CONSENT')) return '✅';
        if (action.includes('BREACH')) return '🚨';
        if (action.includes('REQUEST')) return '📝';
        if (action.includes('INVENTORY')) return '🗃️';
        return '📜';
    };

    const getActionColor = (action) => {
        if (action.includes('WITHDRAWN') || action.includes('BREACH')) return 'var(--color-danger-500)';
        if (action.includes('GRANTED') || action.includes('COMPLETED')) return 'var(--color-success-500)';
        if (action.includes('CREATED') || action.includes('UPDATED')) return 'var(--color-info-500)';
        return 'var(--color-accent-500)';
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>⏳ Loading audit logs...</div>;
    }

    return (
        <div className="fade-in">
            {/* Stats */}
            <div className="stats-grid mb-xl">
                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{logs.length}</div>
                            <div className="stat-label">Total Audit Logs</div>
                        </div>
                        <div className="stat-icon primary">📜</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{actionTypes.length}</div>
                            <div className="stat-label">Action Types</div>
                        </div>
                        <div className="stat-icon info">🔍</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{logs.filter(l => l.status === 'success').length}</div>
                            <div className="stat-label">Successful Actions</div>
                        </div>
                        <div className="stat-icon success">✅</div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="card mb-lg">
                <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>Filter by Action:</span>
                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                        <button
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setFilter('all')}
                            style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}
                        >
                            All
                        </button>
                        {actionTypes.slice(0, 6).map((action) => (
                            <button
                                key={action}
                                className={`btn ${filter === action ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setFilter(action)}
                                style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}
                            >
                                {action.replace(/_/g, ' ')}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Audit Log Timeline */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Audit Trail</h3>
                    <span className="badge badge-info">{filteredLogs.length} Records</span>
                </div>

                <div style={{ position: 'relative' }}>
                    {/* Timeline Line */}
                    <div style={{
                        position: 'absolute',
                        left: '20px',
                        top: '0',
                        bottom: '0',
                        width: '2px',
                        background: 'var(--color-neutral-200)'
                    }} />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                        {filteredLogs.map((log) => (
                            <div
                                key={log.id}
                                style={{
                                    paddingLeft: '3rem',
                                    position: 'relative'
                                }}
                            >
                                {/* Timeline Dot */}
                                <div style={{
                                    position: 'absolute',
                                    left: '11px',
                                    top: '12px',
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: 'white',
                                    border: `3px solid ${getActionColor(log.action)}`,
                                    zIndex: 1
                                }} />

                                <div style={{
                                    background: 'var(--color-neutral-50)',
                                    padding: 'var(--spacing-md)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-neutral-100)',
                                    transition: 'all var(--transition-base)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'white';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'var(--color-neutral-50)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-sm)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                                            <span style={{ fontSize: '1.5rem' }}>{getActionIcon(log.action)}</span>
                                            <div>
                                                <div style={{ fontWeight: '700', color: 'var(--color-neutral-900)', marginBottom: '0.25rem' }}>
                                                    {log.action.replace(/_/g, ' ')}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500)' }}>
                                                    ID: {log.id} | Resource: {log.resource}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-600)', marginBottom: '0.25rem' }}>
                                                {new Date(log.timestamp).toLocaleString()}
                                            </div>
                                            <span className="badge badge-success">{log.status}</span>
                                        </div>
                                    </div>

                                    <div style={{
                                        fontSize: '0.875rem',
                                        color: 'var(--color-neutral-700)',
                                        marginBottom: 'var(--spacing-sm)',
                                        paddingLeft: '2.5rem'
                                    }}>
                                        {log.details}
                                    </div>

                                    <div style={{
                                        display: 'flex',
                                        gap: 'var(--spacing-lg)',
                                        fontSize: '0.75rem',
                                        color: 'var(--color-neutral-500)',
                                        paddingLeft: '2.5rem'
                                    }}>
                                        <div>
                                            <span style={{ fontWeight: '600' }}>User:</span> {log.user_id || log.user}
                                        </div>
                                        <div>
                                            <span style={{ fontWeight: '600' }}>IP:</span> {log.ip_address || log.ipAddress}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AuditLogs;

import React, { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function DataInventory() {
    const { token } = useAuth();
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            fetchInventory();
        }
    }, [token]);

    const fetchInventory = async () => {
        try {
            const response = await fetch(`${API_URL}/compliance/inventory`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch inventory');
            const data = await response.json();
            setInventory(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching inventory:', error);
            setLoading(false);
        }
    };

    const criticalCount = inventory.filter(i => i.sensitivity === 'critical').length;
    const highCount = inventory.filter(i => i.sensitivity === 'high').length;
    const mediumCount = inventory.filter(i => i.sensitivity === 'medium').length;

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>⏳ Loading data inventory...</div>;
    }

    return (
        <div className="fade-in">
            {/* Stats */}
            <div className="stats-grid mb-xl">
                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{inventory.length}</div>
                            <div className="stat-label">Data Categories</div>
                        </div>
                        <div className="stat-icon primary">🗃️</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{criticalCount}</div>
                            <div className="stat-label">Critical Data</div>
                        </div>
                        <div className="stat-icon danger">🔴</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{highCount}</div>
                            <div className="stat-label">High Sensitivity</div>
                        </div>
                        <div className="stat-icon warning">🟠</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{mediumCount}</div>
                            <div className="stat-label">Medium Sensitivity</div>
                        </div>
                        <div className="stat-icon info">🟡</div>
                    </div>
                </div>
            </div>

            {/* Inventory Cards */}
            <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
                {inventory.map((item) => (
                    <div key={item.id} className="card">
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            marginBottom: 'var(--spacing-lg)'
                        }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-sm)' }}>
                                    <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '700', margin: 0 }}>
                                        {item.data_category || item.dataCategory}
                                    </h3>
                                    <span className={`badge ${item.sensitivity === 'critical' ? 'badge-danger' :
                                        item.sensitivity === 'high' ? 'badge-warning' :
                                            'badge-info'
                                        }`}>
                                        {item.sensitivity.toUpperCase()}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600)' }}>
                                    ID: {item.id}
                                </div>
                            </div>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: 'var(--spacing-lg)',
                            marginBottom: 'var(--spacing-lg)'
                        }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Processing Purpose
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-700)' }}>
                                    {item.processing_purpose || item.processingPurpose}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Source
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-700)' }}>
                                    {item.source}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Storage Location
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-700)' }}>
                                    {item.storage}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-xs)', textTransform: 'uppercase' }}>
                                    Retention Period
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-700)' }}>
                                    {item.retention}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-neutral-500)', marginBottom: 'var(--spacing-sm)', textTransform: 'uppercase' }}>
                                Data Elements
                            </div>
                            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                                {(item.data_elements || item.dataElements || []).map((element, idx) => (
                                    <span key={idx} className="badge badge-neutral">
                                        {element}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default DataInventory;

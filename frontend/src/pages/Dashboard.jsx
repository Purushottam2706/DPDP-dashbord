import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
    const { token } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            fetchDashboardData();
        }
    }, [token]);

    const fetchDashboardData = async () => {
        try {
            const response = await fetch(`${API_URL}/compliance/dashboard`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch dashboard data');
            const data = await response.json();
            setDashboardData(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
                <p>Loading dashboard data...</p>
            </div>
        );
    }

    if (!dashboardData) {
        return <div>Error loading dashboard data</div>;
    }

    const consentDistribution = [
        { name: 'Active', value: dashboardData.consents.active, color: 'hsl(142, 71%, 45%)' },
        { name: 'Withdrawn', value: dashboardData.consents.withdrawn, color: 'hsl(0, 84%, 60%)' }
    ];

    const requestsData = [
        { name: 'Pending', value: dashboardData.requests.pending, color: 'hsl(45, 93%, 47%)' },
        { name: 'In Progress', value: dashboardData.requests.inProgress, color: 'hsl(199, 89%, 58%)' },
        { name: 'Completed', value: dashboardData.requests.completed, color: 'hsl(142, 71%, 45%)' }
    ];

    const complianceTrend = [
        { month: 'Jul', score: 78 },
        { month: 'Aug', score: 82 },
        { month: 'Sep', score: 80 },
        { month: 'Oct', score: 85 },
        { month: 'Nov', score: dashboardData.complianceScore }
    ];

    return (
        <div className="fade-in">
            {/* Compliance Score Hero */}
            <div className="card mb-xl" style={{
                background: 'linear-gradient(135deg, hsl(240, 45%, 35%), hsl(280, 85%, 55%))',
                color: 'white',
                padding: '2.5rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.5rem', fontWeight: '600' }}>
                            OVERALL COMPLIANCE SCORE
                        </div>
                        <div style={{ fontSize: '4rem', fontWeight: '800', lineHeight: 1, marginBottom: '0.5rem' }}>
                            {dashboardData.complianceScore}%
                        </div>
                        <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                            ✅ DPDP Act 2023 Compliant
                        </div>
                    </div>
                    <div style={{ fontSize: '6rem', opacity: 0.2 }}>🏆</div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid mb-xl">
                <div className="stat-card slide-in">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{dashboardData.consents.total}</div>
                            <div className="stat-label">Total Consents</div>
                        </div>
                        <div className="stat-icon success">✅</div>
                    </div>
                    <div className="stat-footer">
                        <span className="stat-trend up">▲ {dashboardData.consents.active}</span>
                        <span style={{ color: 'var(--color-neutral-400)' }}>Active</span>
                    </div>
                </div>

                <div className="stat-card slide-in" style={{ animationDelay: '0.1s' }}>
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{dashboardData.requests.total}</div>
                            <div className="stat-label">Subject Requests</div>
                        </div>
                        <div className="stat-icon primary">📝</div>
                    </div>
                    <div className="stat-footer">
                        <span className="stat-trend up">▲ {dashboardData.requests.completed}</span>
                        <span style={{ color: 'var(--color-neutral-400)' }}>Completed</span>
                    </div>
                </div>

                <div className="stat-card slide-in" style={{ animationDelay: '0.2s' }}>
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{dashboardData.breaches.total}</div>
                            <div className="stat-label">Breach Incidents</div>
                        </div>
                        <div className="stat-icon danger">🚨</div>
                    </div>
                    <div className="stat-footer">
                        <span className="stat-trend down">▼ {dashboardData.breaches.active}</span>
                        <span style={{ color: 'var(--color-neutral-400)' }}>Active</span>
                    </div>
                </div>

                <div className="stat-card slide-in" style={{ animationDelay: '0.3s' }}>
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{dashboardData.dataInventory.total}</div>
                            <div className="stat-label">Data Categories</div>
                        </div>
                        <div className="stat-icon warning">🗃️</div>
                    </div>
                    <div className="stat-footer">
                        <span className="stat-trend">● {dashboardData.dataInventory.critical}</span>
                        <span style={{ color: 'var(--color-neutral-400)' }}>Critical</span>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-2xl)' }}>
                {/* Compliance Trend */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Compliance Score Trend</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={complianceTrend}>
                            <defs>
                                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(280, 85%, 55%)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(280, 85%, 55%)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 16%, 88%)" />
                            <XAxis dataKey="month" stroke="hsl(220, 12%, 60%)" />
                            <YAxis stroke="hsl(220, 12%, 60%)" domain={[0, 100]} />
                            <Tooltip />
                            <Area type="monotone" dataKey="score" stroke="hsl(280, 85%, 55%)" strokeWidth={3} fill="url(#colorScore)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Consent Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Consent Status Distribution</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={consentDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={5}
                                dataKey="value"
                                label={({ name, value }) => `${name}: ${value}`}
                            >
                                {consentDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Requests Distribution */}
            <div className="card mb-xl">
                <div className="card-header">
                    <h3 className="card-title">Data Subject Requests by Status</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={requestsData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 16%, 88%)" />
                        <XAxis dataKey="name" stroke="hsl(220, 12%, 60%)" />
                        <YAxis stroke="hsl(220, 12%, 60%)" />
                        <Tooltip />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                            {requestsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Recent Activity */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Recent Audit Activity</h3>
                    <a href="/audit-logs" style={{ color: 'var(--color-accent-500)', fontWeight: '600', fontSize: '0.875rem' }}>
                        View All →
                    </a>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    {dashboardData.recentActivity.map((log) => (
                        <div
                            key={log.id}
                            style={{
                                padding: 'var(--spacing-md)',
                                background: 'var(--color-neutral-50)',
                                borderRadius: 'var(--radius-md)',
                                borderLeft: '4px solid var(--color-accent-500)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}
                        >
                            <div>
                                <div style={{ fontWeight: '600', color: 'var(--color-neutral-900)', marginBottom: '0.25rem' }}>
                                    {log.action.replace(/_/g, ' ')}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600)' }}>
                                    {log.details}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--color-neutral-500)' }}>
                                <div>{new Date(log.timestamp).toLocaleDateString()}</div>
                                <div>{new Date(log.timestamp).toLocaleTimeString()}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;

import React, { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function DataSubjectRequests() {
    const { token } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        requestType: 'access',
        userName: '',
        email: '',
        description: ''
    });

    useEffect(() => {
        if (token) {
            fetchRequests();
        }
    }, [token]);

    const fetchRequests = async () => {
        try {
            const response = await fetch(`${API_URL}/compliance/requests`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch requests');
            const data = await response.json();
            setRequests(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching requests:', error);
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/compliance/requests`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (!response.ok) throw new Error('Failed to create request');
            const newRequest = await response.json();
            setRequests([newRequest, ...requests]);
            setShowForm(false);
            setFormData({ requestType: 'access', userName: '', email: '', description: '' });
        } catch (error) {
            console.error('Error creating request:', error);
        }
    };

    const updateRequestStatus = async (id, status) => {
        try {
            const response = await fetch(`${API_URL}/compliance/requests/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            if (!response.ok) throw new Error('Failed to update request');
            const updatedRequest = await response.json();
            setRequests(requests.map(r => r.id === id ? updatedRequest : r));
        } catch (error) {
            console.error('Error updating request:', error);
        }
    };

    const pendingCount = requests.filter(r => r.status === 'pending').length;
    const inProgressCount = requests.filter(r => r.status === 'in-progress').length;
    const completedCount = requests.filter(r => r.status === 'completed').length;

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem' }}>⏳ Loading requests...</div>;
    }

    return (
        <div className="fade-in">
            {/* Stats */}
            <div className="stats-grid mb-xl">
                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{requests.length}</div>
                            <div className="stat-label">Total Requests</div>
                        </div>
                        <div className="stat-icon primary">📝</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{pendingCount}</div>
                            <div className="stat-label">Pending</div>
                        </div>
                        <div className="stat-icon warning">⏳</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{inProgressCount}</div>
                            <div className="stat-label">In Progress</div>
                        </div>
                        <div className="stat-icon info">🔄</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <div>
                            <div className="stat-value">{completedCount}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                        <div className="stat-icon success">✅</div>
                    </div>
                </div>
            </div>

            {/* New Request Button */}
            <div className="mb-lg">
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    ➕ Create New Request
                </button>
            </div>

            {/* New Request Form */}
            {showForm && (
                <div className="card mb-lg">
                    <div className="card-header">
                        <h3 className="card-title">New Data Subject Request</h3>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Request Type</label>
                            <select
                                className="form-select"
                                value={formData.requestType}
                                onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                            >
                                <option value="access">Access - View Personal Data</option>
                                <option value="correction">Correction - Update Data</option>
                                <option value="erasure">Erasure - Delete Data</option>
                                <option value="portability">Portability - Export Data</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">User Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.userName}
                                onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="form-input"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-textarea"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                            <button type="submit" className="btn btn-success">Submit Request</button>
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Requests Table */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">All Requests</h3>
                    <span className="badge badge-info">{requests.length} Records</span>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Request ID</th>
                                <th>Type</th>
                                <th>User</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Submitted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map((request) => (
                                <tr key={request.id}>
                                    <td style={{ fontWeight: '600', color: 'var(--color-accent-500)' }}>
                                        {request.id}
                                    </td>
                                    <td>
                                        <span className="badge badge-info">{request.request_type || request.requestType}</span>
                                    </td>
                                    <td>
                                        <div>{request.user_name || request.userName}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral-500)' }}>
                                            {request.email}
                                        </div>
                                    </td>
                                    <td style={{ maxWidth: '250px' }}>{request.description}</td>
                                    <td>
                                        <span className={`badge ${request.status === 'completed' ? 'badge-success' :
                                            request.status === 'in-progress' ? 'badge-warning' :
                                                'badge-neutral'
                                            }`}>
                                            {request.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${request.priority === 'high' ? 'badge-danger' :
                                            request.priority === 'medium' ? 'badge-warning' :
                                                'badge-neutral'
                                            }`}>
                                            {request.priority || 'medium'}
                                        </span>
                                    </td>
                                    <td>{new Date(request.submitted_date || request.submittedDate).toLocaleDateString()}</td>
                                    <td>
                                        <select
                                            value={request.status}
                                            onChange={(e) => updateRequestStatus(request.id, e.target.value)}
                                            style={{
                                                padding: '0.375rem',
                                                fontSize: '0.75rem',
                                                borderRadius: 'var(--radius-sm)',
                                                border: '1px solid var(--color-neutral-200)'
                                            }}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="completed">Completed</option>
                                        </select>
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

export default DataSubjectRequests;

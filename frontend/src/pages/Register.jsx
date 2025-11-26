import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [consentTemplates, setConsentTemplates] = useState([]);
    const [selectedConsents, setSelectedConsents] = useState([]);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Fetch available consent templates
        fetch(`${API_URL}/consents/templates`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch templates');
                return res.json();
            })
            .then(data => {
                if (Array.isArray(data)) {
                    setConsentTemplates(data);
                } else {
                    console.error('Templates data is not an array:', data);
                    setConsentTemplates([]);
                }
            })
            .catch(err => {
                console.error('Error fetching templates:', err);
                setError(`Failed to load consent options: ${err.message}`);
                setConsentTemplates([]);
            });
    }, []);

    const handleConsentToggle = (template) => {
        const exists = selectedConsents.find(c => c.purpose === template.purpose);
        if (exists) {
            setSelectedConsents(selectedConsents.filter(c => c.purpose !== template.purpose));
        } else {
            setSelectedConsents([...selectedConsents, {
                purpose: template.purpose,
                data_categories: template.data_categories
            }]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (!acceptTerms) {
            setError('You must accept the terms and conditions');
            return;
        }

        if (selectedConsents.length === 0) {
            setError('Please select at least one consent to proceed');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    consents: selectedConsents
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            login(data.token, data.user);
            navigate('/user-dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (error) {
        console.error("Register Component Error State:", error);
    }

    return (
        <div className="fade-in" style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: 'linear-gradient(135deg, var(--color-neutral-50) 0%, var(--color-neutral-100) 100%)'
        }}>
            <div className="card" style={{ maxWidth: '800px', width: '100%', padding: '0', overflow: 'hidden' }}>
                <div style={{
                    background: 'var(--color-primary-600)',
                    padding: '2rem',
                    color: 'white',
                    textAlign: 'center'
                }}>
                    <h2 style={{ margin: 0, fontSize: '1.75rem' }}>Create Account</h2>
                    <p style={{ margin: '0.5rem 0 0', opacity: 0.9 }}>Join the DPDP Compliance Portal</p>
                </div>

                <div style={{ padding: '2rem' }}>
                    {error && (
                        <div style={{
                            background: 'var(--color-danger-100)',
                            color: 'var(--color-danger-700)',
                            padding: '1rem',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem',
                            border: '1px solid var(--color-danger-200)'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    name="fullName"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    required
                                    placeholder="John Doe"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    name="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    placeholder="john@example.com"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Phone Number</label>
                                <input
                                    type="tel"
                                    className="form-input"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+91-9876543210"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    name="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Confirm Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    required
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '2rem' }}>
                            <label className="form-label" style={{ marginBottom: '1rem', display: 'block' }}>
                                Data Processing Consents
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: 'normal',
                                    color: 'var(--color-neutral-500)',
                                    marginLeft: '0.5rem'
                                }}>
                                    (Select purposes for which you allow data processing)
                                </span>
                            </label>

                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {Array.isArray(consentTemplates) && consentTemplates.length > 0 ? (
                                    consentTemplates.map((template) => (
                                        <div key={template.id} style={{
                                            padding: '1rem',
                                            border: '1px solid var(--color-neutral-200)',
                                            borderRadius: 'var(--radius-md)',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '1rem',
                                            transition: 'all 0.2s ease'
                                        }}>
                                            <input
                                                type="checkbox"
                                                id={`consent-${template.id}`}
                                                checked={selectedConsents.some(c => c.purpose === template.purpose)}
                                                onChange={() => handleConsentToggle(template)}
                                                style={{ marginTop: '0.25rem' }}
                                            />
                                            <div>
                                                <label
                                                    htmlFor={`consent-${template.id}`}
                                                    style={{
                                                        fontWeight: '600',
                                                        color: 'var(--color-neutral-900)',
                                                        display: 'block',
                                                        marginBottom: '0.25rem',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {template.purpose}
                                                </label>
                                                <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600)', marginBottom: '0.5rem' }}>
                                                    {template.description}
                                                </div>
                                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    {template.data_categories && template.data_categories.map((cat, idx) => (
                                                        <span key={idx} style={{
                                                            fontSize: '0.7rem',
                                                            background: 'var(--color-neutral-100)',
                                                            padding: '0.125rem 0.5rem',
                                                            borderRadius: '1rem',
                                                            color: 'var(--color-neutral-600)'
                                                        }}>
                                                            {cat}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))) : (
                                    <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--color-neutral-500)' }}>
                                        No consent options available.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={acceptTerms}
                                    onChange={(e) => setAcceptTerms(e.target.checked)}
                                    required
                                />
                                <span style={{ fontSize: '0.875rem', color: 'var(--color-neutral-700)' }}>
                                    I agree to the <a href="#" style={{ color: 'var(--color-primary-600)' }}>Terms of Service</a> and <a href="#" style={{ color: 'var(--color-primary-600)' }}>Privacy Policy</a>
                                </span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}
                            disabled={loading}
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                        <span style={{ color: 'var(--color-neutral-600)' }}>Already have an account? </span>
                        <a href="/login" style={{ color: 'var(--color-primary-600)', fontWeight: '600', textDecoration: 'none' }}>Sign In</a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;

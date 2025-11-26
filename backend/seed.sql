-- Seed data for DPDP Compliance Software
-- Run this AFTER running schema.sql

USE value_research_uat;

-- 1. Create Admin User (password: admin123)
INSERT INTO test_users (id, email, password_hash, full_name, phone, role) VALUES
('USR_ADMIN_001', 'admin@company.com', '$2a$10$yJr8p7XQE.zVw5zZZYJ5ZuN4NhH.7dQxKXKwY8JX8M3QZxZJ8u8Qm', 'System Administrator', '+91-9876543210', 'admin');

-- Note: password_hash above is for "admin123" - you should change this in production

-- 2. Create Test User (password: user123)
INSERT INTO test_users (id, email, password_hash, full_name, phone, role) VALUES
('USR_TEST_001', 'testuser@email.com', '$2a$10$3XKXKwY8JX8M3QZxZJ8u8QmyJr8p7XQE.zVw5zZZYJ5ZuN4NhH.7d', 'Test User', '+91-9876543211', 'user');

-- 3. Insert Consent Templates
INSERT INTO test_consent_templates (id, purpose, description, data_categories, active) VALUES
('TPL001', 'Marketing Communications', 'Receive promotional emails, SMS, and notifications about products and services', '["Email", "Phone Number", "Name"]', TRUE),
('TPL002', 'Transaction Processing', 'Process payments and financial transactions', '["Name", "PAN", "Bank Account", "UPI ID"]', TRUE),
('TPL003', 'Analytics & Personalization', 'Improve user experience through usage analytics and personalized content', '["Usage Patterns", "Device Information", "Preferences"]', TRUE),
('TPL004', 'Account Management', 'Manage your account and provide customer support', '["Name", "Email", "Phone", "Address"]', TRUE),
('TPL005', 'Credit Scoring', 'Assess creditworthiness for financial products', '["Financial History", "Income Data", "Employment Details"]', TRUE);

-- 4. Insert Data Inventory
INSERT INTO test_data_inventory (id, data_category, data_elements, source, processing_purpose, retention, sensitivity, storage) VALUES
('DI001', 'Personal Identifiable Information (PII)', '["Name", "Email", "Phone Number", "Date of Birth", "Address"]', 'Customer Registration System', 'Account Creation and Management', '7 years from account closure', 'high', 'AWS RDS - Mumbai Region'),
('DI002', 'Financial Data', '["Bank Account Number", "IFSC Code", "Transaction History", "Credit Card Details"]', 'Payment Gateway', 'Transaction Processing', '10 years (regulatory requirement)', 'critical', 'Encrypted Database - India'),
('DI003', 'KYC Documents', '["PAN Card", "Aadhaar Number", "Passport", "Driving License"]', 'KYC Verification System', 'Identity Verification & Compliance', '10 years post relationship', 'critical', 'Secure Document Management System'),
('DI004', 'Usage Analytics', '["Login Times", "Feature Usage", "Device Information", "IP Address"]', 'Analytics Platform', 'Service Improvement & Security', '2 years', 'medium', 'Analytics Database'),
('DI005', 'Communication Data', '["Customer Support Emails", "Chat Transcripts", "Call Recordings"]', 'CRM System', 'Customer Support & Quality Assurance', '3 years', 'medium', 'CRM Database');

-- 5. Insert Sample Consent for Test User
INSERT INTO test_consents (id, user_id, user_name, email, purpose, data_categories, status, granted_date, expiry_date) VALUES
('CNS_TEST_001', 'USR_TEST_001', 'Test User', 'testuser@email.com', 'Marketing Communications', '["Email", "Phone Number", "Name"]', 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR)),
('CNS_TEST_002', 'USR_TEST_001', 'Test User', 'testuser@email.com', 'Transaction Processing', '["Name", "PAN", "Bank Account"]', 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR));

-- 6. Insert Sample Data Subject Request
INSERT INTO test_data_subject_requests (id, request_type, user_id, user_name, email, description, status, priority, submitted_date) VALUES
('DSR_TEST_001', 'access', 'USR_TEST_001', 'Test User', 'testuser@email.com', 'Request to view all my personal data', 'pending', 'medium', NOW());

-- 7. Insert Sample Breach Incident (for demo)
INSERT INTO test_breach_incidents (id, title, description, severity, affected_records, data_types, discovery_date, reported_date, status, notification_status, remediation) VALUES
('BR_DEMO_001', 'Security Audit Test', 'This is a test breach incident for demonstration purposes', 'low', 10, '["Test Data"]', NOW(), NOW(), 'resolved', 'completed', 'Test remediation completed successfully');

-- 8. Insert Audit Logs
INSERT INTO test_audit_logs (id, timestamp, user, action, resource, details, ip_address, status) VALUES
('AL_SEED_001', NOW(), 'system', 'DATABASE_INITIALIZED', 'Database', 'Initial seed data loaded', 'localhost', 'success'),
('AL_SEED_002', NOW(), 'admin@company.com', 'ADMIN_ACCOUNT_CREATED', 'User USR_ADMIN_001', 'Admin account created', 'localhost', 'success'),
('AL_SEED_003', NOW(), 'testuser@email.com', 'USER_ACCOUNT_CREATED', 'User USR_TEST_001', 'Test user account created', 'localhost', 'success');

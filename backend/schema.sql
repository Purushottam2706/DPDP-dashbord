-- Database Schema for DPDP Compliance Software
-- MySQL Database with User's Table Names

USE value_research_uat;

-- 1. Users Table (for authentication)
CREATE TABLE IF NOT EXISTS test_users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- 2. Consents Table (User's table name: test_consents)
CREATE TABLE IF NOT EXISTS test_consents (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    purpose TEXT NOT NULL,
    data_categories JSON NOT NULL,
    status VARCHAR(20) NOT NULL,
    granted_date TIMESTAMP NOT NULL,
    expiry_date TIMESTAMP NULL,
    withdrawn_date TIMESTAMP NULL,
    version VARCHAR(10) DEFAULT '1.0',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES test_users(id),
    INDEX idx_user_id (user_id),
    INDEX idx_email (email),
    INDEX idx_status (status)
);

-- 3. Data Subject Requests Table (User's table name: test_data_subject_requests)
CREATE TABLE IF NOT EXISTS test_data_subject_requests (
    id VARCHAR(50) PRIMARY KEY,
    request_type VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium',
    submitted_date TIMESTAMP NOT NULL,
    completed_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES test_users(id),
    INDEX idx_status (status),
    INDEX idx_request_type (request_type)
);

-- 4. Data Inventory Table (User's table name: test_data_inventory)
CREATE TABLE IF NOT EXISTS test_data_inventory (
    id VARCHAR(50) PRIMARY KEY,
    data_category VARCHAR(255) NOT NULL,
    data_elements JSON NOT NULL,
    source VARCHAR(255) NOT NULL,
    processing_purpose TEXT NOT NULL,
    retention VARCHAR(255) NOT NULL,
    sensitivity VARCHAR(20) NOT NULL,
    storage VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sensitivity (sensitivity)
);

-- 5. Breach Incidents Table (User's table name: test_breach_incidents)
CREATE TABLE IF NOT EXISTS test_breach_incidents (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL,
    affected_records INT NOT NULL,
    data_types JSON NOT NULL,
    discovery_date TIMESTAMP NOT NULL,
    reported_date TIMESTAMP NOT NULL,
    status VARCHAR(30) NOT NULL,
    notification_status VARCHAR(30) NOT NULL,
    remediation TEXT,
    resolution_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_severity (severity)
);

-- 6. Audit Logs Table (User's table name: test_audit_logs)
CREATE TABLE IF NOT EXISTS test_audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP NOT NULL,
    user VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_timestamp (timestamp),
    INDEX idx_action (action)
);

-- 7. Consent Templates Table (for pre-defined consent options)
CREATE TABLE IF NOT EXISTS test_consent_templates (
    id VARCHAR(50) PRIMARY KEY,
    purpose VARCHAR(255) NOT NULL,
    description TEXT,
    data_categories JSON NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

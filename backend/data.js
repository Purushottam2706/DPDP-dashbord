// Hardcoded data for DPDP Act Compliance Software

let consents = [
  {
    id: 'CNS001',
    userId: 'USR12345',
    userName: 'Rajesh Kumar',
    email: 'rajesh.kumar@email.com',
    purpose: 'Marketing Communications',
    dataCategories: ['Email', 'Phone Number', 'Name'],
    status: 'active',
    grantedDate: '2024-01-15T10:30:00Z',
    expiryDate: '2025-01-15T10:30:00Z',
    version: '1.0'
  },
  {
    id: 'CNS002',
    userId: 'USR12346',
    userName: 'Priya Sharma',
    email: 'priya.sharma@email.com',
    purpose: 'Transaction Processing',
    dataCategories: ['Name', 'PAN', 'Bank Account', 'Aadhaar'],
    status: 'active',
    grantedDate: '2024-02-20T14:15:00Z',
    expiryDate: '2025-02-20T14:15:00Z',
    version: '1.0'
  },
  {
    id: 'CNS003',
    userId: 'USR12347',
    userName: 'Amit Patel',
    email: 'amit.patel@email.com',
    purpose: 'Credit Scoring',
    dataCategories: ['Financial History', 'Employment Details', 'Income Data'],
    status: 'withdrawn',
    grantedDate: '2024-01-10T09:00:00Z',
    withdrawnDate: '2024-10-15T11:20:00Z',
    version: '1.0'
  },
  {
    id: 'CNS004',
    userId: 'USR12348',
    userName: 'Sneha Reddy',
    email: 'sneha.reddy@email.com',
    purpose: 'Account Management',
    dataCategories: ['Name', 'Contact Details', 'Address'],
    status: 'active',
    grantedDate: '2024-03-05T16:45:00Z',
    expiryDate: '2025-03-05T16:45:00Z',
    version: '1.0'
  },
  {
    id: 'CNS005',
    userId: 'USR12349',
    userName: 'Vikram Singh',
    email: 'vikram.singh@email.com',
    purpose: 'Analytics & Personalization',
    dataCategories: ['Usage Patterns', 'Transaction History', 'Preferences'],
    status: 'active',
    grantedDate: '2024-04-12T12:00:00Z',
    expiryDate: '2025-04-12T12:00:00Z',
    version: '1.0'
  }
];

let dataSubjectRequests = [
  {
    id: 'DSR001',
    requestType: 'access',
    userId: 'USR12345',
    userName: 'Rajesh Kumar',
    email: 'rajesh.kumar@email.com',
    description: 'Request to access all personal data held by the company',
    status: 'completed',
    submittedDate: '2024-09-10T10:00:00Z',
    completedDate: '2024-09-15T14:30:00Z',
    priority: 'medium'
  },
  {
    id: 'DSR002',
    requestType: 'correction',
    userId: 'USR12346',
    userName: 'Priya Sharma',
    email: 'priya.sharma@email.com',
    description: 'Correction of incorrect address information',
    status: 'in-progress',
    submittedDate: '2024-11-20T09:15:00Z',
    priority: 'high'
  },
  {
    id: 'DSR003',
    requestType: 'erasure',
    userId: 'USR12347',
    userName: 'Amit Patel',
    email: 'amit.patel@email.com',
    description: 'Request to delete all personal data (account closure)',
    status: 'pending',
    submittedDate: '2024-11-22T11:45:00Z',
    priority: 'high'
  },
  {
    id: 'DSR004',
    requestType: 'access',
    userId: 'USR12350',
    userName: 'Ananya Iyer',
    email: 'ananya.iyer@email.com',
    description: 'Request copy of transaction history',
    status: 'completed',
    submittedDate: '2024-10-05T15:20:00Z',
    completedDate: '2024-10-08T10:15:00Z',
    priority: 'low'
  }
];

let dataInventory = [
  {
    id: 'DI001',
    dataCategory: 'Personal Identifiable Information (PII)',
    dataElements: ['Name', 'Email', 'Phone Number', 'Date of Birth', 'Address'],
    source: 'Customer Registration System',
    processingPurpose: 'Account Creation and Management',
    retention: '7 years from account closure',
    sensitivity: 'high',
    storage: 'AWS RDS - Mumbai Region'
  },
  {
    id: 'DI002',
    dataCategory: 'Financial Data',
    dataElements: ['Bank Account Number', 'IFSC Code', 'Transaction History', 'Credit Card Details'],
    source: 'Payment Gateway',
    processingPurpose: 'Transaction Processing',
    retention: '10 years (regulatory requirement)',
    sensitivity: 'critical',
    storage: 'Encrypted Database - India'
  },
  {
    id: 'DI003',
    dataCategory: 'KYC Documents',
    dataElements: ['PAN Card', 'Aadhaar Number', 'Passport', 'Driving License'],
    source: 'KYC Verification System',
    processingPurpose: 'Identity Verification & Compliance',
    retention: '10 years post relationship',
    sensitivity: 'critical',
    storage: 'Secure Document Management System'
  },
  {
    id: 'DI004',
    dataCategory: 'Usage Analytics',
    dataElements: ['Login Times', 'Feature Usage', 'Device Information', 'IP Address'],
    source: 'Analytics Platform',
    processingPurpose: 'Service Improvement & Security',
    retention: '2 years',
    sensitivity: 'medium',
    storage: 'Analytics Database'
  },
  {
    id: 'DI005',
    dataCategory: 'Communication Data',
    dataElements: ['Customer Support Emails', 'Chat Transcripts', 'Call Recordings'],
    source: 'CRM System',
    processingPurpose: 'Customer Support & Quality Assurance',
    retention: '3 years',
    sensitivity: 'medium',
    storage: 'CRM Database'
  }
];

let breaches = [
  {
    id: 'BR001',
    title: 'Unauthorized Email Access',
    description: 'Unauthorized access to customer email database detected',
    severity: 'high',
    affectedRecords: 1250,
    dataTypes: ['Email Addresses', 'Names'],
    discoveryDate: '2024-08-15T08:30:00Z',
    reportedDate: '2024-08-15T10:00:00Z',
    status: 'resolved',
    notificationStatus: 'completed',
    remediation: 'Password reset enforced, security patch applied, affected users notified',
    resolutionDate: '2024-08-20T16:00:00Z'
  },
  {
    id: 'BR002',
    title: 'Data Exposure via API',
    description: 'API misconfiguration exposed transaction data temporarily',
    severity: 'critical',
    affectedRecords: 350,
    dataTypes: ['Transaction History', 'Account Numbers'],
    discoveryDate: '2024-10-02T14:15:00Z',
    reportedDate: '2024-10-02T15:00:00Z',
    status: 'under-investigation',
    notificationStatus: 'in-progress',
    remediation: 'API disabled, security audit ongoing',
    resolutionDate: null
  },
  {
    id: 'BR003',
    title: 'Phishing Attack',
    description: 'Targeted phishing campaign compromised employee credentials',
    severity: 'medium',
    affectedRecords: 85,
    dataTypes: ['Customer Contact Information'],
    discoveryDate: '2024-11-10T11:00:00Z',
    reportedDate: '2024-11-10T13:30:00Z',
    status: 'resolved',
    notificationStatus: 'completed',
    remediation: 'Credentials revoked, MFA enforced, security training conducted',
    resolutionDate: '2024-11-15T09:00:00Z'
  }
];

let auditLogs = [
  {
    id: 'AL001',
    timestamp: '2024-11-25T10:15:30Z',
    user: 'admin@company.com',
    action: 'CONSENT_WITHDRAWN',
    resource: 'Consent CNS003',
    details: 'User Amit Patel withdrew consent for Credit Scoring',
    ipAddress: '192.168.1.15',
    status: 'success'
  },
  {
    id: 'AL002',
    timestamp: '2024-11-25T09:45:12Z',
    user: 'compliance@company.com',
    action: 'DATA_SUBJECT_REQUEST_CREATED',
    resource: 'Request DSR003',
    details: 'Erasure request created for user Amit Patel',
    ipAddress: '192.168.1.22',
    status: 'success'
  },
  {
    id: 'AL003',
    timestamp: '2024-11-25T08:30:00Z',
    user: 'system',
    action: 'BREACH_INCIDENT_LOGGED',
    resource: 'Breach BR002',
    details: 'New data breach incident logged - API misconfiguration',
    ipAddress: 'internal',
    status: 'success'
  },
  {
    id: 'AL004',
    timestamp: '2024-11-24T16:20:45Z',
    user: 'admin@company.com',
    action: 'DATA_INVENTORY_UPDATED',
    resource: 'Inventory DI001',
    details: 'Updated retention policy for PII data',
    ipAddress: '192.168.1.15',
    status: 'success'
  },
  {
    id: 'AL005',
    timestamp: '2024-11-24T14:10:33Z',
    user: 'compliance@company.com',
    action: 'CONSENT_GRANTED',
    resource: 'Consent CNS005',
    details: 'New consent granted by Vikram Singh for Analytics',
    ipAddress: '192.168.1.22',
    status: 'success'
  },
  {
    id: 'AL006',
    timestamp: '2024-11-24T11:05:18Z',
    user: 'admin@company.com',
    action: 'DATA_SUBJECT_REQUEST_COMPLETED',
    resource: 'Request DSR001',
    details: 'Access request completed for Rajesh Kumar',
    ipAddress: '192.168.1.15',
    status: 'success'
  }
];

module.exports = {
  consents,
  dataSubjectRequests,
  dataInventory,
  breaches,
  auditLogs
};


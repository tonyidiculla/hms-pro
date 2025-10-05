-- Seed data for platform_roles and user_to_role_assignment tables
-- This script populates the role management system with sample data

-- Insert platform roles
INSERT INTO master_data.platform_roles (
    role_id, role_name, role_description, is_active, permissions, created_at, updated_at
) VALUES 
    (
        'role-admin',
        'Administrator',
        'Full system access and management capabilities',
        true,
        '{
            "manage_users": true,
            "manage_roles": true,
            "manage_organizations": true,
            "view_reports": true,
            "manage_system": true,
            "clinical_access": true,
            "financial_access": true,
            "manage_appointments": true,
            "prescribe_medication": true,
            "view_medical_records": true
        }'::jsonb,
        NOW(),
        NOW()
    ),
    (
        'role-manager',
        'Practice Manager',
        'Practice management and staff coordination',
        true,
        '{
            "manage_staff": true,
            "view_reports": true,
            "manage_appointments": true,
            "financial_access": true,
            "clinical_access": false,
            "prescribe_medication": false,
            "view_medical_records": true,
            "process_payments": true
        }'::jsonb,
        NOW(),
        NOW()
    ),
    (
        'role-veterinarian',
        'Veterinarian',
        'Clinical diagnosis and treatment authority',
        true,
        '{
            "clinical_access": true,
            "prescribe_medication": true,
            "view_medical_records": true,
            "manage_appointments": true,
            "financial_access": false,
            "manage_users": false,
            "view_reports": true
        }'::jsonb,
        NOW(),
        NOW()
    ),
    (
        'role-technician',
        'Veterinary Technician',
        'Clinical support and patient care',
        true,
        '{
            "clinical_access": true,
            "view_medical_records": true,
            "manage_appointments": true,
            "prescribe_medication": false,
            "financial_access": false,
            "manage_users": false,
            "view_reports": false
        }'::jsonb,
        NOW(),
        NOW()
    ),
    (
        'role-receptionist',
        'Receptionist',
        'Front desk operations and customer service',
        true,
        '{
            "manage_appointments": true,
            "view_basic_info": true,
            "process_payments": true,
            "clinical_access": false,
            "financial_access": false,
            "prescribe_medication": false,
            "view_medical_records": false
        }'::jsonb,
        NOW(),
        NOW()
    ),
    (
        'role-staff',
        'Staff',
        'Basic staff access and limited functionality',
        true,
        '{
            "view_basic_info": true,
            "clinical_access": false,
            "financial_access": false,
            "manage_appointments": false,
            "prescribe_medication": false,
            "view_medical_records": false
        }'::jsonb,
        NOW(),
        NOW()
    )
ON CONFLICT (role_id) DO UPDATE SET
    role_name = EXCLUDED.role_name,
    role_description = EXCLUDED.role_description,
    permissions = EXCLUDED.permissions,
    updated_at = NOW();

-- Create sample user profiles if they don't exist
-- Note: In production, users would be created through the authentication system
INSERT INTO master_data.profiles (
    user_id, organization_id, first_name, last_name, email, role, is_active, created_at, updated_at
) VALUES 
    (
        'test-admin-user-id',
        (SELECT organization_id FROM org_master LIMIT 1),
        'Dr. Sarah',
        'Johnson',
        'sarah.johnson@abcvet.com',
        'admin',
        true,
        NOW(),
        NOW()
    ),
    (
        'test-manager-user-id',
        (SELECT organization_id FROM org_master LIMIT 1),
        'Mike',
        'Chen',
        'mike.chen@abcvet.com',
        'manager',
        true,
        NOW(),
        NOW()
    ),
    (
        'test-vet-user-id',
        (SELECT organization_id FROM org_master LIMIT 1),
        'Dr. Emily',
        'Rodriguez',
        'emily.rodriguez@abcvet.com',
        'veterinarian',
        true,
        NOW(),
        NOW()
    ),
    (
        'test-tech-user-id',
        (SELECT organization_id FROM org_master LIMIT 1),
        'James',
        'Wilson',
        'james.wilson@abcvet.com',
        'technician',
        true,
        NOW(),
        NOW()
    )
ON CONFLICT (user_id) DO NOTHING;

-- Assign roles to users
INSERT INTO master_data.user_to_role_assignment (
    assignment_id, user_id, role_id, organization_id, assigned_by, assigned_at, is_active, created_at, updated_at
) VALUES 
    (
        gen_random_uuid(),
        'test-admin-user-id',
        'role-admin',
        (SELECT organization_id FROM org_master LIMIT 1),
        'test-admin-user-id',
        NOW(),
        true,
        NOW(),
        NOW()
    ),
    (
        gen_random_uuid(),
        'test-manager-user-id',
        'role-manager',
        (SELECT organization_id FROM org_master LIMIT 1),
        'test-admin-user-id',
        NOW(),
        true,
        NOW(),
        NOW()
    ),
    (
        gen_random_uuid(),
        'test-vet-user-id',
        'role-veterinarian',
        (SELECT organization_id FROM org_master LIMIT 1),
        'test-admin-user-id',
        NOW(),
        true,
        NOW(),
        NOW()
    ),
    (
        gen_random_uuid(),
        'test-tech-user-id',
        'role-technician',
        (SELECT organization_id FROM org_master LIMIT 1),
        'test-admin-user-id',
        NOW(),
        true,
        NOW(),
        NOW()
    )
ON CONFLICT (assignment_id) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_to_role_assignment_user_id ON master_data.user_to_role_assignment(user_id);
CREATE INDEX IF NOT EXISTS idx_user_to_role_assignment_role_id ON master_data.user_to_role_assignment(role_id);
CREATE INDEX IF NOT EXISTS idx_user_to_role_assignment_active ON master_data.user_to_role_assignment(is_active);
CREATE INDEX IF NOT EXISTS idx_platform_roles_active ON master_data.platform_roles(is_active);

-- Verify the data
SELECT 
    p.role_name,
    p.role_description,
    p.is_active,
    COUNT(ura.user_id) as assigned_users
FROM master_data.platform_roles p
LEFT JOIN master_data.user_to_role_assignment ura ON p.role_id = ura.role_id AND ura.is_active = true
GROUP BY p.role_id, p.role_name, p.role_description, p.is_active
ORDER BY p.role_name;
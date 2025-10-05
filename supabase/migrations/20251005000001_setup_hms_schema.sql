-- HMS Pro Database Schema Migrations
-- This file can be executed via Supabase VS Code extension

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create master_data schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS master_data;

-- Grant usage on master_data schema
GRANT USAGE ON SCHEMA master_data TO anon, authenticated;

-- Create or update profiles table in master_data schema
CREATE TABLE IF NOT EXISTS master_data.profiles (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    user_platform_id TEXT UNIQUE NOT NULL,
    organization_id UUID,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create or update roles_master table
CREATE TABLE IF NOT EXISTS master_data.roles_master (
    role_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_name TEXT NOT NULL UNIQUE,
    role_description TEXT,
    role_permissions JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create or update user_to_role_assignment table  
CREATE TABLE IF NOT EXISTS master_data.user_to_role_assignment (
    assignment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES master_data.profiles(user_id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES master_data.roles_master(role_id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES master_data.profiles(user_id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_platform_id ON master_data.profiles(user_platform_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON master_data.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_active ON master_data.profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_role_assignments_user_id ON master_data.user_to_role_assignment(user_id);
CREATE INDEX IF NOT EXISTS idx_role_assignments_role_id ON master_data.user_to_role_assignment(role_id);
CREATE INDEX IF NOT EXISTS idx_role_assignments_active ON master_data.user_to_role_assignment(is_active);

-- Grant SELECT permissions on tables
GRANT SELECT ON ALL TABLES IN SCHEMA master_data TO anon, authenticated;

-- Create trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION master_data.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS update_profiles_updated_at ON master_data.profiles;
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON master_data.profiles 
    FOR EACH ROW EXECUTE FUNCTION master_data.update_updated_at_column();

DROP TRIGGER IF EXISTS update_roles_updated_at ON master_data.roles_master;
CREATE TRIGGER update_roles_updated_at 
    BEFORE UPDATE ON master_data.roles_master 
    FOR EACH ROW EXECUTE FUNCTION master_data.update_updated_at_column();

DROP TRIGGER IF EXISTS update_assignments_updated_at ON master_data.user_to_role_assignment;
CREATE TRIGGER update_assignments_updated_at 
    BEFORE UPDATE ON master_data.user_to_role_assignment 
    FOR EACH ROW EXECUTE FUNCTION master_data.update_updated_at_column();

-- Insert default roles if they don't exist
INSERT INTO master_data.roles_master (role_name, role_description, role_permissions) 
VALUES 
    ('Super Admin', 'Full system access with all permissions', '{"all": true}'),
    ('Admin', 'Administrative access with most permissions', '{"admin": true, "users": true, "settings": true}'),
    ('Manager', 'Management level access', '{"manage": true, "view": true, "reports": true}'),
    ('Staff', 'Basic staff access', '{"view": true, "basic": true}'),
    ('Vet', 'Veterinarian access', '{"medical": true, "patients": true, "treatments": true}'),
    ('Nurse', 'Veterinary nurse access', '{"patients": true, "basic_medical": true}'),
    ('Receptionist', 'Front desk access', '{"appointments": true, "basic": true}')
ON CONFLICT (role_name) DO NOTHING;

-- Create sample admin user if needed for testing
INSERT INTO master_data.profiles (
    first_name, 
    last_name, 
    email, 
    user_platform_id, 
    is_active
) VALUES (
    'HMS',
    'Administrator', 
    'admin@hms-pro.com', 
    'H00000001', 
    true
) ON CONFLICT (user_platform_id) DO NOTHING;

-- Assign Super Admin role to the admin user
INSERT INTO master_data.user_to_role_assignment (user_id, role_id)
SELECT 
    p.user_id,
    r.role_id
FROM master_data.profiles p
CROSS JOIN master_data.roles_master r
WHERE p.user_platform_id = 'H00000001' 
    AND r.role_name = 'Super Admin'
ON CONFLICT (user_id, role_id) DO NOTHING;
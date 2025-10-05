-- Master Data Profiles Table
-- This table stores user profiles linked to organizations and roles

CREATE TABLE IF NOT EXISTS master_data.profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES org_master(organization_id) ON DELETE CASCADE,
    
    -- Personal Information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    
    -- Professional Information
    role VARCHAR(50) NOT NULL DEFAULT 'staff',
    department VARCHAR(100),
    job_title VARCHAR(100),
    employee_id VARCHAR(50),
    license_number VARCHAR(100),
    
    -- Access Control
    is_active BOOLEAN DEFAULT true,
    permissions JSONB DEFAULT '{}',
    last_login_at TIMESTAMP WITH TIME ZONE,
    
    -- Address Information
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'United States',
    postal_code VARCHAR(20),
    
    -- System Fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES master_data.profiles(id),
    updated_by UUID REFERENCES master_data.profiles(id),
    
    -- Constraints
    CONSTRAINT profiles_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT profiles_role_valid CHECK (role IN ('admin', 'manager', 'veterinarian', 'technician', 'receptionist', 'staff'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON master_data.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_organization_id ON master_data.profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON master_data.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON master_data.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_active ON master_data.profiles(is_active);

-- Row Level Security (RLS)
ALTER TABLE master_data.profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile" ON master_data.profiles
    FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON master_data.profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Organization admins can read all profiles in their organization
CREATE POLICY "Org admins can read org profiles" ON master_data.profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM master_data.profiles p
            WHERE p.user_id = auth.uid()
            AND p.organization_id = profiles.organization_id
            AND p.role IN ('admin', 'manager')
        )
    );

-- Policy: Organization admins can manage profiles in their organization
CREATE POLICY "Org admins can manage org profiles" ON master_data.profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM master_data.profiles p
            WHERE p.user_id = auth.uid()
            AND p.organization_id = profiles.organization_id
            AND p.role IN ('admin', 'manager')
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON master_data.profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile after user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO master_data.profiles (user_id, email, first_name, last_name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
        COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'role', 'staff')
    );
    RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Sample data for testing
INSERT INTO master_data.profiles (
    user_id, organization_id, first_name, last_name, email, role, job_title, phone
) VALUES 
    (gen_random_uuid(), (SELECT organization_id FROM org_master LIMIT 1), 'Dr. Sarah', 'Johnson', 'sarah.johnson@abcvet.com', 'admin', 'Chief Veterinarian', '+1-555-0101'),
    (gen_random_uuid(), (SELECT organization_id FROM org_master LIMIT 1), 'Mike', 'Chen', 'mike.chen@abcvet.com', 'manager', 'Practice Manager', '+1-555-0102'),
    (gen_random_uuid(), (SELECT organization_id FROM org_master LIMIT 1), 'Dr. Emily', 'Rodriguez', 'emily.rodriguez@abcvet.com', 'veterinarian', 'Veterinarian', '+1-555-0103'),
    (gen_random_uuid(), (SELECT organization_id FROM org_master LIMIT 1), 'James', 'Wilson', 'james.wilson@abcvet.com', 'technician', 'Veterinary Technician', '+1-555-0104');
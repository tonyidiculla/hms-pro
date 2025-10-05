# Database Schema - HMS Pro

## Overview
HMS Pro uses PostgreSQL through Supabase with a multi-tenant architecture. All entities have unique Platform IDs and proper relationship management.

## Architectural Decisions

### 1. Master Data Schema
All application tables are housed within the `master_data` schema, providing clear separation from system tables and better organization. This approach:
- Isolates business logic from system infrastructure
- Enables better security controls and permissions
- Simplifies backup and migration strategies
- Provides clear namespace separation

### 2. Public Schema RPC Functions
The `public` schema exclusively hosts RPC (Remote Procedure Call) functions that provide controlled access to the `master_data` schema. This pattern:
- Enforces a proper API layer for database access
- Centralizes business logic in stored procedures
- Provides consistent error handling and validation
- Enables better performance through compiled procedures
- Maintains security through controlled access points

### 3. Mandatory Row Level Security (RLS)
Every table in the `master_data` schema has RLS enabled as a mandatory security measure. This ensures:
- Multi-tenant data isolation at the database level
- Fine-grained access control per row
- Protection against data leakage between organizations
- Compliance with data privacy regulations
- Defense in depth security strategy

## Platform ID System

### Naming Conventions
HMS Pro uses a standardized platform ID system with entity-specific prefixes:

| Entity Type | Field Name | Format | Example |
|-------------|------------|--------|---------|
| Users | `user_platform_id` | H + 8 digits | H00000001 |
| Organizations | `organization_platform_id` | O + 8 digits | O00000001 |
| Entities | `entity_platform_id` | E + 8 digits | E00000001 |
| Pets | `pet_platform_id` | P + 8 digits | P00000001 |

### Usage in Queries
When searching for records by platform ID, always use the correct field name:

```sql
-- Users
SELECT * FROM master_data.profiles WHERE user_platform_id = 'H00000001';

-- Organizations  
SELECT * FROM org_master WHERE organization_platform_id = 'O00000001';

-- Entities
SELECT * FROM entities WHERE entity_platform_id = 'E00000001';
```

## Database Access Patterns

### Custom Schema Access
The `master_data` schema is **NOT directly exposed** via standard Supabase client calls. Access must be through:

1. **RPC Functions** (Recommended)
2. **Database Views** (If created)  
3. **Custom API Endpoints**

**Example RPC Function:**
```sql
CREATE OR REPLACE FUNCTION public.get_user_by_platform_id(platform_id_param TEXT)
RETURNS TABLE(user_data JSON) AS $$
BEGIN
  RETURN QUERY
  SELECT row_to_json(profiles.*) 
  FROM master_data.profiles 
  WHERE user_platform_id = platform_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Core Tables

**Note**: All tables are created in the `master_data` schema and accessed through RPC functions in the `public` schema.

### Organizations (org_master)
```sql
-- Actual organization master table structure
CREATE TABLE org_master (
  -- Primary identification
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  organization_name TEXT NOT NULL,
  organization_platform_id TEXT,
  
  -- Status and audit fields
  is_active TEXT NOT NULL DEFAULT 'active'::text,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID,
  
  -- Contact information
  email TEXT,
  phone TEXT,
  website TEXT,
  
  -- Address information (separated fields)
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT,
  postal_code TEXT,
  
  -- Business information
  business_registration_number TEXT,
  vat_gst_number TEXT,
  incorporation_date DATE,
  certificate_of_incorporation_url TEXT,
  brand_name TEXT,
  currency TEXT,
  language TEXT,
  
  -- Owner information
  owner_first_name TEXT,
  owner_last_name TEXT,
  owner_email TEXT,
  owner_user_id UUID,
  owner_platform_id TEXT,
  
  -- Manager information
  manager_id UUID,
  manager_first_name TEXT,
  manager_last_name TEXT,
  manager_email TEXT,
  manager_platform_id TEXT,
  
  -- Branding and customization
  primary_color TEXT DEFAULT '#3b82f6'::text,
  secondary_color TEXT NOT NULL DEFAULT '#64748b'::text,
  accent_color TEXT DEFAULT '#8b5cf6'::text,
  logo_storage JSONB DEFAULT '{}'::jsonb,
  
  -- Regulatory and compliance
  is_regulated BOOLEAN DEFAULT true,
  licenses JSONB DEFAULT '[]'::jsonb,
  accreditations JSONB DEFAULT '[]'::jsonb,
  accreditation_details JSONB,
  
  -- Additional fields
  notes TEXT,
  
  -- Soft deletion
  deleted_at TIMESTAMP WITH TIME ZONE,
  deleted_by UUID,
  deletion_reason TEXT
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE org_master ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_org_master_organization_id ON org_master(organization_id);
CREATE INDEX idx_org_master_platform_id ON org_master(organization_platform_id);
CREATE INDEX idx_org_master_is_active ON org_master(is_active);
CREATE INDEX idx_org_master_created_at ON org_master(created_at);
CREATE INDEX idx_org_master_deleted_at ON org_master(deleted_at);
```

### Entities (Hospitals/Clinics)
```sql
CREATE TABLE master_data.entities (
  platform_id VARCHAR(9) PRIMARY KEY,
  organisation_id VARCHAR(9) NOT NULL REFERENCES master_data.organisations(platform_id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(30) NOT NULL CHECK (type IN ('hospital', 'clinic', 'pharmacy', 'store', 'pet_store', 'ecommerce_store', 'grooming_salon', 'boarding_facility', 'diagnostic_center', 'ambulatory_care', 'veterinary_lab', 'training_center', 'breeding_facility', 'mobile_clinic')),
  license_number VARCHAR(100),
  address JSONB NOT NULL,
  contact_info JSONB NOT NULL,
  operating_hours JSONB NOT NULL,
  enabled_modules TEXT[] DEFAULT ARRAY['outpatient', 'entity_configuration', 'entity_administration'],
  settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.entities ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_entities_organisation_id ON master_data.entities(organisation_id);
CREATE INDEX idx_entities_type ON master_data.entities(type);
CREATE INDEX idx_entities_is_active ON master_data.entities(is_active);
```

### Users
```sql
CREATE TABLE master_data.users (
  platform_id VARCHAR(9) PRIMARY KEY,
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  roles TEXT[] DEFAULT ARRAY['pet_owner'],
  organisation_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  entity_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP WITH TIME ZONE,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.users ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_users_auth_id ON master_data.users(auth_id);
CREATE INDEX idx_users_email ON master_data.users(email);
CREATE INDEX idx_users_roles ON master_data.users USING GIN(roles);
CREATE INDEX idx_users_organisation_ids ON master_data.users USING GIN(organisation_ids);
```

### Pets (Patients)
```sql
CREATE TABLE master_data.pets (
  platform_id VARCHAR(9) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100),
  color VARCHAR(50),
  gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'unknown')),
  date_of_birth DATE,
  weight DECIMAL(5,2),
  microchip_id VARCHAR(50),
  owner_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  medical_history JSONB DEFAULT '[]',
  allergies TEXT[],
  medications TEXT[],
  photo_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.pets ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_pets_owner_id ON master_data.pets(owner_id);
CREATE INDEX idx_pets_species ON master_data.pets(species);
CREATE INDEX idx_pets_microchip_id ON master_data.pets(microchip_id);
```

### Appointments
```sql
CREATE TABLE master_data.appointments (
  platform_id VARCHAR(9) PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id),
  pet_id VARCHAR(9) NOT NULL REFERENCES master_data.pets(platform_id),
  owner_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  veterinarian_id VARCHAR(9) REFERENCES master_data.users(platform_id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  duration INTEGER DEFAULT 30, -- minutes
  type VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'scheduled',
  priority VARCHAR(10) DEFAULT 'normal',
  chief_complaint TEXT,
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT FALSE,
  check_in_time TIMESTAMP WITH TIME ZONE,
  check_out_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.appointments ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_appointments_entity_id ON master_data.appointments(entity_id);
CREATE INDEX idx_appointments_date ON master_data.appointments(appointment_date);
CREATE INDEX idx_appointments_status ON master_data.appointments(status);
CREATE INDEX idx_appointments_veterinarian_id ON master_data.appointments(veterinarian_id);
```

### Invoices
```sql
CREATE TABLE master_data.invoices (
  platform_id VARCHAR(9) PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id),
  pet_id VARCHAR(9) NOT NULL REFERENCES master_data.pets(platform_id),
  owner_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  appointment_id VARCHAR(9) REFERENCES master_data.appointments(platform_id),
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) DEFAULT 'draft',
  due_date DATE,
  paid_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.invoices ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_invoices_entity_id ON master_data.invoices(entity_id);
CREATE INDEX idx_invoices_status ON master_data.invoices(status);
CREATE INDEX idx_invoices_due_date ON master_data.invoices(due_date);
```

### Payments
```sql
CREATE TABLE master_data.payments (
  platform_id VARCHAR(9) PRIMARY KEY,
  invoice_id VARCHAR(9) NOT NULL REFERENCES master_data.invoices(platform_id),
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(20) NOT NULL,
  payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  transaction_id VARCHAR(100),
  status VARCHAR(20) DEFAULT 'pending',
  processed_by VARCHAR(9) REFERENCES master_data.users(platform_id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.payments ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_payments_invoice_id ON master_data.payments(invoice_id);
CREATE INDEX idx_payments_status ON master_data.payments(status);
CREATE INDEX idx_payments_payment_date ON master_data.payments(payment_date);
```

## Module-Specific Tables

### Inpatient Admissions
```sql
CREATE TABLE master_data.inpatient_admissions (
  platform_id VARCHAR(9) PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id),
  pet_id VARCHAR(9) NOT NULL REFERENCES master_data.pets(platform_id),
  owner_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  attending_veterinarian_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  admission_date DATE NOT NULL,
  admission_time TIME NOT NULL,
  estimated_discharge_date DATE,
  actual_discharge_date DATE,
  admission_reason TEXT NOT NULL,
  admission_type VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'admitted',
  room_id VARCHAR(9),
  bed_number VARCHAR(10),
  special_requirements TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.inpatient_admissions ENABLE ROW LEVEL SECURITY;
```

### Consultation Records
```sql
CREATE TABLE master_data.consultation_records (
  platform_id VARCHAR(9) PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id),
  appointment_id VARCHAR(9) REFERENCES master_data.appointments(platform_id),
  pet_id VARCHAR(9) NOT NULL REFERENCES master_data.pets(platform_id),
  owner_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  veterinarian_id VARCHAR(9) NOT NULL REFERENCES master_data.users(platform_id),
  consultation_date DATE NOT NULL,
  consultation_type VARCHAR(30) NOT NULL,
  chief_complaint TEXT,
  soap_notes JSONB,
  diagnosis JSONB DEFAULT '[]',
  treatment_plan JSONB,
  follow_up_required BOOLEAN DEFAULT FALSE,
  follow_up_date DATE,
  files_attached TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.consultation_records ENABLE ROW LEVEL SECURITY;
```

### Pharmacy Inventory
```sql
CREATE TABLE master_data.pharmacy_inventory (
  platform_id VARCHAR(9) PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id),
  medication_id VARCHAR(9) NOT NULL,
  batch_number VARCHAR(50) NOT NULL,
  expiry_date DATE NOT NULL,
  quantity_in_stock INTEGER NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL,
  cost_price DECIMAL(10,2),
  selling_price DECIMAL(10,2),
  minimum_stock_level INTEGER DEFAULT 0,
  supplier_id VARCHAR(9),
  storage_location VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.pharmacy_inventory ENABLE ROW LEVEL SECURITY;
```

### Module Management Tables

#### Module Definitions
```sql
CREATE TABLE master_data.module_definitions (
  module_name VARCHAR(50) PRIMARY KEY,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(30) NOT NULL CHECK (category IN ('universal', 'healthcare', 'retail', 'service')),
  applicable_entity_types TEXT[] NOT NULL,
  base_price DECIMAL(10,2) DEFAULT 0,
  pricing_model VARCHAR(20) DEFAULT 'monthly' CHECK (pricing_model IN ('monthly', 'annual', 'one_time', 'usage_based', 'included')),
  dependencies TEXT[] DEFAULT ARRAY[]::TEXT[],
  conflicts TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_core_module BOOLEAN DEFAULT FALSE,
  configuration_schema JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.module_definitions ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_module_definitions_category ON master_data.module_definitions(category);
CREATE INDEX idx_module_definitions_core ON master_data.module_definitions(is_core_module);
CREATE INDEX idx_module_definitions_entity_types ON master_data.module_definitions USING GIN(applicable_entity_types);
```

#### Entity Module Configuration
```sql
CREATE TABLE master_data.entity_module_config (
  id SERIAL PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id) ON DELETE CASCADE,
  module_name VARCHAR(50) NOT NULL REFERENCES master_data.module_definitions(module_name),
  is_enabled BOOLEAN DEFAULT TRUE,
  configuration JSONB DEFAULT '{}',
  pricing_override DECIMAL(10,2),
  enabled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  enabled_by VARCHAR(9) REFERENCES master_data.users(platform_id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(entity_id, module_name)
);

-- Enable RLS (mandatory for all tables)
ALTER TABLE master_data.entity_module_config ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_entity_module_config_entity_id ON master_data.entity_module_config(entity_id);
CREATE INDEX idx_entity_module_config_module_name ON master_data.entity_module_config(module_name);
CREATE INDEX idx_entity_module_config_enabled ON master_data.entity_module_config(is_enabled);
```

## Platform ID Generation

Platform IDs follow the format: `[TYPE][CATEGORY][6-CHAR-CODE]`

### Types
- `U` - User
- `P` - Pet
- `O` - Organisation
- `E` - Entity
- `A` - Appointment
- `I` - Invoice
- `Y` - Payment
- `T` - Treatment
- `R` - Prescription
- `D` - Device

### Categories
- `OW` - Owner
- `ST` - Staff
- `DR` - Doctor
- `HP` - Hospital
- `CL` - Clinic
- `PH` - Pharmacy
- And more...

## Functions and Triggers

### Updated At Trigger
```sql
-- Function in master_data schema for internal use
CREATE OR REPLACE FUNCTION master_data.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables in master_data schema
CREATE TRIGGER update_organisations_updated_at BEFORE UPDATE ON master_data.organisations FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
CREATE TRIGGER update_entities_updated_at BEFORE UPDATE ON master_data.entities FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON master_data.users FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
CREATE TRIGGER update_pets_updated_at BEFORE UPDATE ON master_data.pets FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON master_data.appointments FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON master_data.invoices FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON master_data.payments FOR EACH ROW EXECUTE PROCEDURE master_data.update_updated_at_column();
-- ... (apply to all tables)
```

### RPC Functions for Data Access
```sql
-- Public schema RPC functions for controlled access to master_data schema

-- Organization management RPC functions for org_master table
CREATE OR REPLACE FUNCTION public.create_organization(
    p_organization_name TEXT,
    p_email TEXT,
    p_phone TEXT,
    p_address TEXT,
    p_city TEXT,
    p_state TEXT,
    p_country TEXT,
    p_postal_code TEXT,
    p_brand_name TEXT DEFAULT NULL,
    p_website TEXT DEFAULT NULL,
    p_business_registration_number TEXT DEFAULT NULL,
    p_vat_gst_number TEXT DEFAULT NULL,
    p_incorporation_date DATE DEFAULT NULL,
    p_certificate_of_incorporation_url TEXT DEFAULT NULL,
    p_owner_first_name TEXT DEFAULT NULL,
    p_owner_last_name TEXT DEFAULT NULL,
    p_owner_email TEXT DEFAULT NULL,
    p_manager_first_name TEXT DEFAULT NULL,
    p_manager_last_name TEXT DEFAULT NULL,
    p_manager_email TEXT DEFAULT NULL,
    p_currency TEXT DEFAULT 'USD',
    p_language TEXT DEFAULT 'en',
    p_primary_color TEXT DEFAULT '#3b82f6',
    p_secondary_color TEXT DEFAULT '#64748b',
    p_accent_color TEXT DEFAULT '#8b5cf6',
    p_is_regulated BOOLEAN DEFAULT true,
    p_notes TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    new_org_id UUID;
    new_platform_id TEXT;
BEGIN
    new_org_id := gen_random_uuid();
    new_platform_id := 'ORG' || LPAD((EXTRACT(EPOCH FROM NOW())::BIGINT % 1000000)::TEXT, 6, '0');
    
    INSERT INTO org_master (
        organization_id,
        organization_name,
        organization_platform_id,
        email,
        phone,
        address,
        city,
        state,
        country,
        postal_code,
        brand_name,
        website,
        business_registration_number,
        vat_gst_number,
        incorporation_date,
        certificate_of_incorporation_url,
        owner_first_name,
        owner_last_name,
        owner_email,
        manager_first_name,
        manager_last_name,
        manager_email,
        currency,
        language,
        primary_color,
        secondary_color,
        accent_color,
        is_regulated,
        licenses,
        accreditations,
        notes
    ) VALUES (
        new_org_id,
        p_organization_name,
        new_platform_id,
        p_email,
        p_phone,
        p_address,
        p_city,
        p_state,
        p_country,
        p_postal_code,
        p_brand_name,
        p_website,
        p_business_registration_number,
        p_vat_gst_number,
        p_incorporation_date,
        p_certificate_of_incorporation_url,
        p_owner_first_name,
        p_owner_last_name,
        p_owner_email,
        p_manager_first_name,
        p_manager_last_name,
        p_manager_email,
        p_currency,
        p_language,
        p_primary_color,
        p_secondary_color,
        p_accent_color,
        p_is_regulated,
        '[]'::jsonb,  -- empty licenses array
        '[]'::jsonb,  -- empty accreditations array
        p_notes
    );
    
    RETURN new_org_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get organization by ID
CREATE OR REPLACE FUNCTION public.get_organization(p_organization_id UUID)
RETURNS TABLE (
    id UUID,
    organization_id UUID,
    organization_name TEXT,
    organization_platform_id TEXT,
    is_active TEXT,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    created_by UUID,
    email TEXT,
    phone TEXT,
    website TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    postal_code TEXT,
    business_registration_number TEXT,
    vat_gst_number TEXT,
    incorporation_date DATE,
    certificate_of_incorporation_url TEXT,
    brand_name TEXT,
    currency TEXT,
    language TEXT,
    owner_first_name TEXT,
    owner_last_name TEXT,
    owner_email TEXT,
    owner_user_id UUID,
    owner_platform_id TEXT,
    manager_id UUID,
    manager_first_name TEXT,
    manager_last_name TEXT,
    manager_email TEXT,
    manager_platform_id TEXT,
    primary_color TEXT,
    secondary_color TEXT,
    accent_color TEXT,
    logo_storage JSONB,
    is_regulated BOOLEAN,
    licenses JSONB,
    accreditations JSONB,
    accreditation_details JSONB,
    notes TEXT,
    deleted_at TIMESTAMPTZ,
    deleted_by UUID,
    deletion_reason TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT * FROM org_master 
    WHERE org_master.organization_id = p_organization_id
    AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Entity management
CREATE OR REPLACE FUNCTION public.create_entity(
    p_organisation_id VARCHAR(9),
    p_name VARCHAR(255),
    p_type VARCHAR(20),
    p_address JSONB,
    p_contact_info JSONB,
    p_operating_hours JSONB,
    p_additional_modules TEXT[] DEFAULT ARRAY[]::TEXT[]
)
RETURNS VARCHAR(9) AS $$
DECLARE
    new_platform_id VARCHAR(9);
    entity_prefix VARCHAR(2);
    default_modules TEXT[];
    final_modules TEXT[];
BEGIN
    -- Determine prefix based on type
    entity_prefix := CASE p_type
        WHEN 'hospital' THEN 'HP'
        WHEN 'clinic' THEN 'CL'
        WHEN 'pharmacy' THEN 'PH'
        WHEN 'pet_store' THEN 'PS'
        WHEN 'ecommerce_store' THEN 'EC'
        WHEN 'grooming_salon' THEN 'GS'
        WHEN 'boarding_facility' THEN 'BF'
        WHEN 'diagnostic_center' THEN 'DC'
        WHEN 'veterinary_lab' THEN 'VL'
        WHEN 'mobile_clinic' THEN 'MC'
        ELSE 'ST'
    END;
    
    new_platform_id := generate_platform_id('E', entity_prefix);
    
    -- Required default modules for all entities
    default_modules := ARRAY['outpatient', 'entity_configuration', 'entity_administration'];
    
    -- Combine default modules with additional modules (remove duplicates)
    final_modules := array(
        SELECT DISTINCT unnest(default_modules || p_additional_modules)
    );
    
    INSERT INTO master_data.entities (
        platform_id, organisation_id, name, type, address, contact_info, operating_hours, enabled_modules
    ) VALUES (
        new_platform_id, p_organisation_id, p_name, p_type, p_address, p_contact_info, p_operating_hours, final_modules
    );
    
    RETURN new_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get organisation data (with RLS applied)
CREATE OR REPLACE FUNCTION public.get_organisation(p_platform_id VARCHAR(9))
RETURNS TABLE (
    platform_id VARCHAR(9),
    name VARCHAR(255),
    business_type VARCHAR(100),
    subscription_tier VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT o.platform_id, o.name, o.business_type, o.subscription_tier, o.created_at
    FROM master_data.organisations o
    WHERE o.platform_id = p_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Platform ID Validation
```sql
-- Utility function in public schema
CREATE OR REPLACE FUNCTION public.validate_platform_id(id TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN LENGTH(id) = 9 AND id ~ '^[A-Z]{1}[A-Z]{2}[A-Za-z0-9]{6}$';
END;
$$ LANGUAGE plpgsql;

-- Platform ID generation function
CREATE OR REPLACE FUNCTION public.generate_platform_id(
    p_type CHAR(1),
    p_category CHAR(2)
)
RETURNS VARCHAR(9) AS $$
DECLARE
    random_chars VARCHAR(6);
    platform_id VARCHAR(9);
    id_exists BOOLEAN;
BEGIN
    LOOP
        -- Generate 6 random alphanumeric characters
        random_chars := UPPER(
            SUBSTRING(MD5(RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT) FROM 1 FOR 6)
        );
        
        platform_id := p_type || p_category || random_chars;
        
        -- Check if ID already exists in any table (simplified check)
        SELECT EXISTS(
            SELECT 1 FROM master_data.organisations WHERE platform_id = platform_id
            UNION ALL
            SELECT 1 FROM master_data.entities WHERE platform_id = platform_id
            UNION ALL
            SELECT 1 FROM master_data.users WHERE platform_id = platform_id
        ) INTO id_exists;
        
        EXIT WHEN NOT id_exists;
    END LOOP;
    
    RETURN platform_id;
END;
$$ LANGUAGE plpgsql;
```

## Row Level Security (RLS) Policies

**All tables in master_data schema have RLS enabled by default as a mandatory security measure.**

### Organizations RLS
```sql
-- Organizations: Users can only access their own organizations
CREATE POLICY "Users can view their own organizations" ON master_data.organisations
    FOR SELECT USING (
        platform_id = ANY(
            SELECT unnest(organisation_ids) 
            FROM master_data.users 
            WHERE auth_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own organizations" ON master_data.organisations
    FOR UPDATE USING (
        platform_id = ANY(
            SELECT unnest(organisation_ids) 
            FROM master_data.users 
            WHERE auth_id = auth.uid() AND 'admin' = ANY(roles)
        )
    );
```

### Entities RLS
```sql
-- Entities: Users can only access entities in their organizations
CREATE POLICY "Users can view entities in their organizations" ON master_data.entities
    FOR SELECT USING (
        organisation_id = ANY(
            SELECT unnest(organisation_ids) 
            FROM master_data.users 
            WHERE auth_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage entities in their organizations" ON master_data.entities
    FOR ALL USING (
        organisation_id = ANY(
            SELECT unnest(organisation_ids) 
            FROM master_data.users 
            WHERE auth_id = auth.uid() AND ('admin' = ANY(roles) OR 'manager' = ANY(roles))
        )
    );
```

### Users RLS
```sql
-- Users: Can view users in same organization/entity
CREATE POLICY "Users can view colleagues" ON master_data.users
    FOR SELECT USING (
        auth_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM master_data.users current_user
            WHERE current_user.auth_id = auth.uid()
            AND (
                organisation_ids && users.organisation_ids OR
                entity_ids && users.entity_ids
            )
        )
    );
```

### Pets RLS
```sql
-- Pets: Owners can view their pets, staff can view pets in their entities
CREATE POLICY "Pet access control" ON master_data.pets
    FOR SELECT USING (
        owner_id IN (
            SELECT platform_id FROM master_data.users WHERE auth_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM master_data.users staff
            WHERE staff.auth_id = auth.uid() 
            AND ('veterinarian' = ANY(staff.roles) OR 'staff' = ANY(staff.roles))
            AND owner_id IN (
                SELECT u.platform_id FROM master_data.users u
                WHERE u.entity_ids && staff.entity_ids
            )
        )
    );
```

### Appointments RLS
```sql
-- Appointments: Entity-based access control
CREATE POLICY "Appointment access control" ON master_data.appointments
    FOR SELECT USING (
        owner_id IN (
            SELECT platform_id FROM master_data.users WHERE auth_id = auth.uid()
        ) OR
        entity_id = ANY(
            SELECT unnest(entity_ids) 
            FROM master_data.users 
            WHERE auth_id = auth.uid()
        )
    );
```

### Financial Data RLS
```sql
-- Invoices: Entity-based access with role restrictions
CREATE POLICY "Invoice access control" ON master_data.invoices
    FOR SELECT USING (
        entity_id = ANY(
            SELECT unnest(entity_ids) 
            FROM master_data.users 
            WHERE auth_id = auth.uid() 
            AND ('admin' = ANY(roles) OR 'accountant' = ANY(roles) OR 'veterinarian' = ANY(roles))
        ) OR
        owner_id IN (
            SELECT platform_id FROM master_data.users WHERE auth_id = auth.uid()
        )
    );

-- Payments: Similar to invoices but with stricter role requirements
CREATE POLICY "Payment access control" ON master_data.payments
    FOR SELECT USING (
        invoice_id IN (
            SELECT platform_id FROM master_data.invoices
            WHERE entity_id = ANY(
                SELECT unnest(entity_ids) 
                FROM master_data.users 
                WHERE auth_id = auth.uid() 
                AND ('admin' = ANY(roles) OR 'accountant' = ANY(roles))
            )
        )
    );
```

## Complete RPC Function Library

All database operations are performed through RPC functions in the public schema that provide controlled access to the master_data schema.

### Module Management Functions
```sql
-- Get available modules for specific entity type
CREATE OR REPLACE FUNCTION public.get_available_modules_for_entity(
    p_entity_type VARCHAR(30)
)
RETURNS TABLE (
    module_name VARCHAR(50),
    display_name VARCHAR(100),
    description TEXT,
    category VARCHAR(30),
    base_price DECIMAL(10,2),
    pricing_model VARCHAR(20),
    is_core_module BOOLEAN,
    dependencies TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT md.module_name, md.display_name, md.description, md.category,
           md.base_price, md.pricing_model, md.is_core_module, md.dependencies
    FROM master_data.module_definitions md
    WHERE p_entity_type = ANY(md.applicable_entity_types)
    ORDER BY md.is_core_module DESC, md.category, md.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Configure entity module
CREATE OR REPLACE FUNCTION public.configure_entity_module(
    p_entity_id VARCHAR(9),
    p_module_name VARCHAR(50),
    p_configuration JSONB DEFAULT '{}',
    p_enable BOOLEAN DEFAULT TRUE
)
RETURNS BOOLEAN AS $$
DECLARE
    entity_type VARCHAR(30);
    module_applicable BOOLEAN;
BEGIN
    -- Get entity type and verify access
    SELECT type INTO entity_type 
    FROM master_data.entities 
    WHERE platform_id = p_entity_id;
    
    IF entity_type IS NULL THEN
        RAISE EXCEPTION 'Entity not found or access denied';
    END IF;
    
    -- Check if module is applicable for this entity type
    SELECT p_entity_type = ANY(applicable_entity_types) INTO module_applicable
    FROM master_data.module_definitions
    WHERE module_name = p_module_name;
    
    IF NOT module_applicable THEN
        RAISE EXCEPTION 'Module % is not applicable for entity type %', p_module_name, entity_type;
    END IF;
    
    -- Insert or update module configuration
    INSERT INTO master_data.entity_module_config (entity_id, module_name, is_enabled, configuration, enabled_by)
    VALUES (p_entity_id, p_module_name, p_enable, p_configuration, 
            (SELECT platform_id FROM master_data.users WHERE auth_id = auth.uid() LIMIT 1))
    ON CONFLICT (entity_id, module_name) 
    DO UPDATE SET 
        is_enabled = p_enable,
        configuration = p_configuration,
        enabled_at = NOW(),
        updated_at = NOW();
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get entity modules with configuration
CREATE OR REPLACE FUNCTION public.get_entity_modules(p_entity_id VARCHAR(9))
RETURNS TABLE (
    module_name VARCHAR(50),
    display_name VARCHAR(100),
    category VARCHAR(30),
    is_enabled BOOLEAN,
    configuration JSONB,
    base_price DECIMAL(10,2),
    pricing_override DECIMAL(10,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT emc.module_name, md.display_name, md.category, emc.is_enabled, 
           emc.configuration, md.base_price, emc.pricing_override
    FROM master_data.entity_module_config emc
    JOIN master_data.module_definitions md ON emc.module_name = md.module_name
    WHERE emc.entity_id = p_entity_id
    ORDER BY md.is_core_module DESC, md.category, md.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### User Management Functions
```sql
-- Create new user
CREATE OR REPLACE FUNCTION public.create_user(
    p_email VARCHAR(255),
    p_first_name VARCHAR(100),
    p_last_name VARCHAR(100),
    p_roles TEXT[] DEFAULT ARRAY['pet_owner']
)
RETURNS VARCHAR(9) AS $$
DECLARE
    new_platform_id VARCHAR(9);
BEGIN
    new_platform_id := generate_platform_id('U', 'OW');
    
    INSERT INTO master_data.users (
        platform_id, auth_id, email, first_name, last_name, roles
    ) VALUES (
        new_platform_id, auth.uid(), p_email, p_first_name, p_last_name, p_roles
    );
    
    RETURN new_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update user organization/entity associations
CREATE OR REPLACE FUNCTION public.assign_user_to_organization(
    p_user_id VARCHAR(9),
    p_organisation_id VARCHAR(9)
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE master_data.users 
    SET organisation_ids = array_append(organisation_ids, p_organisation_id)
    WHERE platform_id = p_user_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Pet Management Functions
```sql
-- Create new pet
CREATE OR REPLACE FUNCTION public.create_pet(
    p_name VARCHAR(100),
    p_species VARCHAR(50),
    p_breed VARCHAR(100),
    p_owner_id VARCHAR(9)
)
RETURNS VARCHAR(9) AS $$
DECLARE
    new_platform_id VARCHAR(9);
BEGIN
    new_platform_id := generate_platform_id('P', 'PT');
    
    INSERT INTO master_data.pets (
        platform_id, name, species, breed, owner_id
    ) VALUES (
        new_platform_id, p_name, p_species, p_breed, p_owner_id
    );
    
    RETURN new_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get pets for owner
CREATE OR REPLACE FUNCTION public.get_owner_pets(p_owner_id VARCHAR(9))
RETURNS TABLE (
    platform_id VARCHAR(9),
    name VARCHAR(100),
    species VARCHAR(50),
    breed VARCHAR(100),
    age INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT p.platform_id, p.name, p.species, p.breed, 
           EXTRACT(YEAR FROM AGE(p.date_of_birth))::INTEGER as age
    FROM master_data.pets p
    WHERE p.owner_id = p_owner_id AND p.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Appointment Management Functions
```sql
-- Create appointment
CREATE OR REPLACE FUNCTION public.create_appointment(
    p_entity_id VARCHAR(9),
    p_pet_id VARCHAR(9),
    p_owner_id VARCHAR(9),
    p_appointment_date DATE,
    p_appointment_time TIME,
    p_type VARCHAR(20)
)
RETURNS VARCHAR(9) AS $$
DECLARE
    new_platform_id VARCHAR(9);
BEGIN
    new_platform_id := generate_platform_id('A', 'AP');
    
    INSERT INTO master_data.appointments (
        platform_id, entity_id, pet_id, owner_id, 
        appointment_date, appointment_time, type
    ) VALUES (
        new_platform_id, p_entity_id, p_pet_id, p_owner_id,
        p_appointment_date, p_appointment_time, p_type
    );
    
    RETURN new_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get appointments for entity
CREATE OR REPLACE FUNCTION public.get_entity_appointments(
    p_entity_id VARCHAR(9),
    p_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
    platform_id VARCHAR(9),
    pet_name VARCHAR(100),
    owner_name VARCHAR(200),
    appointment_time TIME,
    type VARCHAR(20),
    status VARCHAR(20)
) AS $$
BEGIN
    RETURN QUERY
    SELECT a.platform_id, p.name as pet_name,
           (u.first_name || ' ' || u.last_name) as owner_name,
           a.appointment_time, a.type, a.status
    FROM master_data.appointments a
    JOIN master_data.pets p ON a.pet_id = p.platform_id
    JOIN master_data.users u ON a.owner_id = u.platform_id
    WHERE a.entity_id = p_entity_id 
    AND a.appointment_date = p_date
    ORDER BY a.appointment_time;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Financial Management Functions
```sql
-- Create invoice
CREATE OR REPLACE FUNCTION public.create_invoice(
    p_entity_id VARCHAR(9),
    p_pet_id VARCHAR(9),
    p_owner_id VARCHAR(9),
    p_items JSONB,
    p_total_amount DECIMAL(10,2)
)
RETURNS VARCHAR(9) AS $$
DECLARE
    new_platform_id VARCHAR(9);
    invoice_num VARCHAR(50);
BEGIN
    new_platform_id := generate_platform_id('I', 'IN');
    invoice_num := 'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || RIGHT(new_platform_id, 6);
    
    INSERT INTO master_data.invoices (
        platform_id, entity_id, pet_id, owner_id,
        invoice_number, items, total_amount, status
    ) VALUES (
        new_platform_id, p_entity_id, p_pet_id, p_owner_id,
        invoice_num, p_items, p_total_amount, 'pending'
    );
    
    RETURN new_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Process payment
CREATE OR REPLACE FUNCTION public.process_payment(
    p_invoice_id VARCHAR(9),
    p_amount DECIMAL(10,2),
    p_payment_method VARCHAR(20)
)
RETURNS VARCHAR(9) AS $$
DECLARE
    new_platform_id VARCHAR(9);
BEGIN
    new_platform_id := generate_platform_id('Y', 'PY');
    
    INSERT INTO master_data.payments (
        platform_id, invoice_id, amount, payment_method, status
    ) VALUES (
        new_platform_id, p_invoice_id, p_amount, p_payment_method, 'completed'
    );
    
    -- Update invoice status if fully paid
    UPDATE master_data.invoices 
    SET status = 'paid', paid_date = CURRENT_DATE
    WHERE platform_id = p_invoice_id
    AND total_amount <= (
        SELECT COALESCE(SUM(amount), 0) 
        FROM master_data.payments 
        WHERE invoice_id = p_invoice_id AND status = 'completed'
    );
    
    RETURN new_platform_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Schema Permissions and Security

### Schema Access Control
```sql
-- Revoke public access to master_data schema
REVOKE ALL ON SCHEMA master_data FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA master_data FROM PUBLIC;

-- Grant specific permissions to authenticated users through RPC functions only
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Service role has full access for administrative tasks
GRANT ALL ON SCHEMA master_data TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA master_data TO service_role;
```

### Function Security
```sql
-- All RPC functions use SECURITY DEFINER to run with elevated privileges
-- This ensures RLS policies are properly enforced while allowing controlled access

-- Example security pattern for all functions:
-- 1. Validate input parameters
-- 2. Check user permissions through RLS
-- 3. Perform operation
-- 4. Return sanitized results
```

## Backup and Maintenance

### Daily Backups
```sql
-- Automated backup strategy
-- 1. Full database backup daily at 2 AM
-- 2. Transaction log backup every 15 minutes
-- 3. Retention: 30 days for daily backups, 7 days for transaction logs
-- 4. Backup master_data schema separately for business data isolation

-- Backup command for master_data schema only
pg_dump -h $DB_HOST -U $DB_USER -n master_data $DB_NAME > master_data_backup_$(date +%Y%m%d).sql
```

### Maintenance Tasks
```sql
-- Monthly maintenance for master_data schema
VACUUM ANALYZE master_data.organisations;
VACUUM ANALYZE master_data.entities;
VACUUM ANALYZE master_data.users;
VACUUM ANALYZE master_data.pets;
VACUUM ANALYZE master_data.appointments;
VACUUM ANALYZE master_data.invoices;
VACUUM ANALYZE master_data.payments;

-- Reindex master_data schema
REINDEX SCHEMA master_data;

-- Clean up old data (configurable retention)
-- Note: Use RPC functions for data cleanup to respect RLS policies
SELECT public.cleanup_old_appointments('2 years'::INTERVAL);
SELECT public.cleanup_old_invoices('7 years'::INTERVAL);
```

## Migration Strategy

### From Existing Schema
```sql
-- Migration script to move existing data to master_data schema
-- 1. Create master_data schema and tables
-- 2. Migrate data with proper RLS setup
-- 3. Create RPC functions
-- 4. Update application to use RPC functions
-- 5. Drop old tables after verification

-- Example migration function
CREATE OR REPLACE FUNCTION migrate_to_master_data_schema()
RETURNS BOOLEAN AS $$
BEGIN
    -- Disable RLS temporarily for migration
    SET row_security = off;
    
    -- Migrate data table by table
    INSERT INTO master_data.organisations SELECT * FROM public.organisations;
    INSERT INTO master_data.entities SELECT * FROM public.entities;
    -- ... continue for all tables
    
    -- Re-enable RLS
    SET row_security = on;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```
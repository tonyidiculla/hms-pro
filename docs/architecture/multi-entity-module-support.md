# Module Architecture for Multi-Entity Support

## Current Structure Analysis

The current HMS Pro architecture **already supports** different entity types and module reuse, but we can enhance it for better scalability across various business models.

## Entity Type Support

### Current Entity Types Supported
```sql
-- In master_data.entities table
type VARCHAR(20) NOT NULL CHECK (type IN ('hospital', 'clinic', 'pharmacy', 'store'))
```

### Enhanced Entity Types for Business Expansion
```sql
-- Enhanced entity types to support various business models
type VARCHAR(30) NOT NULL CHECK (type IN (
  -- Healthcare entities
  'hospital', 'clinic', 'pharmacy', 'diagnostic_center', 'ambulatory_care',
  -- Retail entities  
  'pet_store', 'ecommerce_store', 'grooming_salon', 'boarding_facility',
  -- Service entities
  'veterinary_lab', 'training_center', 'breeding_facility', 'mobile_clinic'
))
```

## Module Categories and Reusability

### Category 1: Universal Business Modules (High Reuse)
These modules can be used across **ALL entity types**:

```javascript
const UNIVERSAL_MODULES = {
  // Core business operations
  'entity_configuration': {
    applicableFor: ['ALL'],
    description: 'Settings, preferences, operating hours',
    reusability: 100
  },
  'entity_administration': {
    applicableFor: ['ALL'], 
    description: 'User management, roles, security',
    reusability: 100
  },
  
  // Financial management
  'finance': {
    applicableFor: ['ALL'],
    description: 'Accounting, invoicing, payments, tax management',
    reusability: 95
  },
  'purchasing': {
    applicableFor: ['ALL'],
    description: 'Procurement, vendor management, purchase orders',
    reusability: 90
  },
  
  // Human resources
  'hr': {
    applicableFor: ['ALL'],
    description: 'Staff management, payroll, performance tracking',
    reusability: 95
  },
  'rostering': {
    applicableFor: ['ALL'],
    description: '24x7 staff scheduling and time management',
    reusability: 90
  },
  
  // Operations
  'facility_management': {
    applicableFor: ['ALL'],
    description: 'Maintenance, housekeeping, asset management',
    reusability: 85
  },
  'inventory_management': {
    applicableFor: ['ALL'],
    description: 'Stock control, supply chain, warehouse management',
    reusability: 95
  }
}
```

### Category 2: Healthcare-Specific Modules (Medium Reuse)
These modules are specific to healthcare/veterinary entities:

```javascript
const HEALTHCARE_MODULES = {
  'outpatient': {
    applicableFor: ['hospital', 'clinic', 'mobile_clinic', 'ambulatory_care'],
    description: 'Appointments, consultations, basic treatments',
    reusability: 70
  },
  'inpatient': {
    applicableFor: ['hospital', 'clinic', 'boarding_facility'],
    description: 'Residential care, monitoring, extended treatments',
    reusability: 60
  },
  'consulting': {
    applicableFor: ['hospital', 'clinic', 'diagnostic_center', 'mobile_clinic'],
    description: 'SOAP notes, medical records, treatment plans',
    reusability: 65
  },
  'operation_theatre': {
    applicableFor: ['hospital', 'clinic'],
    description: 'Surgery scheduling, OT management',
    reusability: 40
  },
  'pharmacy': {
    applicableFor: ['hospital', 'clinic', 'pharmacy'],
    description: 'Medication dispensing, prescription management',
    reusability: 55
  },
  'laboratory': {
    applicableFor: ['hospital', 'clinic', 'diagnostic_center', 'veterinary_lab'],
    description: 'Lab tests, results management, sample tracking',
    reusability: 50
  }
}
```

### Category 3: Retail-Specific Modules (Medium Reuse)
These modules serve retail and e-commerce entities:

```javascript
const RETAIL_MODULES = {
  'point_of_sale': {
    applicableFor: ['pet_store', 'pharmacy', 'grooming_salon'],
    description: 'Sales transactions, receipt printing, cash management',
    reusability: 80
  },
  'ecommerce': {
    applicableFor: ['ecommerce_store', 'pet_store', 'pharmacy'],
    description: 'Online catalog, shopping cart, order management',
    reusability: 85
  },
  'customer_loyalty': {
    applicableFor: ['pet_store', 'ecommerce_store', 'grooming_salon'],
    description: 'Rewards programs, customer retention, marketing',
    reusability: 75
  },
  'product_catalog': {
    applicableFor: ['pet_store', 'ecommerce_store', 'pharmacy'],
    description: 'Product management, pricing, categories',
    reusability: 90
  }
}
```

### Category 4: Service-Specific Modules (Low Reuse)
Highly specialized modules for specific services:

```javascript
const SERVICE_MODULES = {
  'grooming_management': {
    applicableFor: ['grooming_salon'],
    description: 'Grooming appointments, service packages, before/after photos',
    reusability: 25
  },
  'boarding_management': {
    applicableFor: ['boarding_facility', 'hospital'],
    description: 'Boarding reservations, care schedules, activity tracking',
    reusability: 30
  },
  'breeding_management': {
    applicableFor: ['breeding_facility'],
    description: 'Breeding records, genetic tracking, offspring management',
    reusability: 20
  },
  'training_programs': {
    applicableFor: ['training_center'],
    description: 'Course management, certification tracking, student progress',
    reusability: 35
  }
}
```

## Enhanced Database Schema for Module Management

### Module Definition Table
```sql
CREATE TABLE master_data.module_definitions (
  module_name VARCHAR(50) PRIMARY KEY,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(30) NOT NULL, -- 'universal', 'healthcare', 'retail', 'service'
  applicable_entity_types TEXT[] NOT NULL,
  base_price DECIMAL(10,2) DEFAULT 0,
  pricing_model VARCHAR(20) DEFAULT 'monthly', -- 'monthly', 'annual', 'one_time', 'usage_based'
  dependencies TEXT[] DEFAULT ARRAY[]::TEXT[], -- Required modules
  conflicts TEXT[] DEFAULT ARRAY[]::TEXT[], -- Incompatible modules
  is_core_module BOOLEAN DEFAULT FALSE,
  configuration_schema JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE master_data.module_definitions ENABLE ROW LEVEL SECURITY;

-- Sample data
INSERT INTO master_data.module_definitions VALUES
('entity_configuration', 'Entity Configuration', 'Core settings and preferences', 'universal', 
 ARRAY['hospital','clinic','pharmacy','store','pet_store','ecommerce_store','grooming_salon','boarding_facility'], 
 0, 'included', ARRAY[]::TEXT[], ARRAY[]::TEXT[], TRUE),
 
('entity_administration', 'Entity Administration', 'User and security management', 'universal',
 ARRAY['hospital','clinic','pharmacy','store','pet_store','ecommerce_store','grooming_salon','boarding_facility'],
 0, 'included', ARRAY[]::TEXT[], ARRAY[]::TEXT[], TRUE),
 
('finance', 'Financial Management', 'Accounting and financial operations', 'universal',
 ARRAY['hospital','clinic','pharmacy','store','pet_store','ecommerce_store','grooming_salon','boarding_facility'],
 2499, 'monthly', ARRAY['entity_administration'], ARRAY[]::TEXT[], FALSE),
 
('outpatient', 'Outpatient Management', 'Appointments and consultations', 'healthcare',
 ARRAY['hospital','clinic','mobile_clinic','ambulatory_care'],
 0, 'included', ARRAY['entity_configuration'], ARRAY[]::TEXT[], TRUE),
 
('ecommerce', 'E-commerce Platform', 'Online store and order management', 'retail',
 ARRAY['ecommerce_store','pet_store','pharmacy'],
 1999, 'monthly', ARRAY['product_catalog','inventory_management'], ARRAY[]::TEXT[], FALSE);
```

### Entity Module Configuration Table
```sql
CREATE TABLE master_data.entity_module_config (
  id SERIAL PRIMARY KEY,
  entity_id VARCHAR(9) NOT NULL REFERENCES master_data.entities(platform_id),
  module_name VARCHAR(50) NOT NULL REFERENCES master_data.module_definitions(module_name),
  is_enabled BOOLEAN DEFAULT TRUE,
  configuration JSONB DEFAULT '{}',
  pricing_override DECIMAL(10,2), -- Custom pricing if different from base
  enabled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  enabled_by VARCHAR(9) REFERENCES master_data.users(platform_id),
  
  -- Constraints
  UNIQUE(entity_id, module_name)
);

-- Enable RLS
ALTER TABLE master_data.entity_module_config ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_entity_module_config_entity_id ON master_data.entity_module_config(entity_id);
CREATE INDEX idx_entity_module_config_module_name ON master_data.entity_module_config(module_name);
CREATE INDEX idx_entity_module_config_enabled ON master_data.entity_module_config(is_enabled);
```

## Enhanced RPC Functions for Module Management

### get_available_modules_for_entity
```sql
CREATE OR REPLACE FUNCTION public.get_available_modules_for_entity(
    p_entity_type VARCHAR(30)
)
RETURNS TABLE (
    module_name VARCHAR(50),
    display_name VARCHAR(100),
    description TEXT,
    category VARCHAR(30),
    base_price DECIMAL(10,2),
    is_core_module BOOLEAN,
    dependencies TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT md.module_name, md.display_name, md.description, md.category,
           md.base_price, md.is_core_module, md.dependencies
    FROM master_data.module_definitions md
    WHERE p_entity_type = ANY(md.applicable_entity_types)
    ORDER BY md.is_core_module DESC, md.category, md.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### configure_entity_module
```sql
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
    -- Get entity type
    SELECT type INTO entity_type 
    FROM master_data.entities 
    WHERE platform_id = p_entity_id;
    
    -- Check if module is applicable for this entity type
    SELECT entity_type = ANY(applicable_entity_types) INTO module_applicable
    FROM master_data.module_definitions
    WHERE module_name = p_module_name;
    
    IF NOT module_applicable THEN
        RAISE EXCEPTION 'Module % is not applicable for entity type %', p_module_name, entity_type;
    END IF;
    
    -- Insert or update module configuration
    INSERT INTO master_data.entity_module_config (entity_id, module_name, is_enabled, configuration)
    VALUES (p_entity_id, p_module_name, p_enable, p_configuration)
    ON CONFLICT (entity_id, module_name) 
    DO UPDATE SET 
        is_enabled = p_enable,
        configuration = p_configuration,
        enabled_at = NOW();
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### validate_module_dependencies
```sql
CREATE OR REPLACE FUNCTION public.validate_module_dependencies(
    p_entity_id VARCHAR(9),
    p_module_name VARCHAR(50)
)
RETURNS TABLE (
    is_valid BOOLEAN,
    missing_dependencies TEXT[],
    conflicting_modules TEXT[]
) AS $$
DECLARE
    required_deps TEXT[];
    conflicting_mods TEXT[];
    enabled_modules TEXT[];
    missing_deps TEXT[];
    active_conflicts TEXT[];
BEGIN
    -- Get module dependencies and conflicts
    SELECT dependencies, conflicts INTO required_deps, conflicting_mods
    FROM master_data.module_definitions
    WHERE module_name = p_module_name;
    
    -- Get currently enabled modules for entity
    SELECT array_agg(module_name) INTO enabled_modules
    FROM master_data.entity_module_config
    WHERE entity_id = p_entity_id AND is_enabled = TRUE;
    
    -- Check missing dependencies
    SELECT array_agg(dep) INTO missing_deps
    FROM unnest(required_deps) AS dep
    WHERE dep NOT IN (SELECT unnest(COALESCE(enabled_modules, ARRAY[]::TEXT[])));
    
    -- Check conflicting modules
    SELECT array_agg(conflict) INTO active_conflicts
    FROM unnest(conflicting_mods) AS conflict
    WHERE conflict IN (SELECT unnest(COALESCE(enabled_modules, ARRAY[]::TEXT[])));
    
    RETURN QUERY SELECT 
        (COALESCE(array_length(missing_deps, 1), 0) = 0 AND COALESCE(array_length(active_conflicts, 1), 0) = 0),
        COALESCE(missing_deps, ARRAY[]::TEXT[]),
        COALESCE(active_conflicts, ARRAY[]::TEXT[]);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Business Model Support Examples

### Veterinary Hospital Chain
```javascript
// Organization: VetChain International
// Entities: Multiple hospitals, clinics, mobile units, labs

const vetHospitalModules = [
  // Core (automatic)
  'entity_configuration', 'entity_administration', 'outpatient',
  // Healthcare specific
  'inpatient', 'consulting', 'operation_theatre', 'pharmacy', 'laboratory',
  // Business operations
  'finance', 'hr', 'rostering', 'purchasing', 'facility_management'
]

const mobileClinicModules = [
  // Core (automatic) 
  'entity_configuration', 'entity_administration', 'outpatient',
  // Simplified healthcare
  'consulting', 'pharmacy',
  // Essential business
  'finance', 'rostering'
]
```

### Pet Store Chain with E-commerce
```javascript
// Organization: PetMart Plus
// Entities: Physical stores, online store, grooming salons

const physicalStoreModules = [
  // Core (automatic)
  'entity_configuration', 'entity_administration',
  // Retail specific
  'point_of_sale', 'product_catalog', 'inventory_management', 'customer_loyalty',
  // Business operations
  'finance', 'hr', 'purchasing'
]

const ecommerceStoreModules = [
  // Core (automatic)
  'entity_configuration', 'entity_administration', 
  // E-commerce specific
  'ecommerce', 'product_catalog', 'inventory_management', 'customer_loyalty',
  // Business operations  
  'finance', 'purchasing'
]

const groomingSalonModules = [
  // Core (automatic)
  'entity_configuration', 'entity_administration',
  // Service specific
  'grooming_management', 'customer_loyalty',
  // Basic business
  'finance', 'rostering'
]
```

## Module Pricing Strategy

### Universal Modules (High Reuse)
- **Finance**: ₹2,499/month (same price across all entity types)
- **HR**: ₹1,799/month (consistent pricing due to high reusability)
- **Purchasing**: ₹1,499/month (universal procurement needs)

### Healthcare Modules (Medium Reuse)
- **Inpatient**: ₹1,999/month (hospitals/clinics only)
- **Operation Theatre**: ₹2,999/month (specialized, limited entities)
- **Laboratory**: ₹1,799/month (hospitals/clinics/labs)

### Retail Modules (Medium Reuse)
- **E-commerce**: ₹1,999/month (online stores, some physical stores)
- **Point of Sale**: ₹899/month (physical retail locations)
- **Customer Loyalty**: ₹799/month (retail and service entities)

### Specialized Modules (Low Reuse)
- **Grooming Management**: ₹1,299/month (grooming salons only)
- **Breeding Management**: ₹1,999/month (breeding facilities only)
- **Boarding Management**: ₹1,599/month (boarding facilities, some hospitals)

## Implementation Benefits

### 1. **Scalability Across Industries**
- Same platform can serve veterinary hospitals, pet stores, grooming salons
- Modules can be reused with minimal customization
- New entity types can be added without major architectural changes

### 2. **Cost Efficiency**  
- Universal modules spread development costs across all entity types
- High reuse modules (finance, HR) are more profitable
- Specialized modules serve niche markets at premium pricing

### 3. **Competitive Advantage**
- One platform for entire pet care ecosystem
- Cross-selling opportunities between different entity types
- Integrated data and operations across business types

### 4. **Technical Benefits**
- Single codebase with module-based feature flags
- Shared infrastructure and maintenance costs
- Consistent user experience across different business types

## Migration Path

For existing HMS Pro installations:
1. Add `module_definitions` and `entity_module_config` tables
2. Migrate existing entity modules to new structure
3. Update RPC functions to use new module system
4. Implement module validation and dependency checking
5. Roll out new entity types gradually

This enhanced architecture maintains backward compatibility while enabling expansion into new markets and business models with maximum code reuse and operational efficiency.
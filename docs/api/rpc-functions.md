# RPC Functions Reference

This document provides a complete reference for all RPC (Remote Procedure Call) functions available in HMS Pro. All data operations are performed through these functions which provide controlled access to the `master_data` schema.

## Architecture Overview

```
Client Application
       ↓
Public Schema RPC Functions (Security Layer)
       ↓
Master Data Schema (Business Data)
       ↓
Row Level Security Policies (Multi-tenant Security)
```

## Platform ID Functions

### get_user_by_platform_id

Retrieves user profile information by user platform ID.

**Parameters:**
- `platform_id_param` (TEXT) - User platform ID (format: H00000001)

**Returns:** TABLE with user profile data

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_user_by_platform_id', {
  platform_id_param: 'H00000001'
})
// Returns: [{ user_id, first_name, last_name, email, ... }]
```

### get_organization_by_platform_id

Retrieves organization information by organization platform ID.

**Parameters:**
- `platform_id_param` (TEXT) - Organization platform ID (format: O00000001)

**Returns:** TABLE with organization data

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_organization_by_platform_id', {
  platform_id_param: 'O00000001'
})
```

### get_entity_by_platform_id

Retrieves entity information by entity platform ID.

**Parameters:**
- `platform_id_param` (TEXT) - Entity platform ID (format: E00000001)

**Returns:** TABLE with entity data

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_entity_by_platform_id', {
  platform_id_param: 'E00000001'
})
```

## Role Management Functions

### get_user_roles_by_platform_id

Gets all role assignments for a user by their platform ID.

**Parameters:**
- `user_platform_id_param` (TEXT) - User platform ID (format: H00000001)

**Returns:** TABLE with role assignments and permissions

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_user_roles_by_platform_id', {
  user_platform_id_param: 'H00000001'
})
// Returns role assignments with platform_roles joined
```

### assign_role_to_user_by_platform_id

Assigns a role to a user using platform IDs.

**Parameters:**
- `user_platform_id_param` (TEXT) - User platform ID
- `role_id_param` (TEXT) - Role ID to assign
- `organization_platform_id_param` (TEXT) - Optional: Organization platform ID

**Returns:** BOOLEAN - Success status

**Example:**
```javascript
const { data, error } = await supabase.rpc('assign_role_to_user_by_platform_id', {
  user_platform_id_param: 'H00000001',
  role_id_param: 'veterinarian',
  organization_platform_id_param: 'O00000001'
})
```

## Module and Entity Functions### get_available_modules_for_entity

Gets all available modules for a specific entity type, showing which modules are applicable.

**Parameters:**
- `p_entity_type` (VARCHAR) - Entity type ('hospital', 'clinic', 'pet_store', etc.)

**Returns:** TABLE with module details including pricing and dependencies

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_available_modules_for_entity', {
  p_entity_type: 'pet_store'
})

// Returns modules applicable to pet stores:
// [
//   { module_name: 'entity_configuration', category: 'universal', is_core_module: true, base_price: 0 },
//   { module_name: 'point_of_sale', category: 'retail', is_core_module: false, base_price: 899 },
//   { module_name: 'ecommerce', category: 'retail', is_core_module: false, base_price: 1999 }
// ]
```

### configure_entity_module

Enables/disables a module for an entity with custom configuration.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_module_name` (VARCHAR) - Module to configure
- `p_configuration` (JSONB) - Optional: Module-specific settings
- `p_enable` (BOOLEAN) - Optional: Enable/disable module (default: true)

**Returns:** BOOLEAN - Success status

**Example:**
```javascript
const { data, error } = await supabase.rpc('configure_entity_module', {
  p_entity_id: 'EPSabc123',
  p_module_name: 'ecommerce',
  p_configuration: {
    payment_gateways: ['stripe', 'razorpay'],
    shipping_zones: ['domestic', 'international'],
    tax_settings: { gst_rate: 18 }
  },
  p_enable: true
})
```

### get_entity_modules

Lists all configured modules for an entity with their current settings.

**Parameters:**
- `p_entity_id` VARCHAR(9) - Entity platform ID

**Returns:** TABLE with module configuration and pricing information

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_entity_modules', {
  p_entity_id: 'EPSabc123'
})

// Returns:
// [
//   { 
//     module_name: 'entity_configuration', 
//     display_name: 'Entity Configuration',
//     category: 'universal',
//     is_enabled: true,
//     base_price: 0,
//     configuration: { /* entity settings */ }
//   },
//   {
//     module_name: 'ecommerce',
//     display_name: 'E-commerce Platform', 
//     category: 'retail',
//     is_enabled: true,
//     base_price: 1999,
//     configuration: { /* ecommerce settings */ }
//   }
// ]
```nt Isolation)
```

## Organization Management

### create_organisation

Creates a new organization with subscription tier.

**Parameters:**
- `p_name` (VARCHAR) - Organization name
- `p_business_type` (VARCHAR) - Type of business
- `p_address` (JSONB) - Address information
- `p_contact_info` (JSONB) - Contact details
- `p_subscription_tier` (VARCHAR) - 'basic', 'professional', or 'enterprise'

**Returns:** VARCHAR(9) - Platform ID of created organization

**Example:**
```javascript
const { data, error } = await supabase.rpc('create_organisation', {
  p_name: 'Happy Paws Veterinary',
  p_business_type: 'veterinary_hospital',
  p_address: {
    street: '456 Oak Avenue',
    city: 'Portland',
    state: 'OR',
    zip: '97201',
    country: 'USA'
  },
  p_contact_info: {
    phone: '+1-503-555-0199',
    email: 'info@happypaws.com',
    website: 'https://happypaws.com'
  },
  p_subscription_tier: 'professional'
})

// Returns: "OORabc123"
```

### get_organisation

Retrieves organization details (subject to RLS).

**Parameters:**
- `p_platform_id` (VARCHAR) - Organization platform ID

**Returns:** TABLE with organization details

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_organisation', {
  p_platform_id: 'OORabc123'
})

// Returns:
// {
//   platform_id: "OORabc123",
//   name: "Happy Paws Veterinary",
//   business_type: "veterinary_hospital",
//   subscription_tier: "professional",
//   created_at: "2025-10-05T10:30:00Z"
// }
```

### update_organisation_subscription

Updates organization subscription tier and modules.

**Parameters:**
- `p_platform_id` (VARCHAR) - Organization platform ID
- `p_subscription_tier` (VARCHAR) - New subscription tier
- `p_subscribed_modules` (TEXT[]) - Array of module names

**Returns:** BOOLEAN - Success status

## Entity Management

### create_entity

Creates a new entity (hospital, clinic, pharmacy, store) under an organization. **Automatically includes three required modules**: `outpatient`, `entity_configuration`, and `entity_administration`.

**Parameters:**
- `p_organisation_id` (VARCHAR) - Parent organization ID
- `p_name` (VARCHAR) - Entity name
- `p_type` (VARCHAR) - 'hospital', 'clinic', 'pharmacy', 'store'
- `p_address` (JSONB) - Entity address
- `p_contact_info` (JSONB) - Contact information
- `p_operating_hours` (JSONB) - Operating schedule
- `p_additional_modules` (TEXT[]) - Optional: Additional modules beyond the required defaults

**Returns:** VARCHAR(9) - Platform ID of created entity

**Required Default Modules:**
- `outpatient` - Core patient management functionality
- `entity_configuration` - Settings, preferences, and system configuration
- `entity_administration` - User management, roles, and administrative functions

**Example:**
```javascript
const { data, error } = await supabase.rpc('create_entity', {
  p_organisation_id: 'OORabc123',
  p_name: 'Happy Paws Main Clinic',
  p_type: 'clinic',
  p_address: {
    street: '456 Oak Avenue',
    city: 'Portland',
    state: 'OR',
    zip: '97201'
  },
  p_contact_info: {
    phone: '+1-503-555-0199',
    email: 'clinic@happypaws.com'
  },
  p_operating_hours: {
    monday: { open: '08:00', close: '18:00' },
    tuesday: { open: '08:00', close: '18:00' },
    wednesday: { open: '08:00', close: '18:00' },
    thursday: { open: '08:00', close: '18:00' },
    friday: { open: '08:00', close: '18:00' },
    saturday: { open: '09:00', close: '15:00' },
    sunday: { closed: true }
  },
  p_additional_modules: ['pharmacy', 'inpatient'] // Optional additional modules
})

// Returns: "ECLdef456"
// Entity will have modules: ['outpatient', 'entity_configuration', 'entity_administration', 'pharmacy', 'inpatient']
```

### get_organisation_entities

Lists all entities for an organization.

**Parameters:**
- `p_organisation_id` (VARCHAR) - Organization platform ID

**Returns:** TABLE with entity details

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_organisation_entities', {
  p_organisation_id: 'OORabc123'
})

// Returns array of entities
```

### update_entity_modules

Enables/disables modules for an entity.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_enabled_modules` (TEXT[]) - Array of module names

**Returns:** BOOLEAN - Success status

## User Management

### create_user

Creates a new user account and profile.

**Parameters:**
- `p_email` (VARCHAR) - User email address
- `p_first_name` (VARCHAR) - First name
- `p_last_name` (VARCHAR) - Last name
- `p_roles` (TEXT[]) - Default: ['pet_owner']

**Returns:** VARCHAR(9) - Platform ID of created user

**Example:**
```javascript
const { data, error } = await supabase.rpc('create_user', {
  p_email: 'john.doe@email.com',
  p_first_name: 'John',
  p_last_name: 'Doe',
  p_roles: ['pet_owner']
})

// Returns: "UOWghi789"
```

### assign_user_to_organization

Adds user to an organization with specific roles.

**Parameters:**
- `p_user_id` (VARCHAR) - User platform ID
- `p_organisation_id` (VARCHAR) - Organization platform ID
- `p_roles` (TEXT[]) - Optional: Additional roles to assign

**Returns:** BOOLEAN - Success status

### assign_user_to_entity

Assigns user to specific entity with roles.

**Parameters:**
- `p_user_id` (VARCHAR) - User platform ID
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_roles` (TEXT[]) - Roles at entity level

**Returns:** BOOLEAN - Success status

### get_user_profile

Gets user profile with organization/entity associations.

**Parameters:**
- `p_user_id` (VARCHAR) - User platform ID (optional, defaults to current user)

**Returns:** TABLE with user profile data

## Pet Management

### create_pet

Registers a new pet for an owner.

**Parameters:**
- `p_name` (VARCHAR) - Pet name
- `p_species` (VARCHAR) - Animal species
- `p_breed` (VARCHAR) - Breed (optional)
- `p_owner_id` (VARCHAR) - Owner's platform ID
- `p_date_of_birth` (DATE) - Optional
- `p_gender` (VARCHAR) - 'male', 'female', 'unknown'

**Returns:** VARCHAR(9) - Platform ID of created pet

**Example:**
```javascript
const { data, error } = await supabase.rpc('create_pet', {
  p_name: 'Fluffy',
  p_species: 'cat',
  p_breed: 'Persian',
  p_owner_id: 'UOWghi789',
  p_date_of_birth: '2023-05-15',
  p_gender: 'female'
})

// Returns: "PPTjkl012"
```

### get_owner_pets

Lists all pets for a specific owner.

**Parameters:**
- `p_owner_id` (VARCHAR) - Owner's platform ID

**Returns:** TABLE with pet details including calculated age

**Example:**
```javascript
const { data, error } = await supabase.rpc('get_owner_pets', {
  p_owner_id: 'UOWghi789'
})

// Returns array of pets with calculated ages
```

### update_pet_medical_history

Adds medical history entry to pet record.

**Parameters:**
- `p_pet_id` (VARCHAR) - Pet platform ID
- `p_medical_entry` (JSONB) - Medical history entry
- `p_veterinarian_id` (VARCHAR) - Vet who added entry

**Returns:** BOOLEAN - Success status

## Appointment Management

### create_appointment

Schedules a new appointment.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity where appointment is scheduled
- `p_pet_id` (VARCHAR) - Pet platform ID
- `p_owner_id` (VARCHAR) - Owner platform ID
- `p_appointment_date` (DATE) - Appointment date
- `p_appointment_time` (TIME) - Appointment time
- `p_type` (VARCHAR) - Appointment type
- `p_veterinarian_id` (VARCHAR) - Optional: Assigned veterinarian

**Returns:** VARCHAR(9) - Platform ID of created appointment

**Example:**
```javascript
const { data, error } = await supabase.rpc('create_appointment', {
  p_entity_id: 'ECLdef456',
  p_pet_id: 'PPTjkl012',
  p_owner_id: 'UOWghi789',
  p_appointment_date: '2025-10-15',
  p_appointment_time: '14:30:00',
  p_type: 'checkup'
})

// Returns: "AAPmno345"
```

### get_entity_appointments

Lists appointments for an entity on a specific date.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_date` (DATE) - Optional: Defaults to current date

**Returns:** TABLE with appointment details including pet and owner names

### update_appointment_status

Updates appointment status (scheduled, in-progress, completed, cancelled).

**Parameters:**
- `p_appointment_id` (VARCHAR) - Appointment platform ID
- `p_status` (VARCHAR) - New status
- `p_notes` (TEXT) - Optional: Status change notes

**Returns:** BOOLEAN - Success status

### get_appointment_details

Gets full appointment details including related records.

**Parameters:**
- `p_appointment_id` (VARCHAR) - Appointment platform ID

**Returns:** TABLE with complete appointment information

## Financial Management

### create_invoice

Generates an invoice for services rendered.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_pet_id` (VARCHAR) - Pet platform ID
- `p_owner_id` (VARCHAR) - Owner platform ID
- `p_appointment_id` (VARCHAR) - Optional: Related appointment
- `p_items` (JSONB) - Array of line items
- `p_total_amount` (DECIMAL) - Total invoice amount

**Returns:** VARCHAR(9) - Platform ID of created invoice

**Example:**
```javascript
const { data, error } = await supabase.rpc('create_invoice', {
  p_entity_id: 'ECLdef456',
  p_pet_id: 'PPTjkl012',
  p_owner_id: 'UOWghi789',
  p_appointment_id: 'AAPmno345',
  p_items: [
    {
      description: 'Annual Checkup',
      quantity: 1,
      unit_price: 75.00,
      total: 75.00
    },
    {
      description: 'Vaccination - Rabies',
      quantity: 1,
      unit_price: 25.00,
      total: 25.00
    }
  ],
  p_total_amount: 100.00
})

// Returns: "IINpqr678"
```

### process_payment

Records a payment against an invoice.

**Parameters:**
- `p_invoice_id` (VARCHAR) - Invoice platform ID
- `p_amount` (DECIMAL) - Payment amount
- `p_payment_method` (VARCHAR) - Payment method
- `p_transaction_id` (VARCHAR) - Optional: External transaction ID

**Returns:** VARCHAR(9) - Platform ID of payment record

### get_entity_financial_summary

Gets financial summary for an entity.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_start_date` (DATE) - Report start date
- `p_end_date` (DATE) - Report end date

**Returns:** TABLE with financial metrics

### get_outstanding_invoices

Lists unpaid invoices for an entity.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_days_overdue` (INTEGER) - Optional: Filter by days overdue

**Returns:** TABLE with overdue invoice details

## Utility Functions

### generate_platform_id

Generates a unique platform ID for any entity type.

**Parameters:**
- `p_type` (CHAR) - Entity type character
- `p_category` (CHAR) - Category characters

**Returns:** VARCHAR(9) - Generated platform ID

### validate_platform_id

Validates platform ID format.

**Parameters:**
- `p_id` (TEXT) - Platform ID to validate

**Returns:** BOOLEAN - Validation result

### get_entity_modules

Lists available and enabled modules for an entity.

**Parameters:**
- `p_entity_id` (VARCHAR) - Entity platform ID

**Returns:** TABLE with module information

### check_user_permissions

Checks if user has specific permissions for an entity.

**Parameters:**
- `p_user_id` (VARCHAR) - User platform ID
- `p_entity_id` (VARCHAR) - Entity platform ID
- `p_required_roles` (TEXT[]) - Required roles

**Returns:** BOOLEAN - Permission check result

## Error Handling

### Common Error Codes

- `22000` - Data validation error
- `23503` - Foreign key violation (invalid reference)
- `23505` - Unique constraint violation
- `42501` - Insufficient privilege (RLS violation)
- `P0001` - Custom business logic error

### Error Response Format

```json
{
  "data": null,
  "error": {
    "message": "Function execution error",
    "code": "22000",
    "details": "Invalid subscription tier provided",
    "hint": "Valid tiers are: basic, professional, enterprise"
  }
}
```

## Best Practices

### Parameter Validation
Always validate parameters on the client side before making RPC calls:

```javascript
function validateOrganizationData(data) {
  const requiredFields = ['p_name', 'p_address', 'p_contact_info', 'p_subscription_tier']
  const validTiers = ['basic', 'professional', 'enterprise']
  
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error(`${field} is required`)
    }
  }
  
  if (!validTiers.includes(data.p_subscription_tier)) {
    throw new Error('Invalid subscription tier')
  }
}
```

### Error Handling
Implement comprehensive error handling:

```javascript
async function createOrganisationSafely(orgData) {
  try {
    validateOrganizationData(orgData)
    
    const { data, error } = await supabase.rpc('create_organisation', orgData)
    
    if (error) {
      // Log error for debugging
      console.error('Organisation creation error:', error)
      
      // Provide user-friendly messages
      switch (error.code) {
        case '23505':
          throw new Error('Organization name already exists')
        case '22000':
          throw new Error('Invalid organization data provided')
        default:
          throw new Error('Failed to create organization')
      }
    }
    
    return data
  } catch (err) {
    // Handle validation and API errors
    throw new Error(`Organization creation failed: ${err.message}`)
  }
}
```

### Performance Optimization
- Use specific parameters instead of selecting all data
- Implement client-side caching for reference data
- Batch related operations when possible
- Use appropriate indexes (defined in database schema)

### Security Considerations
- Never bypass RPC functions to access tables directly
- Always use authenticated requests
- Validate user permissions before sensitive operations
- Log security-related events for audit trails
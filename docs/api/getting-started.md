# API Documentation - Getting Started

## Overview
HMS Pro provides a comprehensive API built on Supabase with a **three-tier architecture**:

1. **Master Data Schema**: All business tables reside in the `master_data` schema
2. **RPC Functions**: All data access is controlled through RPC functions in the `public` schema
3. **Row Level Security**: Mandatory RLS on all tables ensures multi-tenant data isolation

## Architectural Benefits
- **Security**: RLS prevents data leakage between organizations
- **Performance**: Compiled stored procedures for better performance
- **Maintainability**: Centralized business logic in database functions
- **Scalability**: Clear separation of concerns and controlled access patterns

## Base URL
```
Production: https://your-supabase-url.supabase.co/rest/v1/rpc/
Development: http://13.204.36.83/rest/v1/rpc/
```

**Important**: All API calls use the `/rpc/` endpoint to call stored procedures, not direct table access.

## Authentication

### JWT Token Authentication
All API requests require authentication using JWT tokens provided by Supabase Auth.

```javascript
// Include in request headers
headers: {
  'Authorization': 'Bearer YOUR_JWT_TOKEN',
  'apikey': 'YOUR_SUPABASE_ANON_KEY',
  'Content-Type': 'application/json'
}
```

### Getting Access Token
```javascript
import { supabase } from '@/lib/supabase'

// Sign in user
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
})

// Access token is in data.session.access_token
const token = data.session?.access_token
```

## Response Format

### Success Response
```json
{
  "data": [
    {
      "platform_id": "OHP123abc",
      "name": "ABC Veterinary Hospital",
      "created_at": "2025-10-05T10:30:00Z"
    }
  ],
  "status": 200,
  "statusText": "OK"
}
```

### Error Response
```json
{
  "error": {
    "message": "Invalid authentication credentials",
    "code": "UNAUTHORIZED"
  },
  "status": 401,
  "statusText": "Unauthorized"
}
```

## RPC Function Calls

All data operations are performed through RPC (Remote Procedure Call) functions. This ensures:
- Consistent business logic
- Proper security enforcement
- Better performance through compiled procedures

### Basic RPC Call Structure
```javascript
// Organization creation
const { data, error } = await supabase.rpc('create_organisation', {
  p_name: 'ABC Veterinary Hospital',
  p_business_type: 'veterinary_hospital',
  p_address: {
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001'
  },
  p_contact_info: {
    phone: '+1-555-0123',
    email: 'contact@abcvet.com'
  },
  p_subscription_tier: 'professional'
})

// Returns: platform_id of created organisation
console.log(data) // "OORabc123"
```

### Function Parameters
- All function parameters are prefixed with `p_` (e.g., `p_name`, `p_email`)
- Complex data uses JSONB parameters
- Required parameters must be provided
- Optional parameters have defaults

### Available RPC Functions

#### Organization Management
- `create_organisation()` - Create new organization
- `get_organisation(p_platform_id)` - Get organization details
- `update_organisation()` - Update organization info

#### Entity Management  
- `create_entity()` - Create hospital/clinic/pharmacy
- `get_entity_details()` - Get entity information
- `get_organisation_entities()` - List entities for organization

#### User Management
- `create_user()` - Create new user account
- `assign_user_to_organization()` - Add user to organization
- `get_user_profile()` - Get user details and permissions

#### Pet Management
- `create_pet()` - Register new pet
- `get_owner_pets()` - List pets for owner
- `update_pet_medical_history()` - Update medical records

#### Appointment System
- `create_appointment()` - Schedule appointment
- `get_entity_appointments()` - List appointments for entity
- `update_appointment_status()` - Change appointment status

#### Financial Operations
- `create_invoice()` - Generate invoice
- `process_payment()` - Record payment
- `get_entity_financial_summary()` - Financial reports

## Response Format (RPC Functions)

### Successful RPC Call
```json
{
  "data": "OORabc123",  // Return value from function
  "error": null,
  "count": null,
  "status": 200,
  "statusText": "OK"
}
```

### RPC Function Error
```json
{
  "data": null,
  "error": {
    "message": "Invalid organization data",
    "code": "22000",
    "details": "Subscription tier must be basic, professional, or enterprise",
    "hint": null
  },
  "count": null,
  "status": 400,
  "statusText": "Bad Request"
}
```

## Security and Access Control

### Row Level Security (RLS)
- **Automatic**: All data access respects RLS policies
- **Multi-tenant**: Users only see data they're authorized to access
- **Role-based**: Different permissions for owners, staff, admins
- **Entity-based**: Access controlled by organization/entity membership

### Common HTTP Status Codes

- `200` - Success
- `400` - Bad Request (invalid parameters)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (RLS policy violation)
- `422` - Function Error (business logic violation)
- `500` - Internal Server Error

## Error Handling Best Practices

```javascript
try {
  const { data, error } = await supabase.rpc('create_appointment', {
    p_entity_id: 'EHPabc123',
    p_pet_id: 'PPTdef456',
    p_owner_id: 'UOWghi789',
    p_appointment_date: '2025-10-10',
    p_appointment_time: '10:00:00',
    p_type: 'checkup'
  })

  if (error) {
    // Handle specific error types
    switch (error.code) {
      case '23505': // Unique violation
        throw new Error('Appointment slot already booked')
      case '23503': // Foreign key violation  
        throw new Error('Invalid pet or entity ID')
      default:
        throw new Error(error.message)
    }
  }

  return data // Returns appointment platform_id
} catch (err) {
  console.error('Appointment creation failed:', err.message)
  throw err
}
```
- `lt` - less than
- `lte` - less than or equal
- `like` - pattern matching
- `ilike` - case insensitive pattern matching
- `in` - one of a list of values
- `is` - checking for exact equality (null, true, false)
- `fts` - full text search

## Field Selection

Select specific fields to reduce response size:
```
GET /organisations?select=platform_id,name,subscription_tier
GET /pets?select=platform_id,name,species,owner:users(first_name,last_name)
```

## Relationships

### Foreign Key Expansion
```javascript
// Get pets with owner information
GET /pets?select=*,owner:users(*)

// Get appointments with pet and owner details
GET /appointments?select=*,pet:pets(*),owner:users(first_name,last_name)
```

## Real-time Subscriptions

Subscribe to real-time changes using Supabase Realtime:

```javascript
import { supabase } from '@/lib/supabase'

// Subscribe to appointments changes
const subscription = supabase
  .channel('appointments')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'appointments',
    filter: 'entity_id=eq.EHP123abc'
  }, (payload) => {
    console.log('Appointment updated:', payload)
  })
  .subscribe()

// Unsubscribe
subscription.unsubscribe()
```

## Platform ID Validation

All Platform IDs must follow the format: `[TYPE][CATEGORY][6-CHAR-CODE]`

### Validation Function
```javascript
function validatePlatformId(id) {
  const regex = /^[A-Z]{1}[A-Z]{2}[A-Za-z0-9]{6}$/
  return id.length === 9 && regex.test(id)
}
```

## Error Handling

### Common Error Scenarios
```javascript
// Handle authentication errors
if (error?.message?.includes('JWT')) {
  // Redirect to login
  window.location.href = '/login'
}

// Handle validation errors
if (error?.code === '23505') {
  // Duplicate key violation
  console.error('Resource already exists')
}

// Handle foreign key violations
if (error?.code === '23503') {
  // Foreign key constraint violation
  console.error('Referenced resource not found')
}
```

## SDK Usage Examples

### JavaScript/TypeScript
```javascript
import { supabase } from '@/lib/supabase'

// Create organization
const { data, error } = await supabase
  .from('organisations')
  .insert({
    platform_id: 'OHP123abc',
    name: 'ABC Veterinary Hospital',
    business_type: 'veterinary_clinic',
    // ... other fields
  })
  .select()

// Get user's organizations
const { data: orgs } = await supabase
  .from('organisations')
  .select('*')
  .in('platform_id', userOrganisationIds)

// Update entity
const { error } = await supabase
  .from('entities')
  .update({ name: 'New Hospital Name' })
  .eq('platform_id', 'EHP456def')
```

### cURL Examples
```bash
# Create appointment
curl -X POST 'http://13.204.36.83/rest/v1/appointments' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'apikey: YOUR_SUPABASE_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "platform_id": "AOP789ghi",
    "entity_id": "EHP123abc",
    "pet_id": "PDG456def",
    "owner_id": "UOW789ghi",
    "appointment_date": "2025-10-06",
    "appointment_time": "10:30:00"
  }'

# Get appointments
curl 'http://13.204.36.83/rest/v1/appointments?entity_id=eq.EHP123abc' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'apikey: YOUR_SUPABASE_ANON_KEY'
```

## Testing

### Test Environment
```
Base URL: http://13.204.36.83/rest/v1/
Test API Key: your-test-anon-key
```

### Postman Collection
A comprehensive Postman collection is available at `/docs/api/postman-collection.json`

## Support

- **API Documentation**: [Full API Reference](./api-reference.md)
- **SDK Documentation**: [Supabase JavaScript SDK](https://supabase.com/docs/reference/javascript)
- **Issues**: Report API issues in the GitHub repository
# Role Lookup Discrepancy - FIXED

## Problem Identified

There was confusion about how to join `profiles` table with `user_to_role_assignment` table:

### Database Schema Structure

```
master_data.profiles
├── id (UUID) - Primary key of profiles table
├── user_id (UUID) - Reference to auth.users or user identifier
└── user_platform_id (TEXT) - Human-readable ID (H00000001, etc.)

master_data.user_to_role_assignment
├── id (UUID) - Primary key
├── user_id (UUID) - Foreign key to profiles.user_id (NOT profiles.id!)
├── user_platform_id (TEXT) - Also stores platform ID
└── platform_role_id (UUID) - Foreign key to roles_master.id
```

### The Discrepancy

**WRONG** ❌: `profiles.id = user_to_role_assignment.user_id`
- Results in: **0 matches**

**CORRECT** ✅: `profiles.user_id = user_to_role_assignment.user_id`
- Results in: **74 matches**

**ALSO WORKS** ✅: `profiles.user_platform_id = user_to_role_assignment.user_platform_id`
- Results in: **73 matches** (1 less, possibly due to NULL or mismatch)

## Solution Implemented

Created 4 new RPC functions to handle role lookups correctly:

### 1. `get_user_roles_by_profile_id(uuid)`
Lookup using `profiles.id` (the table's primary key)
```typescript
const { data } = await supabase.rpc('get_user_roles_by_profile_id', {
  p_profile_id: '1c7a4bdb-6355-4f5c-81b2-8d2033102169'
});
```

### 2. `get_user_roles_by_user_id(uuid)`
Lookup using `profiles.user_id`
```typescript
const { data } = await supabase.rpc('get_user_roles_by_user_id', {
  p_user_id: '3748560f-d387-4c4e-808f-72f49798b881'
});
```

### 3. `get_user_roles_by_platform_id(text)`
Lookup using human-readable platform ID
```typescript
const { data } = await supabase.rpc('get_user_roles_by_platform_id', {
  p_platform_id: 'H00000001'
});
```

### 4. `get_user_roles_by_email(text)`
Lookup using email address
```typescript
const { data } = await supabase.rpc('get_user_roles_by_email', {
  p_email: 'tony@fusionduotech.com'
});
```

## Response Format

All functions return the same JSON structure:

```json
{
  "success": true,
  "profile": {
    "id": "1c7a4bdb-6355-4f5c-81b2-8d2033102169",
    "user_id": "3748560f-d387-4c4e-808f-72f49798b881",
    "user_platform_id": "H00000001",
    "first_name": "Tony",
    "last_name": "Idiculla",
    "email": "tony@fusionduotech.com",
    "phone": null,
    "is_active": true,
    "created_at": "2025-08-15T07:08:27.908581+00:00"
  },
  "roles": [
    {
      "assignment_id": "6ca3a425-804e-47d9-b7b8-29686c0e8447",
      "role_id": "98c07fc3-7f6f-4fc4-a2e8-d06c3e32bca2",
      "role_name": "platform_admin",
      "display_name": "Platform Administrator",
      "category": "system_admin",
      "privilege_level": "platform_admin",
      "permissions": ["platform_access", "organization_management", ...],
      "is_active": true,
      "assigned_at": "2025-09-19T05:32:06.647119+00:00",
      "expires_at": null
    },
    {
      "assignment_id": "58ed1a1d-8a1a-4c9c-933d-e964bdaa49de",
      "role_id": "b4f38b6e-f867-4290-a397-a3c65eae2943",
      "role_name": "veterinary_technician",
      "display_name": "Veterinary Technician",
      "category": "clinical_staff",
      "privilege_level": "clinical_staff",
      "permissions": ["patient_care", "technical_assistance", "medical_support"],
      "is_active": true,
      "assigned_at": "2025-09-18T06:56:26.497573+00:00",
      "expires_at": null
    }
  ]
}
```

## Test Results

All 4 lookup functions tested and verified:

```
✅ By Profile ID: 2 roles found
✅ By User ID: 2 roles found
✅ By Platform ID: 2 roles found
✅ By Email: 2 roles found

Total: 4/4 tests passed
```

## Key Learnings

1. **profiles.id ≠ profiles.user_id**: These are two different UUIDs
2. **Correct JOIN**: Always use `profiles.user_id = user_to_role_assignment.user_id`
3. **No Foreign Keys**: The database lacks explicit FK constraints, so relationships must be documented
4. **Multiple Lookup Methods**: Different scenarios need different lookup keys (id, user_id, platform_id, email)

## Files Created

- [FIX_ROLE_LOOKUP.sql](FIX_ROLE_LOOKUP.sql) - SQL file with all 4 functions
- [scripts/test-role-lookup.js](scripts/test-role-lookup.js) - Comprehensive test script

## Deployment

```bash
# Deploy functions
scp -i ../credentials/fd-tony.pem FIX_ROLE_LOOKUP.sql ubuntu@13.204.36.83:/tmp/
ssh -i ../credentials/fd-tony.pem ubuntu@13.204.36.83 \
  "docker exec -i supabase-db psql -U postgres -d postgres < /tmp/FIX_ROLE_LOOKUP.sql"

# Reload PostgREST cache
ssh -i ../credentials/fd-tony.pem ubuntu@13.204.36.83 \
  "docker kill --signal=SIGUSR1 supabase-rest"

# Test
node scripts/test-role-lookup.js
```

## Status

✅ **FIXED** - All role lookup functions working correctly with proper join logic.

---

**Fixed on**: October 5, 2025
**Testing**: All 4 functions verified working

# Deploy All RPC Functions - HMS Pro

## Quick Deployment Guide

### Step 1: Deploy All RPC Functions

Copy and paste the entire contents of `database/rpc-functions/master-data-complete.sql` into your Supabase SQL Editor and run it.

**Location**: `database/rpc-functions/master-data-complete.sql` (874 lines)

This single file contains ALL necessary RPC functions with:
- ✅ Automatic cleanup of old/conflicting functions
- ✅ Schema exploration functions
- ✅ User management functions
- ✅ Full CRUD operations for profiles
- ✅ Health check and verification functions
- ✅ Proper permissions and security

### Step 2: Verify Installation

After running the SQL file, verify installation by running:

```sql
SELECT * FROM public.verify_master_data_rpc_functions();
```

Or test via command line:

```bash
node database/queries/master-query-tool.js health
```

---

## All Available RPC Functions

### 📊 Schema Exploration Functions

| Function | Description | Parameters |
|----------|-------------|------------|
| `get_master_data_tables()` | List all tables in master_data schema | None |
| `get_master_data_table_counts()` | Get row counts for all tables | None |
| `get_master_data_table_structure(table_name)` | Get column structure of a table | table_name: TEXT |
| `get_master_data_health()` | Database health status | None |
| `verify_master_data_rpc_functions()` | Verify all functions installed | None |

**Usage Examples:**

```javascript
// Get all tables
const { data } = await supabase.rpc('get_master_data_tables')

// Get table counts
const { data } = await supabase.rpc('get_master_data_table_counts')

// Get table structure
const { data } = await supabase.rpc('get_master_data_table_structure', {
  table_name_param: 'profiles'
})

// Health check
const { data } = await supabase.rpc('get_master_data_health')
```

---

### 👤 User Query Functions

| Function | Description | Returns | Parameters |
|----------|-------------|---------|------------|
| `find_user_by_platform_id(platform_id)` | Find user by platform ID | TABLE | platform_id_param: TEXT |
| `list_user_platform_ids(limit)` | List sample user platform IDs | TABLE | limit_count: INTEGER (default: 10) |
| `get_user_with_roles(platform_id)` | Get user with role assignments | TABLE | platform_id_param: TEXT |
| `search_user_by_platform_id(search_id)` | Search user (JSON format) | JSON | search_id: TEXT |
| `get_sample_platform_ids()` | Get sample platform IDs | JSON | None |

**Usage Examples:**

```javascript
// Find user by platform ID
const { data } = await supabase.rpc('find_user_by_platform_id', {
  platform_id_param: 'H00000001'
})

// List users
const { data } = await supabase.rpc('list_user_platform_ids', {
  limit_count: 10
})

// Get user with roles
const { data } = await supabase.rpc('get_user_with_roles', {
  platform_id_param: 'H00000001'
})

// Search user (JSON)
const { data } = await supabase.rpc('search_user_by_platform_id', {
  search_id: 'H00000001'
})

// Sample IDs
const { data } = await supabase.rpc('get_sample_platform_ids')
```

---

### 🔧 Profiles CRUD Functions

#### CREATE Profile

```javascript
const { data } = await supabase.rpc('profiles_create', {
  p_first_name: 'John',
  p_last_name: 'Doe',
  p_email: 'john.doe@example.com',
  p_user_platform_id: 'H00000999',
  p_phone: '+1234567890',  // optional
  p_is_active: true         // optional, default: true
})
```

**Returns:**
```json
{
  "success": true,
  "message": "Profile created successfully",
  "data": {
    "user_id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "user_platform_id": "H00000999",
    "phone": "+1234567890",
    "is_active": true,
    "created_at": "2025-10-05T...",
    "updated_at": "2025-10-05T..."
  }
}
```

#### READ Profile (by UUID)

```javascript
const { data } = await supabase.rpc('profiles_read', {
  p_user_id: 'uuid-here'
})
```

#### READ Profile (by Platform ID)

```javascript
const { data } = await supabase.rpc('profiles_read_by_platform_id', {
  p_platform_id: 'H00000001'
})
```

#### UPDATE Profile

```javascript
const { data } = await supabase.rpc('profiles_update', {
  p_user_id: 'uuid-here',
  p_first_name: 'Jane',      // optional
  p_last_name: 'Smith',      // optional
  p_email: 'new@email.com',  // optional
  p_phone: '+9876543210',    // optional
  p_is_active: false         // optional
})
```

**Note**: Only provided fields will be updated. Omitted fields remain unchanged.

#### DELETE Profile (Soft Delete)

```javascript
// Soft delete (marks as inactive)
const { data } = await supabase.rpc('profiles_delete', {
  p_user_id: 'uuid-here',
  p_hard_delete: false  // default: false
})

// Hard delete (permanently removes)
const { data } = await supabase.rpc('profiles_delete', {
  p_user_id: 'uuid-here',
  p_hard_delete: true
})
```

#### LIST Profiles (with Pagination & Filtering)

```javascript
const { data } = await supabase.rpc('profiles_list', {
  p_limit: 20,              // optional, default: 10
  p_offset: 0,              // optional, default: 0
  p_search: 'john',         // optional, searches name/email/platform_id
  p_is_active: true         // optional, filter by active status
})
```

**Returns:**
```json
{
  "success": true,
  "data": [...profiles...],
  "pagination": {
    "total_count": 100,
    "limit": 20,
    "offset": 0,
    "has_more": true
  },
  "filters": {
    "search": "john",
    "is_active": true
  }
}
```

#### RESTORE Profile

```javascript
// Restore soft-deleted profile
const { data } = await supabase.rpc('profiles_restore', {
  p_user_id: 'uuid-here'
})
```

---

## Testing After Deployment

### Test via Command Line

```bash
# Health check
node database/queries/master-query-tool.js health

# List tables
node database/queries/master-query-tool.js tables

# Get table counts
node database/queries/master-query-tool.js counts

# Find user
node database/queries/master-query-tool.js user H00000001

# Sample users
node database/queries/master-query-tool.js sample-users 10
```

### Test via TypeScript

```typescript
import { hmsSupabase } from '@/lib/supabase-integration'

// Health check
const health = await hmsSupabase.health()

// Find user
const users = await hmsSupabase.findUser('H00000001')

// Sample users
const samples = await hmsSupabase.sampleUsers(10)
```

### Test via Direct Supabase Client

```typescript
import { supabase } from '@/lib/supabase'

// Test any RPC function
const { data, error } = await supabase.rpc('get_master_data_health')

if (error) {
  console.error('Error:', error)
} else {
  console.log('Health:', data)
}
```

---

## Function Categories Summary

| Category | Function Count | Purpose |
|----------|----------------|---------|
| Schema Exploration | 5 | Discover and inspect database schema |
| User Queries | 5 | Find and search user records |
| CRUD Operations | 7 | Create, read, update, delete profiles |
| **TOTAL** | **17** | **Complete database access layer** |

---

## Security Features

All functions include:

- ✅ **SECURITY DEFINER** - Functions run with elevated privileges
- ✅ **Input Validation** - All parameters validated before use
- ✅ **Error Handling** - Comprehensive exception handling
- ✅ **Permission Grants** - Accessible to `anon` and `authenticated` roles
- ✅ **JSON Responses** - Consistent response format for CRUD operations
- ✅ **No Direct Table Access** - Client never accesses `master_data` schema directly

---

## Troubleshooting

### Issue: Functions not found

**Solution**: Run the complete SQL file again. It will drop and recreate all functions.

```sql
-- Run this in Supabase SQL Editor:
-- Copy all contents from database/rpc-functions/master-data-complete.sql
```

### Issue: Permission denied

**Solution**: Make sure the GRANT statements executed successfully. Check the SQL output for errors.

### Issue: Old functions conflicting

**Solution**: The SQL file includes DROP statements at the beginning to clean up old functions automatically.

---

## Next Steps

After deploying RPC functions:

1. ✅ Test health check: `node database/queries/master-query-tool.js health`
2. ✅ Verify user lookup works: `node database/queries/master-query-tool.js user H00000001`
3. ✅ Test CRUD operations with sample data
4. ✅ Integrate functions into your Next.js components
5. ✅ Set up proper Row Level Security (RLS) policies

---

## Quick Reference Card

```bash
# Command Line Tools
node database/queries/master-query-tool.js health
node database/queries/master-query-tool.js tables
node database/queries/master-query-tool.js counts
node database/queries/master-query-tool.js user <PLATFORM_ID>
node database/queries/master-query-tool.js sample-users <LIMIT>
```

```typescript
// TypeScript Integration
import { supabase } from '@/lib/supabase'

// Health
await supabase.rpc('get_master_data_health')

// Find User
await supabase.rpc('find_user_by_platform_id', { platform_id_param: 'H00000001' })

// Create Profile
await supabase.rpc('profiles_create', {
  p_first_name, p_last_name, p_email, p_user_platform_id
})

// List Profiles
await supabase.rpc('profiles_list', { p_limit: 10, p_offset: 0 })
```

---

**File Location**: `database/rpc-functions/master-data-complete.sql`
**Total Functions**: 17
**Last Updated**: 2025-10-05
**Status**: Production Ready ✅

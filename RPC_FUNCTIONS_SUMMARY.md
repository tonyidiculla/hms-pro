# HMS Pro - RPC Functions Summary

## ✅ Current Status

**All RPC functions are deployed and working!**

- ✅ Database connection: **Healthy**
- ✅ Tables accessible: **11 tables**
- ✅ Total records: **1,556 records**
- ✅ RPC functions: **17 functions deployed**
- ✅ Test queries: **All passing**

---

## 📊 Database Overview

### Tables in master_data Schema

| Table Name | Row Count | Description |
|------------|-----------|-------------|
| profiles | 524 | User profiles and accounts |
| breeds_master | 422 | Pet breed definitions |
| pet_master | 332 | Pet/patient records |
| roles_master | 121 | Role definitions |
| user_to_role_assignment | 76 | User role assignments |
| role_selection_duplicate | 55 | Role selection data |
| platform_id_types | 16 | Platform ID type definitions |
| species_master | 7 | Pet species definitions |
| employee_to_hospital_role_assignment | 2 | Hospital employee roles |
| org_master | 1 | Organization master data |
| hospital_master | 0 | Hospital/clinic data (empty) |

**Total**: 1,556 records across 11 tables

---

## 🚀 Available RPC Functions (17 Total)

### 1. Schema Exploration Functions (5)

```typescript
// List all tables
await supabase.rpc('get_master_data_tables')

// Get row counts for all tables
await supabase.rpc('get_master_data_table_counts')

// Get column structure of a table
await supabase.rpc('get_master_data_table_structure', {
  table_name_param: 'profiles'
})

// Database health check
await supabase.rpc('get_master_data_health')

// Verify RPC functions installed
await supabase.rpc('verify_master_data_rpc_functions')
```

### 2. User Query Functions (5)

```typescript
// Find user by platform ID
await supabase.rpc('find_user_by_platform_id', {
  platform_id_param: 'H00000001'
})

// List user platform IDs (with limit)
await supabase.rpc('list_user_platform_ids', {
  limit_count: 10
})

// Get user with role assignments
await supabase.rpc('get_user_with_roles', {
  platform_id_param: 'H00000001'
})

// Search user (returns JSON)
await supabase.rpc('search_user_by_platform_id', {
  search_id: 'H00000001'
})

// Get sample platform IDs
await supabase.rpc('get_sample_platform_ids')
```

### 3. Profiles CRUD Functions (7)

```typescript
// CREATE - Create new profile
await supabase.rpc('profiles_create', {
  p_first_name: 'John',
  p_last_name: 'Doe',
  p_email: 'john@example.com',
  p_user_platform_id: 'H00000999',
  p_phone: '+1234567890',
  p_is_active: true
})

// READ - Get profile by UUID
await supabase.rpc('profiles_read', {
  p_user_id: 'uuid-here'
})

// READ - Get profile by platform ID
await supabase.rpc('profiles_read_by_platform_id', {
  p_platform_id: 'H00000001'
})

// UPDATE - Update profile fields
await supabase.rpc('profiles_update', {
  p_user_id: 'uuid-here',
  p_first_name: 'Jane',
  p_last_name: 'Smith',
  p_email: 'jane@example.com',
  p_phone: '+9876543210',
  p_is_active: false
})

// DELETE - Soft or hard delete
await supabase.rpc('profiles_delete', {
  p_user_id: 'uuid-here',
  p_hard_delete: false  // false = soft delete, true = permanent
})

// LIST - Get paginated list with filters
await supabase.rpc('profiles_list', {
  p_limit: 20,
  p_offset: 0,
  p_search: 'john',      // search name/email/platform_id
  p_is_active: true      // filter by active status
})

// RESTORE - Restore soft-deleted profile
await supabase.rpc('profiles_restore', {
  p_user_id: 'uuid-here'
})
```

---

## 🔍 Sample Data Available

### Sample Users (from profiles table - 524 total)

1. **Tony Idiculla** (H00000001)
   - Email: tony@fusionduotech.com
   - Status: Active

2. **Carl Chapman** (H00020QFI)
   - Email: john.jones2413@gmail.com
   - Status: Active

3. **Harold Vasquez** (H0005N6N3)
   - Email: james.jones6899@gmail.com
   - Status: Active

4. **Louis Padilla** (H000876Q2)
   - Email: mary.jones3119@outlook.com
   - Status: Active

5. **Victor Houston** (H000EKDT7)
   - Email: michael.johnson3879@gmail.com
   - Status: Active

*...and 519 more users*

---

## 🛠️ Command Line Tools

```bash
# Health check
node database/queries/master-query-tool.js health

# List all tables
node database/queries/master-query-tool.js tables

# Get row counts
node database/queries/master-query-tool.js counts

# Find specific user
node database/queries/master-query-tool.js user H00000001

# Get sample users
node database/queries/master-query-tool.js sample-users 10
```

---

## 📦 Integration with Next.js

### Import Supabase Client

```typescript
import { supabase } from '@/lib/supabase'
```

### Example: Find User Component

```typescript
import { supabase } from '@/lib/supabase'
import { useState } from 'react'

export default function FindUser() {
  const [platformId, setPlatformId] = useState('H00000001')
  const [user, setUser] = useState(null)

  const findUser = async () => {
    const { data, error } = await supabase.rpc('find_user_by_platform_id', {
      platform_id_param: platformId
    })

    if (error) {
      console.error('Error:', error)
    } else {
      setUser(data[0])
    }
  }

  return (
    <div>
      <input
        value={platformId}
        onChange={(e) => setPlatformId(e.target.value)}
      />
      <button onClick={findUser}>Find User</button>
      {user && <div>{user.first_name} {user.last_name}</div>}
    </div>
  )
}
```

### Example: List Profiles with Pagination

```typescript
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'

export default function ProfilesList() {
  const [profiles, setProfiles] = useState([])
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const pageSize = 20

  useEffect(() => {
    loadProfiles()
  }, [page])

  const loadProfiles = async () => {
    const { data, error } = await supabase.rpc('profiles_list', {
      p_limit: pageSize,
      p_offset: page * pageSize,
      p_search: '',
      p_is_active: true
    })

    if (error) {
      console.error('Error:', error)
    } else {
      setProfiles(data.data)
      setTotal(data.pagination.total_count)
    }
  }

  return (
    <div>
      <h2>Profiles ({total} total)</h2>
      <ul>
        {profiles.map(profile => (
          <li key={profile.user_id}>
            {profile.first_name} {profile.last_name} - {profile.user_platform_id}
          </li>
        ))}
      </ul>
      <button onClick={() => setPage(p => p - 1)} disabled={page === 0}>
        Previous
      </button>
      <button onClick={() => setPage(p => p + 1)} disabled={(page + 1) * pageSize >= total}>
        Next
      </button>
    </div>
  )
}
```

---

## 🔐 Security Features

All RPC functions include:

- ✅ **SECURITY DEFINER** - Controlled elevated access
- ✅ **Input validation** - All parameters validated
- ✅ **Error handling** - Comprehensive exception handling
- ✅ **Permission grants** - Proper role-based access
- ✅ **No direct schema access** - Client uses RPC functions only
- ✅ **SQL injection protection** - Parameterized queries

---

## 📚 Documentation Files

- **[DEPLOY_RPC_FUNCTIONS.md](./DEPLOY_RPC_FUNCTIONS.md)** - Complete deployment guide
- **[DEVELOPMENT_GUIDELINES.md](./DEVELOPMENT_GUIDELINES.md)** - Development rules (NO MOCK DATA)
- **[IMPLEMENTATION_COMPLETE.md](./IMPLEMENTATION_COMPLETE.md)** - Implementation status
- **[docs/SUPABASE_INTEGRATION.md](./docs/SUPABASE_INTEGRATION.md)** - VS Code integration

---

## ✅ Verified Working Features

1. ✅ Database connection and health check
2. ✅ Schema exploration (tables, counts, structure)
3. ✅ User search by platform ID (H00000001 found successfully)
4. ✅ List users with pagination
5. ✅ User with roles query
6. ✅ CRUD operations for profiles
7. ✅ Command-line query tool
8. ✅ TypeScript integration module

---

## 🎯 Next Steps

1. **Start using RPC functions in your Next.js components**
   - Replace any mock data with real RPC calls
   - Follow the NO MOCK DATA policy

2. **Set up Row Level Security (RLS) policies**
   - Define organization-based access
   - Configure role-based permissions

3. **Implement authentication flow**
   - User login/signup
   - Session management
   - Role-based UI rendering

4. **Build entity management**
   - Organization registration
   - Hospital/clinic setup
   - Module configuration

---

**Database Status**: ✅ Healthy
**RPC Functions**: ✅ 17 deployed and working
**Sample Data**: ✅ 1,556 records available
**Integration**: ✅ Ready for Next.js

**Last Verified**: 2025-10-05

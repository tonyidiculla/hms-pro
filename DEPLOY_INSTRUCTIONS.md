# Deploy Missing RPC Functions - Step by Step

## Current Status

✅ **11 out of 17 RPC functions are deployed**
❌ **6 CRUD functions are missing**

Missing functions:
- `profiles_create`
- `profiles_read`
- `profiles_read_by_platform_id`
- `profiles_update`
- `profiles_delete`
- `profiles_restore`

---

## Option 1: Deploy via Supabase Studio (Recommended)

### Step 1: Access Supabase Studio

Open your browser and go to:
```
http://13.204.36.83:3000
```

### Step 2: Navigate to SQL Editor

1. Log in to Supabase Studio
2. Click on **SQL Editor** in the left sidebar
3. Click **New query** button

### Step 3: Copy and Execute SQL

1. Open the file: `MISSING_RPC_FUNCTIONS.sql`
2. Copy **ALL** contents (Ctrl+A, Ctrl+C)
3. Paste into the SQL Editor
4. Click **Run** or press **Ctrl+Enter**

### Step 4: Verify Deployment

After execution, run this verification query:

```sql
SELECT * FROM verify_master_data_rpc_functions();
```

You should see **17 functions** in the result.

---

## Option 2: Deploy via psql Command Line

If you have PostgreSQL client installed:

```bash
# From the hms-pro directory
psql -h 13.204.36.83 -p 5432 -U postgres -d postgres -f MISSING_RPC_FUNCTIONS.sql
```

Enter password when prompted: `postgres`

---

## Option 3: Deploy via pgAdmin

1. Open pgAdmin
2. Connect to server: `13.204.36.83:5432`
3. Database: `postgres`
4. Right-click on database → Query Tool
5. Open file `MISSING_RPC_FUNCTIONS.sql`
6. Execute (F5)

---

## Verification After Deployment

### Test via Command Line

```bash
# Run the verification script
node scripts/verify-all-functions.js
```

### Test via TypeScript

```typescript
import { supabase } from '@/lib/supabase'

// Test create function
const { data, error } = await supabase.rpc('profiles_create', {
  p_first_name: 'Test',
  p_last_name: 'User',
  p_email: 'test@example.com',
  p_user_platform_id: 'H99999999',
  p_phone: '+1234567890',
  p_is_active: true
})

console.log(data) // Should return success response
```

---

## Quick Copy-Paste SQL

If you just want to copy-paste, here's a shortened version with the 6 missing functions:

<details>
<summary>Click to expand SQL (12KB)</summary>

```sql
-- See MISSING_RPC_FUNCTIONS.sql for full content
```

</details>

---

## Troubleshooting

### Issue: "Function already exists"

**Solution**: The SQL file includes `DROP FUNCTION IF EXISTS` statements at the top. Just re-run it.

### Issue: "Permission denied"

**Solution**: Make sure you're logged in as `postgres` user or a user with SUPERUSER privileges.

### Issue: "Schema master_data does not exist"

**Solution**: The schema should already exist. Check with:
```sql
SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'master_data';
```

### Issue: "Table profiles does not exist"

**Solution**: The profiles table should exist. Verify with:
```sql
SELECT * FROM master_data.profiles LIMIT 1;
```

---

## What Happens After Deployment

Once deployed, you'll have full CRUD capabilities:

### Create Profile
```typescript
await supabase.rpc('profiles_create', {
  p_first_name: 'John',
  p_last_name: 'Doe',
  p_email: 'john@example.com',
  p_user_platform_id: 'H00099999'
})
```

### Read Profile
```typescript
await supabase.rpc('profiles_read', {
  p_user_id: 'uuid-here'
})
```

### Update Profile
```typescript
await supabase.rpc('profiles_update', {
  p_user_id: 'uuid-here',
  p_first_name: 'Jane'
})
```

### Delete Profile (Soft)
```typescript
await supabase.rpc('profiles_delete', {
  p_user_id: 'uuid-here',
  p_hard_delete: false
})
```

### List Profiles
```typescript
await supabase.rpc('profiles_list', {
  p_limit: 20,
  p_offset: 0,
  p_search: 'john'
})
```

### Restore Profile
```typescript
await supabase.rpc('profiles_restore', {
  p_user_id: 'uuid-here'
})
```

---

## Files Reference

- **MISSING_RPC_FUNCTIONS.sql** - The 6 missing CRUD functions (12KB)
- **database/rpc-functions/master-data-complete.sql** - All 17 functions (874 lines)
- **DEPLOY_RPC_FUNCTIONS.md** - Complete function reference
- **RPC_FUNCTIONS_SUMMARY.md** - Quick reference guide

---

## Next Steps After Deployment

1. ✅ Verify all 17 functions: `node scripts/verify-all-functions.js`
2. ✅ Test CRUD operations with sample data
3. ✅ Update your React components to use RPC functions
4. ✅ Implement authentication flow
5. ✅ Set up Row Level Security (RLS) policies

---

## Support

If you encounter issues:

1. Check the Supabase logs in Studio
2. Verify PostgreSQL is running: `http://13.204.36.83:8000/rest/v1/`
3. Check the [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) guide
4. Review function syntax in MISSING_RPC_FUNCTIONS.sql

---

**Status**: Ready to deploy 🚀
**Time required**: ~2 minutes
**Complexity**: Easy (copy-paste operation)

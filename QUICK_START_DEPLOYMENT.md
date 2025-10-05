# 🚀 Quick Start - Deploy RPC Functions

## Current Status

**7 out of 17 functions** are deployed. You need to deploy **10 missing functions**.

---

## 📋 3-Step Deployment (2 minutes)

### Step 1: Open Supabase Studio

```
http://13.204.36.83:3000
```

### Step 2: Open SQL Editor

1. Click **SQL Editor** in left sidebar
2. Click **New Query**

### Step 3: Copy & Execute

1. Open file: **`DEPLOY_ALL_MISSING_FUNCTIONS.sql`**
2. Select ALL (Ctrl+A)
3. Copy (Ctrl+C)
4. Paste into SQL Editor
5. Click **RUN** (or Ctrl+Enter)

✅ Done! All 17 functions will be deployed.

---

## ✅ Verify Deployment

After executing, run in SQL Editor:

```sql
SELECT * FROM verify_master_data_rpc_functions();
```

Should show **17 functions** (currently shows 7).

Or run in terminal:

```bash
node scripts/verify-all-functions.js
```

Should show **17/17 deployed**.

---

## 📦 What Gets Deployed

### Missing Functions (10):

1. ✅ `get_master_data_table_structure` - Table column info
2. ✅ `find_user_by_platform_id` - Find user by H00000001
3. ✅ `get_user_with_roles` - User with role data
4. ✅ `search_user_by_platform_id` - JSON search
5. ✅ `profiles_create` - Create new profile
6. ✅ `profiles_read` - Read by UUID
7. ✅ `profiles_read_by_platform_id` - Read by platform ID
8. ✅ `profiles_update` - Update profile
9. ✅ `profiles_delete` - Soft/hard delete
10. ✅ `profiles_restore` - Restore deleted profile

### Already Deployed (7):

- ✅ `get_master_data_tables`
- ✅ `get_master_data_table_counts`
- ✅ `get_master_data_health`
- ✅ `verify_master_data_rpc_functions`
- ✅ `list_user_platform_ids`
- ✅ `get_sample_platform_ids`
- ✅ `profiles_list`

---

## 🧪 Test After Deployment

### Test User Lookup

```typescript
import { supabase } from '@/lib/supabase'

const { data } = await supabase.rpc('find_user_by_platform_id', {
  platform_id_param: 'H00000001'
})

console.log(data) // Should show Tony Idiculla
```

### Test Create Profile

```typescript
const { data } = await supabase.rpc('profiles_create', {
  p_first_name: 'Test',
  p_last_name: 'User',
  p_email: 'test@example.com',
  p_user_platform_id: 'H99999999',
  p_phone: '+1234567890'
})

console.log(data) // Should return success
```

---

## 📁 Files You Need

| File | Purpose | Size |
|------|---------|------|
| **DEPLOY_ALL_MISSING_FUNCTIONS.sql** | The SQL to execute | 17KB |
| **scripts/verify-all-functions.js** | Verification script | 4KB |
| **DEPLOY_INSTRUCTIONS.md** | Detailed instructions | 6KB |

---

## ⚠️ Troubleshooting

### Issue: "Permission denied"

You need to be logged in as `postgres` user in Supabase Studio.

### Issue: "Already exists"

The SQL file includes `DROP FUNCTION IF EXISTS` at the top. Just re-run it.

### Issue: "Cannot connect to Studio"

Check if Supabase is running:
```bash
curl http://13.204.36.83:8000/rest/v1/
```

---

## 🎉 After Successful Deployment

You'll have access to:

✅ Full user search and lookup
✅ Complete CRUD operations on profiles
✅ User with roles queries
✅ Table structure introspection
✅ All 17 RPC functions working

---

## 📚 Next Steps

1. ✅ Deploy functions (this guide)
2. ✅ Verify: `node scripts/verify-all-functions.js`
3. ✅ Test with real user: H00000001
4. ✅ Integrate into React components
5. ✅ Implement authentication
6. ✅ Build organization registration flow

---

**Time Required**: 2 minutes
**Difficulty**: Easy (copy-paste)
**Status**: Ready to deploy 🚀

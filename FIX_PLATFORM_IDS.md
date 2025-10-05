# Fix Organization Platform IDs

## Issue
3 organizations are missing `organization_platform_id` values:
- FD Tech (ID: 4261b663-9944-479b-b43c-4642dfb325bc)
- Fusionduo Technologies LLP (ID: ddb66b3a-92a9-4f04-bcad-624642f5135e)
- Test Org 2 (ID: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12)

## Root Cause
The `org_master_update` RPC function has a bug - it assigns `updated_at` twice in the UPDATE statement, causing a PostgreSQL error.

## Solution

### Step 1: Fix the RPC Function
Run this SQL in Supabase Dashboard > SQL Editor:

```sql
-- See file: scripts/fix-org-master-update-function.sql
```

This removes the duplicate `updated_at` assignment.

### Step 2: Update Missing Platform IDs
After fixing the function, run:

```bash
node scripts/update-missing-platform-ids.js
```

This will:
1. Find all organizations without platform IDs
2. Generate platform IDs in format: O + 8 digits
3. Update each organization record

## Manual Alternative
If you prefer to update manually in SQL Editor:

```sql
-- Update FD Tech
UPDATE master_data.org_master
SET organization_platform_id = 'O00000001', updated_at = NOW()
WHERE organization_id = '4261b663-9944-479b-b43c-4642dfb325bc';

-- Update Fusionduo Technologies LLP
UPDATE master_data.org_master
SET organization_platform_id = 'O00000002', updated_at = NOW()
WHERE organization_id = 'ddb66b3a-92a9-4f04-bcad-624642f5135e';

-- Update Test Org 2
UPDATE master_data.org_master
SET organization_platform_id = 'O00000003', updated_at = NOW()
WHERE organization_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
```

## Verification
After update, verify all organizations have platform IDs:

```bash
node scripts/check-missing-platform-ids.js
```

Expected output: `✅ All organizations have platform IDs!`

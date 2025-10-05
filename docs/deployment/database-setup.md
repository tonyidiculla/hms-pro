# Database Setup Guide

## Prerequisites
Before running HMS Pro, you must set up the database tables and RPC functions.

## Step 1: Access Supabase Dashboard
1. Navigate to your Supabase instance: `http://13.204.36.83:8000`
2. Go to the **SQL Editor**

## Step 2: Create Database Schema

### A. Create Profiles Table
Run the contents of `database/profiles_table.sql`:

```sql
-- This creates the master_data.profiles table with proper structure
-- Including user_platform_id field for H00000001 format IDs
```

### B. Create Role System
Run the contents of `database/seed_roles.sql`:

```sql
-- This creates:
-- 1. master_data.platform_roles table
-- 2. master_data.user_to_role_assignment table  
-- 3. Sample roles (Administrator, Manager, Veterinarian, etc.)
```

## Step 3: Create RPC Functions

Since `master_data` schema is not directly exposed, create these RPC functions:

### User Lookup Function
```sql
CREATE OR REPLACE FUNCTION public.get_user_by_platform_id(platform_id_param TEXT)
RETURNS TABLE(
  user_id UUID,
  first_name VARCHAR,
  last_name VARCHAR,
  email VARCHAR,
  user_platform_id TEXT,
  role VARCHAR,
  organization_id UUID,
  is_active BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.user_id,
    p.first_name,
    p.last_name,
    p.email,
    ('H' || LPAD(p.id::TEXT, 8, '0')) as user_platform_id,
    p.role,
    p.organization_id,
    p.is_active
  FROM master_data.profiles p
  WHERE ('H' || LPAD(p.id::TEXT, 8, '0')) = platform_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### User Roles Function
```sql
CREATE OR REPLACE FUNCTION public.get_user_roles_by_platform_id(user_platform_id_param TEXT)
RETURNS TABLE(
  assignment_id UUID,
  role_name VARCHAR,
  role_description TEXT,
  permissions JSONB,
  is_active BOOLEAN,
  assigned_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ura.id as assignment_id,
    pr.role_name,
    pr.role_description,
    pr.permissions,
    ura.is_active,
    ura.assigned_at
  FROM master_data.user_to_role_assignment ura
  JOIN master_data.platform_roles pr ON ura.role_id = pr.role_id
  JOIN master_data.profiles p ON ura.user_id = p.user_id
  WHERE ('H' || LPAD(p.id::TEXT, 8, '0')) = user_platform_id_param
    AND ura.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Role Assignment Function
```sql
CREATE OR REPLACE FUNCTION public.assign_role_to_user_by_platform_id(
  user_platform_id_param TEXT,
  role_id_param TEXT,
  organization_platform_id_param TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  target_user_id UUID;
  target_org_id UUID;
BEGIN
  -- Find user by platform ID
  SELECT user_id INTO target_user_id
  FROM master_data.profiles
  WHERE ('H' || LPAD(id::TEXT, 8, '0')) = user_platform_id_param;
  
  IF target_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Find organization if provided
  IF organization_platform_id_param IS NOT NULL THEN
    SELECT organization_id INTO target_org_id
    FROM org_master
    WHERE organization_platform_id = organization_platform_id_param;
  END IF;
  
  -- Insert role assignment
  INSERT INTO master_data.user_to_role_assignment (
    user_id,
    role_id,
    organization_id,
    assigned_by,
    assigned_at,
    is_active
  ) VALUES (
    target_user_id,
    role_id_param,
    target_org_id,
    target_user_id, -- self-assigned during signup
    NOW(),
    true
  );
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Step 4: Update Application Code

Once the database is set up, update the RoleService to use RPC functions:

```typescript
// Instead of direct table access
static async getUserRoles(userPlatformId: string): Promise<UserToRoleAssignment[]> {
  const { data, error } = await supabase
    .rpc('get_user_roles_by_platform_id', { 
      user_platform_id_param: userPlatformId 
    });
  
  if (error) throw error;
  return data || [];
}
```

## Step 5: Verify Setup

After running the setup:

1. **Check Tables**: Verify tables exist in `master_data` schema
2. **Check RPC Functions**: Verify functions exist in `public` schema  
3. **Test User Lookup**: Query for user H00000001
4. **Test Role Assignment**: Create a test user and assign a role

## Common Issues

### "relation does not exist" errors
- The database tables haven't been created yet
- Run the SQL scripts in the correct order

### "function does not exist" errors  
- The RPC functions haven't been created
- Create the RPC functions as shown above

### TypeScript compilation errors
- The types expect the tables to exist
- Complete database setup first, then restart your dev server

## Platform ID Generation

When creating new records, platform IDs are generated as:
- Users: `'H' + LPAD(auto_increment_id, 8, '0')` = H00000001
- Organizations: `'O' + LPAD(auto_increment_id, 8, '0')` = O00000001  
- Entities: `'E' + LPAD(auto_increment_id, 8, '0')` = E00000001
- Pets: `'P' + LPAD(auto_increment_id, 8, '0')` = P00000001
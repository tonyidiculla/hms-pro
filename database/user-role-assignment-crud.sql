-- COMPLETE CRUD functions for ALL 11 columns in user_to_role_assignment table
-- Based on actual table structure from Supabase

-- Drop ALL old versions to avoid conflicts
DROP FUNCTION IF EXISTS public.user_to_role_assignment_create CASCADE;
DROP FUNCTION IF EXISTS public.user_to_role_assignment_read CASCADE;
DROP FUNCTION IF EXISTS public.user_to_role_assignment_update CASCADE;
DROP FUNCTION IF EXISTS public.user_to_role_assignment_delete CASCADE;
DROP FUNCTION IF EXISTS public.user_to_role_assignment_list CASCADE;

-- Fix the replica identity issue for UPDATE/DELETE operations
ALTER TABLE master_data.user_to_role_assignment REPLICA IDENTITY FULL;

-- CREATE function - handles ALL 11 columns
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_create(
  p_user_id UUID,
  p_is_active BOOLEAN DEFAULT true,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_assigned_by UUID DEFAULT NULL,
  p_assigned_at TIMESTAMPTZ DEFAULT NOW(),
  p_user_platform_id TEXT DEFAULT NULL,
  p_is_immutable BOOLEAN DEFAULT false,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_id UUID;
  result JSON;
BEGIN
  new_id := gen_random_uuid();
  
  INSERT INTO master_data.user_to_role_assignment (
    id, user_id, is_active, expires_at, assigned_by, assigned_at,
    created_at, updated_at, user_platform_id, is_immutable, platform_role_id
  ) VALUES (
    new_id, p_user_id, p_is_active, p_expires_at, p_assigned_by, p_assigned_at,
    NOW(), NOW(), p_user_platform_id, p_is_immutable, p_platform_role_id
  );
  
  SELECT json_build_object(
    'success', true,
    'id', new_id,
    'user_id', p_user_id,
    'message', 'User role assignment created successfully'
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to create user role assignment'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- READ function - returns ALL 11 columns
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_read(
  p_id UUID
)
RETURNS JSON AS $$
DECLARE
  assignment_data RECORD;
  result JSON;
BEGIN
  SELECT * INTO assignment_data
  FROM master_data.user_to_role_assignment
  WHERE id = p_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'User role assignment not found'
    );
  END IF;
  
  SELECT json_build_object(
    'success', true,
    'data', json_build_object(
      'id', assignment_data.id,
      'user_id', assignment_data.user_id,
      'is_active', assignment_data.is_active,
      'expires_at', assignment_data.expires_at,
      'assigned_by', assignment_data.assigned_by,
      'assigned_at', assignment_data.assigned_at,
      'created_at', assignment_data.created_at,
      'updated_at', assignment_data.updated_at,
      'user_platform_id', assignment_data.user_platform_id,
      'is_immutable', assignment_data.is_immutable,
      'platform_role_id', assignment_data.platform_role_id
    )
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to read user role assignment'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- UPDATE function - handles ALL 11 columns
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_update(
  p_id UUID,
  p_user_id UUID DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_assigned_by UUID DEFAULT NULL,
  p_assigned_at TIMESTAMPTZ DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL,
  p_is_immutable BOOLEAN DEFAULT NULL,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  rows_affected INTEGER;
  current_assignment RECORD;
BEGIN
  -- Get current assignment data
  SELECT * INTO current_assignment
  FROM master_data.user_to_role_assignment
  WHERE id = p_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'User role assignment not found'
    );
  END IF;
  
  -- Update with provided values or keep existing ones
  UPDATE master_data.user_to_role_assignment 
  SET 
    user_id = COALESCE(p_user_id, current_assignment.user_id),
    is_active = COALESCE(p_is_active, current_assignment.is_active),
    expires_at = COALESCE(p_expires_at, current_assignment.expires_at),
    assigned_by = COALESCE(p_assigned_by, current_assignment.assigned_by),
    assigned_at = COALESCE(p_assigned_at, current_assignment.assigned_at),
    user_platform_id = COALESCE(p_user_platform_id, current_assignment.user_platform_id),
    is_immutable = COALESCE(p_is_immutable, current_assignment.is_immutable),
    platform_role_id = COALESCE(p_platform_role_id, current_assignment.platform_role_id),
    updated_at = NOW()
  WHERE id = p_id;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  SELECT json_build_object(
    'success', true,
    'id', p_id,
    'message', 'User role assignment updated successfully',
    'rows_affected', rows_affected
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to update user role assignment'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- DELETE function - soft delete by setting is_active = false
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_delete(
  p_id UUID
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  rows_affected INTEGER;
BEGIN
  UPDATE master_data.user_to_role_assignment 
  SET 
    is_active = false,
    updated_at = NOW()
  WHERE id = p_id AND is_active = true;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  SELECT json_build_object(
    'success', rows_affected > 0,
    'id', p_id,
    'message', CASE WHEN rows_affected > 0 THEN 'User role assignment deleted successfully (soft delete)' ELSE 'Assignment not found or already inactive' END,
    'rows_affected', rows_affected
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to delete user role assignment'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- LIST function - returns ALL 11 columns with filtering
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0,
  p_user_id UUID DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  assignments_data JSON;
  total_count INTEGER;
  where_conditions TEXT := 'TRUE';
BEGIN
  -- Build WHERE conditions
  IF p_user_id IS NOT NULL THEN
    where_conditions := where_conditions || ' AND user_id = ' || quote_literal(p_user_id);
  END IF;
  
  IF p_is_active IS NOT NULL THEN
    where_conditions := where_conditions || ' AND is_active = ' || p_is_active;
  END IF;
  
  IF p_platform_role_id IS NOT NULL THEN
    where_conditions := where_conditions || ' AND platform_role_id = ' || quote_literal(p_platform_role_id);
  END IF;
  
  -- Get total count
  EXECUTE 'SELECT COUNT(*) FROM master_data.user_to_role_assignment WHERE ' || where_conditions INTO total_count;
  
  -- Get data with ALL 11 columns
  EXECUTE 'SELECT json_agg(json_build_object(
    ''id'', id,
    ''user_id'', user_id,
    ''is_active'', is_active,
    ''expires_at'', expires_at,
    ''assigned_by'', assigned_by,
    ''assigned_at'', assigned_at,
    ''created_at'', created_at,
    ''updated_at'', updated_at,
    ''user_platform_id'', user_platform_id,
    ''is_immutable'', is_immutable,
    ''platform_role_id'', platform_role_id
  )) FROM master_data.user_to_role_assignment 
  WHERE ' || where_conditions || ' 
  ORDER BY assigned_at DESC, created_at DESC
  LIMIT ' || p_limit || ' OFFSET ' || p_offset INTO assignments_data;
  
  RETURN json_build_object(
    'success', true,
    'data', COALESCE(assignments_data, '[]'::json),
    'total_count', total_count,
    'limit', p_limit,
    'offset', p_offset,
    'has_more', (p_offset + p_limit) < total_count
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'data', '[]'::json,
      'total_count', 0
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions for ALL functions
GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_create(
  UUID, BOOLEAN, TIMESTAMPTZ, UUID, TIMESTAMPTZ, TEXT, BOOLEAN, UUID
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_read(UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_update(
  UUID, UUID, BOOLEAN, TIMESTAMPTZ, UUID, TIMESTAMPTZ, TEXT, BOOLEAN, UUID
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_delete(UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_list(INTEGER, INTEGER, UUID, BOOLEAN, UUID) TO anon, authenticated;

-- Verify replica identity setting
SELECT 
  pg_stat_user_tables.schemaname, 
  pg_stat_user_tables.relname as tablename,
  CASE 
    WHEN pg_class.relreplident = 'd' THEN 'default (primary key)'
    WHEN pg_class.relreplident = 'f' THEN 'full (all columns)'
    WHEN pg_class.relreplident = 'i' THEN 'index'
    WHEN pg_class.relreplident = 'n' THEN 'nothing'
  END as replica_identity_setting
FROM pg_stat_user_tables 
JOIN pg_class ON pg_stat_user_tables.relid = pg_class.oid
WHERE pg_stat_user_tables.schemaname = 'master_data' AND pg_stat_user_tables.relname = 'user_to_role_assignment';
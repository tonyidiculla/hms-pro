-- HMS Pro Master Data RPC Functions (Production Ready)
-- This file contains all RPC functions needed to access the master_data schema
-- Execute this file in Supabase SQL Editor to create all functions at once

-- =============================================================================
-- CLEANUP EXISTING FUNCTIONS (Fix conflicts)
-- =============================================================================

-- Drop existing functions that might conflict
DROP FUNCTION IF EXISTS public.find_user_by_platform_id(text);
DROP FUNCTION IF EXISTS public.list_user_platform_ids(integer);
DROP FUNCTION IF EXISTS public.get_user_with_roles(text);
DROP FUNCTION IF EXISTS public.search_user_by_platform_id(text);
DROP FUNCTION IF EXISTS public.get_sample_platform_ids();
DROP FUNCTION IF EXISTS public.get_master_data_tables();
DROP FUNCTION IF EXISTS public.get_master_data_table_counts();
DROP FUNCTION IF EXISTS public.get_master_data_table_structure(text);
DROP FUNCTION IF EXISTS public.get_master_data_health();
DROP FUNCTION IF EXISTS public.verify_master_data_rpc_functions();
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text, text, boolean);
DROP FUNCTION IF EXISTS public.profiles_read(uuid);
DROP FUNCTION IF EXISTS public.profiles_read_by_platform_id(text);
DROP FUNCTION IF EXISTS public.profiles_update(uuid, text, text, text, text, boolean);
DROP FUNCTION IF EXISTS public.profiles_delete(uuid, boolean);
DROP FUNCTION IF EXISTS public.profiles_list(integer, integer, text, boolean);
DROP FUNCTION IF EXISTS public.profiles_restore(uuid);

-- =============================================================================
-- SCHEMA EXPLORATION FUNCTIONS
-- =============================================================================

-- Function to list all tables in master_data schema
CREATE OR REPLACE FUNCTION public.get_master_data_tables()
RETURNS TABLE(
  table_name TEXT,
  table_type TEXT,
  table_comment TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.table_name::TEXT,
    t.table_type::TEXT,
    COALESCE(obj_description(c.oid), 'No comment')::TEXT as table_comment
  FROM information_schema.tables t
  LEFT JOIN pg_class c ON c.relname = t.table_name
  LEFT JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE t.table_schema = 'master_data'
    AND n.nspname = 'master_data'
  ORDER BY t.table_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_master_data_tables() TO anon, authenticated;

-- Function to get row counts for all tables
CREATE OR REPLACE FUNCTION public.get_master_data_table_counts()
RETURNS TABLE(
  table_name TEXT,
  row_count BIGINT
) AS $$
DECLARE
  rec RECORD;
  sql_query TEXT;
  count_result BIGINT;
BEGIN
  FOR rec IN 
    SELECT t.table_name
    FROM information_schema.tables t
    WHERE t.table_schema = 'master_data'
    ORDER BY t.table_name
  LOOP
    sql_query := 'SELECT COUNT(*) FROM master_data.' || quote_ident(rec.table_name);
    EXECUTE sql_query INTO count_result;
    
    table_name := rec.table_name;
    row_count := count_result;
    RETURN NEXT;
  END LOOP;
  
  RETURN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_master_data_table_counts() TO anon, authenticated;

-- Function to get table structure
CREATE OR REPLACE FUNCTION public.get_master_data_table_structure(table_name_param TEXT)
RETURNS TABLE(
  column_name TEXT,
  data_type TEXT,
  is_nullable TEXT,
  column_default TEXT,
  character_maximum_length INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.column_name::TEXT,
    c.data_type::TEXT,
    c.is_nullable::TEXT,
    COALESCE(c.column_default, '')::TEXT,
    c.character_maximum_length
  FROM information_schema.columns c
  WHERE c.table_schema = 'master_data'
    AND c.table_name = table_name_param
  ORDER BY c.ordinal_position;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_master_data_table_structure(TEXT) TO anon, authenticated;

-- =============================================================================
-- USER MANAGEMENT FUNCTIONS
-- =============================================================================

-- Function to find user by platform ID
CREATE OR REPLACE FUNCTION public.find_user_by_platform_id(platform_id_param TEXT)
RETURNS TABLE(
  user_id UUID,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  user_platform_id TEXT,
  phone TEXT,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  -- Check if profiles table exists first
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'master_data' AND table_name = 'profiles'
  ) THEN
    RETURN QUERY
    SELECT 
      p.user_id,
      p.first_name::TEXT,
      p.last_name::TEXT,
      p.email::TEXT,
      p.user_platform_id::TEXT,
      p.phone::TEXT,
      p.is_active,
      p.created_at,
      p.updated_at
    FROM master_data.profiles p
    WHERE p.user_platform_id = platform_id_param;
  ELSE
    -- If profiles table doesn't exist, return empty result
    RETURN;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.find_user_by_platform_id(TEXT) TO anon, authenticated;

-- Function to list sample user platform IDs
CREATE OR REPLACE FUNCTION public.list_user_platform_ids(limit_count INTEGER DEFAULT 10)
RETURNS TABLE(
  user_platform_id TEXT,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  is_active BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.user_platform_id::TEXT,
    p.first_name::TEXT,
    p.last_name::TEXT,
    p.email::TEXT,
    p.is_active
  FROM master_data.profiles p
  ORDER BY p.user_platform_id
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.list_user_platform_ids(INTEGER) TO anon, authenticated;

-- Function to get user with role information
CREATE OR REPLACE FUNCTION public.get_user_with_roles(platform_id_param TEXT)
RETURNS TABLE(
  user_id UUID,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  user_platform_id TEXT,
  phone TEXT,
  is_active BOOLEAN,
  role_name TEXT,
  role_id UUID,
  assigned_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.user_id,
    p.first_name::TEXT,
    p.last_name::TEXT,
    p.email::TEXT,
    p.user_platform_id::TEXT,
    p.phone::TEXT,
    p.is_active,
    r.role_name::TEXT,
    r.role_id,
    ura.created_at as assigned_at
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura ON p.user_id = ura.user_id
  LEFT JOIN master_data.roles_master r ON ura.role_id = r.role_id
  WHERE p.user_platform_id = platform_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_user_with_roles(TEXT) TO anon, authenticated;

-- =============================================================================
-- JSON-BASED HELPER FUNCTIONS (Alternative Interface)
-- =============================================================================

-- JSON-based user search (more flexible return format)
CREATE OR REPLACE FUNCTION public.search_user_by_platform_id(search_id TEXT)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'user_id', user_id,
      'first_name', first_name,
      'last_name', last_name,
      'email', email,
      'user_platform_id', user_platform_id,
      'phone', phone,
      'is_active', is_active,
      'created_at', created_at
    )
  ) INTO result
  FROM master_data.profiles
  WHERE user_platform_id = search_id;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.search_user_by_platform_id(TEXT) TO anon, authenticated;

-- JSON-based sample platform IDs
CREATE OR REPLACE FUNCTION public.get_sample_platform_ids()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'user_platform_id', user_platform_id,
      'first_name', first_name,
      'last_name', last_name,
      'email', email
    )
  ) INTO result
  FROM (
    SELECT user_platform_id, first_name, last_name, email
    FROM master_data.profiles
    ORDER BY user_platform_id
    LIMIT 10
  ) sample;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_sample_platform_ids() TO anon, authenticated;

-- =============================================================================
-- ADMINISTRATIVE FUNCTIONS
-- =============================================================================

-- Function to get database health status
CREATE OR REPLACE FUNCTION public.get_master_data_health()
RETURNS JSON AS $$
DECLARE
  health_data JSON;
  table_count INTEGER;
  total_records BIGINT;
BEGIN
  -- Get table count
  SELECT COUNT(*) INTO table_count
  FROM information_schema.tables
  WHERE table_schema = 'master_data';
  
  -- Get total records across all tables
  SELECT COALESCE(SUM(row_count), 0) INTO total_records
  FROM (
    SELECT 
      CASE 
        WHEN t.table_name = 'profiles' THEN (SELECT COUNT(*) FROM master_data.profiles)
        WHEN t.table_name = 'user_to_role_assignment' THEN (SELECT COUNT(*) FROM master_data.user_to_role_assignment)
        WHEN t.table_name = 'roles_master' THEN (SELECT COUNT(*) FROM master_data.roles_master)
        ELSE 0
      END as row_count
    FROM information_schema.tables t
    WHERE t.table_schema = 'master_data'
      AND t.table_name IN ('profiles', 'user_to_role_assignment', 'roles_master')
  ) counts;
  
  -- Build health data
  health_data := json_build_object(
    'status', 'healthy',
    'timestamp', NOW(),
    'tables_available', table_count,
    'total_key_records', total_records,
    'key_tables', json_build_object(
      'profiles_exist', EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema = 'master_data' AND table_name = 'profiles'),
      'roles_exist', EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema = 'master_data' AND table_name = 'roles_master'),
      'assignments_exist', EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema = 'master_data' AND table_name = 'user_to_role_assignment')
    )
  );
  
  RETURN health_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_master_data_health() TO anon, authenticated;

-- =============================================================================
-- INSTALLATION VERIFICATION
-- =============================================================================

-- Function to verify all RPC functions are installed
CREATE OR REPLACE FUNCTION public.verify_master_data_rpc_functions()
RETURNS JSON AS $$
DECLARE
  functions_status JSON;
BEGIN
  SELECT json_build_object(
    'installed_functions', json_agg(routine_name),
    'total_count', COUNT(*),
    'installation_time', NOW()
  ) INTO functions_status
  FROM information_schema.routines
  WHERE routine_schema = 'public'
    AND routine_name LIKE '%master_data%'
    OR routine_name IN (
      'find_user_by_platform_id',
      'list_user_platform_ids',
      'get_user_with_roles',
      'search_user_by_platform_id',
      'get_sample_platform_ids'
    );
  
  RETURN functions_status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.verify_master_data_rpc_functions() TO anon, authenticated;

-- =============================================================================
-- PROFILES TABLE CRUD FUNCTIONS
-- =============================================================================

-- CREATE Profile Function
CREATE OR REPLACE FUNCTION public.profiles_create(
  p_first_name TEXT,
  p_last_name TEXT,
  p_email TEXT,
  p_user_platform_id TEXT,
  p_phone TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT true
)
RETURNS JSON AS $$
DECLARE
  new_profile RECORD;
  result JSON;
BEGIN
  -- Validate required fields
  IF p_first_name IS NULL OR p_first_name = '' THEN
    RETURN json_build_object('error', 'First name is required');
  END IF;
  
  IF p_last_name IS NULL OR p_last_name = '' THEN
    RETURN json_build_object('error', 'Last name is required');
  END IF;
  
  IF p_email IS NULL OR p_email = '' THEN
    RETURN json_build_object('error', 'Email is required');
  END IF;
  
  IF p_user_platform_id IS NULL OR p_user_platform_id = '' THEN
    RETURN json_build_object('error', 'User platform ID is required');
  END IF;
  
  -- Validate email format (basic check)
  IF p_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RETURN json_build_object('error', 'Invalid email format');
  END IF;
  
  -- Check for duplicate email
  IF EXISTS (SELECT 1 FROM master_data.profiles WHERE email = p_email) THEN
    RETURN json_build_object('error', 'Email already exists');
  END IF;
  
  -- Check for duplicate platform ID
  IF EXISTS (SELECT 1 FROM master_data.profiles WHERE user_platform_id = p_user_platform_id) THEN
    RETURN json_build_object('error', 'User platform ID already exists');
  END IF;
  
  -- Insert new profile
  INSERT INTO master_data.profiles (
    first_name,
    last_name,
    email,
    user_platform_id,
    phone,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    p_first_name,
    p_last_name,
    p_email,
    p_user_platform_id,
    p_phone,
    p_is_active,
    NOW(),
    NOW()
  ) RETURNING * INTO new_profile;
  
  -- Return success response
  result := json_build_object(
    'success', true,
    'message', 'Profile created successfully',
    'data', json_build_object(
      'user_id', new_profile.user_id,
      'first_name', new_profile.first_name,
      'last_name', new_profile.last_name,
      'email', new_profile.email,
      'user_platform_id', new_profile.user_platform_id,
      'phone', new_profile.phone,
      'is_active', new_profile.is_active,
      'created_at', new_profile.created_at,
      'updated_at', new_profile.updated_at
    )
  );
  
  RETURN result;
  
EXCEPTION
  WHEN unique_violation THEN
    RETURN json_build_object('error', 'Duplicate entry: email or platform ID already exists');
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to create profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_create(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN) TO anon, authenticated;

-- READ Profile Function (by ID)
CREATE OR REPLACE FUNCTION public.profiles_read(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  profile_data RECORD;
  result JSON;
BEGIN
  -- Validate input
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;
  
  -- Get profile
  SELECT * INTO profile_data
  FROM master_data.profiles
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;
  
  -- Return profile data
  result := json_build_object(
    'success', true,
    'data', json_build_object(
      'user_id', profile_data.user_id,
      'first_name', profile_data.first_name,
      'last_name', profile_data.last_name,
      'email', profile_data.email,
      'user_platform_id', profile_data.user_platform_id,
      'phone', profile_data.phone,
      'is_active', profile_data.is_active,
      'created_at', profile_data.created_at,
      'updated_at', profile_data.updated_at
    )
  );
  
  RETURN result;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to read profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_read(UUID) TO anon, authenticated;

-- READ Profile Function (by Platform ID)
CREATE OR REPLACE FUNCTION public.profiles_read_by_platform_id(p_platform_id TEXT)
RETURNS JSON AS $$
DECLARE
  profile_data RECORD;
  result JSON;
BEGIN
  -- Validate input
  IF p_platform_id IS NULL OR p_platform_id = '' THEN
    RETURN json_build_object('error', 'Platform ID is required');
  END IF;
  
  -- Get profile
  SELECT * INTO profile_data
  FROM master_data.profiles
  WHERE user_platform_id = p_platform_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;
  
  -- Return profile data
  result := json_build_object(
    'success', true,
    'data', json_build_object(
      'user_id', profile_data.user_id,
      'first_name', profile_data.first_name,
      'last_name', profile_data.last_name,
      'email', profile_data.email,
      'user_platform_id', profile_data.user_platform_id,
      'phone', profile_data.phone,
      'is_active', profile_data.is_active,
      'created_at', profile_data.created_at,
      'updated_at', profile_data.updated_at
    )
  );
  
  RETURN result;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to read profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_read_by_platform_id(TEXT) TO anon, authenticated;

-- UPDATE Profile Function
CREATE OR REPLACE FUNCTION public.profiles_update(
  p_user_id UUID,
  p_first_name TEXT DEFAULT NULL,
  p_last_name TEXT DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  existing_profile RECORD;
  updated_profile RECORD;
  result JSON;
BEGIN
  -- Validate input
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;
  
  -- Check if profile exists
  SELECT * INTO existing_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;
  
  -- Validate email if provided
  IF p_email IS NOT NULL AND p_email != '' THEN
    IF p_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
      RETURN json_build_object('error', 'Invalid email format');
    END IF;
    
    -- Check for duplicate email (excluding current user)
    IF EXISTS (SELECT 1 FROM master_data.profiles WHERE email = p_email AND user_id != p_user_id) THEN
      RETURN json_build_object('error', 'Email already exists');
    END IF;
  END IF;
  
  -- Update profile (only update provided fields)
  UPDATE master_data.profiles
  SET
    first_name = COALESCE(p_first_name, first_name),
    last_name = COALESCE(p_last_name, last_name),
    email = COALESCE(p_email, email),
    phone = COALESCE(p_phone, phone),
    is_active = COALESCE(p_is_active, is_active),
    updated_at = NOW()
  WHERE user_id = p_user_id
  RETURNING * INTO updated_profile;
  
  -- Return success response
  result := json_build_object(
    'success', true,
    'message', 'Profile updated successfully',
    'data', json_build_object(
      'user_id', updated_profile.user_id,
      'first_name', updated_profile.first_name,
      'last_name', updated_profile.last_name,
      'email', updated_profile.email,
      'user_platform_id', updated_profile.user_platform_id,
      'phone', updated_profile.phone,
      'is_active', updated_profile.is_active,
      'created_at', updated_profile.created_at,
      'updated_at', updated_profile.updated_at
    )
  );
  
  RETURN result;
  
EXCEPTION
  WHEN unique_violation THEN
    RETURN json_build_object('error', 'Duplicate entry: email already exists');
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to update profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_update(UUID, TEXT, TEXT, TEXT, TEXT, BOOLEAN) TO anon, authenticated;

-- DELETE Profile Function (Soft Delete)
CREATE OR REPLACE FUNCTION public.profiles_delete(p_user_id UUID, p_hard_delete BOOLEAN DEFAULT false)
RETURNS JSON AS $$
DECLARE
  existing_profile RECORD;
  result JSON;
BEGIN
  -- Validate input
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;
  
  -- Check if profile exists
  SELECT * INTO existing_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;
  
  IF p_hard_delete THEN
    -- Hard delete: Remove from database
    -- First remove role assignments
    DELETE FROM master_data.user_to_role_assignment WHERE user_id = p_user_id;
    
    -- Then delete profile
    DELETE FROM master_data.profiles WHERE user_id = p_user_id;
    
    result := json_build_object(
      'success', true,
      'message', 'Profile permanently deleted',
      'data', json_build_object(
        'user_id', p_user_id,
        'deleted', true,
        'deletion_type', 'hard'
      )
    );
  ELSE
    -- Soft delete: Mark as inactive
    UPDATE master_data.profiles
    SET
      is_active = false,
      updated_at = NOW()
    WHERE user_id = p_user_id;
    
    result := json_build_object(
      'success', true,
      'message', 'Profile deactivated (soft delete)',
      'data', json_build_object(
        'user_id', p_user_id,
        'deactivated', true,
        'deletion_type', 'soft'
      )
    );
  END IF;
  
  RETURN result;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to delete profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_delete(UUID, BOOLEAN) TO anon, authenticated;

-- LIST Profiles Function (with pagination and filtering)
CREATE OR REPLACE FUNCTION public.profiles_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0,
  p_search TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  profiles_data JSON;
  total_count INTEGER;
  result JSON;
  where_clause TEXT := '';
  count_query TEXT;
  data_query TEXT;
BEGIN
  -- Build WHERE clause based on filters
  IF p_search IS NOT NULL AND p_search != '' THEN
    where_clause := where_clause || ' AND (first_name ILIKE ''%' || p_search || '%'' OR last_name ILIKE ''%' || p_search || '%'' OR email ILIKE ''%' || p_search || '%'' OR user_platform_id ILIKE ''%' || p_search || '%'')';
  END IF;
  
  IF p_is_active IS NOT NULL THEN
    where_clause := where_clause || ' AND is_active = ' || p_is_active;
  END IF;
  

  
  -- Remove leading ' AND ' if present
  IF where_clause != '' THEN
    where_clause := 'WHERE ' || substring(where_clause from 6);
  END IF;
  
  -- Get total count
  count_query := 'SELECT COUNT(*) FROM master_data.profiles ' || where_clause;
  EXECUTE count_query INTO total_count;
  
  -- Get paginated data
  data_query := '
    SELECT json_agg(
      json_build_object(
        ''user_id'', user_id,
        ''first_name'', first_name,
        ''last_name'', last_name,
        ''email'', email,
        ''user_platform_id'', user_platform_id,
        ''phone'', phone,
        ''is_active'', is_active,
        ''created_at'', created_at,
        ''updated_at'', updated_at
      ) ORDER BY created_at DESC
    )
    FROM (
      SELECT *
      FROM master_data.profiles ' || where_clause || '
      ORDER BY created_at DESC
      LIMIT ' || p_limit || '
      OFFSET ' || p_offset || '
    ) profiles';
  
  EXECUTE data_query INTO profiles_data;
  
  -- Build result
  result := json_build_object(
    'success', true,
    'data', COALESCE(profiles_data, '[]'::json),
    'pagination', json_build_object(
      'total_count', total_count,
      'limit', p_limit,
      'offset', p_offset,
      'has_more', (p_offset + p_limit) < total_count
    ),
    'filters', json_build_object(
      'search', p_search,
      'is_active', p_is_active
    )
  );
  
  RETURN result;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to list profiles: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_list(INTEGER, INTEGER, TEXT, BOOLEAN) TO anon, authenticated;

-- RESTORE Profile Function (for soft-deleted profiles)
CREATE OR REPLACE FUNCTION public.profiles_restore(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  existing_profile RECORD;
  result JSON;
BEGIN
  -- Validate input
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;
  
  -- Check if profile exists
  SELECT * INTO existing_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;
  
  IF existing_profile.is_active THEN
    RETURN json_build_object('error', 'Profile is already active');
  END IF;
  
  -- Restore profile
  UPDATE master_data.profiles
  SET
    is_active = true,
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  result := json_build_object(
    'success', true,
    'message', 'Profile restored successfully',
    'data', json_build_object(
      'user_id', p_user_id,
      'restored', true,
      'is_active', true
    )
  );
  
  RETURN result;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to restore profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_restore(UUID) TO anon, authenticated;

-- =============================================================================
-- INSTALLATION COMPLETE MESSAGE
-- =============================================================================

DO $$
BEGIN
  RAISE NOTICE '✅ HMS Pro Master Data RPC Functions installed successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Available Functions:';
  RAISE NOTICE '   Schema Functions:';
  RAISE NOTICE '   • get_master_data_tables()';
  RAISE NOTICE '   • get_master_data_table_counts()';
  RAISE NOTICE '   • get_master_data_table_structure(table_name)';
  RAISE NOTICE '   • get_master_data_health()';
  RAISE NOTICE '   • verify_master_data_rpc_functions()';
  RAISE NOTICE '';
  RAISE NOTICE '   User Query Functions:';
  RAISE NOTICE '   • find_user_by_platform_id(platform_id)';
  RAISE NOTICE '   • list_user_platform_ids(limit)';
  RAISE NOTICE '   • get_user_with_roles(platform_id)';
  RAISE NOTICE '   • search_user_by_platform_id(platform_id)';
  RAISE NOTICE '   • get_sample_platform_ids()';
  RAISE NOTICE '';
  RAISE NOTICE '   Profiles CRUD Functions:';
  RAISE NOTICE '   • profiles_create(first_name, last_name, email, platform_id, org_id, is_active)';
  RAISE NOTICE '   • profiles_read(user_id)';
  RAISE NOTICE '   • profiles_read_by_platform_id(platform_id)';
  RAISE NOTICE '   • profiles_update(user_id, first_name, last_name, email, org_id, is_active)';
  RAISE NOTICE '   • profiles_delete(user_id, hard_delete)';
  RAISE NOTICE '   • profiles_list(limit, offset, search, is_active, org_id)';
  RAISE NOTICE '   • profiles_restore(user_id)';
  RAISE NOTICE '';
  RAISE NOTICE '🚀 You can now use the query tools and CRUD operations in your application!';
END $$;
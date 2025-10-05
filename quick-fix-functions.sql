-- Quick Fix RPC Function for HMS Pro User Lookup
-- Execute this in Supabase SQL Editor to enable user search

-- Simple user search function that works with existing schema
CREATE OR REPLACE FUNCTION public.hms_find_user(search_platform_id TEXT)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'user_id', user_id,
      'user_platform_id', user_platform_id,
      'first_name', first_name,
      'last_name', last_name,
      'email', email,
      'is_active', is_active,
      'created_at', created_at,
      'updated_at', updated_at
    )
  ) INTO result
  FROM master_data.profiles
  WHERE user_platform_id = search_platform_id;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.hms_find_user(TEXT) TO anon, authenticated;

-- Sample platform IDs function
CREATE OR REPLACE FUNCTION public.hms_sample_users(limit_count INTEGER DEFAULT 10)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'user_platform_id', user_platform_id,
      'first_name', first_name,
      'last_name', last_name,
      'email', email,
      'is_active', is_active
    )
  ) INTO result
  FROM (
    SELECT user_platform_id, first_name, last_name, email, is_active
    FROM master_data.profiles
    ORDER BY user_platform_id
    LIMIT limit_count
  ) sample;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.hms_sample_users(INTEGER) TO anon, authenticated;

-- User with roles function
CREATE OR REPLACE FUNCTION public.hms_user_roles(search_platform_id TEXT)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'user_platform_id', p.user_platform_id,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'email', p.email,
      'is_active', p.is_active,
      'role_name', r.role_name,
      'role_id', r.role_id,
      'assigned_at', ura.created_at
    )
  ) INTO result
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura ON p.user_id = ura.user_id
  LEFT JOIN master_data.roles_master r ON ura.role_id = r.role_id
  WHERE p.user_platform_id = search_platform_id;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.hms_user_roles(TEXT) TO anon, authenticated;

-- Test the functions
DO $$
BEGIN
  RAISE NOTICE '✅ HMS Pro Quick Fix Functions created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '🔍 Available Functions:';
  RAISE NOTICE '   • hms_find_user(platform_id) - Find specific user';
  RAISE NOTICE '   • hms_sample_users(limit) - Get sample users';
  RAISE NOTICE '   • hms_user_roles(platform_id) - Get user with roles';
  RAISE NOTICE '';
  RAISE NOTICE '🧪 Test Commands:';
  RAISE NOTICE '   SELECT hms_find_user(''H00000001'');';
  RAISE NOTICE '   SELECT hms_sample_users(5);';
  RAISE NOTICE '   SELECT hms_user_roles(''H00000001'');';
END $$;
-- =============================================================================
-- HMS Pro - Deploy ALL Missing RPC Functions
-- =============================================================================
-- This file contains the 10 missing RPC functions
-- Copy and paste this entire file into Supabase SQL Editor and execute
-- =============================================================================

-- Clean up any existing functions first
DROP FUNCTION IF EXISTS public.get_master_data_table_structure(text);
DROP FUNCTION IF EXISTS public.find_user_by_platform_id(text);
DROP FUNCTION IF EXISTS public.get_user_with_roles(text);
DROP FUNCTION IF EXISTS public.search_user_by_platform_id(text);
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text, text, boolean);
DROP FUNCTION IF EXISTS public.profiles_read(uuid);
DROP FUNCTION IF EXISTS public.profiles_read_by_platform_id(text);
DROP FUNCTION IF EXISTS public.profiles_update(uuid, text, text, text, text, boolean);
DROP FUNCTION IF EXISTS public.profiles_delete(uuid, boolean);
DROP FUNCTION IF EXISTS public.profiles_restore(uuid);

-- =============================================================================
-- 1. GET TABLE STRUCTURE
-- =============================================================================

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
-- 2. FIND USER BY PLATFORM ID
-- =============================================================================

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
    RETURN;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.find_user_by_platform_id(TEXT) TO anon, authenticated;

-- =============================================================================
-- 3. GET USER WITH ROLES
-- =============================================================================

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
-- 4. SEARCH USER BY PLATFORM ID (JSON)
-- =============================================================================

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

-- =============================================================================
-- 5. PROFILES CREATE
-- =============================================================================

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

  IF p_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RETURN json_build_object('error', 'Invalid email format');
  END IF;

  IF EXISTS (SELECT 1 FROM master_data.profiles WHERE email = p_email) THEN
    RETURN json_build_object('error', 'Email already exists');
  END IF;

  IF EXISTS (SELECT 1 FROM master_data.profiles WHERE user_platform_id = p_user_platform_id) THEN
    RETURN json_build_object('error', 'User platform ID already exists');
  END IF;

  INSERT INTO master_data.profiles (
    first_name, last_name, email, user_platform_id, phone, is_active, created_at, updated_at
  ) VALUES (
    p_first_name, p_last_name, p_email, p_user_platform_id, p_phone, p_is_active, NOW(), NOW()
  ) RETURNING * INTO new_profile;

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

-- =============================================================================
-- 6. PROFILES READ (by UUID)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.profiles_read(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  profile_data RECORD;
  result JSON;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;

  SELECT * INTO profile_data
  FROM master_data.profiles
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;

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

-- =============================================================================
-- 7. PROFILES READ BY PLATFORM ID
-- =============================================================================

CREATE OR REPLACE FUNCTION public.profiles_read_by_platform_id(p_platform_id TEXT)
RETURNS JSON AS $$
DECLARE
  profile_data RECORD;
  result JSON;
BEGIN
  IF p_platform_id IS NULL OR p_platform_id = '' THEN
    RETURN json_build_object('error', 'Platform ID is required');
  END IF;

  SELECT * INTO profile_data
  FROM master_data.profiles
  WHERE user_platform_id = p_platform_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;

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

-- =============================================================================
-- 8. PROFILES UPDATE
-- =============================================================================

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
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;

  SELECT * INTO existing_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;

  IF p_email IS NOT NULL AND p_email != '' THEN
    IF p_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
      RETURN json_build_object('error', 'Invalid email format');
    END IF;

    IF EXISTS (SELECT 1 FROM master_data.profiles WHERE email = p_email AND user_id != p_user_id) THEN
      RETURN json_build_object('error', 'Email already exists');
    END IF;
  END IF;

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

-- =============================================================================
-- 9. PROFILES DELETE
-- =============================================================================

CREATE OR REPLACE FUNCTION public.profiles_delete(p_user_id UUID, p_hard_delete BOOLEAN DEFAULT false)
RETURNS JSON AS $$
DECLARE
  existing_profile RECORD;
  result JSON;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;

  SELECT * INTO existing_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;

  IF p_hard_delete THEN
    DELETE FROM master_data.user_to_role_assignment WHERE user_id = p_user_id;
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
    UPDATE master_data.profiles
    SET is_active = false, updated_at = NOW()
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

-- =============================================================================
-- 10. PROFILES RESTORE
-- =============================================================================

CREATE OR REPLACE FUNCTION public.profiles_restore(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  existing_profile RECORD;
  result JSON;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN json_build_object('error', 'User ID is required');
  END IF;

  SELECT * INTO existing_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;

  IF existing_profile.is_active THEN
    RETURN json_build_object('error', 'Profile is already active');
  END IF;

  UPDATE master_data.profiles
  SET is_active = true, updated_at = NOW()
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
-- COMPLETION MESSAGE
-- =============================================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Successfully deployed 10 missing RPC functions!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Deployed Functions:';
  RAISE NOTICE '   Schema:';
  RAISE NOTICE '   • get_master_data_table_structure';
  RAISE NOTICE '';
  RAISE NOTICE '   User Queries:';
  RAISE NOTICE '   • find_user_by_platform_id';
  RAISE NOTICE '   • get_user_with_roles';
  RAISE NOTICE '   • search_user_by_platform_id';
  RAISE NOTICE '';
  RAISE NOTICE '   CRUD Operations:';
  RAISE NOTICE '   • profiles_create';
  RAISE NOTICE '   • profiles_read';
  RAISE NOTICE '   • profiles_read_by_platform_id';
  RAISE NOTICE '   • profiles_update';
  RAISE NOTICE '   • profiles_delete';
  RAISE NOTICE '   • profiles_restore';
  RAISE NOTICE '';
  RAISE NOTICE '🎉 All 17 RPC functions should now be available!';
  RAISE NOTICE '';
  RAISE NOTICE '✅ Verify with: SELECT * FROM verify_master_data_rpc_functions();';
  RAISE NOTICE '';
END $$;

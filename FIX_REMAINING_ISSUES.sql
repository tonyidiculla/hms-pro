-- Fix remaining issues with RPC functions

-- =============================================================================
-- 1. Fix get_user_with_roles - column name issue
-- =============================================================================

DROP FUNCTION IF EXISTS public.get_user_with_roles(text);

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
  LEFT JOIN master_data.roles_master r ON ura.platform_role_id = r.role_id  -- Fixed: use platform_role_id
  WHERE p.user_platform_id = platform_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_user_with_roles(TEXT) TO anon, authenticated;

-- =============================================================================
-- 2. Drop conflicting profiles_create function
-- =============================================================================

-- Drop the old profiles_create with different signature
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text, text, boolean, text, text, text, text, text, date, text, text, text, text, text, boolean, boolean, boolean, timestamp with time zone, text, boolean, timestamp with time zone);

-- Recreate the simple one
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text, text, boolean);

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
    RETURN json_build_object('error', 'Duplicate entry');
  WHEN OTHERS THEN
    RETURN json_build_object('error', 'Failed to create profile: ' || SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_create(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN) TO anon, authenticated;

-- =============================================================================
-- VERIFICATION
-- =============================================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Fixed remaining issues!';
  RAISE NOTICE '';
  RAISE NOTICE 'Fixed:';
  RAISE NOTICE '  • get_user_with_roles - column name corrected';
  RAISE NOTICE '  • profiles_create - function conflict resolved';
  RAISE NOTICE '';
END $$;

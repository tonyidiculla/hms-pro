-- =============================================================================
-- HMS Pro - Fix Role Lookup Functions
-- =============================================================================
-- Issue: Confusion between profiles.id vs profiles.user_id
-- Correct relationship: profiles.user_id = user_to_role_assignment.user_id
-- =============================================================================

-- Drop any existing conflicting functions
DROP FUNCTION IF EXISTS public.get_user_roles_by_profile_id(uuid);
DROP FUNCTION IF EXISTS public.get_user_roles_by_user_id(uuid);
DROP FUNCTION IF EXISTS public.get_user_roles_by_platform_id(text);
DROP FUNCTION IF EXISTS public.get_user_roles_by_email(text);

-- =============================================================================
-- Function 1: Get user roles by profile ID (profiles.id)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_user_roles_by_profile_id(p_profile_id uuid)
RETURNS JSON AS $$
DECLARE
  result_data JSON;
BEGIN
  SELECT json_build_object(
    'success', true,
    'profile', json_build_object(
      'id', p.id,
      'user_id', p.user_id,
      'user_platform_id', p.user_platform_id,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'email', p.email,
      'phone', p.phone,
      'is_active', p.is_active,
      'created_at', p.created_at
    ),
    'roles', COALESCE(json_agg(
      json_build_object(
        'assignment_id', ura.id,
        'role_id', rm.id,
        'role_name', rm.role_name,
        'display_name', rm.display_name,
        'category', rm.category,
        'privilege_level', rm.privilege_level,
        'permissions', rm.permissions,
        'is_active', ura.is_active,
        'assigned_at', ura.assigned_at,
        'expires_at', ura.expires_at
      ) ORDER BY ura.assigned_at DESC
    ) FILTER (WHERE rm.id IS NOT NULL), '[]'::json)
  ) INTO result_data
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura
    ON p.user_id = ura.user_id AND ura.is_active = true
  LEFT JOIN master_data.roles_master rm
    ON ura.platform_role_id = rm.id
  WHERE p.id = p_profile_id
  GROUP BY p.id, p.user_id, p.user_platform_id, p.first_name, p.last_name,
           p.email, p.phone, p.is_active, p.created_at;

  IF result_data IS NULL THEN
    RETURN json_build_object('error', 'Profile not found');
  END IF;

  RETURN result_data;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_user_roles_by_profile_id TO anon, authenticated;

-- =============================================================================
-- Function 2: Get user roles by user_id (profiles.user_id)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_user_roles_by_user_id(p_user_id uuid)
RETURNS JSON AS $$
DECLARE
  result_data JSON;
BEGIN
  SELECT json_build_object(
    'success', true,
    'profile', json_build_object(
      'id', p.id,
      'user_id', p.user_id,
      'user_platform_id', p.user_platform_id,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'email', p.email,
      'phone', p.phone,
      'is_active', p.is_active,
      'created_at', p.created_at
    ),
    'roles', COALESCE(json_agg(
      json_build_object(
        'assignment_id', ura.id,
        'role_id', rm.id,
        'role_name', rm.role_name,
        'display_name', rm.display_name,
        'category', rm.category,
        'privilege_level', rm.privilege_level,
        'permissions', rm.permissions,
        'is_active', ura.is_active,
        'assigned_at', ura.assigned_at,
        'expires_at', ura.expires_at
      ) ORDER BY ura.assigned_at DESC
    ) FILTER (WHERE rm.id IS NOT NULL), '[]'::json)
  ) INTO result_data
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura
    ON p.user_id = ura.user_id AND ura.is_active = true
  LEFT JOIN master_data.roles_master rm
    ON ura.platform_role_id = rm.id
  WHERE p.user_id = p_user_id
  GROUP BY p.id, p.user_id, p.user_platform_id, p.first_name, p.last_name,
           p.email, p.phone, p.is_active, p.created_at;

  IF result_data IS NULL THEN
    RETURN json_build_object('error', 'User not found');
  END IF;

  RETURN result_data;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_user_roles_by_user_id TO anon, authenticated;

-- =============================================================================
-- Function 3: Get user roles by platform_id (H00000001, etc.)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_user_roles_by_platform_id(p_platform_id text)
RETURNS JSON AS $$
DECLARE
  result_data JSON;
BEGIN
  SELECT json_build_object(
    'success', true,
    'profile', json_build_object(
      'id', p.id,
      'user_id', p.user_id,
      'user_platform_id', p.user_platform_id,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'email', p.email,
      'phone', p.phone,
      'is_active', p.is_active,
      'created_at', p.created_at
    ),
    'roles', COALESCE(json_agg(
      json_build_object(
        'assignment_id', ura.id,
        'role_id', rm.id,
        'role_name', rm.role_name,
        'display_name', rm.display_name,
        'category', rm.category,
        'privilege_level', rm.privilege_level,
        'permissions', rm.permissions,
        'is_active', ura.is_active,
        'assigned_at', ura.assigned_at,
        'expires_at', ura.expires_at
      ) ORDER BY ura.assigned_at DESC
    ) FILTER (WHERE rm.id IS NOT NULL), '[]'::json)
  ) INTO result_data
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura
    ON p.user_id = ura.user_id AND ura.is_active = true
  LEFT JOIN master_data.roles_master rm
    ON ura.platform_role_id = rm.id
  WHERE p.user_platform_id = p_platform_id
  GROUP BY p.id, p.user_id, p.user_platform_id, p.first_name, p.last_name,
           p.email, p.phone, p.is_active, p.created_at;

  IF result_data IS NULL THEN
    RETURN json_build_object('error', 'User not found');
  END IF;

  RETURN result_data;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_user_roles_by_platform_id TO anon, authenticated;

-- =============================================================================
-- Function 4: Get user roles by email
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_user_roles_by_email(p_email text)
RETURNS JSON AS $$
DECLARE
  result_data JSON;
BEGIN
  SELECT json_build_object(
    'success', true,
    'profile', json_build_object(
      'id', p.id,
      'user_id', p.user_id,
      'user_platform_id', p.user_platform_id,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'email', p.email,
      'phone', p.phone,
      'is_active', p.is_active,
      'created_at', p.created_at
    ),
    'roles', COALESCE(json_agg(
      json_build_object(
        'assignment_id', ura.id,
        'role_id', rm.id,
        'role_name', rm.role_name,
        'display_name', rm.display_name,
        'category', rm.category,
        'privilege_level', rm.privilege_level,
        'permissions', rm.permissions,
        'is_active', ura.is_active,
        'assigned_at', ura.assigned_at,
        'expires_at', ura.expires_at
      ) ORDER BY ura.assigned_at DESC
    ) FILTER (WHERE rm.id IS NOT NULL), '[]'::json)
  ) INTO result_data
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura
    ON p.user_id = ura.user_id AND ura.is_active = true
  LEFT JOIN master_data.roles_master rm
    ON ura.platform_role_id = rm.id
  WHERE p.email = p_email
  GROUP BY p.id, p.user_id, p.user_platform_id, p.first_name, p.last_name,
           p.email, p.phone, p.is_active, p.created_at;

  IF result_data IS NULL THEN
    RETURN json_build_object('error', 'User not found');
  END IF;

  RETURN result_data;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_user_roles_by_email TO anon, authenticated;

-- =============================================================================
-- Summary
-- =============================================================================
DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Role lookup functions created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Available Functions:';
  RAISE NOTICE '   • get_user_roles_by_profile_id(uuid) - Lookup by profiles.id';
  RAISE NOTICE '   • get_user_roles_by_user_id(uuid) - Lookup by profiles.user_id';
  RAISE NOTICE '   • get_user_roles_by_platform_id(text) - Lookup by H00000001, etc.';
  RAISE NOTICE '   • get_user_roles_by_email(text) - Lookup by email address';
  RAISE NOTICE '';
  RAISE NOTICE '🔗 Correct Join: profiles.user_id = user_to_role_assignment.user_id';
  RAISE NOTICE '';
END $$;

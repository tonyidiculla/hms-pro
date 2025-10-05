-- Fix get_user_with_roles function to use correct column names
-- Update to match actual table structure: platform_role_id (not role_id)

-- Drop the existing function first to avoid return type conflict
DROP FUNCTION IF EXISTS public.get_user_with_roles(TEXT);

CREATE OR REPLACE FUNCTION public.get_user_with_roles(platform_id_param TEXT)
RETURNS TABLE(
  user_id UUID,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  user_platform_id TEXT,
  organization_id UUID,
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
    p.organization_id,
    p.is_active,
    r.role_name::TEXT,
    r.id as role_id,
    ura.assigned_at
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura ON p.user_id = ura.user_id
  LEFT JOIN master_data.roles_master r ON ura.platform_role_id = r.id  -- FIXED: roles_master uses 'id' not 'role_id'
  WHERE p.user_platform_id = platform_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.get_user_with_roles(TEXT) TO anon, authenticated;
-- CORRECTED LIST function for user_to_role_assignment
-- Fix the GROUP BY issue by using proper static SQL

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
BEGIN
  -- Get data with proper filtering
  SELECT json_agg(json_build_object(
    'id', id,
    'user_id', user_id,
    'is_active', is_active,
    'expires_at', expires_at,
    'assigned_by', assigned_by,
    'assigned_at', assigned_at,
    'created_at', created_at,
    'updated_at', updated_at,
    'user_platform_id', user_platform_id,
    'is_immutable', is_immutable,
    'platform_role_id', platform_role_id
  )) INTO assignments_data
  FROM master_data.user_to_role_assignment 
  WHERE 
    (p_user_id IS NULL OR user_id = p_user_id) AND
    (p_is_active IS NULL OR is_active = p_is_active) AND
    (p_platform_role_id IS NULL OR platform_role_id = p_platform_role_id)
  ORDER BY assigned_at DESC, created_at DESC
  LIMIT p_limit OFFSET p_offset;
  
  -- Get total count with same filters
  SELECT COUNT(*) INTO total_count
  FROM master_data.user_to_role_assignment 
  WHERE 
    (p_user_id IS NULL OR user_id = p_user_id) AND
    (p_is_active IS NULL OR is_active = p_is_active) AND
    (p_platform_role_id IS NULL OR platform_role_id = p_platform_role_id);
  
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
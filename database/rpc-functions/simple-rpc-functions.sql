-- Simple RPC function to search for a user by platform ID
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
      'organization_id', organization_id,
      'is_active', is_active,
      'created_at', created_at
    )
  ) INTO result
  FROM master_data.profiles
  WHERE user_platform_id = search_id;
  
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.search_user_by_platform_id(TEXT) TO anon, authenticated;

-- Simple RPC function to get sample platform IDs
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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_sample_platform_ids() TO anon, authenticated;
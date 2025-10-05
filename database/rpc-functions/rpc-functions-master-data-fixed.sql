-- Fixed RPC Functions for Master Data Schema Access
-- This version fixes the column reference and return type issues

-- RPC Function to Get Table Structure (Fixed return types)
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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_master_data_table_structure(TEXT) TO anon, authenticated;

-- RPC Function to Search for User by Platform ID (Fixed column references)
CREATE OR REPLACE FUNCTION public.find_user_by_platform_id(platform_id_param TEXT)
RETURNS TABLE(
  user_id UUID,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  user_platform_id TEXT,
  organization_id UUID,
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
      p.organization_id,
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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.find_user_by_platform_id(TEXT) TO anon, authenticated;

-- RPC Function to Get User with Role Information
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
    r.role_id,
    ura.created_at as assigned_at
  FROM master_data.profiles p
  LEFT JOIN master_data.user_to_role_assignment ura ON p.user_id = ura.user_id
  LEFT JOIN master_data.roles_master r ON ura.role_id = r.role_id
  WHERE p.user_platform_id = platform_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_user_with_roles(TEXT) TO anon, authenticated;

-- RPC Function to List All User Platform IDs (for debugging)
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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.list_user_platform_ids(INTEGER) TO anon, authenticated;
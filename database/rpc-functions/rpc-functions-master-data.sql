-- RPC Function to Query Master Data Schema Tables
-- This function runs inside the database and can access the master_data schema directly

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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_master_data_tables() TO anon, authenticated;

-- RPC Function to Get Table Row Counts in Master Data Schema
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

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_master_data_table_counts() TO anon, authenticated;

-- RPC Function to Get Table Structure for a Specific Master Data Table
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
    c.column_default::TEXT,
    c.character_maximum_length
  FROM information_schema.columns c
  WHERE c.table_schema = 'master_data'
    AND c.table_name = table_name_param
  ORDER BY c.ordinal_position;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_master_data_table_structure(TEXT) TO anon, authenticated;

-- RPC Function to Search for User by Platform ID in Master Data
CREATE OR REPLACE FUNCTION public.find_user_by_platform_id(platform_id_param TEXT)
RETURNS TABLE(
  user_id UUID,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  user_platform_id TEXT,
  role TEXT,
  organization_id UUID,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ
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
      p.role::TEXT,
      p.organization_id,
      p.is_active,
      p.created_at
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
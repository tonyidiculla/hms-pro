-- Simple CRUD functions based on ACTUAL table structure
-- Columns: user_id, user_platform_id, first_name, last_name, email, phone, is_active, created_at, updated_at

-- Set replica identity first
ALTER TABLE master_data.profiles REPLICA IDENTITY FULL;

-- Drop all old versions
DROP FUNCTION IF EXISTS public.profiles_create CASCADE;
DROP FUNCTION IF EXISTS public.profiles_update CASCADE;
DROP FUNCTION IF EXISTS public.profiles_delete CASCADE;
DROP FUNCTION IF EXISTS public.profiles_list CASCADE;

-- CREATE function
CREATE OR REPLACE FUNCTION public.profiles_create(
  p_name TEXT,
  p_email TEXT,
  p_phone TEXT,
  p_platform_id TEXT
)
RETURNS JSON AS $$
DECLARE
  new_user_id UUID;
  first_name_part TEXT;
  last_name_part TEXT;
  result JSON;
BEGIN
  new_user_id := gen_random_uuid();
  
  -- Split name into first and last
  first_name_part := split_part(p_name, ' ', 1);
  last_name_part := CASE WHEN position(' ' in p_name) > 0 THEN substring(p_name from position(' ' in p_name) + 1) ELSE '' END;
  
  INSERT INTO master_data.profiles (
    user_id, first_name, last_name, email, phone, user_platform_id, is_active
  ) VALUES (
    new_user_id, first_name_part, last_name_part, p_email, p_phone, p_platform_id, true
  );
  
  SELECT json_build_object(
    'success', true,
    'user_id', new_user_id,
    'platform_id', p_platform_id,
    'message', 'Profile created successfully'
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- UPDATE function
CREATE OR REPLACE FUNCTION public.profiles_update(
  p_user_id UUID,
  p_name TEXT,
  p_email TEXT,
  p_phone TEXT,
  p_platform_id TEXT
)
RETURNS JSON AS $$
DECLARE
  first_name_part TEXT;
  last_name_part TEXT;
  rows_affected INTEGER;
BEGIN
  -- Split name into first and last
  first_name_part := split_part(p_name, ' ', 1);
  last_name_part := CASE WHEN position(' ' in p_name) > 0 THEN substring(p_name from position(' ' in p_name) + 1) ELSE '' END;
  
  UPDATE master_data.profiles 
  SET 
    first_name = first_name_part,
    last_name = last_name_part,
    email = p_email,
    phone = p_phone,
    user_platform_id = p_platform_id,
    updated_at = NOW()
  WHERE user_id = p_user_id AND is_active = true;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  RETURN json_build_object(
    'success', rows_affected > 0,
    'user_id', p_user_id,
    'message', CASE WHEN rows_affected > 0 THEN 'Profile updated successfully' ELSE 'Profile not found' END,
    'rows_affected', rows_affected
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- DELETE function (soft delete)
CREATE OR REPLACE FUNCTION public.profiles_delete(
  p_user_id UUID
)
RETURNS JSON AS $$
DECLARE
  rows_affected INTEGER;
BEGIN
  UPDATE master_data.profiles 
  SET 
    is_active = false,
    updated_at = NOW()
  WHERE user_id = p_user_id AND is_active = true;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  RETURN json_build_object(
    'success', rows_affected > 0,
    'user_id', p_user_id,
    'message', CASE WHEN rows_affected > 0 THEN 'Profile deleted successfully' ELSE 'Profile not found' END,
    'rows_affected', rows_affected
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- LIST function  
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
  where_conditions TEXT := 'TRUE';
BEGIN
  -- Build WHERE conditions
  IF p_search IS NOT NULL AND p_search != '' THEN
    where_conditions := where_conditions || ' AND (first_name ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR last_name ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR email ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR user_platform_id ILIKE ' || quote_literal('%' || p_search || '%') || ')';
  END IF;
  
  IF p_is_active IS NOT NULL THEN
    where_conditions := where_conditions || ' AND is_active = ' || p_is_active;
  END IF;
  
  -- Get total count
  EXECUTE 'SELECT COUNT(*) FROM master_data.profiles WHERE ' || where_conditions INTO total_count;
  
  -- Get data
  EXECUTE 'SELECT json_agg(json_build_object(
    ''user_id'', user_id,
    ''name'', TRIM(CONCAT(first_name, '' '', last_name)),
    ''email'', email,
    ''phone'', phone,
    ''platform_id'', user_platform_id,
    ''is_active'', is_active
  )) FROM master_data.profiles 
  WHERE ' || where_conditions || ' 
  ORDER BY first_name, last_name 
  LIMIT ' || p_limit || ' OFFSET ' || p_offset INTO profiles_data;
  
  RETURN json_build_object(
    'data', COALESCE(profiles_data, '[]'::json),
    'total_count', total_count,
    'limit', p_limit,
    'offset', p_offset,
    'has_more', (p_offset + p_limit) < total_count
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.profiles_create(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profiles_update(UUID, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profiles_delete(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profiles_list(INTEGER, INTEGER, TEXT, BOOLEAN) TO anon, authenticated;
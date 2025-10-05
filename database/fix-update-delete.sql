-- COMPLETE CRUD functions for ALL 27 columns in profiles table
-- Based on actual table structure from Supabase

-- Drop ALL old versions with specific signatures to avoid conflicts
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text, text) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text, text, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_create(text, text, text, text) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_read(uuid) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_update(uuid, text, text, text, text, text) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_update(uuid, text, text, text, text, text, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_update(uuid, text, text, text, text, boolean) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_delete(uuid) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_delete(uuid, boolean) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_list(integer, integer, text, boolean) CASCADE;
DROP FUNCTION IF EXISTS public.profiles_list(integer, integer, text, boolean, uuid) CASCADE;

-- Fix the replica identity issue for UPDATE/DELETE operations
ALTER TABLE master_data.profiles REPLICA IDENTITY FULL;

-- CREATE function - handles ALL 27 columns
CREATE OR REPLACE FUNCTION public.profiles_create(
  p_first_name TEXT,
  p_last_name TEXT,
  p_email TEXT,
  p_user_platform_id TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state TEXT DEFAULT NULL,
  p_postal_code TEXT DEFAULT NULL,
  p_country TEXT DEFAULT 'United States',
  p_date_of_birth DATE DEFAULT NULL,
  p_preferred_language TEXT DEFAULT 'en',
  p_emergency_contact_name TEXT DEFAULT NULL,
  p_emergency_contact_phone TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_stripe_customer_id TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT true,
  p_is_approved BOOLEAN DEFAULT false,
  p_consent_verified BOOLEAN DEFAULT false,
  p_consent_verified_at TIMESTAMPTZ DEFAULT NULL,
  p_consent_method TEXT DEFAULT NULL,
  p_marketing_consent BOOLEAN DEFAULT false,
  p_marketing_consent_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_id UUID;
  new_user_id UUID;
  result JSON;
BEGIN
  new_id := gen_random_uuid();
  new_user_id := gen_random_uuid();
  
  INSERT INTO master_data.profiles (
    id, user_id, user_platform_id, first_name, last_name, email, phone,
    address, city, state, postal_code, country, date_of_birth, preferred_language,
    emergency_contact_name, emergency_contact_phone, notes, stripe_customer_id,
    is_active, is_approved, consent_verified, consent_verified_at, consent_method,
    marketing_consent, marketing_consent_date, created_at, updated_at
  ) VALUES (
    new_id, new_user_id, p_user_platform_id, p_first_name, p_last_name, p_email, p_phone,
    p_address, p_city, p_state, p_postal_code, p_country, p_date_of_birth, p_preferred_language,
    p_emergency_contact_name, p_emergency_contact_phone, p_notes, p_stripe_customer_id,
    p_is_active, p_is_approved, p_consent_verified, p_consent_verified_at, p_consent_method,
    p_marketing_consent, p_marketing_consent_date, NOW(), NOW()
  );
  
  SELECT json_build_object(
    'success', true,
    'id', new_id,
    'user_id', new_user_id,
    'platform_id', p_user_platform_id,
    'message', 'Profile created successfully'
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to create profile'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- READ function - returns ALL 27 columns
CREATE OR REPLACE FUNCTION public.profiles_read(
  p_user_id UUID
)
RETURNS JSON AS $$
DECLARE
  profile_data RECORD;
  result JSON;
BEGIN
  SELECT * INTO profile_data
  FROM master_data.profiles
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'Profile not found'
    );
  END IF;
  
  SELECT json_build_object(
    'success', true,
    'data', json_build_object(
      'id', profile_data.id,
      'user_id', profile_data.user_id,
      'user_platform_id', profile_data.user_platform_id,
      'first_name', profile_data.first_name,
      'last_name', profile_data.last_name,
      'name', TRIM(CONCAT(profile_data.first_name, ' ', profile_data.last_name)),
      'email', profile_data.email,
      'phone', profile_data.phone,
      'address', profile_data.address,
      'city', profile_data.city,
      'state', profile_data.state,
      'postal_code', profile_data.postal_code,
      'country', profile_data.country,
      'date_of_birth', profile_data.date_of_birth,
      'preferred_language', profile_data.preferred_language,
      'emergency_contact_name', profile_data.emergency_contact_name,
      'emergency_contact_phone', profile_data.emergency_contact_phone,
      'notes', profile_data.notes,
      'stripe_customer_id', profile_data.stripe_customer_id,
      'is_active', profile_data.is_active,
      'is_approved', profile_data.is_approved,
      'consent_verified', profile_data.consent_verified,
      'consent_verified_at', profile_data.consent_verified_at,
      'consent_method', profile_data.consent_method,
      'marketing_consent', profile_data.marketing_consent,
      'marketing_consent_date', profile_data.marketing_consent_date,
      'created_at', profile_data.created_at,
      'updated_at', profile_data.updated_at
    )
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to read profile'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- UPDATE function - handles ALL 27 columns
CREATE OR REPLACE FUNCTION public.profiles_update(
  p_user_id UUID,
  p_user_platform_id TEXT DEFAULT NULL,
  p_first_name TEXT DEFAULT NULL,
  p_last_name TEXT DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state TEXT DEFAULT NULL,
  p_postal_code TEXT DEFAULT NULL,
  p_country TEXT DEFAULT NULL,
  p_date_of_birth DATE DEFAULT NULL,
  p_preferred_language TEXT DEFAULT NULL,
  p_emergency_contact_name TEXT DEFAULT NULL,
  p_emergency_contact_phone TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_stripe_customer_id TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_is_approved BOOLEAN DEFAULT NULL,
  p_consent_verified BOOLEAN DEFAULT NULL,
  p_consent_verified_at TIMESTAMPTZ DEFAULT NULL,
  p_consent_method TEXT DEFAULT NULL,
  p_marketing_consent BOOLEAN DEFAULT NULL,
  p_marketing_consent_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  rows_affected INTEGER;
  current_profile RECORD;
BEGIN
  -- Get current profile data
  SELECT * INTO current_profile
  FROM master_data.profiles
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'Profile not found'
    );
  END IF;
  
  -- Update with provided values or keep existing ones
  UPDATE master_data.profiles 
  SET 
    user_platform_id = COALESCE(p_user_platform_id, current_profile.user_platform_id),
    first_name = COALESCE(p_first_name, current_profile.first_name),
    last_name = COALESCE(p_last_name, current_profile.last_name),
    email = COALESCE(p_email, current_profile.email),
    phone = COALESCE(p_phone, current_profile.phone),
    address = COALESCE(p_address, current_profile.address),
    city = COALESCE(p_city, current_profile.city),
    state = COALESCE(p_state, current_profile.state),
    postal_code = COALESCE(p_postal_code, current_profile.postal_code),
    country = COALESCE(p_country, current_profile.country),
    date_of_birth = COALESCE(p_date_of_birth, current_profile.date_of_birth),
    preferred_language = COALESCE(p_preferred_language, current_profile.preferred_language),
    emergency_contact_name = COALESCE(p_emergency_contact_name, current_profile.emergency_contact_name),
    emergency_contact_phone = COALESCE(p_emergency_contact_phone, current_profile.emergency_contact_phone),
    notes = COALESCE(p_notes, current_profile.notes),
    stripe_customer_id = COALESCE(p_stripe_customer_id, current_profile.stripe_customer_id),
    is_active = COALESCE(p_is_active, current_profile.is_active),
    is_approved = COALESCE(p_is_approved, current_profile.is_approved),
    consent_verified = COALESCE(p_consent_verified, current_profile.consent_verified),
    consent_verified_at = COALESCE(p_consent_verified_at, current_profile.consent_verified_at),
    consent_method = COALESCE(p_consent_method, current_profile.consent_method),
    marketing_consent = COALESCE(p_marketing_consent, current_profile.marketing_consent),
    marketing_consent_date = COALESCE(p_marketing_consent_date, current_profile.marketing_consent_date),
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  SELECT json_build_object(
    'success', true,
    'user_id', p_user_id,
    'message', 'Profile updated successfully',
    'rows_affected', rows_affected
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to update profile'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- DELETE function - soft delete by setting is_active = false
CREATE OR REPLACE FUNCTION public.profiles_delete(
  p_user_id UUID
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  rows_affected INTEGER;
BEGIN
  UPDATE master_data.profiles 
  SET 
    is_active = false,
    updated_at = NOW()
  WHERE user_id = p_user_id AND is_active = true;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  SELECT json_build_object(
    'success', rows_affected > 0,
    'user_id', p_user_id,
    'message', CASE WHEN rows_affected > 0 THEN 'Profile deleted successfully (soft delete)' ELSE 'Profile not found or already inactive' END,
    'rows_affected', rows_affected
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to delete profile'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- LIST function - returns ALL 27 columns with filtering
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
  
  -- Get data with ALL 27 columns
  EXECUTE 'SELECT json_agg(json_build_object(
    ''id'', id,
    ''user_id'', user_id,
    ''user_platform_id'', user_platform_id,
    ''first_name'', first_name,
    ''last_name'', last_name,
    ''name'', TRIM(CONCAT(first_name, '' '', last_name)),
    ''email'', email,
    ''phone'', phone,
    ''address'', address,
    ''city'', city,
    ''state'', state,
    ''postal_code'', postal_code,
    ''country'', country,
    ''date_of_birth'', date_of_birth,
    ''preferred_language'', preferred_language,
    ''emergency_contact_name'', emergency_contact_name,
    ''emergency_contact_phone'', emergency_contact_phone,
    ''notes'', notes,
    ''stripe_customer_id'', stripe_customer_id,
    ''is_active'', is_active,
    ''is_approved'', is_approved,
    ''consent_verified'', consent_verified,
    ''consent_verified_at'', consent_verified_at,
    ''consent_method'', consent_method,
    ''marketing_consent'', marketing_consent,
    ''marketing_consent_date'', marketing_consent_date,
    ''created_at'', created_at,
    ''updated_at'', updated_at
  )) FROM master_data.profiles 
  WHERE ' || where_conditions || ' 
  ORDER BY first_name, last_name 
  LIMIT ' || p_limit || ' OFFSET ' || p_offset INTO profiles_data;
  
  RETURN json_build_object(
    'success', true,
    'data', COALESCE(profiles_data, '[]'::json),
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

-- Grant permissions for ALL functions with complete signatures
GRANT EXECUTE ON FUNCTION public.profiles_create(
  TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, DATE, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, BOOLEAN, BOOLEAN, TIMESTAMPTZ, TEXT, BOOLEAN, TIMESTAMPTZ
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.profiles_read(UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.profiles_update(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, DATE, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, BOOLEAN, BOOLEAN, TIMESTAMPTZ, TEXT, BOOLEAN, TIMESTAMPTZ
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.profiles_delete(UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.profiles_list(INTEGER, INTEGER, TEXT, BOOLEAN) TO anon, authenticated;

-- Verify replica identity setting
SELECT 
  pg_stat_user_tables.schemaname, 
  pg_stat_user_tables.relname as tablename,
  CASE 
    WHEN pg_class.relreplident = 'd' THEN 'default (primary key)'
    WHEN pg_class.relreplident = 'f' THEN 'full (all columns)'
    WHEN pg_class.relreplident = 'i' THEN 'index'
    WHEN pg_class.relreplident = 'n' THEN 'nothing'
  END as replica_identity_setting
FROM pg_stat_user_tables 
JOIN pg_class ON pg_stat_user_tables.relid = pg_class.oid
WHERE pg_stat_user_tables.schemaname = 'master_data' AND pg_stat_user_tables.relname = 'profiles';
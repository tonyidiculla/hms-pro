-- COMPLETE CRUD functions for ALL 16 columns in pet_master table
-- Based on actual table structure from Supabase

-- Drop ALL old versions to avoid conflicts
DROP FUNCTION IF EXISTS public.pet_master_create CASCADE;
DROP FUNCTION IF EXISTS public.pet_master_read CASCADE;
DROP FUNCTION IF EXISTS public.pet_master_update CASCADE;
DROP FUNCTION IF EXISTS public.pet_master_delete CASCADE;
DROP FUNCTION IF EXISTS public.pet_master_list CASCADE;

-- Fix the replica identity issue for UPDATE/DELETE operations
ALTER TABLE master_data.pet_master REPLICA IDENTITY FULL;

-- CREATE function - handles ALL 16 columns
CREATE OR REPLACE FUNCTION public.pet_master_create(
  p_pet_platform_id TEXT,
  p_name TEXT,
  p_species TEXT,
  p_user_id UUID DEFAULT NULL,
  p_breed TEXT DEFAULT NULL,
  p_age INTEGER DEFAULT NULL,
  p_weight NUMERIC DEFAULT NULL,
  p_color TEXT DEFAULT NULL,
  p_microchip_id TEXT DEFAULT NULL,
  p_date_of_birth DATE DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT true,
  p_gender TEXT DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_id UUID;
  result JSON;
BEGIN
  new_id := gen_random_uuid();
  
  INSERT INTO master_data.pet_master (
    id, pet_platform_id, user_id, name, species, breed, age, weight,
    color, microchip_id, date_of_birth, is_active, created_at, updated_at,
    gender, user_platform_id
  ) VALUES (
    new_id, p_pet_platform_id, p_user_id, p_name, p_species, p_breed, p_age, p_weight,
    p_color, p_microchip_id, p_date_of_birth, p_is_active, NOW(), NOW(),
    p_gender, p_user_platform_id
  );
  
  SELECT json_build_object(
    'success', true,
    'id', new_id,
    'pet_platform_id', p_pet_platform_id,
    'name', p_name,
    'message', 'Pet created successfully'
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to create pet'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- READ function - returns ALL 16 columns
CREATE OR REPLACE FUNCTION public.pet_master_read(
  p_id UUID
)
RETURNS JSON AS $$
DECLARE
  pet_data RECORD;
  result JSON;
BEGIN
  SELECT * INTO pet_data
  FROM master_data.pet_master
  WHERE id = p_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'Pet not found'
    );
  END IF;
  
  SELECT json_build_object(
    'success', true,
    'data', json_build_object(
      'id', pet_data.id,
      'pet_platform_id', pet_data.pet_platform_id,
      'user_id', pet_data.user_id,
      'name', pet_data.name,
      'species', pet_data.species,
      'breed', pet_data.breed,
      'age', pet_data.age,
      'weight', pet_data.weight,
      'color', pet_data.color,
      'microchip_id', pet_data.microchip_id,
      'date_of_birth', pet_data.date_of_birth,
      'is_active', pet_data.is_active,
      'created_at', pet_data.created_at,
      'updated_at', pet_data.updated_at,
      'gender', pet_data.gender,
      'user_platform_id', pet_data.user_platform_id
    )
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to read pet'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- READ by pet_platform_id function
CREATE OR REPLACE FUNCTION public.pet_master_read_by_platform_id(
  p_pet_platform_id TEXT
)
RETURNS JSON AS $$
DECLARE
  pet_data RECORD;
  result JSON;
BEGIN
  SELECT * INTO pet_data
  FROM master_data.pet_master
  WHERE pet_platform_id = p_pet_platform_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'Pet not found'
    );
  END IF;
  
  SELECT json_build_object(
    'success', true,
    'data', json_build_object(
      'id', pet_data.id,
      'pet_platform_id', pet_data.pet_platform_id,
      'user_id', pet_data.user_id,
      'name', pet_data.name,
      'species', pet_data.species,
      'breed', pet_data.breed,
      'age', pet_data.age,
      'weight', pet_data.weight,
      'color', pet_data.color,
      'microchip_id', pet_data.microchip_id,
      'date_of_birth', pet_data.date_of_birth,
      'is_active', pet_data.is_active,
      'created_at', pet_data.created_at,
      'updated_at', pet_data.updated_at,
      'gender', pet_data.gender,
      'user_platform_id', pet_data.user_platform_id
    )
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to read pet by platform ID'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- UPDATE function - handles ALL 16 columns
CREATE OR REPLACE FUNCTION public.pet_master_update(
  p_id UUID,
  p_pet_platform_id TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_name TEXT DEFAULT NULL,
  p_species TEXT DEFAULT NULL,
  p_breed TEXT DEFAULT NULL,
  p_age INTEGER DEFAULT NULL,
  p_weight NUMERIC DEFAULT NULL,
  p_color TEXT DEFAULT NULL,
  p_microchip_id TEXT DEFAULT NULL,
  p_date_of_birth DATE DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_gender TEXT DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  rows_affected INTEGER;
  current_pet RECORD;
BEGIN
  -- Get current pet data
  SELECT * INTO current_pet
  FROM master_data.pet_master
  WHERE id = p_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'message', 'Pet not found'
    );
  END IF;
  
  -- Update with provided values or keep existing ones
  UPDATE master_data.pet_master 
  SET 
    pet_platform_id = COALESCE(p_pet_platform_id, current_pet.pet_platform_id),
    user_id = COALESCE(p_user_id, current_pet.user_id),
    name = COALESCE(p_name, current_pet.name),
    species = COALESCE(p_species, current_pet.species),
    breed = COALESCE(p_breed, current_pet.breed),
    age = COALESCE(p_age, current_pet.age),
    weight = COALESCE(p_weight, current_pet.weight),
    color = COALESCE(p_color, current_pet.color),
    microchip_id = COALESCE(p_microchip_id, current_pet.microchip_id),
    date_of_birth = COALESCE(p_date_of_birth, current_pet.date_of_birth),
    is_active = COALESCE(p_is_active, current_pet.is_active),
    gender = COALESCE(p_gender, current_pet.gender),
    user_platform_id = COALESCE(p_user_platform_id, current_pet.user_platform_id),
    updated_at = NOW()
  WHERE id = p_id;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  SELECT json_build_object(
    'success', true,
    'id', p_id,
    'message', 'Pet updated successfully',
    'rows_affected', rows_affected
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to update pet'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- DELETE function - soft delete by setting is_active = false
CREATE OR REPLACE FUNCTION public.pet_master_delete(
  p_id UUID
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  rows_affected INTEGER;
BEGIN
  UPDATE master_data.pet_master 
  SET 
    is_active = false,
    updated_at = NOW()
  WHERE id = p_id AND is_active = true;
  
  GET DIAGNOSTICS rows_affected = ROW_COUNT;
  
  SELECT json_build_object(
    'success', rows_affected > 0,
    'id', p_id,
    'message', CASE WHEN rows_affected > 0 THEN 'Pet deleted successfully (soft delete)' ELSE 'Pet not found or already inactive' END,
    'rows_affected', rows_affected
  ) INTO result;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM,
      'message', 'Failed to delete pet'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- LIST function - returns ALL 16 columns with filtering
CREATE OR REPLACE FUNCTION public.pet_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0,
  p_search TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_species TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  pets_data JSON;
  total_count INTEGER;
  where_conditions TEXT := 'TRUE';
BEGIN
  -- Build WHERE conditions
  IF p_search IS NOT NULL AND p_search != '' THEN
    where_conditions := where_conditions || ' AND (name ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR breed ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR color ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR pet_platform_id ILIKE ' || quote_literal('%' || p_search || '%') || 
                        ' OR microchip_id ILIKE ' || quote_literal('%' || p_search || '%') || ')';
  END IF;
  
  IF p_user_id IS NOT NULL THEN
    where_conditions := where_conditions || ' AND user_id = ' || quote_literal(p_user_id);
  END IF;
  
  IF p_species IS NOT NULL AND p_species != '' THEN
    where_conditions := where_conditions || ' AND species ILIKE ' || quote_literal('%' || p_species || '%');
  END IF;
  
  IF p_is_active IS NOT NULL THEN
    where_conditions := where_conditions || ' AND is_active = ' || p_is_active;
  END IF;
  
  -- Get total count
  EXECUTE 'SELECT COUNT(*) FROM master_data.pet_master WHERE ' || where_conditions INTO total_count;
  
  -- Get data with ALL 16 columns
  EXECUTE 'SELECT json_agg(json_build_object(
    ''id'', id,
    ''pet_platform_id'', pet_platform_id,
    ''user_id'', user_id,
    ''name'', name,
    ''species'', species,
    ''breed'', breed,
    ''age'', age,
    ''weight'', weight,
    ''color'', color,
    ''microchip_id'', microchip_id,
    ''date_of_birth'', date_of_birth,
    ''is_active'', is_active,
    ''created_at'', created_at,
    ''updated_at'', updated_at,
    ''gender'', gender,
    ''user_platform_id'', user_platform_id
  )) FROM master_data.pet_master 
  WHERE ' || where_conditions || ' 
  ORDER BY name, created_at DESC
  LIMIT ' || p_limit || ' OFFSET ' || p_offset INTO pets_data;
  
  RETURN json_build_object(
    'success', true,
    'data', COALESCE(pets_data, '[]'::json),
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

-- Grant permissions for ALL functions
GRANT EXECUTE ON FUNCTION public.pet_master_create(
  TEXT, TEXT, TEXT, UUID, TEXT, INTEGER, NUMERIC, TEXT, TEXT, DATE, BOOLEAN, TEXT, TEXT
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.pet_master_read(UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.pet_master_read_by_platform_id(TEXT) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.pet_master_update(
  UUID, TEXT, UUID, TEXT, TEXT, TEXT, INTEGER, NUMERIC, TEXT, TEXT, DATE, BOOLEAN, TEXT, TEXT
) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.pet_master_delete(UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.pet_master_list(INTEGER, INTEGER, TEXT, UUID, TEXT, BOOLEAN) TO anon, authenticated;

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
WHERE pg_stat_user_tables.schemaname = 'master_data' AND pg_stat_user_tables.relname = 'pet_master';
-- =============================================================================
-- HMS Pro - Complete CRUD RPC Functions
-- Generated: 2025-10-05T17:43:19.139Z
-- =============================================================================

-- Drop all existing public RPC functions
DO $$
DECLARE
  func RECORD;
BEGIN
  FOR func IN
    SELECT proname, oidvectortypes(proargtypes) as argtypes
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
  LOOP
    EXECUTE format('DROP FUNCTION IF EXISTS public.%I(%s) CASCADE', func.proname, func.argtypes);
  END LOOP;
END $$;

-- =============================================================================
-- CRUD FUNCTIONS FOR ALL TABLES
-- =============================================================================


-- ============================================================================= 
-- PET_MASTER (16 columns)
-- =============================================================================

-- CREATE function for pet_master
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
  p_is_active BOOLEAN DEFAULT NULL,
  p_gender TEXT DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.pet_master (pet_platform_id, user_id, name, species, breed, age, weight, color, microchip_id, date_of_birth, is_active, gender, user_platform_id)
  VALUES (p_pet_platform_id, p_user_id, p_name, p_species, p_breed, p_age, p_weight, p_color, p_microchip_id, p_date_of_birth, p_is_active, p_gender, p_user_platform_id)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'pet_master created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.pet_master_create TO anon, authenticated;

-- READ function for pet_master (by id)
CREATE OR REPLACE FUNCTION public.pet_master_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.pet_master
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.pet_master_read TO anon, authenticated;

-- UPDATE function for pet_master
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
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_gender TEXT DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.pet_master
  SET
    pet_platform_id = COALESCE(p_pet_platform_id, pet_platform_id),
    user_id = COALESCE(p_user_id, user_id),
    name = COALESCE(p_name, name),
    species = COALESCE(p_species, species),
    breed = COALESCE(p_breed, breed),
    age = COALESCE(p_age, age),
    weight = COALESCE(p_weight, weight),
    color = COALESCE(p_color, color),
    microchip_id = COALESCE(p_microchip_id, microchip_id),
    date_of_birth = COALESCE(p_date_of_birth, date_of_birth),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    gender = COALESCE(p_gender, gender),
    user_platform_id = COALESCE(p_user_platform_id, user_platform_id),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'pet_master updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.pet_master_update TO anon, authenticated;

-- DELETE function for pet_master (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.pet_master_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.pet_master WHERE id = p_id;
  ELSE
    UPDATE master_data.pet_master
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'pet_master deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.pet_master_delete TO anon, authenticated;

-- LIST function for pet_master (with pagination)
CREATE OR REPLACE FUNCTION public.pet_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.pet_master;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.pet_master
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.pet_master_list TO anon, authenticated;

-- ============================================================================= 
-- ORG_MASTER (45 columns)
-- =============================================================================

-- CREATE function for org_master
CREATE OR REPLACE FUNCTION public.org_master_create(
  p_organization_id UUID,
  p_organization_name TEXT,
  p_is_active TEXT DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_organization_platform_id TEXT DEFAULT NULL,
  p_manager_first_name TEXT DEFAULT NULL,
  p_accreditation_details JSONB DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state TEXT DEFAULT NULL,
  p_country TEXT DEFAULT NULL,
  p_postal_code TEXT DEFAULT NULL,
  p_website TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_currency TEXT DEFAULT NULL,
  p_language TEXT DEFAULT NULL,
  p_accent_color TEXT DEFAULT NULL,
  p_primary_color TEXT DEFAULT NULL,
  p_vat_gst_number TEXT DEFAULT NULL,
  p_incorporation_date DATE DEFAULT NULL,
  p_business_registration_number TEXT DEFAULT NULL,
  p_certificate_of_incorporation_url TEXT DEFAULT NULL,
  p_secondary_color TEXT DEFAULT NULL,
  p_brand_name TEXT DEFAULT NULL,
  p_licenses JSONB DEFAULT NULL,
  p_accreditations JSONB DEFAULT NULL,
  p_is_regulated BOOLEAN DEFAULT NULL,
  p_deleted_at TIMESTAMPTZ DEFAULT NULL,
  p_deleted_by UUID DEFAULT NULL,
  p_deletion_reason TEXT DEFAULT NULL,
  p_logo_storage JSONB DEFAULT NULL,
  p_manager_id UUID DEFAULT NULL,
  p_owner_first_name TEXT DEFAULT NULL,
  p_owner_last_name TEXT DEFAULT NULL,
  p_manager_last_name TEXT DEFAULT NULL,
  p_owner_email TEXT DEFAULT NULL,
  p_owner_user_id UUID DEFAULT NULL,
  p_manager_email TEXT DEFAULT NULL,
  p_owner_platform_id TEXT DEFAULT NULL,
  p_manager_platform_id TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.org_master (organization_id, organization_name, is_active, created_by, organization_platform_id, manager_first_name, accreditation_details, email, phone, address, city, state, country, postal_code, website, notes, currency, language, accent_color, primary_color, vat_gst_number, incorporation_date, business_registration_number, certificate_of_incorporation_url, secondary_color, brand_name, licenses, accreditations, is_regulated, deleted_at, deleted_by, deletion_reason, logo_storage, manager_id, owner_first_name, owner_last_name, manager_last_name, owner_email, owner_user_id, manager_email, owner_platform_id, manager_platform_id)
  VALUES (p_organization_id, p_organization_name, p_is_active, p_created_by, p_organization_platform_id, p_manager_first_name, p_accreditation_details, p_email, p_phone, p_address, p_city, p_state, p_country, p_postal_code, p_website, p_notes, p_currency, p_language, p_accent_color, p_primary_color, p_vat_gst_number, p_incorporation_date, p_business_registration_number, p_certificate_of_incorporation_url, p_secondary_color, p_brand_name, p_licenses, p_accreditations, p_is_regulated, p_deleted_at, p_deleted_by, p_deletion_reason, p_logo_storage, p_manager_id, p_owner_first_name, p_owner_last_name, p_manager_last_name, p_owner_email, p_owner_user_id, p_manager_email, p_owner_platform_id, p_manager_platform_id)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'org_master created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.org_master_create TO anon, authenticated;

-- READ function for org_master (by id)
CREATE OR REPLACE FUNCTION public.org_master_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.org_master
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.org_master_read TO anon, authenticated;

-- UPDATE function for org_master
CREATE OR REPLACE FUNCTION public.org_master_update(
  p_id UUID,
  p_organization_id UUID DEFAULT NULL,
  p_organization_name TEXT DEFAULT NULL,
  p_is_active TEXT DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_organization_platform_id TEXT DEFAULT NULL,
  p_manager_first_name TEXT DEFAULT NULL,
  p_accreditation_details JSONB DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state TEXT DEFAULT NULL,
  p_country TEXT DEFAULT NULL,
  p_postal_code TEXT DEFAULT NULL,
  p_website TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_currency TEXT DEFAULT NULL,
  p_language TEXT DEFAULT NULL,
  p_accent_color TEXT DEFAULT NULL,
  p_primary_color TEXT DEFAULT NULL,
  p_vat_gst_number TEXT DEFAULT NULL,
  p_incorporation_date DATE DEFAULT NULL,
  p_business_registration_number TEXT DEFAULT NULL,
  p_certificate_of_incorporation_url TEXT DEFAULT NULL,
  p_secondary_color TEXT DEFAULT NULL,
  p_brand_name TEXT DEFAULT NULL,
  p_licenses JSONB DEFAULT NULL,
  p_accreditations JSONB DEFAULT NULL,
  p_is_regulated BOOLEAN DEFAULT NULL,
  p_deleted_at TIMESTAMPTZ DEFAULT NULL,
  p_deleted_by UUID DEFAULT NULL,
  p_deletion_reason TEXT DEFAULT NULL,
  p_logo_storage JSONB DEFAULT NULL,
  p_manager_id UUID DEFAULT NULL,
  p_owner_first_name TEXT DEFAULT NULL,
  p_owner_last_name TEXT DEFAULT NULL,
  p_manager_last_name TEXT DEFAULT NULL,
  p_owner_email TEXT DEFAULT NULL,
  p_owner_user_id UUID DEFAULT NULL,
  p_manager_email TEXT DEFAULT NULL,
  p_owner_platform_id TEXT DEFAULT NULL,
  p_manager_platform_id TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.org_master
  SET
    organization_id = COALESCE(p_organization_id, organization_id),
    organization_name = COALESCE(p_organization_name, organization_name),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    created_by = COALESCE(p_created_by, created_by),
    organization_platform_id = COALESCE(p_organization_platform_id, organization_platform_id),
    manager_first_name = COALESCE(p_manager_first_name, manager_first_name),
    accreditation_details = COALESCE(p_accreditation_details, accreditation_details),
    email = COALESCE(p_email, email),
    phone = COALESCE(p_phone, phone),
    address = COALESCE(p_address, address),
    city = COALESCE(p_city, city),
    state = COALESCE(p_state, state),
    country = COALESCE(p_country, country),
    postal_code = COALESCE(p_postal_code, postal_code),
    website = COALESCE(p_website, website),
    notes = COALESCE(p_notes, notes),
    currency = COALESCE(p_currency, currency),
    language = COALESCE(p_language, language),
    accent_color = COALESCE(p_accent_color, accent_color),
    primary_color = COALESCE(p_primary_color, primary_color),
    vat_gst_number = COALESCE(p_vat_gst_number, vat_gst_number),
    incorporation_date = COALESCE(p_incorporation_date, incorporation_date),
    business_registration_number = COALESCE(p_business_registration_number, business_registration_number),
    certificate_of_incorporation_url = COALESCE(p_certificate_of_incorporation_url, certificate_of_incorporation_url),
    secondary_color = COALESCE(p_secondary_color, secondary_color),
    brand_name = COALESCE(p_brand_name, brand_name),
    licenses = COALESCE(p_licenses, licenses),
    accreditations = COALESCE(p_accreditations, accreditations),
    is_regulated = COALESCE(p_is_regulated, is_regulated),
    deleted_at = COALESCE(p_deleted_at, deleted_at),
    deleted_by = COALESCE(p_deleted_by, deleted_by),
    deletion_reason = COALESCE(p_deletion_reason, deletion_reason),
    logo_storage = COALESCE(p_logo_storage, logo_storage),
    manager_id = COALESCE(p_manager_id, manager_id),
    owner_first_name = COALESCE(p_owner_first_name, owner_first_name),
    owner_last_name = COALESCE(p_owner_last_name, owner_last_name),
    manager_last_name = COALESCE(p_manager_last_name, manager_last_name),
    owner_email = COALESCE(p_owner_email, owner_email),
    owner_user_id = COALESCE(p_owner_user_id, owner_user_id),
    manager_email = COALESCE(p_manager_email, manager_email),
    owner_platform_id = COALESCE(p_owner_platform_id, owner_platform_id),
    manager_platform_id = COALESCE(p_manager_platform_id, manager_platform_id),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'org_master updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.org_master_update TO anon, authenticated;

-- DELETE function for org_master (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.org_master_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.org_master WHERE id = p_id;
  ELSE
    UPDATE master_data.org_master
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'org_master deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.org_master_delete TO anon, authenticated;

-- LIST function for org_master (with pagination)
CREATE OR REPLACE FUNCTION public.org_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.org_master;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.org_master
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.org_master_list TO anon, authenticated;

-- ============================================================================= 
-- EMPLOYEE_TO_HOSPITAL_ROLE_ASSIGNMENT (20 columns)
-- =============================================================================

-- CREATE function for employee_to_hospital_role_assignment
CREATE OR REPLACE FUNCTION public.employee_to_hospital_role_assignment_create(
  p_user_platform_id TEXT,
  p_entity_platform_id TEXT,
  p_employee_role TEXT,
  p_employee_job_title TEXT,
  p_employee_id TEXT,
  p_employment_start_date DATE,
  p_employment_end_date DATE,
  p_professional_email TEXT,
  p_professional_phone TEXT DEFAULT NULL,
  p_entity_address TEXT DEFAULT NULL,
  p_entity_postal_code TEXT DEFAULT NULL,
  p_entity_country TEXT DEFAULT NULL,
  p_date_of_birth DATE DEFAULT NULL,
  p_preferred_language TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_is_approved BOOLEAN DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.employee_to_hospital_role_assignment (user_platform_id, entity_platform_id, employee_role, employee_job_title, employee_id, employment_start_date, employment_end_date, professional_email, professional_phone, entity_address, entity_postal_code, entity_country, date_of_birth, preferred_language, is_active, is_approved)
  VALUES (p_user_platform_id, p_entity_platform_id, p_employee_role, p_employee_job_title, p_employee_id, p_employment_start_date, p_employment_end_date, p_professional_email, p_professional_phone, p_entity_address, p_entity_postal_code, p_entity_country, p_date_of_birth, p_preferred_language, p_is_active, p_is_approved)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'employee_to_hospital_role_assignment created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.employee_to_hospital_role_assignment_create TO anon, authenticated;

-- READ function for employee_to_hospital_role_assignment (by id)
CREATE OR REPLACE FUNCTION public.employee_to_hospital_role_assignment_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.employee_to_hospital_role_assignment
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.employee_to_hospital_role_assignment_read TO anon, authenticated;

-- UPDATE function for employee_to_hospital_role_assignment
CREATE OR REPLACE FUNCTION public.employee_to_hospital_role_assignment_update(
  p_id UUID,
  p_user_platform_id TEXT DEFAULT NULL,
  p_entity_platform_id TEXT DEFAULT NULL,
  p_employee_role TEXT DEFAULT NULL,
  p_employee_job_title TEXT DEFAULT NULL,
  p_employee_id TEXT DEFAULT NULL,
  p_employment_start_date DATE DEFAULT NULL,
  p_employment_end_date DATE DEFAULT NULL,
  p_professional_email TEXT DEFAULT NULL,
  p_professional_phone TEXT DEFAULT NULL,
  p_entity_address TEXT DEFAULT NULL,
  p_entity_postal_code TEXT DEFAULT NULL,
  p_entity_country TEXT DEFAULT NULL,
  p_date_of_birth DATE DEFAULT NULL,
  p_preferred_language TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_is_approved BOOLEAN DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.employee_to_hospital_role_assignment
  SET
    user_platform_id = COALESCE(p_user_platform_id, user_platform_id),
    entity_platform_id = COALESCE(p_entity_platform_id, entity_platform_id),
    employee_role = COALESCE(p_employee_role, employee_role),
    employee_job_title = COALESCE(p_employee_job_title, employee_job_title),
    employee_id = COALESCE(p_employee_id, employee_id),
    employment_start_date = COALESCE(p_employment_start_date, employment_start_date),
    employment_end_date = COALESCE(p_employment_end_date, employment_end_date),
    professional_email = COALESCE(p_professional_email, professional_email),
    professional_phone = COALESCE(p_professional_phone, professional_phone),
    entity_address = COALESCE(p_entity_address, entity_address),
    entity_postal_code = COALESCE(p_entity_postal_code, entity_postal_code),
    entity_country = COALESCE(p_entity_country, entity_country),
    date_of_birth = COALESCE(p_date_of_birth, date_of_birth),
    preferred_language = COALESCE(p_preferred_language, preferred_language),
    is_active = COALESCE(p_is_active, is_active),
    is_approved = COALESCE(p_is_approved, is_approved),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'employee_to_hospital_role_assignment updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.employee_to_hospital_role_assignment_update TO anon, authenticated;

-- DELETE function for employee_to_hospital_role_assignment (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.employee_to_hospital_role_assignment_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.employee_to_hospital_role_assignment WHERE id = p_id;
  ELSE
    UPDATE master_data.employee_to_hospital_role_assignment
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'employee_to_hospital_role_assignment deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.employee_to_hospital_role_assignment_delete TO anon, authenticated;

-- LIST function for employee_to_hospital_role_assignment (with pagination)
CREATE OR REPLACE FUNCTION public.employee_to_hospital_role_assignment_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.employee_to_hospital_role_assignment;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.employee_to_hospital_role_assignment
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.employee_to_hospital_role_assignment_list TO anon, authenticated;

-- ============================================================================= 
-- PLATFORM_ID_TYPES (10 columns)
-- =============================================================================

-- CREATE function for platform_id_types
CREATE OR REPLACE FUNCTION public.platform_id_types_create(
  p_category_code TEXT,
  p_category_name TEXT,
  p_type_code TEXT,
  p_type_name TEXT,
  p_category_description TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_type_description TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.platform_id_types (category_code, category_name, category_description, is_active, type_code, type_name, type_description)
  VALUES (p_category_code, p_category_name, p_category_description, p_is_active, p_type_code, p_type_name, p_type_description)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'platform_id_types created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.platform_id_types_create TO anon, authenticated;

-- READ function for platform_id_types (by id)
CREATE OR REPLACE FUNCTION public.platform_id_types_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.platform_id_types
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.platform_id_types_read TO anon, authenticated;

-- UPDATE function for platform_id_types
CREATE OR REPLACE FUNCTION public.platform_id_types_update(
  p_id UUID,
  p_category_code TEXT DEFAULT NULL,
  p_category_name TEXT DEFAULT NULL,
  p_category_description TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_type_code TEXT DEFAULT NULL,
  p_type_name TEXT DEFAULT NULL,
  p_type_description TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.platform_id_types
  SET
    category_code = COALESCE(p_category_code, category_code),
    category_name = COALESCE(p_category_name, category_name),
    category_description = COALESCE(p_category_description, category_description),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    type_code = COALESCE(p_type_code, type_code),
    type_name = COALESCE(p_type_name, type_name),
    type_description = COALESCE(p_type_description, type_description),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'platform_id_types updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.platform_id_types_update TO anon, authenticated;

-- DELETE function for platform_id_types (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.platform_id_types_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.platform_id_types WHERE id = p_id;
  ELSE
    UPDATE master_data.platform_id_types
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'platform_id_types deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.platform_id_types_delete TO anon, authenticated;

-- LIST function for platform_id_types (with pagination)
CREATE OR REPLACE FUNCTION public.platform_id_types_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.platform_id_types;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.platform_id_types
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.platform_id_types_list TO anon, authenticated;

-- ============================================================================= 
-- SPECIES_MASTER (22 columns)
-- =============================================================================

-- CREATE function for species_master
CREATE OR REPLACE FUNCTION public.species_master_create(
  p_name TEXT,
  p_scientific_name TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_average_lifespan_min INTEGER DEFAULT NULL,
  p_average_lifespan_max INTEGER DEFAULT NULL,
  p_average_weight_min NUMERIC DEFAULT NULL,
  p_average_weight_max NUMERIC DEFAULT NULL,
  p_size_category TEXT DEFAULT NULL,
  p_care_level TEXT DEFAULT NULL,
  p_temperament_traits TEXT[] DEFAULT NULL,
  p_common_health_issues TEXT[] DEFAULT NULL,
  p_habitat_requirements TEXT DEFAULT NULL,
  p_exercise_needs TEXT DEFAULT NULL,
  p_grooming_requirements TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_origin_region TEXT DEFAULT NULL,
  p_conservation_status TEXT DEFAULT NULL,
  p_is_domestic BOOLEAN DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.species_master (name, scientific_name, category, average_lifespan_min, average_lifespan_max, average_weight_min, average_weight_max, size_category, care_level, temperament_traits, common_health_issues, habitat_requirements, exercise_needs, grooming_requirements, description, origin_region, conservation_status, is_domestic, is_active)
  VALUES (p_name, p_scientific_name, p_category, p_average_lifespan_min, p_average_lifespan_max, p_average_weight_min, p_average_weight_max, p_size_category, p_care_level, p_temperament_traits, p_common_health_issues, p_habitat_requirements, p_exercise_needs, p_grooming_requirements, p_description, p_origin_region, p_conservation_status, p_is_domestic, p_is_active)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'species_master created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.species_master_create TO anon, authenticated;

-- READ function for species_master (by id)
CREATE OR REPLACE FUNCTION public.species_master_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.species_master
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.species_master_read TO anon, authenticated;

-- UPDATE function for species_master
CREATE OR REPLACE FUNCTION public.species_master_update(
  p_id UUID,
  p_name TEXT DEFAULT NULL,
  p_scientific_name TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_average_lifespan_min INTEGER DEFAULT NULL,
  p_average_lifespan_max INTEGER DEFAULT NULL,
  p_average_weight_min NUMERIC DEFAULT NULL,
  p_average_weight_max NUMERIC DEFAULT NULL,
  p_size_category TEXT DEFAULT NULL,
  p_care_level TEXT DEFAULT NULL,
  p_temperament_traits TEXT[] DEFAULT NULL,
  p_common_health_issues TEXT[] DEFAULT NULL,
  p_habitat_requirements TEXT DEFAULT NULL,
  p_exercise_needs TEXT DEFAULT NULL,
  p_grooming_requirements TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_origin_region TEXT DEFAULT NULL,
  p_conservation_status TEXT DEFAULT NULL,
  p_is_domestic BOOLEAN DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.species_master
  SET
    name = COALESCE(p_name, name),
    scientific_name = COALESCE(p_scientific_name, scientific_name),
    category = COALESCE(p_category, category),
    average_lifespan_min = COALESCE(p_average_lifespan_min, average_lifespan_min),
    average_lifespan_max = COALESCE(p_average_lifespan_max, average_lifespan_max),
    average_weight_min = COALESCE(p_average_weight_min, average_weight_min),
    average_weight_max = COALESCE(p_average_weight_max, average_weight_max),
    size_category = COALESCE(p_size_category, size_category),
    care_level = COALESCE(p_care_level, care_level),
    temperament_traits = COALESCE(p_temperament_traits, temperament_traits),
    common_health_issues = COALESCE(p_common_health_issues, common_health_issues),
    habitat_requirements = COALESCE(p_habitat_requirements, habitat_requirements),
    exercise_needs = COALESCE(p_exercise_needs, exercise_needs),
    grooming_requirements = COALESCE(p_grooming_requirements, grooming_requirements),
    description = COALESCE(p_description, description),
    origin_region = COALESCE(p_origin_region, origin_region),
    conservation_status = COALESCE(p_conservation_status, conservation_status),
    is_domestic = COALESCE(p_is_domestic, is_domestic),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'species_master updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.species_master_update TO anon, authenticated;

-- DELETE function for species_master (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.species_master_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.species_master WHERE id = p_id;
  ELSE
    UPDATE master_data.species_master
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'species_master deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.species_master_delete TO anon, authenticated;

-- LIST function for species_master (with pagination)
CREATE OR REPLACE FUNCTION public.species_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.species_master;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.species_master
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.species_master_list TO anon, authenticated;

-- ============================================================================= 
-- HOSPITAL_MASTER (32 columns)
-- =============================================================================

-- CREATE function for hospital_master
CREATE OR REPLACE FUNCTION public.hospital_master_create(
  p_entity_id UUID,
  p_hospital_type TEXT DEFAULT NULL,
  p_total_beds INTEGER DEFAULT NULL,
  p_icu_beds INTEGER DEFAULT NULL,
  p_accreditation_details JSONB DEFAULT NULL,
  p_medical_equipment JSONB DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_entity_platform_id TEXT DEFAULT NULL,
  p_admin_user_id UUID DEFAULT NULL,
  p_organization_id UUID DEFAULT NULL,
  p_country TEXT DEFAULT NULL,
  p_currency TEXT DEFAULT NULL,
  p_language TEXT DEFAULT NULL,
  p_practice_type TEXT DEFAULT NULL,
  p_treatment_rooms INTEGER DEFAULT NULL,
  p_surgical_suites INTEGER DEFAULT NULL,
  p_chief_veterinarian_name TEXT DEFAULT NULL,
  p_chief_veterinarian_contact TEXT DEFAULT NULL,
  p_waste_management_protocol TEXT DEFAULT NULL,
  p_medical_waste_type TEXT DEFAULT NULL,
  p_name TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_post_code TEXT DEFAULT NULL,
  p_veterinary_specialties TEXT[] DEFAULT NULL,
  p_veterinary_license_number TEXT DEFAULT NULL,
  p_veterinary_license_expiry DATE DEFAULT NULL,
  p_operating_licenses JSONB DEFAULT NULL,
  p_services JSONB DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.hospital_master (entity_id, hospital_type, total_beds, icu_beds, accreditation_details, medical_equipment, is_active, created_by, entity_platform_id, admin_user_id, organization_id, country, currency, language, practice_type, treatment_rooms, surgical_suites, chief_veterinarian_name, chief_veterinarian_contact, waste_management_protocol, medical_waste_type, name, address, post_code, veterinary_specialties, veterinary_license_number, veterinary_license_expiry, operating_licenses, services)
  VALUES (p_entity_id, p_hospital_type, p_total_beds, p_icu_beds, p_accreditation_details, p_medical_equipment, p_is_active, p_created_by, p_entity_platform_id, p_admin_user_id, p_organization_id, p_country, p_currency, p_language, p_practice_type, p_treatment_rooms, p_surgical_suites, p_chief_veterinarian_name, p_chief_veterinarian_contact, p_waste_management_protocol, p_medical_waste_type, p_name, p_address, p_post_code, p_veterinary_specialties, p_veterinary_license_number, p_veterinary_license_expiry, p_operating_licenses, p_services)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'hospital_master created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.hospital_master_create TO anon, authenticated;

-- READ function for hospital_master (by id)
CREATE OR REPLACE FUNCTION public.hospital_master_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.hospital_master
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.hospital_master_read TO anon, authenticated;

-- UPDATE function for hospital_master
CREATE OR REPLACE FUNCTION public.hospital_master_update(
  p_id UUID,
  p_entity_id UUID DEFAULT NULL,
  p_hospital_type TEXT DEFAULT NULL,
  p_total_beds INTEGER DEFAULT NULL,
  p_icu_beds INTEGER DEFAULT NULL,
  p_accreditation_details JSONB DEFAULT NULL,
  p_medical_equipment JSONB DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_entity_platform_id TEXT DEFAULT NULL,
  p_admin_user_id UUID DEFAULT NULL,
  p_organization_id UUID DEFAULT NULL,
  p_country TEXT DEFAULT NULL,
  p_currency TEXT DEFAULT NULL,
  p_language TEXT DEFAULT NULL,
  p_practice_type TEXT DEFAULT NULL,
  p_treatment_rooms INTEGER DEFAULT NULL,
  p_surgical_suites INTEGER DEFAULT NULL,
  p_chief_veterinarian_name TEXT DEFAULT NULL,
  p_chief_veterinarian_contact TEXT DEFAULT NULL,
  p_waste_management_protocol TEXT DEFAULT NULL,
  p_medical_waste_type TEXT DEFAULT NULL,
  p_name TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_post_code TEXT DEFAULT NULL,
  p_veterinary_specialties TEXT[] DEFAULT NULL,
  p_veterinary_license_number TEXT DEFAULT NULL,
  p_veterinary_license_expiry DATE DEFAULT NULL,
  p_operating_licenses JSONB DEFAULT NULL,
  p_services JSONB DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.hospital_master
  SET
    entity_id = COALESCE(p_entity_id, entity_id),
    hospital_type = COALESCE(p_hospital_type, hospital_type),
    total_beds = COALESCE(p_total_beds, total_beds),
    icu_beds = COALESCE(p_icu_beds, icu_beds),
    accreditation_details = COALESCE(p_accreditation_details, accreditation_details),
    medical_equipment = COALESCE(p_medical_equipment, medical_equipment),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    created_by = COALESCE(p_created_by, created_by),
    entity_platform_id = COALESCE(p_entity_platform_id, entity_platform_id),
    admin_user_id = COALESCE(p_admin_user_id, admin_user_id),
    organization_id = COALESCE(p_organization_id, organization_id),
    country = COALESCE(p_country, country),
    currency = COALESCE(p_currency, currency),
    language = COALESCE(p_language, language),
    practice_type = COALESCE(p_practice_type, practice_type),
    treatment_rooms = COALESCE(p_treatment_rooms, treatment_rooms),
    surgical_suites = COALESCE(p_surgical_suites, surgical_suites),
    chief_veterinarian_name = COALESCE(p_chief_veterinarian_name, chief_veterinarian_name),
    chief_veterinarian_contact = COALESCE(p_chief_veterinarian_contact, chief_veterinarian_contact),
    waste_management_protocol = COALESCE(p_waste_management_protocol, waste_management_protocol),
    medical_waste_type = COALESCE(p_medical_waste_type, medical_waste_type),
    name = COALESCE(p_name, name),
    address = COALESCE(p_address, address),
    post_code = COALESCE(p_post_code, post_code),
    veterinary_specialties = COALESCE(p_veterinary_specialties, veterinary_specialties),
    veterinary_license_number = COALESCE(p_veterinary_license_number, veterinary_license_number),
    veterinary_license_expiry = COALESCE(p_veterinary_license_expiry, veterinary_license_expiry),
    operating_licenses = COALESCE(p_operating_licenses, operating_licenses),
    services = COALESCE(p_services, services),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'hospital_master updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.hospital_master_update TO anon, authenticated;

-- DELETE function for hospital_master (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.hospital_master_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.hospital_master WHERE id = p_id;
  ELSE
    UPDATE master_data.hospital_master
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'hospital_master deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.hospital_master_delete TO anon, authenticated;

-- LIST function for hospital_master (with pagination)
CREATE OR REPLACE FUNCTION public.hospital_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.hospital_master;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.hospital_master
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.hospital_master_list TO anon, authenticated;

-- ============================================================================= 
-- PROFILES (27 columns)
-- =============================================================================

-- CREATE function for profiles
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
  new_record RECORD;
BEGIN
  INSERT INTO master_data.profiles (user_platform_id, first_name, last_name, email, phone, address, city, state, postal_code, country, date_of_birth, preferred_language, emergency_contact_name, emergency_contact_phone, notes, stripe_customer_id, is_active, is_approved, consent_verified, consent_verified_at, consent_method, marketing_consent, marketing_consent_date)
  VALUES (p_user_platform_id, p_first_name, p_last_name, p_email, p_phone, p_address, p_city, p_state, p_postal_code, p_country, p_date_of_birth, p_preferred_language, p_emergency_contact_name, p_emergency_contact_phone, p_notes, p_stripe_customer_id, p_is_active, p_is_approved, p_consent_verified, p_consent_verified_at, p_consent_method, p_marketing_consent, p_marketing_consent_date)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'profiles created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_create TO anon, authenticated;

-- READ function for profiles (by id)
CREATE OR REPLACE FUNCTION public.profiles_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.profiles
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_read TO anon, authenticated;

-- UPDATE function for profiles
CREATE OR REPLACE FUNCTION public.profiles_update(
  p_id UUID,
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
  p_marketing_consent_date TIMESTAMPTZ DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.profiles
  SET
    user_platform_id = COALESCE(p_user_platform_id, user_platform_id),
    first_name = COALESCE(p_first_name, first_name),
    last_name = COALESCE(p_last_name, last_name),
    email = COALESCE(p_email, email),
    phone = COALESCE(p_phone, phone),
    address = COALESCE(p_address, address),
    city = COALESCE(p_city, city),
    state = COALESCE(p_state, state),
    postal_code = COALESCE(p_postal_code, postal_code),
    country = COALESCE(p_country, country),
    date_of_birth = COALESCE(p_date_of_birth, date_of_birth),
    preferred_language = COALESCE(p_preferred_language, preferred_language),
    emergency_contact_name = COALESCE(p_emergency_contact_name, emergency_contact_name),
    emergency_contact_phone = COALESCE(p_emergency_contact_phone, emergency_contact_phone),
    notes = COALESCE(p_notes, notes),
    stripe_customer_id = COALESCE(p_stripe_customer_id, stripe_customer_id),
    is_active = COALESCE(p_is_active, is_active),
    is_approved = COALESCE(p_is_approved, is_approved),
    consent_verified = COALESCE(p_consent_verified, consent_verified),
    consent_verified_at = COALESCE(p_consent_verified_at, consent_verified_at),
    consent_method = COALESCE(p_consent_method, consent_method),
    marketing_consent = COALESCE(p_marketing_consent, marketing_consent),
    marketing_consent_date = COALESCE(p_marketing_consent_date, marketing_consent_date),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'profiles updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_update TO anon, authenticated;

-- DELETE function for profiles (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.profiles_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.profiles WHERE id = p_id;
  ELSE
    UPDATE master_data.profiles
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'profiles deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_delete TO anon, authenticated;

-- LIST function for profiles (with pagination)
CREATE OR REPLACE FUNCTION public.profiles_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.profiles;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.profiles
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.profiles_list TO anon, authenticated;

-- ============================================================================= 
-- USER_TO_ROLE_ASSIGNMENT (11 columns)
-- =============================================================================

-- CREATE function for user_to_role_assignment
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_create(
  p_user_id UUID,
  p_is_active BOOLEAN DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_assigned_by UUID DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL,
  p_is_immutable BOOLEAN DEFAULT NULL,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.user_to_role_assignment (user_id, is_active, expires_at, assigned_by, user_platform_id, is_immutable, platform_role_id)
  VALUES (p_user_id, p_is_active, p_expires_at, p_assigned_by, p_user_platform_id, p_is_immutable, p_platform_role_id)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'user_to_role_assignment created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_create TO anon, authenticated;

-- READ function for user_to_role_assignment (by id)
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.user_to_role_assignment
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_read TO anon, authenticated;

-- UPDATE function for user_to_role_assignment
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_update(
  p_id UUID,
  p_user_id UUID DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_assigned_by UUID DEFAULT NULL,
  p_assigned_at TIMESTAMPTZ DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_user_platform_id TEXT DEFAULT NULL,
  p_is_immutable BOOLEAN DEFAULT NULL,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.user_to_role_assignment
  SET
    user_id = COALESCE(p_user_id, user_id),
    is_active = COALESCE(p_is_active, is_active),
    expires_at = COALESCE(p_expires_at, expires_at),
    assigned_by = COALESCE(p_assigned_by, assigned_by),
    assigned_at = COALESCE(p_assigned_at, assigned_at),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    user_platform_id = COALESCE(p_user_platform_id, user_platform_id),
    is_immutable = COALESCE(p_is_immutable, is_immutable),
    platform_role_id = COALESCE(p_platform_role_id, platform_role_id),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'user_to_role_assignment updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_update TO anon, authenticated;

-- DELETE function for user_to_role_assignment (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.user_to_role_assignment WHERE id = p_id;
  ELSE
    UPDATE master_data.user_to_role_assignment
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'user_to_role_assignment deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_delete TO anon, authenticated;

-- LIST function for user_to_role_assignment (with pagination)
CREATE OR REPLACE FUNCTION public.user_to_role_assignment_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.user_to_role_assignment;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.user_to_role_assignment
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.user_to_role_assignment_list TO anon, authenticated;

-- ============================================================================= 
-- ROLES_MASTER (15 columns)
-- =============================================================================

-- CREATE function for roles_master
CREATE OR REPLACE FUNCTION public.roles_master_create(
  p_role_name TEXT,
  p_display_name TEXT,
  p_department TEXT,
  p_description TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_level INTEGER DEFAULT NULL,
  p_privilege_level TEXT DEFAULT NULL,
  p_permissions JSONB DEFAULT NULL,
  p_modules TEXT[] DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_solution_type TEXT[] DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.roles_master (role_name, display_name, description, department, category, level, privilege_level, permissions, modules, is_active, created_by, solution_type)
  VALUES (p_role_name, p_display_name, p_description, p_department, p_category, p_level, p_privilege_level, p_permissions, p_modules, p_is_active, p_created_by, p_solution_type)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'roles_master created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.roles_master_create TO anon, authenticated;

-- READ function for roles_master (by id)
CREATE OR REPLACE FUNCTION public.roles_master_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.roles_master
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.roles_master_read TO anon, authenticated;

-- UPDATE function for roles_master
CREATE OR REPLACE FUNCTION public.roles_master_update(
  p_id UUID,
  p_role_name TEXT DEFAULT NULL,
  p_display_name TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_department TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_level INTEGER DEFAULT NULL,
  p_privilege_level TEXT DEFAULT NULL,
  p_permissions JSONB DEFAULT NULL,
  p_modules TEXT[] DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_solution_type TEXT[] DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.roles_master
  SET
    role_name = COALESCE(p_role_name, role_name),
    display_name = COALESCE(p_display_name, display_name),
    description = COALESCE(p_description, description),
    department = COALESCE(p_department, department),
    category = COALESCE(p_category, category),
    level = COALESCE(p_level, level),
    privilege_level = COALESCE(p_privilege_level, privilege_level),
    permissions = COALESCE(p_permissions, permissions),
    modules = COALESCE(p_modules, modules),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    created_by = COALESCE(p_created_by, created_by),
    solution_type = COALESCE(p_solution_type, solution_type),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'roles_master updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.roles_master_update TO anon, authenticated;

-- DELETE function for roles_master (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.roles_master_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.roles_master WHERE id = p_id;
  ELSE
    UPDATE master_data.roles_master
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'roles_master deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.roles_master_delete TO anon, authenticated;

-- LIST function for roles_master (with pagination)
CREATE OR REPLACE FUNCTION public.roles_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.roles_master;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.roles_master
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.roles_master_list TO anon, authenticated;

-- ============================================================================= 
-- BREEDS_MASTER (33 columns)
-- =============================================================================

-- CREATE function for breeds_master
CREATE OR REPLACE FUNCTION public.breeds_master_create(
  p_species_id UUID,
  p_name TEXT,
  p_alternative_names TEXT[] DEFAULT NULL,
  p_size_category TEXT DEFAULT NULL,
  p_weight_range_min NUMERIC DEFAULT NULL,
  p_weight_range_max NUMERIC DEFAULT NULL,
  p_height_range_min NUMERIC DEFAULT NULL,
  p_height_range_max NUMERIC DEFAULT NULL,
  p_lifespan_min INTEGER DEFAULT NULL,
  p_lifespan_max INTEGER DEFAULT NULL,
  p_temperament_traits TEXT[] DEFAULT NULL,
  p_energy_level TEXT DEFAULT NULL,
  p_exercise_needs TEXT DEFAULT NULL,
  p_grooming_requirements TEXT DEFAULT NULL,
  p_shedding_level TEXT DEFAULT NULL,
  p_training_difficulty TEXT DEFAULT NULL,
  p_good_with_children BOOLEAN DEFAULT NULL,
  p_good_with_pets BOOLEAN DEFAULT NULL,
  p_apartment_friendly BOOLEAN DEFAULT NULL,
  p_coat_type TEXT DEFAULT NULL,
  p_coat_colors TEXT[] DEFAULT NULL,
  p_common_health_issues TEXT[] DEFAULT NULL,
  p_special_care_requirements TEXT DEFAULT NULL,
  p_origin_country TEXT DEFAULT NULL,
  p_breed_group TEXT DEFAULT NULL,
  p_recognition_status TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_breeding_considerations TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_diet_type TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.breeds_master (species_id, name, alternative_names, size_category, weight_range_min, weight_range_max, height_range_min, height_range_max, lifespan_min, lifespan_max, temperament_traits, energy_level, exercise_needs, grooming_requirements, shedding_level, training_difficulty, good_with_children, good_with_pets, apartment_friendly, coat_type, coat_colors, common_health_issues, special_care_requirements, origin_country, breed_group, recognition_status, description, breeding_considerations, is_active, diet_type)
  VALUES (p_species_id, p_name, p_alternative_names, p_size_category, p_weight_range_min, p_weight_range_max, p_height_range_min, p_height_range_max, p_lifespan_min, p_lifespan_max, p_temperament_traits, p_energy_level, p_exercise_needs, p_grooming_requirements, p_shedding_level, p_training_difficulty, p_good_with_children, p_good_with_pets, p_apartment_friendly, p_coat_type, p_coat_colors, p_common_health_issues, p_special_care_requirements, p_origin_country, p_breed_group, p_recognition_status, p_description, p_breeding_considerations, p_is_active, p_diet_type)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'breeds_master created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.breeds_master_create TO anon, authenticated;

-- READ function for breeds_master (by id)
CREATE OR REPLACE FUNCTION public.breeds_master_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.breeds_master
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.breeds_master_read TO anon, authenticated;

-- UPDATE function for breeds_master
CREATE OR REPLACE FUNCTION public.breeds_master_update(
  p_id UUID,
  p_species_id UUID DEFAULT NULL,
  p_name TEXT DEFAULT NULL,
  p_alternative_names TEXT[] DEFAULT NULL,
  p_size_category TEXT DEFAULT NULL,
  p_weight_range_min NUMERIC DEFAULT NULL,
  p_weight_range_max NUMERIC DEFAULT NULL,
  p_height_range_min NUMERIC DEFAULT NULL,
  p_height_range_max NUMERIC DEFAULT NULL,
  p_lifespan_min INTEGER DEFAULT NULL,
  p_lifespan_max INTEGER DEFAULT NULL,
  p_temperament_traits TEXT[] DEFAULT NULL,
  p_energy_level TEXT DEFAULT NULL,
  p_exercise_needs TEXT DEFAULT NULL,
  p_grooming_requirements TEXT DEFAULT NULL,
  p_shedding_level TEXT DEFAULT NULL,
  p_training_difficulty TEXT DEFAULT NULL,
  p_good_with_children BOOLEAN DEFAULT NULL,
  p_good_with_pets BOOLEAN DEFAULT NULL,
  p_apartment_friendly BOOLEAN DEFAULT NULL,
  p_coat_type TEXT DEFAULT NULL,
  p_coat_colors TEXT[] DEFAULT NULL,
  p_common_health_issues TEXT[] DEFAULT NULL,
  p_special_care_requirements TEXT DEFAULT NULL,
  p_origin_country TEXT DEFAULT NULL,
  p_breed_group TEXT DEFAULT NULL,
  p_recognition_status TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_breeding_considerations TEXT DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_created_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_diet_type TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.breeds_master
  SET
    species_id = COALESCE(p_species_id, species_id),
    name = COALESCE(p_name, name),
    alternative_names = COALESCE(p_alternative_names, alternative_names),
    size_category = COALESCE(p_size_category, size_category),
    weight_range_min = COALESCE(p_weight_range_min, weight_range_min),
    weight_range_max = COALESCE(p_weight_range_max, weight_range_max),
    height_range_min = COALESCE(p_height_range_min, height_range_min),
    height_range_max = COALESCE(p_height_range_max, height_range_max),
    lifespan_min = COALESCE(p_lifespan_min, lifespan_min),
    lifespan_max = COALESCE(p_lifespan_max, lifespan_max),
    temperament_traits = COALESCE(p_temperament_traits, temperament_traits),
    energy_level = COALESCE(p_energy_level, energy_level),
    exercise_needs = COALESCE(p_exercise_needs, exercise_needs),
    grooming_requirements = COALESCE(p_grooming_requirements, grooming_requirements),
    shedding_level = COALESCE(p_shedding_level, shedding_level),
    training_difficulty = COALESCE(p_training_difficulty, training_difficulty),
    good_with_children = COALESCE(p_good_with_children, good_with_children),
    good_with_pets = COALESCE(p_good_with_pets, good_with_pets),
    apartment_friendly = COALESCE(p_apartment_friendly, apartment_friendly),
    coat_type = COALESCE(p_coat_type, coat_type),
    coat_colors = COALESCE(p_coat_colors, coat_colors),
    common_health_issues = COALESCE(p_common_health_issues, common_health_issues),
    special_care_requirements = COALESCE(p_special_care_requirements, special_care_requirements),
    origin_country = COALESCE(p_origin_country, origin_country),
    breed_group = COALESCE(p_breed_group, breed_group),
    recognition_status = COALESCE(p_recognition_status, recognition_status),
    description = COALESCE(p_description, description),
    breeding_considerations = COALESCE(p_breeding_considerations, breeding_considerations),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    diet_type = COALESCE(p_diet_type, diet_type),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'breeds_master updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.breeds_master_update TO anon, authenticated;

-- DELETE function for breeds_master (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.breeds_master_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.breeds_master WHERE id = p_id;
  ELSE
    UPDATE master_data.breeds_master
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'breeds_master deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.breeds_master_delete TO anon, authenticated;

-- LIST function for breeds_master (with pagination)
CREATE OR REPLACE FUNCTION public.breeds_master_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.breeds_master;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.breeds_master
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.breeds_master_list TO anon, authenticated;

-- ============================================================================= 
-- ROLE_SELECTION_DUPLICATE (9 columns)
-- =============================================================================

-- CREATE function for role_selection_duplicate
CREATE OR REPLACE FUNCTION public.role_selection_duplicate_create(
  p_hospital_id UUID,
  p_system_role_id UUID,
  p_is_enabled BOOLEAN DEFAULT NULL,
  p_customized_permissions JSONB DEFAULT NULL,
  p_assigned_by UUID DEFAULT NULL,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.role_selection_duplicate (hospital_id, system_role_id, is_enabled, customized_permissions, assigned_by, platform_role_id)
  VALUES (p_hospital_id, p_system_role_id, p_is_enabled, p_customized_permissions, p_assigned_by, p_platform_role_id)
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'role_selection_duplicate created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.role_selection_duplicate_create TO anon, authenticated;

-- READ function for role_selection_duplicate (by id)
CREATE OR REPLACE FUNCTION public.role_selection_duplicate_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.role_selection_duplicate
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'data', row_to_json(record_data)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.role_selection_duplicate_read TO anon, authenticated;

-- UPDATE function for role_selection_duplicate
CREATE OR REPLACE FUNCTION public.role_selection_duplicate_update(
  p_id UUID,
  p_hospital_id UUID DEFAULT NULL,
  p_system_role_id UUID DEFAULT NULL,
  p_is_enabled BOOLEAN DEFAULT NULL,
  p_customized_permissions JSONB DEFAULT NULL,
  p_assigned_by UUID DEFAULT NULL,
  p_assigned_at TIMESTAMPTZ DEFAULT NULL,
  p_updated_at TIMESTAMPTZ DEFAULT NULL,
  p_platform_role_id UUID DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.role_selection_duplicate
  SET
    hospital_id = COALESCE(p_hospital_id, hospital_id),
    system_role_id = COALESCE(p_system_role_id, system_role_id),
    is_enabled = COALESCE(p_is_enabled, is_enabled),
    customized_permissions = COALESCE(p_customized_permissions, customized_permissions),
    assigned_by = COALESCE(p_assigned_by, assigned_by),
    assigned_at = COALESCE(p_assigned_at, assigned_at),
    updated_at = COALESCE(p_updated_at, updated_at),
    platform_role_id = COALESCE(p_platform_role_id, platform_role_id),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'role_selection_duplicate updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.role_selection_duplicate_update TO anon, authenticated;

-- DELETE function for role_selection_duplicate (hard delete only)
CREATE OR REPLACE FUNCTION public.role_selection_duplicate_delete(p_id UUID)
RETURNS JSON AS $$
BEGIN
  DELETE FROM master_data.role_selection_duplicate WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'role_selection_duplicate deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.role_selection_duplicate_delete TO anon, authenticated;

-- LIST function for role_selection_duplicate (with pagination)
CREATE OR REPLACE FUNCTION public.role_selection_duplicate_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.role_selection_duplicate;

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.role_selection_duplicate
    ORDER BY created_at DESC
    LIMIT p_limit OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records_data, '[]'::json),
    'pagination', json_build_object(
      'total', total_count,
      'limit', p_limit,
      'offset', p_offset
    )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.role_selection_duplicate_list TO anon, authenticated;

-- =============================================================================
-- COMPLETION
-- =============================================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Generated CRUD functions for 11 tables!';
  RAISE NOTICE 'Total functions: 55';
  RAISE NOTICE '';
END $$;

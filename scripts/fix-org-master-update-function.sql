-- Fix org_master_update function - remove duplicate updated_at assignment
-- The function has both: updated_at = COALESCE(p_updated_at, updated_at) and updated_at = NOW()

-- First, drop all existing versions of the function
DROP FUNCTION IF EXISTS public.org_master_update CASCADE;

-- Now create the corrected version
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
  p_logo_storage JSONB DEFAULT NULL,
  p_manager_email TEXT DEFAULT NULL,
  p_manager_platform_id TEXT DEFAULT NULL,
  p_manager_last_name TEXT DEFAULT NULL,
  p_manager_id UUID DEFAULT NULL,
  p_owner_platform_id TEXT DEFAULT NULL,
  p_owner_user_id UUID DEFAULT NULL,
  p_owner_email TEXT DEFAULT NULL,
  p_owner_last_name TEXT DEFAULT NULL,
  p_owner_first_name TEXT DEFAULT NULL,
  p_deletion_reason TEXT DEFAULT NULL,
  p_deleted_by UUID DEFAULT NULL,
  p_deleted_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  UPDATE master_data.org_master SET
    organization_id = COALESCE(p_organization_id, organization_id),
    organization_name = COALESCE(p_organization_name, organization_name),
    is_active = COALESCE(p_is_active, is_active),
    created_at = COALESCE(p_created_at, created_at),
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
    logo_storage = COALESCE(p_logo_storage, logo_storage),
    manager_email = COALESCE(p_manager_email, manager_email),
    manager_platform_id = COALESCE(p_manager_platform_id, manager_platform_id),
    manager_last_name = COALESCE(p_manager_last_name, manager_last_name),
    manager_id = COALESCE(p_manager_id, manager_id),
    owner_platform_id = COALESCE(p_owner_platform_id, owner_platform_id),
    owner_user_id = COALESCE(p_owner_user_id, owner_user_id),
    owner_email = COALESCE(p_owner_email, owner_email),
    owner_last_name = COALESCE(p_owner_last_name, owner_last_name),
    owner_first_name = COALESCE(p_owner_first_name, owner_first_name),
    deletion_reason = COALESCE(p_deletion_reason, deletion_reason),
    deleted_by = COALESCE(p_deleted_by, deleted_by),
    deleted_at = COALESCE(p_deleted_at, deleted_at),
    updated_at = NOW()  -- Always update to current timestamp
  WHERE id = p_id
  RETURNING * INTO new_record;

  IF new_record IS NULL THEN
    RETURN json_build_object('success', false, 'message', 'Record not found', 'data', NULL);
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'Organization updated successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.org_master_update TO anon, authenticated;

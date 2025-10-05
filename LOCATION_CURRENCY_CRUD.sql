-- =============================================================================
-- Location Currency CRUD Functions
-- =============================================================================
-- Generated for master_data.location_currency table
-- Contains country, currency, and language information

-- Drop existing functions if they exist
DROP FUNCTION IF EXISTS public.location_currency_create;
DROP FUNCTION IF EXISTS public.location_currency_read;
DROP FUNCTION IF EXISTS public.location_currency_update;
DROP FUNCTION IF EXISTS public.location_currency_delete;
DROP FUNCTION IF EXISTS public.location_currency_list;
DROP FUNCTION IF EXISTS public.location_currency_search;
DROP FUNCTION IF EXISTS public.location_currency_by_country;
DROP FUNCTION IF EXISTS public.location_currency_by_currency;

-- =============================================================================
-- CREATE: Insert new location_currency record
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_create(
  p_country_code TEXT,
  p_country_name TEXT,
  p_currency_code TEXT,
  p_currency_name TEXT,
  p_currency_symbol TEXT,
  p_language_code TEXT DEFAULT 'en',
  p_language_name TEXT DEFAULT 'English',
  p_market_markup NUMERIC DEFAULT 0,
  p_ppp_multiplier NUMERIC DEFAULT 1.0,
  p_is_active BOOLEAN DEFAULT true,
  p_sort_order INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.location_currency (
    country_code, country_name, currency_code, currency_name, currency_symbol,
    language_code, language_name, market_markup, ppp_multiplier,
    is_active, sort_order
  )
  VALUES (
    p_country_code, p_country_name, p_currency_code, p_currency_name, p_currency_symbol,
    p_language_code, p_language_name, p_market_markup, p_ppp_multiplier,
    p_is_active, p_sort_order
  )
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', 'Location currency created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.location_currency_create TO anon, authenticated;

-- =============================================================================
-- READ: Get location_currency by ID
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_read(p_id UUID)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.location_currency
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

GRANT EXECUTE ON FUNCTION public.location_currency_read TO anon, authenticated;

-- =============================================================================
-- UPDATE: Update location_currency record
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_update(
  p_id UUID,
  p_country_code TEXT DEFAULT NULL,
  p_country_name TEXT DEFAULT NULL,
  p_currency_code TEXT DEFAULT NULL,
  p_currency_name TEXT DEFAULT NULL,
  p_currency_symbol TEXT DEFAULT NULL,
  p_language_code TEXT DEFAULT NULL,
  p_language_name TEXT DEFAULT NULL,
  p_market_markup NUMERIC DEFAULT NULL,
  p_ppp_multiplier NUMERIC DEFAULT NULL,
  p_is_active BOOLEAN DEFAULT NULL,
  p_sort_order INTEGER DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.location_currency
  SET
    country_code = COALESCE(p_country_code, country_code),
    country_name = COALESCE(p_country_name, country_name),
    currency_code = COALESCE(p_currency_code, currency_code),
    currency_name = COALESCE(p_currency_name, currency_name),
    currency_symbol = COALESCE(p_currency_symbol, currency_symbol),
    language_code = COALESCE(p_language_code, language_code),
    language_name = COALESCE(p_language_name, language_name),
    market_markup = COALESCE(p_market_markup, market_markup),
    ppp_multiplier = COALESCE(p_ppp_multiplier, ppp_multiplier),
    is_active = COALESCE(p_is_active, is_active),
    sort_order = COALESCE(p_sort_order, sort_order),
    updated_at = NOW()
  WHERE id = p_id
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'Location currency updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.location_currency_update TO anon, authenticated;

-- =============================================================================
-- DELETE: Soft delete location_currency (set is_active = false)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_delete(
  p_id UUID,
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.location_currency WHERE id = p_id;

    IF NOT FOUND THEN
      RETURN json_build_object('error', 'Record not found');
    END IF;

    RETURN json_build_object(
      'success', true,
      'message', 'Location currency permanently deleted'
    );
  ELSE
    UPDATE master_data.location_currency
    SET is_active = false, updated_at = NOW()
    WHERE id = p_id;

    IF NOT FOUND THEN
      RETURN json_build_object('error', 'Record not found');
    END IF;

    RETURN json_build_object(
      'success', true,
      'message', 'Location currency deactivated'
    );
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.location_currency_delete TO anon, authenticated;

-- =============================================================================
-- LIST: Get paginated list of location_currency records
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_list(
  p_limit INTEGER DEFAULT 100,
  p_offset INTEGER DEFAULT 0,
  p_active_only BOOLEAN DEFAULT true
)
RETURNS JSON AS $$
DECLARE
  records JSON;
  total_count INTEGER;
BEGIN
  -- Get total count
  SELECT COUNT(*) INTO total_count
  FROM master_data.location_currency
  WHERE (NOT p_active_only OR is_active = true);

  -- Get paginated records
  SELECT json_agg(row_to_json(t)) INTO records
  FROM (
    SELECT *
    FROM master_data.location_currency
    WHERE (NOT p_active_only OR is_active = true)
    ORDER BY sort_order ASC, country_name ASC
    LIMIT p_limit
    OFFSET p_offset
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records, '[]'::json),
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

GRANT EXECUTE ON FUNCTION public.location_currency_list TO anon, authenticated;

-- =============================================================================
-- SEARCH: Search location_currency by country or currency name
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_search(
  p_search_term TEXT,
  p_limit INTEGER DEFAULT 50
)
RETURNS JSON AS $$
DECLARE
  records JSON;
BEGIN
  SELECT json_agg(row_to_json(t)) INTO records
  FROM (
    SELECT *
    FROM master_data.location_currency
    WHERE is_active = true
      AND (
        country_name ILIKE '%' || p_search_term || '%'
        OR country_code ILIKE '%' || p_search_term || '%'
        OR currency_name ILIKE '%' || p_search_term || '%'
        OR currency_code ILIKE '%' || p_search_term || '%'
      )
    ORDER BY country_name ASC
    LIMIT p_limit
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records, '[]'::json)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.location_currency_search TO anon, authenticated;

-- =============================================================================
-- BY COUNTRY: Get location_currency by country code
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_by_country(p_country_code TEXT)
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.location_currency
  WHERE country_code = p_country_code
    AND is_active = true
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Country not found');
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

GRANT EXECUTE ON FUNCTION public.location_currency_by_country TO anon, authenticated;

-- =============================================================================
-- BY CURRENCY: Get all countries using a specific currency
-- =============================================================================
CREATE OR REPLACE FUNCTION public.location_currency_by_currency(p_currency_code TEXT)
RETURNS JSON AS $$
DECLARE
  records JSON;
BEGIN
  SELECT json_agg(row_to_json(t)) INTO records
  FROM (
    SELECT *
    FROM master_data.location_currency
    WHERE currency_code = p_currency_code
      AND is_active = true
    ORDER BY country_name ASC
  ) t;

  RETURN json_build_object(
    'success', true,
    'data', COALESCE(records, '[]'::json)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.location_currency_by_currency TO anon, authenticated;

-- =============================================================================
-- Summary
-- =============================================================================
DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Location Currency CRUD functions created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Available Functions:';
  RAISE NOTICE '   • location_currency_create() - Create new record';
  RAISE NOTICE '   • location_currency_read(uuid) - Get by ID';
  RAISE NOTICE '   • location_currency_update(uuid, ...) - Update record';
  RAISE NOTICE '   • location_currency_delete(uuid, boolean) - Delete/deactivate';
  RAISE NOTICE '   • location_currency_list(limit, offset, active_only) - Paginated list';
  RAISE NOTICE '   • location_currency_search(term, limit) - Search by name/code';
  RAISE NOTICE '   • location_currency_by_country(code) - Get by country code';
  RAISE NOTICE '   • location_currency_by_currency(code) - Get countries by currency';
  RAISE NOTICE '';
END $$;

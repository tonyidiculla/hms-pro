-- Platform ID Types CRUD Functions
-- Complete CRUD operations for platform_id_types table with all 10 columns
-- Based on CSV schema: id, category_code, category_name, category_description, is_active, created_at, updated_at, type_code, type_name, type_description

-- First, ensure replica identity is set for UPDATE/DELETE operations
ALTER TABLE master_data.platform_id_types REPLICA IDENTITY FULL;

-- Drop existing functions if they exist to avoid conflicts
DROP FUNCTION IF EXISTS master_data.platform_id_types_create CASCADE;
DROP FUNCTION IF EXISTS master_data.platform_id_types_read CASCADE;
DROP FUNCTION IF EXISTS master_data.platform_id_types_read_by_platform_id CASCADE;
DROP FUNCTION IF EXISTS master_data.platform_id_types_update CASCADE;
DROP FUNCTION IF EXISTS master_data.platform_id_types_delete CASCADE;
DROP FUNCTION IF EXISTS master_data.platform_id_types_list CASCADE;

-- CREATE function for platform_id_types
CREATE OR REPLACE FUNCTION master_data.platform_id_types_create(
    p_category_code TEXT,
    p_category_name TEXT,
    p_type_code TEXT,
    p_type_name TEXT,
    p_category_description TEXT DEFAULT NULL,
    p_is_active BOOLEAN DEFAULT TRUE,
    p_type_description TEXT DEFAULT NULL
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result RECORD;
    v_response JSON;
BEGIN
    -- Insert new platform ID type record
    INSERT INTO master_data.platform_id_types (
        category_code,
        category_name,
        category_description,
        is_active,
        type_code,
        type_name,
        type_description
    ) VALUES (
        p_category_code,
        p_category_name,
        p_category_description,
        p_is_active,
        p_type_code,
        p_type_name,
        p_type_description
    ) RETURNING * INTO v_result;
    
    -- Return success response with created record
    v_response := json_build_object(
        'success', true,
        'message', 'Platform ID type created successfully',
        'data', row_to_json(v_result)
    );
    
    RETURN v_response;
    
EXCEPTION
    WHEN OTHERS THEN
        -- Return error response
        v_response := json_build_object(
            'success', false,
            'message', 'Error creating platform ID type: ' || SQLERRM,
            'data', null
        );
        RETURN v_response;
END;
$$;

-- READ function for platform_id_types by ID
CREATE OR REPLACE FUNCTION master_data.platform_id_types_read(
    p_id UUID
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result RECORD;
    v_response JSON;
BEGIN
    -- Select platform ID type by ID
    SELECT * FROM master_data.platform_id_types 
    WHERE id = p_id
    INTO v_result;
    
    IF v_result IS NULL THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Platform ID type not found',
            'data', null
        );
    ELSE
        v_response := json_build_object(
            'success', true,
            'message', 'Platform ID type retrieved successfully',
            'data', row_to_json(v_result)
        );
    END IF;
    
    RETURN v_response;
    
EXCEPTION
    WHEN OTHERS THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Error reading platform ID type: ' || SQLERRM,
            'data', null
        );
        RETURN v_response;
END;
$$;

-- READ function for platform_id_types by category and type codes
CREATE OR REPLACE FUNCTION master_data.platform_id_types_read_by_codes(
    p_category_code TEXT,
    p_type_code TEXT
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result RECORD;
    v_response JSON;
BEGIN
    -- Select platform ID type by category and type codes
    SELECT * FROM master_data.platform_id_types 
    WHERE category_code = p_category_code 
    AND type_code = p_type_code
    INTO v_result;
    
    IF v_result IS NULL THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Platform ID type not found',
            'data', null
        );
    ELSE
        v_response := json_build_object(
            'success', true,
            'message', 'Platform ID type retrieved successfully',
            'data', row_to_json(v_result)
        );
    END IF;
    
    RETURN v_response;
    
EXCEPTION
    WHEN OTHERS THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Error reading platform ID type: ' || SQLERRM,
            'data', null
        );
        RETURN v_response;
END;
$$;

-- UPDATE function for platform_id_types
CREATE OR REPLACE FUNCTION master_data.platform_id_types_update(
    p_id UUID,
    p_category_code TEXT DEFAULT NULL,
    p_category_name TEXT DEFAULT NULL,
    p_category_description TEXT DEFAULT NULL,
    p_is_active BOOLEAN DEFAULT NULL,
    p_type_code TEXT DEFAULT NULL,
    p_type_name TEXT DEFAULT NULL,
    p_type_description TEXT DEFAULT NULL
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result RECORD;
    v_response JSON;
    v_updated_at TIMESTAMPTZ := now();
BEGIN
    -- Update platform ID type record
    UPDATE master_data.platform_id_types SET
        category_code = COALESCE(p_category_code, category_code),
        category_name = COALESCE(p_category_name, category_name),
        category_description = COALESCE(p_category_description, category_description),
        is_active = COALESCE(p_is_active, is_active),
        type_code = COALESCE(p_type_code, type_code),
        type_name = COALESCE(p_type_name, type_name),
        type_description = COALESCE(p_type_description, type_description),
        updated_at = v_updated_at
    WHERE id = p_id
    RETURNING * INTO v_result;
    
    IF v_result IS NULL THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Platform ID type not found or not updated',
            'data', null
        );
    ELSE
        v_response := json_build_object(
            'success', true,
            'message', 'Platform ID type updated successfully',
            'data', row_to_json(v_result)
        );
    END IF;
    
    RETURN v_response;
    
EXCEPTION
    WHEN OTHERS THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Error updating platform ID type: ' || SQLERRM,
            'data', null
        );
        RETURN v_response;
END;
$$;

-- DELETE function for platform_id_types (soft delete by setting is_active to false)
CREATE OR REPLACE FUNCTION master_data.platform_id_types_delete(
    p_id UUID,
    p_hard_delete BOOLEAN DEFAULT FALSE
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result RECORD;
    v_response JSON;
BEGIN
    IF p_hard_delete THEN
        -- Hard delete - actually remove the record
        DELETE FROM master_data.platform_id_types 
        WHERE id = p_id
        RETURNING * INTO v_result;
        
        IF v_result IS NULL THEN
            v_response := json_build_object(
                'success', false,
                'message', 'Platform ID type not found',
                'data', null
            );
        ELSE
            v_response := json_build_object(
                'success', true,
                'message', 'Platform ID type permanently deleted',
                'data', row_to_json(v_result)
            );
        END IF;
    ELSE
        -- Soft delete - set is_active to false
        UPDATE master_data.platform_id_types 
        SET is_active = FALSE, updated_at = now()
        WHERE id = p_id
        RETURNING * INTO v_result;
        
        IF v_result IS NULL THEN
            v_response := json_build_object(
                'success', false,
                'message', 'Platform ID type not found',
                'data', null
            );
        ELSE
            v_response := json_build_object(
                'success', true,
                'message', 'Platform ID type deactivated successfully',
                'data', row_to_json(v_result)
            );
        END IF;
    END IF;
    
    RETURN v_response;
    
EXCEPTION
    WHEN OTHERS THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Error deleting platform ID type: ' || SQLERRM,
            'data', null
        );
        RETURN v_response;
END;
$$;

-- LIST function for platform_id_types with pagination and filtering
CREATE OR REPLACE FUNCTION master_data.platform_id_types_list(
    p_limit INTEGER DEFAULT 50,
    p_offset INTEGER DEFAULT 0,
    p_category_code TEXT DEFAULT NULL,
    p_type_code TEXT DEFAULT NULL,
    p_is_active BOOLEAN DEFAULT NULL,
    p_search TEXT DEFAULT NULL
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_results JSON;
    v_total_count INTEGER;
    v_response JSON;
    v_sql TEXT;
    v_where_clause TEXT := '';
    v_conditions TEXT[] := '{}';
BEGIN
    -- Build dynamic WHERE clause based on provided filters
    IF p_category_code IS NOT NULL THEN
        v_conditions := array_append(v_conditions, 'category_code = $3');
    END IF;
    
    IF p_type_code IS NOT NULL THEN
        v_conditions := array_append(v_conditions, 'type_code = $4');
    END IF;
    
    IF p_is_active IS NOT NULL THEN
        v_conditions := array_append(v_conditions, 'is_active = $5');
    END IF;
    
    IF p_search IS NOT NULL THEN
        v_conditions := array_append(v_conditions, 
            '(category_name ILIKE $6 OR type_name ILIKE $6 OR category_description ILIKE $6 OR type_description ILIKE $6)');
    END IF;
    
    -- Construct WHERE clause
    IF array_length(v_conditions, 1) > 0 THEN
        v_where_clause := 'WHERE ' || array_to_string(v_conditions, ' AND ');
    END IF;
    
    -- Get total count
    v_sql := 'SELECT COUNT(*) FROM master_data.platform_id_types ' || v_where_clause;
    
    IF p_category_code IS NOT NULL AND p_type_code IS NOT NULL AND p_is_active IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, p_type_code, p_is_active, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_category_code IS NOT NULL AND p_type_code IS NOT NULL AND p_is_active IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, p_type_code, p_is_active INTO v_total_count;
    ELSIF p_category_code IS NOT NULL AND p_type_code IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, p_type_code, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_category_code IS NOT NULL AND p_is_active IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, p_is_active, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_type_code IS NOT NULL AND p_is_active IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_type_code, p_is_active, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_category_code IS NOT NULL AND p_type_code IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, p_type_code INTO v_total_count;
    ELSIF p_category_code IS NOT NULL AND p_is_active IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, p_is_active INTO v_total_count;
    ELSIF p_category_code IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_type_code IS NOT NULL AND p_is_active IS NOT NULL THEN
        EXECUTE v_sql USING p_type_code, p_is_active INTO v_total_count;
    ELSIF p_type_code IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_type_code, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_is_active IS NOT NULL AND p_search IS NOT NULL THEN
        EXECUTE v_sql USING p_is_active, '%' || p_search || '%' INTO v_total_count;
    ELSIF p_category_code IS NOT NULL THEN
        EXECUTE v_sql USING p_category_code INTO v_total_count;
    ELSIF p_type_code IS NOT NULL THEN
        EXECUTE v_sql USING p_type_code INTO v_total_count;
    ELSIF p_is_active IS NOT NULL THEN
        EXECUTE v_sql USING p_is_active INTO v_total_count;
    ELSIF p_search IS NOT NULL THEN
        EXECUTE v_sql USING '%' || p_search || '%' INTO v_total_count;
    ELSE
        EXECUTE v_sql INTO v_total_count;
    END IF;
    
    -- Get paginated results
    SELECT json_agg(row_to_json(t)) INTO v_results
    FROM (
        SELECT *
        FROM master_data.platform_id_types
        WHERE CASE 
            WHEN p_category_code IS NOT NULL THEN category_code = p_category_code
            ELSE TRUE
        END
        AND CASE 
            WHEN p_type_code IS NOT NULL THEN type_code = p_type_code
            ELSE TRUE
        END
        AND CASE 
            WHEN p_is_active IS NOT NULL THEN is_active = p_is_active
            ELSE TRUE
        END
        AND CASE 
            WHEN p_search IS NOT NULL THEN (
                category_name ILIKE '%' || p_search || '%' OR 
                type_name ILIKE '%' || p_search || '%' OR 
                category_description ILIKE '%' || p_search || '%' OR 
                type_description ILIKE '%' || p_search || '%'
            )
            ELSE TRUE
        END
        ORDER BY category_code, type_code, created_at DESC
        LIMIT p_limit OFFSET p_offset
    ) t;
    
    -- Return response with pagination info
    v_response := json_build_object(
        'success', true,
        'message', 'Platform ID types retrieved successfully',
        'data', COALESCE(v_results, '[]'::json),
        'pagination', json_build_object(
            'total_count', v_total_count,
            'limit', p_limit,
            'offset', p_offset,
            'has_more', (p_offset + p_limit) < v_total_count
        )
    );
    
    RETURN v_response;
    
EXCEPTION
    WHEN OTHERS THEN
        v_response := json_build_object(
            'success', false,
            'message', 'Error listing platform ID types: ' || SQLERRM,
            'data', null
        );
        RETURN v_response;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION master_data.platform_id_types_create TO authenticated;
GRANT EXECUTE ON FUNCTION master_data.platform_id_types_read TO authenticated;
GRANT EXECUTE ON FUNCTION master_data.platform_id_types_read_by_codes TO authenticated;
GRANT EXECUTE ON FUNCTION master_data.platform_id_types_update TO authenticated;
GRANT EXECUTE ON FUNCTION master_data.platform_id_types_delete TO authenticated;
GRANT EXECUTE ON FUNCTION master_data.platform_id_types_list TO authenticated;

-- Add comments for documentation
COMMENT ON FUNCTION master_data.platform_id_types_create IS 'Create a new platform ID type with all 10 columns';
COMMENT ON FUNCTION master_data.platform_id_types_read IS 'Read a platform ID type by UUID';
COMMENT ON FUNCTION master_data.platform_id_types_read_by_codes IS 'Read a platform ID type by category and type codes';
COMMENT ON FUNCTION master_data.platform_id_types_update IS 'Update a platform ID type with selective field updates';
COMMENT ON FUNCTION master_data.platform_id_types_delete IS 'Delete a platform ID type (soft delete by default)';
COMMENT ON FUNCTION master_data.platform_id_types_list IS 'List platform ID types with pagination and filtering';
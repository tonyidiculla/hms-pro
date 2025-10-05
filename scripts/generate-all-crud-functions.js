#!/usr/bin/env node

/**
 * Generate complete CRUD RPC functions for all tables in master_data schema
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const SERVER = '13.204.36.83';
const SERVER_USER = 'ubuntu';
const SSH_KEY = '../credentials/fd-tony.pem';

function log(message) {
  console.log(message);
}

function executeRemote(sql) {
  const result = execSync(
    `ssh -i ${SSH_KEY} ${SERVER_USER}@${SERVER} "docker exec -i supabase-db psql -U postgres -d postgres -t -c \\"${sql.replace(/"/g, '\\"')}\\""`,
    { encoding: 'utf8' }
  );
  return result.trim();
}

// Get all tables with their columns
function getTablesAndColumns() {
  log('📊 Fetching tables and columns from master_data schema...');

  const result = execSync(
    `ssh -i ${SSH_KEY} ${SERVER_USER}@${SERVER} "docker exec -i supabase-db psql -U postgres -d postgres -t" << 'EOF'
SELECT json_agg(
  json_build_object(
    'table_name', t.table_name,
    'columns', (
      SELECT json_agg(
        json_build_object(
          'name', c.column_name,
          'type', c.udt_name,
          'nullable', c.is_nullable = 'YES',
          'default', c.column_default
        ) ORDER BY c.ordinal_position
      )
      FROM information_schema.columns c
      WHERE c.table_schema = t.table_schema AND c.table_name = t.table_name
    )
  )
)
FROM information_schema.tables t
WHERE t.table_schema = 'master_data' AND t.table_type = 'BASE TABLE';
EOF
`,
    { encoding: 'utf8' }
  );

  return JSON.parse(result.trim());
}

function pgTypeToSQLType(udtName) {
  const typeMap = {
    'uuid': 'UUID',
    'text': 'TEXT',
    'bool': 'BOOLEAN',
    'int4': 'INTEGER',
    'int8': 'BIGINT',
    'numeric': 'NUMERIC',
    'timestamptz': 'TIMESTAMPTZ',
    'date': 'DATE',
    'jsonb': 'JSONB',
    '_text': 'TEXT[]'
  };
  return typeMap[udtName] || 'TEXT';
}

function generateCreateFunction(tableName, columns) {
  const pkColumn = columns.find(c => c.name === 'id');
  const insertableColumns = columns.filter(c =>
    !c.default || (!c.default.includes('gen_random_uuid()') && !c.default.includes('now()'))
  );

  // Separate required and optional parameters to ensure correct ordering
  const requiredParams = insertableColumns.filter(c => !c.nullable && !c.default);
  const optionalParams = insertableColumns.filter(c => c.nullable || c.default);

  const params = [
    ...requiredParams.map(col => `  p_${col.name} ${pgTypeToSQLType(col.type)}`),
    ...optionalParams.map(col => `  p_${col.name} ${pgTypeToSQLType(col.type)} DEFAULT NULL`)
  ].join(',\n');

  const columnNames = insertableColumns.map(c => c.name).join(', ');
  const paramNames = insertableColumns.map(c => `p_${c.name}`).join(', ');

  return `
-- CREATE function for ${tableName}
CREATE OR REPLACE FUNCTION public.${tableName}_create(
${params}
)
RETURNS JSON AS $$
DECLARE
  new_record RECORD;
BEGIN
  INSERT INTO master_data.${tableName} (${columnNames})
  VALUES (${paramNames})
  RETURNING * INTO new_record;

  RETURN json_build_object(
    'success', true,
    'message', '${tableName} created successfully',
    'data', row_to_json(new_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.${tableName}_create TO anon, authenticated;
`;
}

function generateReadFunction(tableName, columns) {
  const pkColumn = columns.find(c => c.name === 'id') || columns[0];

  return `
-- READ function for ${tableName} (by ${pkColumn.name})
CREATE OR REPLACE FUNCTION public.${tableName}_read(p_${pkColumn.name} ${pgTypeToSQLType(pkColumn.type)})
RETURNS JSON AS $$
DECLARE
  record_data RECORD;
BEGIN
  SELECT * INTO record_data
  FROM master_data.${tableName}
  WHERE ${pkColumn.name} = p_${pkColumn.name};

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

GRANT EXECUTE ON FUNCTION public.${tableName}_read TO anon, authenticated;
`;
}

function generateUpdateFunction(tableName, columns) {
  const pkColumn = columns.find(c => c.name === 'id') || columns[0];
  const updatableColumns = columns.filter(c =>
    c.name !== pkColumn.name && !c.default?.includes('gen_random_uuid()')
  );

  const params = [`  p_${pkColumn.name} ${pgTypeToSQLType(pkColumn.type)}`];
  updatableColumns.forEach(col => {
    params.push(`  p_${col.name} ${pgTypeToSQLType(col.type)} DEFAULT NULL`);
  });

  const setStatements = updatableColumns.map(col =>
    `    ${col.name} = COALESCE(p_${col.name}, ${col.name})`
  ).join(',\n');

  return `
-- UPDATE function for ${tableName}
CREATE OR REPLACE FUNCTION public.${tableName}_update(
${params.join(',\n')}
)
RETURNS JSON AS $$
DECLARE
  updated_record RECORD;
BEGIN
  UPDATE master_data.${tableName}
  SET
${setStatements},
    updated_at = NOW()
  WHERE ${pkColumn.name} = p_${pkColumn.name}
  RETURNING * INTO updated_record;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', '${tableName} updated successfully',
    'data', row_to_json(updated_record)
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.${tableName}_update TO anon, authenticated;
`;
}

function generateDeleteFunction(tableName, columns) {
  const pkColumn = columns.find(c => c.name === 'id') || columns[0];
  const hasIsActive = columns.some(c => c.name === 'is_active');

  if (hasIsActive) {
    return `
-- DELETE function for ${tableName} (soft delete with is_active)
CREATE OR REPLACE FUNCTION public.${tableName}_delete(
  p_${pkColumn.name} ${pgTypeToSQLType(pkColumn.type)},
  p_hard_delete BOOLEAN DEFAULT false
)
RETURNS JSON AS $$
BEGIN
  IF p_hard_delete THEN
    DELETE FROM master_data.${tableName} WHERE ${pkColumn.name} = p_${pkColumn.name};
  ELSE
    UPDATE master_data.${tableName}
    SET is_active = false, updated_at = NOW()
    WHERE ${pkColumn.name} = p_${pkColumn.name};
  END IF;

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', '${tableName} deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.${tableName}_delete TO anon, authenticated;
`;
  } else {
    return `
-- DELETE function for ${tableName} (hard delete only)
CREATE OR REPLACE FUNCTION public.${tableName}_delete(p_${pkColumn.name} ${pgTypeToSQLType(pkColumn.type)})
RETURNS JSON AS $$
BEGIN
  DELETE FROM master_data.${tableName} WHERE ${pkColumn.name} = p_${pkColumn.name};

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Record not found');
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', '${tableName} deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.${tableName}_delete TO anon, authenticated;
`;
  }
}

function generateListFunction(tableName, columns) {
  return `
-- LIST function for ${tableName} (with pagination)
CREATE OR REPLACE FUNCTION public.${tableName}_list(
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSON AS $$
DECLARE
  records_data JSON;
  total_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_count FROM master_data.${tableName};

  SELECT json_agg(row_to_json(t)) INTO records_data
  FROM (
    SELECT * FROM master_data.${tableName}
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

GRANT EXECUTE ON FUNCTION public.${tableName}_list TO anon, authenticated;
`;
}

async function main() {
  log('🚀 HMS Pro - Complete CRUD Function Generator\n');

  // Get tables and columns
  const tables = getTablesAndColumns();
  log(`✅ Found ${tables.length} tables\n`);

  // Generate SQL
  let sql = `-- =============================================================================
-- HMS Pro - Complete CRUD RPC Functions
-- Generated: ${new Date().toISOString()}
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

`;

  for (const table of tables) {
    log(`📝 Generating CRUD functions for: ${table.table_name}`);

    sql += `\n-- ============================================================================= \n`;
    sql += `-- ${table.table_name.toUpperCase()} (${table.columns.length} columns)\n`;
    sql += `-- =============================================================================\n`;

    sql += generateCreateFunction(table.table_name, table.columns);
    sql += generateReadFunction(table.table_name, table.columns);
    sql += generateUpdateFunction(table.table_name, table.columns);
    sql += generateDeleteFunction(table.table_name, table.columns);
    sql += generateListFunction(table.table_name, table.columns);
  }

  sql += `\n-- =============================================================================\n`;
  sql += `-- COMPLETION\n`;
  sql += `-- =============================================================================\n\n`;
  sql += `DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '🎉 Generated CRUD functions for ${tables.length} tables!';
  RAISE NOTICE 'Total functions: ${tables.length * 5}';
  RAISE NOTICE '';
END $$;\n`;

  // Save SQL file
  const outputPath = path.join(__dirname, '..', 'COMPLETE_CRUD_FUNCTIONS.sql');
  fs.writeFileSync(outputPath, sql);
  log(`\n✅ SQL file generated: ${outputPath}`);
  log(`📏 File size: ${(sql.length / 1024).toFixed(2)} KB`);
  log(`📊 Total functions: ${tables.length * 5}\n`);

  return outputPath;
}

main().then(outputPath => {
  log('✅ Generation complete!');
  log(`\nNext step: Deploy with:`);
  log(`  bash scripts/deploy-docker.sh\n`);
}).catch(error => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});

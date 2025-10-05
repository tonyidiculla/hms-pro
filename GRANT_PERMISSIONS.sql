-- =============================================================================
-- HMS Pro - Grant Permissions on master_data Tables
-- =============================================================================
-- Allow SECURITY DEFINER functions to access master_data tables
-- Tables are owned by supabase_admin, functions run as postgres

-- Grant usage on master_data schema to postgres
GRANT USAGE ON SCHEMA master_data TO postgres;

-- Grant all privileges on all tables in master_data schema to postgres
-- Using supabase_admin to grant permissions
SET ROLE supabase_admin;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA master_data TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA master_data TO postgres;
RESET ROLE;

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Permissions granted on master_data schema';
  RAISE NOTICE '   - All tables accessible by SECURITY DEFINER functions';
  RAISE NOTICE '   - All sequences accessible';
  RAISE NOTICE '';
END $$;

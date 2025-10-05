-- Fix replica identity for profiles table to enable UPDATE/DELETE operations
-- This resolves the error: "cannot update table "profiles" because it does not have a replica identity and publishes updates"

-- Set replica identity to FULL for the profiles table
-- This allows all columns to be used for identifying rows during replication
ALTER TABLE master_data.profiles REPLICA IDENTITY FULL;

-- Verify the change
SELECT 
  schemaname, 
  tablename,
  CASE 
    WHEN relreplident = 'd' THEN 'default (primary key)'
    WHEN relreplident = 'f' THEN 'full (all columns)'
    WHEN relreplident = 'i' THEN 'index'
    WHEN relreplident = 'n' THEN 'nothing'
  END as replica_identity_setting
FROM pg_stat_user_tables 
JOIN pg_class ON pg_stat_user_tables.relid = pg_class.oid
WHERE schemaname = 'master_data' AND tablename = 'profiles';

-- This should show: replica_identity_setting = 'full (all columns)'
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkMissingPlatformIds() {
  console.log('🔍 Checking for organizations without platform IDs...\n');

  const { data, error } = await supabase.rpc('org_master_list', {
    p_limit: 100,
    p_offset: 0
  });

  if (error) {
    console.error('❌ Error:', error);
    return;
  }

  if (!data || !data.success) {
    console.error('❌ Failed to fetch organizations');
    return;
  }

  const orgs = data.data || [];
  const missing = orgs.filter(org => !org.organization_platform_id);

  console.log('📊 Total organizations:', orgs.length);
  console.log('❌ Missing platform IDs:', missing.length);
  console.log('');

  if (missing.length > 0) {
    console.log('Organizations without platform IDs:');
    missing.forEach(org => {
      console.log('  - ID:', org.organization_id);
      console.log('    Name:', org.organization_name);
      console.log('    Created:', org.created_at);
      console.log('');
    });
  } else {
    console.log('✅ All organizations have platform IDs!');
  }
}

checkMissingPlatformIds().catch(console.error);

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function generatePlatformId() {
  // Generate platform ID in format: O + 8 digits
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const platformId = 'O' + timestamp.slice(-4) + random;
  return platformId;
}

async function updateMissingPlatformIds() {
  console.log('🔍 Finding organizations without platform IDs...\n');

  // Fetch all organizations
  const { data, error } = await supabase.rpc('org_master_list', {
    p_limit: 100,
    p_offset: 0
  });

  if (error) {
    console.error('❌ Error fetching organizations:', error);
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

  if (missing.length === 0) {
    console.log('✅ All organizations already have platform IDs!');
    return;
  }

  console.log('🔄 Updating organizations with platform IDs...\n');

  for (const org of missing) {
    const platformId = await generatePlatformId();

    console.log(`Updating: ${org.organization_name}`);
    console.log(`  ID: ${org.id}`);
    console.log(`  Organization ID: ${org.organization_id}`);
    console.log(`  New Platform ID: ${platformId}`);

    try {
      const { data: updateData, error: updateError } = await supabase.rpc('org_master_update', {
        p_id: org.id,
        p_organization_platform_id: platformId
      });

      if (updateError) {
        console.error(`  ❌ Error:`, updateError.message);
      } else {
        console.log(`  Response:`, JSON.stringify(updateData, null, 2));
        if (!updateData || !updateData.success) {
          console.error(`  ❌ Update failed:`, updateData?.message || 'Unknown error');
        } else {
          console.log(`  ✅ Updated successfully`);
        }
      }
    } catch (err) {
      console.error(`  ❌ Exception:`, err.message);
    }

    console.log('');
  }

  console.log('✅ Update complete!');
}

updateMissingPlatformIds().catch(console.error);

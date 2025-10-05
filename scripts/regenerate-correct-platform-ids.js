const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

/**
 * Generate a proper platform ID using the platform_id_types table logic
 * Format: [TYPE_CODE][CATEGORY_CODE][6-CHAR-RANDOM]
 */
function generateRandomCode(length = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function getOrganizationPlatformIdType() {
  console.log('🔍 Looking up organization platform ID type...\n');

  // Query for Company type (organizations are companies)
  const { data, error } = await supabase.rpc('platform_id_types_list', {
    p_limit: 100,
    p_offset: 0
  });

  if (error) {
    console.error('❌ Error fetching platform ID types:', error);
    return null;
  }

  if (!data || !data.success || !data.data) {
    console.error('❌ Failed to fetch platform ID types');
    return null;
  }

  // Find Company type (type_code = 'C')
  const companyType = data.data.find(t => t.type_code === 'C' && t.is_active);

  if (!companyType) {
    console.error('❌ No platform ID type found for Company (C)');
    return null;
  }

  console.log('✅ Found platform ID type:');
  console.log(`   Type: ${companyType.type_name} (${companyType.type_code})`);
  console.log(`   Category: ${companyType.category_name} (${companyType.category_code})`);
  console.log(`   Format: ${companyType.type_code}${companyType.category_code}XXXXXX\n`);

  return companyType;
}

function generatePlatformId(typeCode, categoryCode) {
  const randomCode = generateRandomCode(6);
  return `${typeCode}${categoryCode}${randomCode}`;
}

async function updateOrganizationPlatformIds() {
  console.log('🔍 Finding organizations with incorrect platform IDs...\n');

  // Get the correct platform ID type
  const platformIdType = await getOrganizationPlatformIdType();
  if (!platformIdType) {
    console.error('❌ Cannot proceed without platform ID type definition');
    return;
  }

  const { type_code, category_code } = platformIdType;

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

  // Find orgs with incorrect format (not starting with C01)
  const incorrectFormatPrefix = `${type_code}${category_code}`;
  const needsUpdate = orgs.filter(org =>
    !org.organization_platform_id ||
    !org.organization_platform_id.startsWith(incorrectFormatPrefix)
  );

  console.log('📊 Total organizations:', orgs.length);
  console.log('❌ Organizations with incorrect/missing platform IDs:', needsUpdate.length);
  console.log('');

  if (needsUpdate.length === 0) {
    console.log('✅ All organizations have correct platform IDs!');
    return;
  }

  console.log('🔄 Updating organizations with correct platform IDs...\n');

  for (const org of needsUpdate) {
    const newPlatformId = generatePlatformId(type_code, category_code);

    console.log(`Updating: ${org.organization_name}`);
    console.log(`  Current Platform ID: ${org.organization_platform_id || 'NONE'}`);
    console.log(`  New Platform ID: ${newPlatformId}`);

    try {
      const { data: updateData, error: updateError } = await supabase.rpc('org_master_update', {
        p_id: org.id,
        p_organization_platform_id: newPlatformId
      });

      if (updateError) {
        console.error(`  ❌ Error:`, updateError.message);
      } else if (!updateData || !updateData.success) {
        console.error(`  ❌ Update failed:`, updateData?.message || updateData?.error || 'Unknown error');
      } else {
        console.log(`  ✅ Updated successfully`);
      }
    } catch (err) {
      console.error(`  ❌ Exception:`, err.message);
    }

    console.log('');
  }

  console.log('✅ Update complete!');
}

updateOrganizationPlatformIds().catch(console.error);

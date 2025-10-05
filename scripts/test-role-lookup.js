#!/usr/bin/env node

/**
 * Test all role lookup functions
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://13.204.36.83:8000';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk';

const supabase = createClient(supabaseUrl, supabaseKey);

// Tony's identifiers
const TONY_PROFILE_ID = '1c7a4bdb-6355-4f5c-81b2-8d2033102169';
const TONY_USER_ID = '3748560f-d387-4c4e-808f-72f49798b881';
const TONY_PLATFORM_ID = 'H00000001';
const TONY_EMAIL = 'tony@fusionduotech.com';

async function testRoleLookup() {
  console.log('🔍 Testing Role Lookup Functions\n');
  console.log('═'.repeat(70));

  // Test 1: Lookup by Profile ID
  console.log('\n📋 Test 1: Get roles by Profile ID');
  console.log('─'.repeat(70));
  const { data: byProfileId, error: error1 } = await supabase.rpc('get_user_roles_by_profile_id', {
    p_profile_id: TONY_PROFILE_ID
  });

  if (error1) {
    console.log('❌ Error:', error1.message);
  } else {
    console.log('✅ Success!');
    console.log('Profile:', byProfileId.profile.first_name, byProfileId.profile.last_name);
    console.log('Platform ID:', byProfileId.profile.user_platform_id);
    console.log('Roles:', byProfileId.roles.length);
    byProfileId.roles.forEach((role, idx) => {
      console.log(`  ${idx + 1}. ${role.display_name} (${role.role_name})`);
      console.log(`     Privilege: ${role.privilege_level}`);
      console.log(`     Permissions: ${role.permissions.slice(0, 5).join(', ')}...`);
    });
  }

  // Test 2: Lookup by User ID
  console.log('\n📋 Test 2: Get roles by User ID');
  console.log('─'.repeat(70));
  const { data: byUserId, error: error2 } = await supabase.rpc('get_user_roles_by_user_id', {
    p_user_id: TONY_USER_ID
  });

  if (error2) {
    console.log('❌ Error:', error2.message);
  } else {
    console.log('✅ Success!');
    console.log('Profile:', byUserId.profile.first_name, byUserId.profile.last_name);
    console.log('Roles:', byUserId.roles.length);
  }

  // Test 3: Lookup by Platform ID
  console.log('\n📋 Test 3: Get roles by Platform ID');
  console.log('─'.repeat(70));
  const { data: byPlatformId, error: error3 } = await supabase.rpc('get_user_roles_by_platform_id', {
    p_platform_id: TONY_PLATFORM_ID
  });

  if (error3) {
    console.log('❌ Error:', error3.message);
  } else {
    console.log('✅ Success!');
    console.log('Profile:', byPlatformId.profile.first_name, byPlatformId.profile.last_name);
    console.log('Roles:', byPlatformId.roles.length);
  }

  // Test 4: Lookup by Email
  console.log('\n📋 Test 4: Get roles by Email');
  console.log('─'.repeat(70));
  const { data: byEmail, error: error4 } = await supabase.rpc('get_user_roles_by_email', {
    p_email: TONY_EMAIL
  });

  if (error4) {
    console.log('❌ Error:', error4.message);
  } else {
    console.log('✅ Success!');
    console.log('Profile:', byEmail.profile.first_name, byEmail.profile.last_name);
    console.log('Roles:', byEmail.roles.length);
  }

  // Summary
  console.log('\n' + '═'.repeat(70));
  console.log('\n📊 Summary:');
  const allTests = [
    { name: 'By Profile ID', error: error1, roles: byProfileId?.roles?.length || 0 },
    { name: 'By User ID', error: error2, roles: byUserId?.roles?.length || 0 },
    { name: 'By Platform ID', error: error3, roles: byPlatformId?.roles?.length || 0 },
    { name: 'By Email', error: error4, roles: byEmail?.roles?.length || 0 }
  ];

  const passed = allTests.filter(t => !t.error).length;
  const failed = allTests.filter(t => t.error).length;

  allTests.forEach(test => {
    const status = test.error ? '❌' : '✅';
    console.log(`   ${status} ${test.name}: ${test.roles} roles found`);
  });

  console.log(`\n   Total: ${passed}/${allTests.length} tests passed`);

  if (failed === 0) {
    console.log('\n🎉 All role lookup functions working correctly!\n');
  } else {
    console.log(`\n⚠️  ${failed} test(s) failed\n`);
  }
}

testRoleLookup().catch(console.error);

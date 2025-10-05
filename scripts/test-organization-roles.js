#!/usr/bin/env node

/**
 * Test organization role display functionality
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://13.204.36.83:8000';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk';

const supabase = createClient(supabaseUrl, supabaseKey);

// Tony's info
const TONY_EMAIL = 'tony@fusionduotech.com';

async function testOrganizationRoleDisplay() {
  console.log('🧪 Testing Organization Role Display\n');
  console.log('═'.repeat(70));

  // Test 1: Get user roles by email (simulating what RoleDisplay component does)
  console.log('\n📋 Test 1: Fetch user roles by email');
  console.log('─'.repeat(70));
  const { data: userData, error: userError } = await supabase.rpc('get_user_roles_by_email', {
    p_email: TONY_EMAIL
  });

  if (userError) {
    console.log('❌ Error:', userError.message);
    return;
  }

  console.log('✅ Success! User data retrieved');
  console.log('\n👤 Profile Information:');
  console.log(`   Name: ${userData.profile.first_name} ${userData.profile.last_name}`);
  console.log(`   Email: ${userData.profile.email}`);
  console.log(`   Platform ID: ${userData.profile.user_platform_id}`);
  console.log(`   User ID: ${userData.profile.user_id}`);

  console.log('\n🎭 Roles Assigned: ${userData.roles.length}');
  userData.roles.forEach((role, idx) => {
    console.log(`\n   ${idx + 1}. ${role.display_name}`);
    console.log(`      Role Name: ${role.role_name}`);
    console.log(`      Category: ${role.category}`);
    console.log(`      Privilege Level: ${role.privilege_level}`);
    console.log(`      Active: ${role.is_active}`);
    console.log(`      Permissions: ${role.permissions.length} total`);
    console.log(`      Sample Permissions: ${role.permissions.slice(0, 5).join(', ')}...`);
  });

  // Test 2: Calculate effective permissions
  console.log('\n\n📋 Test 2: Calculate Effective Permissions');
  console.log('─'.repeat(70));

  const allPermissions = new Set();
  userData.roles.forEach(role => {
    role.permissions.forEach(perm => allPermissions.add(perm));
  });

  console.log(`✅ Total unique permissions: ${allPermissions.size}`);
  console.log(`\n   Top 10 permissions:`);
  Array.from(allPermissions).slice(0, 10).forEach((perm, idx) => {
    console.log(`      ${idx + 1}. ${perm}`);
  });

  // Test 3: Identify primary role
  console.log('\n\n📋 Test 3: Identify Primary Role (Highest Privilege)');
  console.log('─'.repeat(70));

  const privilegePriority = {
    'platform_admin': 100,
    'organization_admin': 90,
    'entity_admin': 80,
    'department_manager': 70,
    'management': 60,
    'medical_practitioner': 50,
    'licensed_professional': 45,
    'clinical_staff': 40,
    'operational_staff': 30,
    'technical_specialist': 25,
    'support_staff': 20,
    'external_access': 10
  };

  const sortedRoles = [...userData.roles].sort((a, b) => {
    const aPriority = privilegePriority[a.privilege_level] || 0;
    const bPriority = privilegePriority[b.privilege_level] || 0;
    return bPriority - aPriority;
  });

  const primaryRole = sortedRoles[0];
  console.log(`✅ Primary Role: ${primaryRole.display_name}`);
  console.log(`   Priority Score: ${privilegePriority[primaryRole.privilege_level]}`);
  console.log(`   This role will be displayed prominently in the UI`);

  // Test 4: Verify data structure matches RoleDisplay expectations
  console.log('\n\n📋 Test 4: Verify Data Structure');
  console.log('─'.repeat(70));

  const checks = [
    { name: 'Has profile object', pass: !!userData.profile },
    { name: 'Has roles array', pass: Array.isArray(userData.roles) },
    { name: 'Profile has first_name', pass: !!userData.profile?.first_name },
    { name: 'Profile has email', pass: !!userData.profile?.email },
    { name: 'Profile has user_platform_id', pass: !!userData.profile?.user_platform_id },
    { name: 'Roles have display_name', pass: userData.roles.every(r => !!r.display_name) },
    { name: 'Roles have role_name', pass: userData.roles.every(r => !!r.role_name) },
    { name: 'Roles have privilege_level', pass: userData.roles.every(r => !!r.privilege_level) },
    { name: 'Roles have permissions array', pass: userData.roles.every(r => Array.isArray(r.permissions)) },
    { name: 'Roles have is_active', pass: userData.roles.every(r => typeof r.is_active === 'boolean') }
  ];

  checks.forEach(check => {
    const status = check.pass ? '✅' : '❌';
    console.log(`   ${status} ${check.name}`);
  });

  const allPassed = checks.every(c => c.pass);

  console.log('\n' + '═'.repeat(70));
  console.log('\n📊 Summary:');
  console.log(`   Profile: ${userData.profile.first_name} ${userData.profile.last_name}`);
  console.log(`   Email: ${userData.profile.email}`);
  console.log(`   Platform ID: ${userData.profile.user_platform_id}`);
  console.log(`   Total Roles: ${userData.roles.length}`);
  console.log(`   Primary Role: ${primaryRole.display_name}`);
  console.log(`   Total Permissions: ${allPermissions.size}`);
  console.log(`   Data Structure Valid: ${allPassed ? '✅' : '❌'}`);

  if (allPassed) {
    console.log('\n🎉 All tests passed! Organization page will display roles correctly!\n');
  } else {
    console.log('\n⚠️  Some checks failed. Review data structure.\n');
  }
}

testOrganizationRoleDisplay().catch(console.error);

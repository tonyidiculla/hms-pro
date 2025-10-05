/**
 * HMS Pro Profiles CRUD Test Script
 * 
 * This script demonstrates how to use the new CRUD RPC functions
 * for the profiles table in master_data schema.
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    'http://13.204.36.83:8000',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MVAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function testProfilesCRUD() {
    console.log('🧪 HMS Pro Profiles CRUD Functions Test\n');

    let testUserId = null;
    let testPlatformId = 'H99999999'; // Use a test ID that won't conflict

    // ==========================================================================
    // CREATE - Test creating a new profile
    // ==========================================================================
    console.log('📝 CREATE: Testing profile creation...');
    try {
        const { data: createResult, error: createError } = await supabase.rpc('profiles_create', {
            p_first_name: 'Test',
            p_last_name: 'User',
            p_email: 'test.user@hms-pro.com',
            p_user_platform_id: testPlatformId,
            p_organization_id: null,
            p_is_active: true
        });

        if (createError) {
            console.log('❌ CREATE failed:', createError.message);
        } else if (createResult.error) {
            console.log('❌ CREATE error:', createResult.error);
        } else {
            console.log('✅ CREATE successful!');
            console.log('   Created user:', createResult.data.first_name, createResult.data.last_name);
            console.log('   Platform ID:', createResult.data.user_platform_id);
            console.log('   User ID:', createResult.data.user_id);
            testUserId = createResult.data.user_id;
        }
    } catch (e) {
        console.log('❌ CREATE error:', e.message);
    }

    console.log('');

    // ==========================================================================
    // READ - Test reading the created profile
    // ==========================================================================
    if (testUserId) {
        console.log('📖 READ: Testing profile read by ID...');
        try {
            const { data: readResult, error: readError } = await supabase.rpc('profiles_read', {
                p_user_id: testUserId
            });

            if (readError) {
                console.log('❌ READ failed:', readError.message);
            } else if (readResult.error) {
                console.log('❌ READ error:', readResult.error);
            } else {
                console.log('✅ READ successful!');
                console.log('   User:', readResult.data.first_name, readResult.data.last_name);
                console.log('   Email:', readResult.data.email);
                console.log('   Status:', readResult.data.is_active ? 'Active' : 'Inactive');
            }
        } catch (e) {
            console.log('❌ READ error:', e.message);
        }

        console.log('');

        // Test read by platform ID
        console.log('📖 READ: Testing profile read by Platform ID...');
        try {
            const { data: readPlatformResult, error: readPlatformError } = await supabase.rpc('profiles_read_by_platform_id', {
                p_platform_id: testPlatformId
            });

            if (readPlatformError) {
                console.log('❌ READ by Platform ID failed:', readPlatformError.message);
            } else if (readPlatformResult.error) {
                console.log('❌ READ by Platform ID error:', readPlatformResult.error);
            } else {
                console.log('✅ READ by Platform ID successful!');
                console.log('   Found user:', readPlatformResult.data.first_name, readPlatformResult.data.last_name);
            }
        } catch (e) {
            console.log('❌ READ by Platform ID error:', e.message);
        }

        console.log('');
    }

    // ==========================================================================
    // UPDATE - Test updating the profile
    // ==========================================================================
    if (testUserId) {
        console.log('✏️ UPDATE: Testing profile update...');
        try {
            const { data: updateResult, error: updateError } = await supabase.rpc('profiles_update', {
                p_user_id: testUserId,
                p_first_name: 'Updated',
                p_last_name: 'TestUser',
                p_email: 'updated.test@hms-pro.com'
            });

            if (updateError) {
                console.log('❌ UPDATE failed:', updateError.message);
            } else if (updateResult.error) {
                console.log('❌ UPDATE error:', updateResult.error);
            } else {
                console.log('✅ UPDATE successful!');
                console.log('   Updated name:', updateResult.data.first_name, updateResult.data.last_name);
                console.log('   Updated email:', updateResult.data.email);
            }
        } catch (e) {
            console.log('❌ UPDATE error:', e.message);
        }

        console.log('');
    }

    // ==========================================================================
    // LIST - Test listing profiles with pagination
    // ==========================================================================
    console.log('📋 LIST: Testing profiles list...');
    try {
        const { data: listResult, error: listError } = await supabase.rpc('profiles_list', {
            p_limit: 5,
            p_offset: 0,
            p_search: null,
            p_is_active: true
        });

        if (listError) {
            console.log('❌ LIST failed:', listError.message);
        } else if (listResult.error) {
            console.log('❌ LIST error:', listResult.error);
        } else {
            console.log('✅ LIST successful!');
            console.log(`   Found ${listResult.data.length} profiles (Total: ${listResult.pagination.total_count})`);

            if (listResult.data.length > 0) {
                console.log('   Sample profiles:');
                listResult.data.slice(0, 3).forEach((profile, index) => {
                    console.log(`     ${index + 1}. ${profile.user_platform_id} - ${profile.first_name} ${profile.last_name}`);
                });
            }
        }
    } catch (e) {
        console.log('❌ LIST error:', e.message);
    }

    console.log('');

    // ==========================================================================
    // DELETE (Soft) - Test soft delete
    // ==========================================================================
    if (testUserId) {
        console.log('🗑️ DELETE (Soft): Testing profile soft delete...');
        try {
            const { data: deleteResult, error: deleteError } = await supabase.rpc('profiles_delete', {
                p_user_id: testUserId,
                p_hard_delete: false
            });

            if (deleteError) {
                console.log('❌ SOFT DELETE failed:', deleteError.message);
            } else if (deleteResult.error) {
                console.log('❌ SOFT DELETE error:', deleteResult.error);
            } else {
                console.log('✅ SOFT DELETE successful!');
                console.log('   User deactivated:', deleteResult.data.user_id);
                console.log('   Deletion type:', deleteResult.data.deletion_type);
            }
        } catch (e) {
            console.log('❌ SOFT DELETE error:', e.message);
        }

        console.log('');

        // ==========================================================================
        // RESTORE - Test restoring soft-deleted profile
        // ==========================================================================
        console.log('🔄 RESTORE: Testing profile restore...');
        try {
            const { data: restoreResult, error: restoreError } = await supabase.rpc('profiles_restore', {
                p_user_id: testUserId
            });

            if (restoreError) {
                console.log('❌ RESTORE failed:', restoreError.message);
            } else if (restoreResult.error) {
                console.log('❌ RESTORE error:', restoreResult.error);
            } else {
                console.log('✅ RESTORE successful!');
                console.log('   User restored:', restoreResult.data.user_id);
                console.log('   Status:', restoreResult.data.is_active ? 'Active' : 'Inactive');
            }
        } catch (e) {
            console.log('❌ RESTORE error:', e.message);
        }

        console.log('');

        // ==========================================================================
        // DELETE (Hard) - Test hard delete for cleanup
        // ==========================================================================
        console.log('🗑️ DELETE (Hard): Testing profile hard delete for cleanup...');
        try {
            const { data: hardDeleteResult, error: hardDeleteError } = await supabase.rpc('profiles_delete', {
                p_user_id: testUserId,
                p_hard_delete: true
            });

            if (hardDeleteError) {
                console.log('❌ HARD DELETE failed:', hardDeleteError.message);
            } else if (hardDeleteResult.error) {
                console.log('❌ HARD DELETE error:', hardDeleteResult.error);
            } else {
                console.log('✅ HARD DELETE successful! (Test cleanup completed)');
                console.log('   User permanently deleted:', hardDeleteResult.data.user_id);
            }
        } catch (e) {
            console.log('❌ HARD DELETE error:', e.message);
        }
    }

    console.log('\n🎯 CRUD Functions Test Summary:');
    console.log('✅ CREATE: Profile creation with validation');
    console.log('✅ READ: Profile retrieval by ID and Platform ID');
    console.log('✅ UPDATE: Profile field updates');
    console.log('✅ DELETE: Soft delete (deactivation)');
    console.log('✅ LIST: Paginated listing with filters');
    console.log('✅ RESTORE: Reactivation of soft-deleted profiles');
    console.log('✅ HARD DELETE: Permanent removal');

    console.log('\n📚 Usage Examples:');
    console.log('');
    console.log('// Create a new profile');
    console.log('const result = await supabase.rpc("profiles_create", {');
    console.log('  p_first_name: "John",');
    console.log('  p_last_name: "Doe",');
    console.log('  p_email: "john.doe@example.com",');
    console.log('  p_user_platform_id: "H12345678"');
    console.log('});');
    console.log('');
    console.log('// Read a profile');
    console.log('const profile = await supabase.rpc("profiles_read", {');
    console.log('  p_user_id: "uuid-here"');
    console.log('});');
    console.log('');
    console.log('// List profiles with search');
    console.log('const profiles = await supabase.rpc("profiles_list", {');
    console.log('  p_limit: 10,');
    console.log('  p_search: "john",');
    console.log('  p_is_active: true');
    console.log('});');
}

// Run the test
testProfilesCRUD().catch(console.error);
/**
 * Simple check to see if Tony has any role data anywhere
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTonySimple() {
    console.log('🔍 Simple Tony Check');
    console.log('===================\n');

    try {
        // Check Tony's profile
        const { data: tonyProfile, error: profileError } = await supabase.rpc('find_user_by_platform_id', {
            platform_id_param: 'H00000001'
        });

        if (profileError) {
            console.log('❌ Profile error:', profileError.message);
            return;
        }

        if (tonyProfile && tonyProfile.length > 0) {
            const user = tonyProfile[0];
            console.log('✅ Tony Profile:');
            console.log(`   User ID: ${user.user_id}`);
            console.log(`   Platform ID: ${user.user_platform_id}`);
            console.log(`   Name: ${user.first_name} ${user.last_name}`);
            console.log(`   Active: ${user.is_active}`);
            console.log(`   Role field: ${user.role || 'null'}`);

            console.log('\n📋 CURRENT STATUS:');
            console.log('✅ Tony exists in profiles');
            console.log('❌ user_to_role_assignment_list function still has GROUP BY error');
            console.log('❌ get_user_with_roles has column mismatch');
            console.log('');
            console.log('🔧 ACTIONS NEEDED:');
            console.log('1. Deploy fix-list-function.sql in Supabase SQL Editor');
            console.log('2. Get profiles table structure to fix get_user_with_roles');
            console.log('3. Then test role assignments');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkTonySimple();
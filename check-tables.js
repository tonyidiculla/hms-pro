/**
 * Check available tables and functions
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAvailableTables() {
    console.log('📋 Checking Available Tables and Functions');
    console.log('==========================================\n');

    try {
        // Check for user-related tables
        const tables = [
            'profiles',
            'platform_id_types',
            'user_roles',
            'roles',
            'roles_master',
            'platform_roles'
        ];

        for (const table of tables) {
            console.log(`Checking table: ${table}`);
            const { data, error } = await supabase
                .from(table)
                .select('*')
                .limit(1);

            if (error) {
                console.log(`❌ ${table}: ${error.message}`);
            } else {
                console.log(`✅ ${table}: Available (${data.length} records in sample)`);
                if (data.length > 0) {
                    console.log(`   Sample columns: ${Object.keys(data[0]).join(', ')}`);
                }
            }
            console.log('');
        }

        // Check Tony's profile
        console.log('🎯 Checking Tony\'s Profile...');
        const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('platform_id', 'H00000001')
            .single();

        if (profileError) {
            console.log('❌ Profile lookup failed:', profileError.message);
        } else {
            console.log('✅ Tony\'s Profile Found:');
            console.log('   User ID:', profileData.user_id);
            console.log('   Platform ID:', profileData.platform_id);
            console.log('   Name:', `${profileData.first_name} ${profileData.last_name}`);
            console.log('   Active:', profileData.is_active);
        }

    } catch (err) {
        console.error('❌ Unexpected error:', err.message);
    }
}

checkAvailableTables();
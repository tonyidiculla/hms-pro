/**
 * Check actual table structure for user_to_role_assignment
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTableStructure() {
    console.log('🔍 Checking Table Structure');
    console.log('===========================\n');

    try {
        // Check user_to_role_assignment table structure
        console.log('1. user_to_role_assignment table structure:');
        const { data: assignmentStructure, error: assignmentError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'user_to_role_assignment'
        });

        if (assignmentError) {
            console.log('❌ Cannot get table structure:', assignmentError.message);
        } else if (assignmentStructure) {
            console.log('✅ Columns in user_to_role_assignment:');
            assignmentStructure.forEach(col => {
                console.log(`   • ${col.column_name} (${col.data_type}) ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULLABLE'}`);
            });
        }

        // Check roles_master table structure
        console.log('\n2. roles_master table structure:');
        const { data: rolesStructure, error: rolesError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'roles_master'
        });

        if (rolesError) {
            console.log('❌ Cannot get roles structure:', rolesError.message);
        } else if (rolesStructure) {
            console.log('✅ Columns in roles_master:');
            rolesStructure.forEach(col => {
                console.log(`   • ${col.column_name} (${col.data_type}) ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULLABLE'}`);
            });
        }

        // Check if we have platform_roles table too
        console.log('\n3. Checking for platform_roles table:');
        const { data: platformRolesStructure, error: platformRolesError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'platform_roles'
        });

        if (platformRolesError) {
            console.log('❌ platform_roles table does not exist or is not accessible');
        } else if (platformRolesStructure) {
            console.log('✅ Columns in platform_roles:');
            platformRolesStructure.forEach(col => {
                console.log(`   • ${col.column_name} (${col.data_type}) ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULLABLE'}`);
            });
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkTableStructure();
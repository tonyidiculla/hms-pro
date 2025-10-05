/**
 * Check profiles table structure to fix get_user_with_roles
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkProfilesStructure() {
    console.log('🔍 Checking Profiles Table Structure');
    console.log('====================================\n');

    try {
        // Test the LIST function with no filters to see all assignments
        console.log('1. Testing LIST function with no filters...');
        const { data: allAssignments, error: allError } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 10,
            p_offset: 0
        });

        if (allError) {
            console.log('❌ LIST function error:', allError.message);
        } else if (allAssignments && allAssignments.success) {
            console.log(`✅ LIST function works! Found ${allAssignments.total_count} total assignments`);
            
            if (allAssignments.data && allAssignments.data.length > 0) {
                console.log('\n   Sample assignments:');
                allAssignments.data.slice(0, 3).forEach((assignment, i) => {
                    console.log(`   ${i + 1}. User ID: ${assignment.user_id}`);
                    console.log(`      Platform Role ID: ${assignment.platform_role_id || 'null'}`);
                    console.log(`      User Platform ID: ${assignment.user_platform_id || 'null'}`);
                    console.log(`      Active: ${assignment.is_active}`);
                    console.log('');
                });

                // Check if Tony's user_id appears in any assignments
                const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';
                const tonyAssignments = allAssignments.data.filter(a => a.user_id === tonyUserId);
                
                if (tonyAssignments.length > 0) {
                    console.log(`🎭 FOUND Tony's assignments! (${tonyAssignments.length})`);
                    tonyAssignments.forEach((assignment, i) => {
                        console.log(`   ${i + 1}. Assignment ID: ${assignment.id}`);
                        console.log(`      Platform Role ID: ${assignment.platform_role_id}`);
                        console.log(`      Active: ${assignment.is_active}`);
                    });
                } else {
                    console.log('⚪ Tony not found in assignments');
                    console.log('   Tony User ID:', tonyUserId);
                    console.log('   Sample user IDs in assignments:', 
                        allAssignments.data.slice(0, 3).map(a => a.user_id)
                    );
                }
            }
        }

        // Check profiles table structure 
        console.log('\n2. Run this SQL to get profiles structure:');
        console.log('```sql');
        console.log('SELECT column_name, data_type, is_nullable, column_default');
        console.log('FROM information_schema.columns');
        console.log('WHERE table_schema = \'master_data\'');
        console.log('AND table_name = \'profiles\'');
        console.log('ORDER BY ordinal_position;');
        console.log('```');

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkProfilesStructure();
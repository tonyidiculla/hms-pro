/**
 * HMS Pro Automated Supabase Deployment
 * 
 * This script attempts to deploy RPC functions programmatically
 * by executing SQL commands through the Supabase client.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
    'http://13.204.36.83:8000',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MVAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function deployRPCFunctions() {
    console.log('🚀 HMS Pro Automated RPC Function Deployment\n');

    // Read the RPC functions SQL file
    const rpcFunctionsPath = path.join(__dirname, '..', 'database', 'rpc-functions', 'master-data-complete.sql');

    try {
        const sqlContent = fs.readFileSync(rpcFunctionsPath, 'utf8');
        console.log(`📋 Loaded RPC functions SQL (${sqlContent.length} characters)\n`);

        // Split the SQL into individual function creation statements
        const functions = sqlContent
            .split('CREATE OR REPLACE FUNCTION')
            .filter(part => part.trim().length > 0)
            .map((part, index) => {
                if (index === 0) return part; // First part might not start with CREATE OR REPLACE
                return 'CREATE OR REPLACE FUNCTION' + part;
            })
            .filter(part => part.includes('FUNCTION'));

        console.log(`🔧 Found ${functions.length} function definitions\n`);

        // Try to execute each function creation
        for (let i = 0; i < functions.length; i++) {
            const functionSQL = functions[i].trim();
            if (!functionSQL) continue;

            // Extract function name for logging
            const nameMatch = functionSQL.match(/CREATE OR REPLACE FUNCTION public\.(\w+)/);
            const functionName = nameMatch ? nameMatch[1] : `Function ${i + 1}`;

            console.log(`📦 Deploying: ${functionName}...`);

            try {
                // Attempt to execute the function creation SQL
                const { data, error } = await supabase.rpc('query', {
                    query: functionSQL
                });

                if (error) {
                    console.log(`❌ Failed to deploy ${functionName}:`, error.message);

                    // Try alternative approach - use a simple SQL execution
                    try {
                        const { data: altData, error: altError } = await supabase
                            .from('pg_stat_statements') // This might not work, but worth trying
                            .select('*')
                            .limit(1);

                        console.log(`💡 Alternative approach for ${functionName}: Manual deployment required`);
                    } catch (altE) {
                        console.log(`💡 ${functionName}: Requires manual deployment via Supabase Dashboard`);
                    }
                } else {
                    console.log(`✅ Successfully deployed: ${functionName}`);
                }
            } catch (execError) {
                console.log(`❌ Execution error for ${functionName}:`, execError.message);
            }
        }

        console.log('\n🎯 Deployment Summary:');
        console.log('Due to security restrictions, RPC functions cannot be deployed programmatically.');
        console.log('Manual deployment is required via Supabase SQL Editor.\n');

        // Test if any functions are now available
        console.log('🧪 Testing Available Functions...\n');

        const testFunctions = [
            'get_master_data_tables',
            'find_user_by_platform_id',
            'get_master_data_health'
        ];

        for (const testFunc of testFunctions) {
            try {
                console.log(`Testing ${testFunc}...`);

                let result;
                if (testFunc === 'find_user_by_platform_id') {
                    result = await supabase.rpc(testFunc, { platform_id_param: 'H00000001' });
                } else {
                    result = await supabase.rpc(testFunc);
                }

                if (result.error) {
                    console.log(`❌ ${testFunc}: ${result.error.message}`);
                } else {
                    console.log(`✅ ${testFunc}: Working! (${Array.isArray(result.data) ? result.data.length : 'N/A'} results)`);
                }
            } catch (e) {
                console.log(`❌ ${testFunc}: ${e.message}`);
            }
        }

    } catch (error) {
        console.log('❌ Failed to read RPC functions file:', error.message);
    }
}

async function createTestUser() {
    console.log('\n🧪 Creating Test User H00000001...\n');

    try {
        // This will likely fail, but let's try to insert a test user directly
        const { data, error } = await supabase
            .from('master_data.profiles')
            .insert([
                {
                    first_name: 'HMS',
                    last_name: 'Administrator',
                    email: 'admin@hms-pro.com',
                    user_platform_id: 'H00000001',
                    is_active: true
                }
            ]);

        if (error) {
            console.log('❌ Direct insert failed:', error.message);
            console.log('💡 User creation requires proper schema setup');
        } else {
            console.log('✅ Test user created successfully!');
        }
    } catch (e) {
        console.log('❌ User creation error:', e.message);
    }
}

async function main() {
    await deployRPCFunctions();
    await createTestUser();

    console.log('\n📋 Next Steps:');
    console.log('1. Go to your Supabase Dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and execute: database/rpc-functions/master-data-complete.sql');
    console.log('4. Run: node database/queries/master-query-tool.js health');
    console.log('5. Test: node database/queries/master-query-tool.js user H00000001');
}

main().catch(console.error);
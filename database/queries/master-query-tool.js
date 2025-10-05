/**
 * HMS Pro Database Query Manager
 * 
 * This script provides a unified interface for all database queries
 * related to the HMS Pro master_data schema.
 * 
 * Usage:
 *   node database/queries/master-query-tool.js [command] [options]
 * 
 * Commands:
 *   - tables: List all tables in master_data schema
 *   - counts: Show row counts for all tables
 *   - user <platform_id>: Find user by platform ID
 *   - sample-users: Show sample user platform IDs
 *   - structure <table_name>: Show table structure
 *   - roles <platform_id>: Get user with role information
 */

const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabase = createClient(
    'http://13.204.36.83:8000',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

class DatabaseQueryManager {
    constructor() {
        this.supabase = supabase;
    }

    async listTables() {
        console.log('📋 Listing all tables in master_data schema...\n');

        try {
            const { data: tables, error } = await this.supabase.rpc('get_master_data_tables');

            if (error) {
                console.log('❌ Error:', error.message);
                console.log('💡 Make sure RPC functions are created in Supabase');
                return;
            }

            if (tables && tables.length > 0) {
                console.log(`✅ Found ${tables.length} tables:\n`);
                tables.forEach((table, index) => {
                    console.log(`${index + 1}. ${table.table_name} (${table.table_type})`);
                    if (table.table_comment && table.table_comment !== 'No comment') {
                        console.log(`   ${table.table_comment}`);
                    }
                });
            } else {
                console.log('❌ No tables found');
            }
        } catch (error) {
            console.log('❌ Unexpected error:', error.message);
        }
    }

    async getTableCounts() {
        console.log('📊 Getting row counts for all tables...\n');

        try {
            const { data: counts, error } = await this.supabase.rpc('get_master_data_table_counts');

            if (error) {
                console.log('❌ Error:', error.message);
                return;
            }

            if (counts && counts.length > 0) {
                console.log('✅ Table row counts:\n');
                counts.forEach((count) => {
                    console.log(`${count.table_name}: ${count.row_count.toLocaleString()} rows`);
                });
            } else {
                console.log('❌ No data found');
            }
        } catch (error) {
            console.log('❌ Unexpected error:', error.message);
        }
    }

    async findUser(platformId) {
        console.log(`🔍 Searching for user with platform ID: ${platformId}...\n`);

        try {
            const { data: users, error } = await this.supabase.rpc('find_user_by_platform_id', {
                platform_id_param: platformId
            });

            if (error) {
                console.log('❌ Error:', error.message);
                return;
            }

            if (users && users.length > 0) {
                console.log('✅ User found:\n');
                users.forEach((user) => {
                    console.log(`User ID: ${user.user_id}`);
                    console.log(`Name: ${user.first_name} ${user.last_name}`);
                    console.log(`Email: ${user.email}`);
                    console.log(`Platform ID: ${user.user_platform_id}`);
                    console.log(`Organization ID: ${user.organization_id || 'Not assigned'}`);
                    console.log(`Active: ${user.is_active ? 'Yes' : 'No'}`);
                    console.log(`Created: ${new Date(user.created_at).toLocaleString()}`);
                });
            } else {
                console.log(`❌ User with platform ID ${platformId} not found`);
            }
        } catch (error) {
            console.log('❌ Unexpected error:', error.message);
        }
    }

    async getSampleUsers(limit = 10) {
        console.log(`📋 Getting sample user platform IDs (limit: ${limit})...\n`);

        try {
            const { data: users, error } = await this.supabase.rpc('list_user_platform_ids', {
                limit_count: limit
            });

            if (error) {
                console.log('❌ Error:', error.message);
                return;
            }

            if (users && users.length > 0) {
                console.log('✅ Sample users:\n');
                users.forEach((user, index) => {
                    console.log(`${index + 1}. ${user.user_platform_id} - ${user.first_name} ${user.last_name}`);
                    console.log(`   Email: ${user.email}`);
                    console.log(`   Status: ${user.is_active ? 'Active' : 'Inactive'}`);
                    console.log('');
                });
            } else {
                console.log('❌ No users found');
            }
        } catch (error) {
            console.log('❌ Unexpected error:', error.message);
        }
    }

    async getTableStructure(tableName) {
        console.log(`🏗️ Getting structure for table: ${tableName}...\n`);

        try {
            const { data: structure, error } = await this.supabase.rpc('get_master_data_table_structure', {
                table_name_param: tableName
            });

            if (error) {
                console.log('❌ Error:', error.message);
                return;
            }

            if (structure && structure.length > 0) {
                console.log(`✅ Structure for ${tableName}:\n`);
                structure.forEach((col, index) => {
                    const nullable = col.is_nullable === 'NO' ? 'NOT NULL' : 'NULLABLE';
                    const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
                    const maxLength = col.character_maximum_length ? `(${col.character_maximum_length})` : '';

                    console.log(`${index + 1}. ${col.column_name}`);
                    console.log(`   Type: ${col.data_type}${maxLength}`);
                    console.log(`   Constraints: ${nullable}${defaultVal}`);
                    console.log('');
                });
            } else {
                console.log(`❌ Table ${tableName} not found or has no columns`);
            }
        } catch (error) {
            console.log('❌ Unexpected error:', error.message);
        }
    }

    async getUserWithRoles(platformId) {
        console.log(`🎭 Getting user ${platformId} with role information...\n`);

        try {
            const { data: roleData, error } = await this.supabase.rpc('get_user_with_roles', {
                platform_id_param: platformId
            });

            if (error) {
                console.log('❌ Error:', error.message);
                return;
            }

            if (roleData && roleData.length > 0) {
                const user = roleData[0];
                console.log('✅ User with roles:\n');
                console.log(`User: ${user.first_name} ${user.last_name} (${user.email})`);
                console.log(`Platform ID: ${user.user_platform_id}`);
                console.log(`Organization ID: ${user.organization_id || 'Not assigned'}`);
                console.log(`Status: ${user.is_active ? 'Active' : 'Inactive'}`);
                console.log('\nRoles:');

                const roles = roleData.filter(entry => entry.role_name);
                if (roles.length > 0) {
                    roles.forEach((role, index) => {
                        console.log(`${index + 1}. ${role.role_name}`);
                        console.log(`   Assigned: ${new Date(role.assigned_at).toLocaleString()}`);
                    });
                } else {
                    console.log('   No roles assigned');
                }
            } else {
                console.log(`❌ User ${platformId} not found`);
            }
        } catch (error) {
            console.log('❌ Unexpected error:', error.message);
        }
    }

    async runHealthCheck() {
        console.log('🏥 Running database health check...\n');

        try {
            const { data: tables, error } = await this.supabase.rpc('get_master_data_tables');

            if (error) {
                console.log('❌ Database connection failed:', error.message);
                console.log('💡 Make sure RPC functions are created in Supabase');
                return false;
            }

            console.log('✅ Database connection: OK');
            console.log(`✅ Tables accessible: ${tables?.length || 0}`);

            // Check table counts
            const { data: counts } = await this.supabase.rpc('get_master_data_table_counts');
            const totalRecords = counts?.reduce((sum, table) => sum + parseInt(table.row_count), 0) || 0;
            console.log(`✅ Total records: ${totalRecords.toLocaleString()}`);

            return true;
        } catch (error) {
            console.log('❌ Health check failed:', error.message);
            return false;
        }
    }
}

// CLI Interface
async function main() {
    const args = process.argv.slice(2);
    const command = args[0];
    const param = args[1];

    const queryManager = new DatabaseQueryManager();

    console.log('🏥 HMS Pro Database Query Tool\n');

    switch (command) {
        case 'tables':
            await queryManager.listTables();
            break;

        case 'counts':
            await queryManager.getTableCounts();
            break;

        case 'user':
            if (!param) {
                console.log('❌ Please provide a platform ID: node master-query-tool.js user H00000001');
                return;
            }
            await queryManager.findUser(param);
            break;

        case 'sample-users':
            const limit = param ? parseInt(param) : 10;
            await queryManager.getSampleUsers(limit);
            break;

        case 'structure':
            if (!param) {
                console.log('❌ Please provide a table name: node master-query-tool.js structure profiles');
                return;
            }
            await queryManager.getTableStructure(param);
            break;

        case 'roles':
            if (!param) {
                console.log('❌ Please provide a platform ID: node master-query-tool.js roles H00000001');
                return;
            }
            await queryManager.getUserWithRoles(param);
            break;

        case 'health':
            await queryManager.runHealthCheck();
            break;

        default:
            console.log('📖 Available commands:');
            console.log('   tables                    - List all tables');
            console.log('   counts                    - Show row counts');
            console.log('   user <platform_id>        - Find specific user');
            console.log('   sample-users [limit]      - Show sample users');
            console.log('   structure <table_name>    - Show table structure');
            console.log('   roles <platform_id>       - Get user with roles');
            console.log('   health                    - Run health check');
            console.log('');
            console.log('Examples:');
            console.log('   node master-query-tool.js user H00000001');
            console.log('   node master-query-tool.js sample-users 5');
            console.log('   node master-query-tool.js structure profiles');
            break;
    }
}

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { DatabaseQueryManager };
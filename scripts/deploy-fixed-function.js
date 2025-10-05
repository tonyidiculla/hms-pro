const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function deployFixedFunction() {
  console.log('📝 Reading SQL file...\n');

  const sql = fs.readFileSync('scripts/fix-org-master-update-function.sql', 'utf8');

  console.log('🚀 Deploying fixed function to Supabase...\n');

  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (error) {
      console.error('❌ Error deploying function:', error);
      console.log('\n⚠️  Note: Direct SQL execution may not be available.');
      console.log('Please run this SQL manually in Supabase Dashboard > SQL Editor:\n');
      console.log(sql);
      return;
    }

    console.log('✅ Function deployed successfully!');
  } catch (err) {
    console.error('❌ Exception:', err.message);
    console.log('\n⚠️  Please run this SQL manually in Supabase Dashboard > SQL Editor:');
    console.log('\nFile location: scripts/fix-org-master-update-function.sql');
  }
}

deployFixedFunction().catch(console.error);

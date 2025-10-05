#!/usr/bin/env node

/**
 * Test location_currency CRUD functions and integration
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://13.204.36.83:8000';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwvQk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLocationCurrencyIntegration() {
  console.log('🧪 Testing Location Currency Integration\n');
  console.log('═'.repeat(70));

  const tests = [];

  // Test 1: List all location currencies
  console.log('\n📋 Test 1: List All Location Currencies');
  console.log('─'.repeat(70));
  const { data: listData, error: listError } = await supabase.rpc('location_currency_list', {
    p_limit: 100,
    p_offset: 0,
    p_active_only: true
  });

  if (listError) {
    console.log('❌ Error:', listError.message);
    tests.push({ name: 'List currencies', pass: false });
  } else {
    console.log(`✅ Success! Found ${listData.data.length} active currencies`);
    console.log(`   Total records: ${listData.pagination.total}`);
    tests.push({ name: 'List currencies', pass: true });

    // Show first 3
    console.log('\n   Sample records:');
    listData.data.slice(0, 3).forEach((record, idx) => {
      console.log(`   ${idx + 1}. ${record.country_name} (${record.country_code})`);
      console.log(`      Currency: ${record.currency_name} (${record.currency_code}) ${record.currency_symbol}`);
      console.log(`      Language: ${record.language_name}`);
    });
  }

  // Test 2: Get by country code
  console.log('\n\n📋 Test 2: Get by Country Code (IN - India)');
  console.log('─'.repeat(70));
  const { data: countryData, error: countryError } = await supabase.rpc('location_currency_by_country', {
    p_country_code: 'IN'
  });

  if (countryError) {
    console.log('❌ Error:', countryError.message);
    tests.push({ name: 'Get by country code', pass: false });
  } else if (countryData.error) {
    console.log('❌ RPC Error:', countryData.error);
    tests.push({ name: 'Get by country code', pass: false });
  } else {
    console.log('✅ Success!');
    console.log(`   Country: ${countryData.data.country_name}`);
    console.log(`   Currency: ${countryData.data.currency_name} (${countryData.data.currency_code})`);
    console.log(`   Symbol: ${countryData.data.currency_symbol}`);
    tests.push({ name: 'Get by country code', pass: true });
  }

  // Test 3: Get by currency code
  console.log('\n\n📋 Test 3: Get Countries Using USD');
  console.log('─'.repeat(70));
  const { data: currencyData, error: currencyError } = await supabase.rpc('location_currency_by_currency', {
    p_currency_code: 'USD'
  });

  if (currencyError) {
    console.log('❌ Error:', currencyError.message);
    tests.push({ name: 'Get by currency code', pass: false });
  } else {
    console.log(`✅ Success! Found ${currencyData.data.length} countries using USD`);
    currencyData.data.forEach((record, idx) => {
      console.log(`   ${idx + 1}. ${record.country_name} (${record.country_code})`);
    });
    tests.push({ name: 'Get by currency code', pass: true });
  }

  // Test 4: Search function
  console.log('\n\n📋 Test 4: Search for "United"');
  console.log('─'.repeat(70));
  const { data: searchData, error: searchError } = await supabase.rpc('location_currency_search', {
    p_search_term: 'United',
    p_limit: 10
  });

  if (searchError) {
    console.log('❌ Error:', searchError.message);
    tests.push({ name: 'Search function', pass: false });
  } else {
    console.log(`✅ Success! Found ${searchData.data.length} matches`);
    searchData.data.forEach((record, idx) => {
      console.log(`   ${idx + 1}. ${record.country_name} - ${record.currency_name}`);
    });
    tests.push({ name: 'Search function', pass: true });
  }

  // Test 5: Extract unique currencies (simulating frontend service)
  console.log('\n\n📋 Test 5: Extract Unique Currencies (for dropdown)');
  console.log('─'.repeat(70));

  if (listData && listData.data) {
    const currencyMap = new Map();
    listData.data.forEach(record => {
      if (!currencyMap.has(record.currency_code)) {
        currencyMap.set(record.currency_code, {
          code: record.currency_code,
          name: record.currency_name,
          symbol: record.currency_symbol
        });
      }
    });

    const uniqueCurrencies = Array.from(currencyMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    console.log(`✅ Found ${uniqueCurrencies.length} unique currencies`);
    console.log('\n   Currencies for dropdown:');
    uniqueCurrencies.forEach((currency, idx) => {
      console.log(`   ${idx + 1}. ${currency.code} - ${currency.name} (${currency.symbol})`);
    });
    tests.push({ name: 'Extract unique currencies', pass: true });
  } else {
    console.log('❌ No data to extract currencies from');
    tests.push({ name: 'Extract unique currencies', pass: false });
  }

  // Test 6: Extract unique countries (simulating frontend service)
  console.log('\n\n📋 Test 6: Extract Unique Countries (for dropdown)');
  console.log('─'.repeat(70));

  if (listData && listData.data) {
    const countries = listData.data.map(record => ({
      code: record.country_code,
      name: record.country_name
    })).sort((a, b) => a.name.localeCompare(b.name));

    console.log(`✅ Found ${countries.length} countries`);
    console.log('\n   Sample countries for dropdown:');
    countries.slice(0, 5).forEach((country, idx) => {
      console.log(`   ${idx + 1}. ${country.name} (${country.code})`);
    });
    tests.push({ name: 'Extract unique countries', pass: true });
  } else {
    console.log('❌ No data to extract countries from');
    tests.push({ name: 'Extract unique countries', pass: false });
  }

  // Summary
  console.log('\n' + '═'.repeat(70));
  console.log('\n📊 Test Summary:');
  const passed = tests.filter(t => t.pass).length;
  const failed = tests.filter(t => !t.pass).length;

  tests.forEach(test => {
    const status = test.pass ? '✅' : '❌';
    console.log(`   ${status} ${test.name}`);
  });

  console.log(`\n   Total: ${passed}/${tests.length} tests passed`);

  if (failed === 0) {
    console.log('\n🎉 All tests passed! Location Currency integration working!\n');
    console.log('✨ Frontend Benefits:');
    console.log('   • Country dropdown populated from real data');
    console.log('   • Currency dropdown with symbols');
    console.log('   • Language options available');
    console.log('   • Search functionality working');
    console.log('   • No hardcoded values - all from database!\n');
  } else {
    console.log(`\n⚠️  ${failed} test(s) failed\n`);
  }
}

testLocationCurrencyIntegration().catch(console.error);

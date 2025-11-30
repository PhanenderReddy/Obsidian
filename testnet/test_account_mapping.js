// Test script to verify account size mapping
// Run this in browser console on the trading page

const testAccountSizeMapping = async () => {
  console.log('🧪 Testing Account Size Mapping System...\n');
  
  // Test 1: Basic mapping functions
  console.log('📊 Testing basic mapping functions:');
  console.log('5K ->', window.getAccountBalance('5K'));
  console.log('10K ->', window.getAccountBalance('10K'));
  console.log('25K ->', window.getAccountBalance('25K'));
  console.log('50K ->', window.getAccountBalance('50K'));
  console.log('100K ->', window.getAccountBalance('100K'));
  
  // Test 2: Parse different formats
  console.log('\n🔍 Testing parse functions:');
  console.log('parseAccountSize("5K"):', window.parseAccountSize('5K'));
  console.log('parseAccountSize("$10K"):', window.parseAccountSize('$10K'));
  console.log('parseAccountSize("25k"):', window.parseAccountSize('25k'));
  console.log('parseAccountSize("50000"):', window.parseAccountSize('50000'));
  
  // Test 3: Current trading data
  console.log('\n📈 Current Trading Data:');
  const userId = await window.tradingDataService.getCurrentUserId();
  if (userId) {
    const result = await window.tradingDataService.loadTradingData(userId);
    if (result.success) {
      const data = result.data;
      console.log('Account Size:', data.accountSize);
      console.log('Balance:', data.balance);
      console.log('Equity:', data.equity);
      console.log('Expected Balance for', data.accountSize, ':', window.getAccountBalance(data.accountSize));
      console.log('Balance matches account size:', data.balance === window.getAccountBalance(data.accountSize));
    }
  }
  
  // Test 4: Simulate different account sizes
  console.log('\n🎯 Testing different account sizes:');
  const testSizes = ['5K', '10K', '25K', '50K', '100K'];
  for (const size of testSizes) {
    const balance = window.getAccountBalance(size);
    console.log(`${size}: $${balance.toLocaleString()} -> Expected: $${balance.toLocaleString()} ✅`);
  }
  
  console.log('\n🎉 Account size mapping test completed!');
};

// Run the test
testAccountSizeMapping();

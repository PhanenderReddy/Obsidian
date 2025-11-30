// Test script to debug short trades and daily loss calculations
// Run this in browser console on the trading page

const debugShortTrades = () => {
  console.log('🐛 Debugging Short Trades and Daily Loss...\n');
  
  // Test 1: Verify PnL calculation for short trades
  console.log('📉 Testing Short Trade PnL Calculation:');
  const shortPosition = {
    side: 'sell',
    entryPrice: 45000,
    quantity: 1
  };
  
  // Test scenarios
  const testScenarios = [
    { price: 44500, expected: 'PROFIT', description: 'Price goes DOWN (good for short)' },
    { price: 45500, expected: 'LOSS', description: 'Price goes UP (bad for short)' },
    { price: 45000, expected: 'BREAK EVEN', description: 'Price stays same' }
  ];
  
  testScenarios.forEach(scenario => {
    const pnl = window.TradingCalculator.calculatePnL(shortPosition, scenario.price);
    const commission = window.TradingCalculator.calculateCommission(shortPosition.quantity, scenario.price);
    const netPnL = pnl - commission;
    const result = netPnL > 0 ? 'PROFIT' : netPnL < 0 ? 'LOSS' : 'BREAK EVEN';
    const correct = result === scenario.expected || (scenario.expected === 'BREAK EVEN' && Math.abs(netPnL) < 1);
    
    console.log(`${scenario.description}:`);
    console.log(`  Entry: $45,000 → Exit: $${scenario.price.toLocaleString()}`);
    console.log(`  Gross PnL: ${window.TradingCalculator.formatPnL(pnl)}`);
    console.log(`  Commission: $${commission.toFixed(2)}`);
    console.log(`  Net PnL: ${window.TradingCalculator.formatPnL(netPnL)}`);
    console.log(`  Expected: ${scenario.expected} | Actual: ${result} ${correct ? '✅' : '❌'}`);
    console.log('');
  });
  
  // Test 2: Check daily loss calculation
  console.log('📅 Testing Daily Loss Calculation:');
  if (window.tradingRules) {
    const status = window.tradingRules.getStatus();
    console.log('Current Status:');
    console.log(`  Initial Balance: $${status.initialBalance.toLocaleString()}`);
    console.log(`  Total PnL: ${window.TradingCalculator.formatPnL(status.totalPnL)}`);
    console.log(`  Daily PnL: ${window.TradingCalculator.formatPnL(status.dailyPnL)}`);
    console.log(`  Max Daily Loss: $${status.maxDailyLoss?.toLocaleString() || 'N/A'}`);
    console.log(`  Daily Loss Progress: ${status.progress.dailyLossProgress.toFixed(2)}%`);
    console.log(`  Max Daily Loss Reached: ${status.maxDailyLossReached ? 'YES ❌' : 'NO ✅'}`);
    
    // Calculate expected daily loss percentage
    if (status.maxDailyLoss && status.dailyPnL < 0) {
      const expectedPercentage = (Math.abs(status.dailyPnL) / status.maxDailyLoss) * 100;
      console.log(`  Expected Daily Loss %: ${expectedPercentage.toFixed(2)}%`);
      console.log(`  System Calculation: ${status.progress.dailyLossProgress.toFixed(2)}%`);
      console.log(`  Match: ${Math.abs(expectedPercentage - status.progress.dailyLossProgress) < 0.01 ? 'YES ✅' : 'NO ❌'}`);
    }
  } else {
    console.log('❌ Trading rules not available');
  }
  
  // Test 3: Check balance tracker for short trades
  console.log('\n💰 Checking Balance Tracker for Short Trades:');
  if (window.balanceTracker) {
    const transactions = window.balanceTracker.getTransactions();
    const shortTransactions = transactions.filter(tx => tx.side === 'sell');
    
    console.log(`Total Transactions: ${transactions.length}`);
    console.log(`Short Position Transactions: ${shortTransactions.length}`);
    
    if (shortTransactions.length > 0) {
      console.log('\nShort Trade Details:');
      shortTransactions.forEach((tx, index) => {
        console.log(`${index + 1}. ${tx.type} - ${tx.symbol}:`);
        console.log(`   Side: ${tx.side.toUpperCase()}`);
        console.log(`   Amount: ${tx.amount >= 0 ? '+' : ''}$${Math.abs(tx.amount).toFixed(2)}`);
        console.log(`   Balance: $${tx.balanceBefore.toFixed(2)} → $${tx.balanceAfter.toFixed(2)}`);
        if (tx.type === 'POSITION_CLOSE') {
          console.log(`   Entry: $${tx.entryPrice} → Exit: $${tx.exitPrice}`);
          console.log(`   Net PnL: ${window.TradingCalculator.formatPnL(tx.netPnL)}`);
          console.log(`   Result: ${tx.netPnL >= 0 ? 'PROFIT' : 'LOSS'}`);
        }
      });
    }
    
    // Validate balance integrity
    const isValid = window.balanceTracker.validateBalance();
    console.log(`\nBalance Integrity: ${isValid ? 'VALID ✅' : 'INVALID ❌'}`);
    
  } else {
    console.log('❌ Balance tracker not available');
  }
  
  // Test 4: Simulate a short trade
  console.log('\n🧪 Simulating Short Trade:');
  if (window.balanceTracker && window.TradingCalculator) {
    const testShortTrade = {
      symbol: 'BTCUSD',
      side: 'sell',
      quantity: 0.1,
      entryPrice: 45000,
      exitPrice: 44500, // Price goes down (should be profit)
      marginReturned: 45, // 0.1 * 45000 / 100
      commission: 8.9, // 0.1 * 44500 * 0.0002
      pnl: 50 // (45000 - 44500) * 0.1
    };
    
    console.log('Simulated Short Trade (Price DOWN):');
    console.log(`  Entry: $${testShortTrade.entryPrice} → Exit: $${testShortTrade.exitPrice}`);
    console.log(`  Expected PnL: ${window.TradingCalculator.formatPnL(testShortTrade.pnl)}`);
    console.log(`  Commission: $${testShortTrade.commission}`);
    console.log(`  Net PnL: ${window.TradingCalculator.formatPnL(testShortTrade.pnl - testShortTrade.commission)}`);
    console.log(`  Expected Result: PROFIT ✅`);
  }
  
  console.log('\n🎯 Recommendations:');
  console.log('1. Check console logs when closing short positions');
  console.log('2. Verify balance changes match expected PnL');
  console.log('3. Monitor daily loss reset behavior');
  console.log('4. Ensure daily loss percentage uses correct denominator');
  
  console.log('\n🎉 Debug Complete!');
};

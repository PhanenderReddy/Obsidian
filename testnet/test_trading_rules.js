// Test script to verify trading rules business logic
// Run this in browser console on the trading page

const testTradingRules = () => {
  console.log('🧪 Testing Trading Rules Business Logic...\n');
  
  // Check if trading rules are initialized
  if (!window.tradingRules) {
    console.error('❌ Trading rules not initialized. Make sure you have a challenge selected.');
    return;
  }
  
  const rules = window.tradingRules;
  const status = rules.getStatus();
  
  console.log('📊 Current Trading Status:');
  console.log('Initial Balance:', status.initialBalance);
  console.log('Current Equity:', status.currentEquity);
  console.log('Total PnL:', status.totalPnL);
  console.log('Daily PnL:', status.dailyPnL);
  console.log('Trading Days:', status.tradingDays);
  
  console.log('\n🎯 Rules Configuration:');
  console.log('Profit Target:', status.profitTarget);
  console.log('Max Loss:', status.maxLoss);
  console.log('Max Daily Loss:', status.maxDailyLoss);
  console.log('Min Trading Days:', status.minTradingDays);
  console.log('Leverage:', rules.parseLeverage() + ':1');
  
  console.log('\n⚠️ Current Violations:');
  if (status.violations.length > 0) {
    status.violations.forEach(violation => console.log('-', violation));
  } else {
    console.log('✅ No violations');
  }
  
  console.log('\n📈 Progress:');
  console.log('Profit Target Progress:', status.progress.profitTargetProgress.toFixed(2) + '%');
  console.log('Max Loss Progress:', status.progress.maxLossProgress.toFixed(2) + '%');
  console.log('Daily Loss Progress:', status.progress.dailyLossProgress.toFixed(2) + '%');
  console.log('Trading Days Progress:', status.progress.tradingDaysProgress.toFixed(2) + '%');
  
  console.log('\n🔒 Trading Status:');
  console.log('Trading Disabled:', status.tradingDisabled);
  console.log('Profit Target Reached:', status.profitTargetReached);
  console.log('Max Loss Reached:', status.maxLossReached);
  console.log('Max Daily Loss Reached:', status.maxDailyLossReached);
  console.log('Margin Call:', status.marginCall);
  
  // Test trade validation
  console.log('\n🧪 Testing Trade Validation:');
  const testTrade = rules.validateTrade('open', 0.01, 45000);
  console.log('Trade Allowed:', testTrade.allowed);
  console.log('Margin Required:', testTrade.marginRequired);
  console.log('Current Equity:', testTrade.currentEquity);
  if (testTrade.violations.length > 0) {
    console.log('Violations:', testTrade.violations);
  }
  
  // Simulate a trade
  console.log('\n🔄 Simulating Trade:');
  const simulatedTrade = {
    type: 'close',
    side: 'buy',
    quantity: 0.01,
    entryPrice: 45000,
    exitPrice: 45500,
    commission: 9
  };
  
  const tradeResult = rules.processTrade(simulatedTrade);
  console.log('Trade PnL:', tradeResult.pnl);
  console.log('Total PnL after trade:', tradeResult.totalPnL);
  console.log('New Violations:', tradeResult.violations);
  console.log('Trading Disabled:', tradeResult.tradingDisabled);
  
  console.log('\n🎉 Trading rules test completed!');
};

// Run the test
testTradingRules();

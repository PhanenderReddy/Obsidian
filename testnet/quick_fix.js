// Quick fix script for short trades and daily loss issues
// Run this in browser console

const quickFix = () => {
  console.log('🔧 Quick Fix for Short Trades & Daily Loss\n');
  
  // 1. Reset daily PnL if it's wrong
  if (window.tradingRules) {
    console.log('📅 Resetting daily PnL...');
    window.tradingRules.forceResetDailyPnL();
    
    const status = window.tradingRules.getStatus();
    console.log('✅ Daily PnL reset to:', status.dailyPnL);
    console.log('📊 Current Status:', {
      totalPnL: window.TradingCalculator.formatPnL(status.totalPnL),
      dailyPnL: window.TradingCalculator.formatPnL(status.dailyPnL),
      dailyLossProgress: status.progress.dailyLossProgress.toFixed(2) + '%'
    });
  }
  
  // 2. Validate balance tracker
  if (window.balanceTracker) {
    console.log('\n💰 Validating balance tracker...');
    const isValid = window.balanceTracker.validateBalance();
    console.log('Balance valid:', isValid ? '✅ YES' : '❌ NO');
    
    const summary = window.balanceTracker.getBalanceSummary();
    console.log('Balance summary:', {
      current: '$' + summary.currentBalance.toLocaleString(),
      netChange: '$' + summary.netChange.toLocaleString(),
      totalPnL: '$' + summary.totalPnL.toLocaleString()
    });
  }
  
  // 3. Test short trade calculation
  console.log('\n📉 Testing short trade calculation...');
  const shortTest = {
    side: 'sell',
    entryPrice: 45000,
    quantity: 0.1
  };
  
  const testPrices = [44500, 45500]; // Down (profit) and Up (loss)
  testPrices.forEach(price => {
    const pnl = window.TradingCalculator.calculatePnL(shortTest, price);
    const expected = price < 45000 ? 'PROFIT' : 'LOSS';
    const actual = pnl > 0 ? 'PROFIT' : 'LOSS';
    const correct = expected === actual;
    
    console.log(`Short $45,000 → $${price}: ${window.TradingCalculator.formatPnL(pnl)} (${actual}) ${correct ? '✅' : '❌'}`);
  });
  
  console.log('\n🎯 If issues persist:');
  console.log('1. Check console logs when making trades');
  console.log('2. Run: debugShortTrades() for detailed analysis');
  console.log('3. Verify PnL matches expected results');
  console.log('4. Monitor daily loss percentage changes');
  
  console.log('\n✅ Quick fix completed!');
};

// Auto-run the fix
quickFix();

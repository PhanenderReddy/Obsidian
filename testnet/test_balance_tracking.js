// Test script to verify balance tracking and PnL calculations
// Run this in browser console on the trading page

const testBalanceTracking = () => {
  console.log('🧪 Testing Balance Tracking System...\n');
  
  // Check if balance tracker is available
  if (!window.balanceTracker) {
    console.error('❌ Balance tracker not available. Make sure you have a challenge selected.');
    return;
  }
  
  const tracker = window.balanceTracker;
  const summary = tracker.getBalanceSummary();
  
  console.log('💰 Balance Summary:');
  console.log('Initial Balance:', `$${summary.initialBalance.toLocaleString()}`);
  console.log('Current Balance:', `$${summary.currentBalance.toLocaleString()}`);
  console.log('Net Change:', `$${summary.netChange.toLocaleString()}`);
  console.log('Open Positions:', summary.openPositions);
  console.log('Total Transactions:', summary.totalTransactions);
  
  console.log('\n📊 Transaction Details:');
  console.log('Total Margin Used:', `$${summary.totalMarginUsed.toLocaleString()}`);
  console.log('Total Margin Returned:', `$${summary.totalMarginReturned.toLocaleString()}`);
  console.log('Total PnL:', `$${summary.totalPnL.toLocaleString()}`);
  console.log('Total Commissions:', `$${summary.totalCommissions.toLocaleString()}`);
  
  console.log('\n📜 Transaction History:');
  const transactions = tracker.getTransactions();
  if (transactions.length === 0) {
    console.log('No transactions yet');
  } else {
    transactions.forEach((tx, index) => {
      console.log(`${index + 1}. ${tx.type}: ${tx.symbol} ${tx.side}`);
      console.log(`   Amount: ${tx.amount >= 0 ? '+' : ''}$${Math.abs(tx.amount).toFixed(2)}`);
      console.log(`   Balance: $${tx.balanceBefore.toFixed(2)} → $${tx.balanceAfter.toFixed(2)}`);
      if (tx.type === 'POSITION_OPEN') {
        console.log(`   Margin Used: $${tx.marginUsed.toFixed(2)}, Commission: $${tx.commission.toFixed(2)}`);
      } else if (tx.type === 'POSITION_CLOSE') {
        console.log(`   Margin Returned: $${tx.marginReturned.toFixed(2)}`);
        console.log(`   Gross PnL: $${tx.grossPnL.toFixed(2)}, Net PnL: $${tx.netPnL.toFixed(2)}`);
      }
      console.log('');
    });
  }
  
  // Validate balance integrity
  console.log('🔍 Balance Integrity Check:');
  const isValid = tracker.validateBalance();
  console.log('Balance Valid:', isValid ? '✅ YES' : '❌ NO');
  
  // Test PnL calculations
  console.log('\n🧮 PnL Calculation Tests:');
  const testPosition = {
    side: 'buy',
    entryPrice: 45000,
    quantity: 0.1
  };
  
  const priceUp = 45500;
  const priceDown = 44500;
  
  const pnlUp = window.TradingCalculator.calculatePnL(testPosition, priceUp);
  const pnlDown = window.TradingCalculator.calculatePnL(testPosition, priceDown);
  
  console.log(`Long Position Test:`);
  console.log(`  Entry: $45,000, Exit: $45,500 = PnL: ${window.TradingCalculator.formatPnL(pnlUp)}`);
  console.log(`  Entry: $45,000, Exit: $44,500 = PnL: ${window.TradingCalculator.formatPnL(pnlDown)}`);
  
  const shortTest = { ...testPosition, side: 'sell' };
  const shortPnLUp = window.TradingCalculator.calculatePnL(shortTest, priceUp);
  const shortPnLDown = window.TradingCalculator.calculatePnL(shortTest, priceDown);
  
  console.log(`Short Position Test:`);
  console.log(`  Entry: $45,000, Exit: $45,500 = PnL: ${window.TradingCalculator.formatPnL(shortPnLUp)}`);
  console.log(`  Entry: $45,000, Exit: $44,500 = PnL: ${window.TradingCalculator.formatPnL(shortPnLDown)}`);
  
  // Check current positions if any exist
  const currentPositions = window.reactComponent?.state?.positions || [];
  if (currentPositions.length > 0) {
    console.log('\n📈 Current Positions:');
    currentPositions.forEach(position => {
      const currentPnL = window.TradingCalculator.calculatePnL(position, position.currentPrice);
      console.log(`${position.symbol} ${position.side}: ${window.TradingCalculator.formatPnL(currentPnL)}`);
    });
  }
  
  console.log('\n🎉 Balance Tracking Test Completed!');
  
  return {
    balanceSummary: summary,
    transactions,
    balanceValid: isValid
  };
};

// Run the test
testBalanceTracking();

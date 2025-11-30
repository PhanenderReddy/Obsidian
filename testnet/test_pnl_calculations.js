// Test script to verify PnL calculations for buy/sell positions
// Run this in browser console on the trading page

const testPnLCalculations = () => {
  console.log('🧪 Testing PnL Calculations for Buy/Sell Positions...\n');
  
  // Test 1: Buy (Long) Position PnL
  console.log('📈 Testing BUY (LONG) Position:');
  const longPosition = {
    side: 'buy',
    entryPrice: 45000,
    quantity: 1
  };
  
  // Price goes UP (should be profit for long)
  const priceUp = 45500;
  const longPnLUp = window.TradingCalculator.calculatePnL(longPosition, priceUp);
  console.log(`Long: Entry $45,000 → Exit $45,500 = PnL: ${window.TradingCalculator.formatPnL(longPnLUp)} (should be POSITIVE)`);
  
  // Price goes DOWN (should be loss for long)
  const priceDown = 44500;
  const longPnLDown = window.TradingCalculator.calculatePnL(longPosition, priceDown);
  console.log(`Long: Entry $45,000 → Exit $44,500 = PnL: ${window.TradingCalculator.formatPnL(longPnLDown)} (should be NEGATIVE)`);
  
  console.log('\n📉 Testing SELL (SHORT) Position:');
  const shortPosition = {
    side: 'sell',
    entryPrice: 45000,
    quantity: 1
  };
  
  // Price goes UP (should be loss for short)
  const shortPnLUp = window.TradingCalculator.calculatePnL(shortPosition, priceUp);
  console.log(`Short: Entry $45,000 → Exit $45,500 = PnL: ${window.TradingCalculator.formatPnL(shortPnLUp)} (should be NEGATIVE)`);
  
  // Price goes DOWN (should be profit for short)
  const shortPnLDown = window.TradingCalculator.calculatePnL(shortPosition, priceDown);
  console.log(`Short: Entry $45,000 → Exit $44,500 = PnL: ${window.TradingCalculator.formatPnL(shortPnLDown)} (should be POSITIVE)`);
  
  console.log('\n🧮 Testing Margin Calculations:');
  const marginRequired = window.TradingCalculator.calculateMarginRequired(1, 45000, 100);
  console.log(`Margin for 1 BTC at $45,000 with 1:100 leverage: $${marginRequired}`);
  
  console.log('\n💰 Testing Commission Calculations:');
  const commission = window.TradingCalculator.calculateCommission(1, 45000);
  console.log(`Commission for 1 BTC at $45,000: $${commission}`);
  
  console.log('\n🔄 Testing Position Closure:');
  const closure = window.TradingCalculator.processPositionClosure(longPosition, 45500);
  console.log('Long Position Closure (Price Up):');
  console.log(`  Gross PnL: ${window.TradingCalculator.formatPnL(closure.pnl)}`);
  console.log(`  Commission: $${closure.commission}`);
  console.log(`  Net PnL: ${window.TradingCalculator.formatPnL(closure.netPnL)}`);
  console.log(`  Margin Returned: $${closure.marginReturned}`);
  console.log(`  Total Return: $${closure.totalReturn}`);
  
  const shortClosure = window.TradingCalculator.processPositionClosure(shortPosition, 44500);
  console.log('\nShort Position Closure (Price Down):');
  console.log(`  Gross PnL: ${window.TradingCalculator.formatPnL(shortClosure.pnl)}`);
  console.log(`  Commission: $${shortClosure.commission}`);
  console.log(`  Net PnL: ${window.TradingCalculator.formatPnL(shortClosure.netPnL)}`);
  console.log(`  Margin Returned: $${shortClosure.marginReturned}`);
  console.log(`  Total Return: $${shortClosure.totalReturn}`);
  
  console.log('\n✅ Validation Results:');
  console.log(`Long PnL Up (should be +): ${longPnLUp > 0 ? '✅ CORRECT' : '❌ WRONG'}`);
  console.log(`Long PnL Down (should be -): ${longPnLDown < 0 ? '✅ CORRECT' : '❌ WRONG'}`);
  console.log(`Short PnL Up (should be -): ${shortPnLUp < 0 ? '✅ CORRECT' : '❌ WRONG'}`);
  console.log(`Short PnL Down (should be +): ${shortPnLDown > 0 ? '✅ CORRECT' : '❌ WRONG'}`);
  
  // Test with current positions if any exist
  const currentPositions = window.reactComponent?.state?.positions || [];
  if (currentPositions.length > 0) {
    console.log('\n📊 Current Positions Analysis:');
    currentPositions.forEach(position => {
      const currentPnL = window.TradingCalculator.calculatePnL(position, position.currentPrice);
      console.log(`${position.symbol} ${position.side}: PnL = ${window.TradingCalculator.formatPnL(currentPnL)}`);
    });
  }
  
  console.log('\n🎉 PnL Calculation Test Completed!');
};

// Run the test
testPnLCalculations();

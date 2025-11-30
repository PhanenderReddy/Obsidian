// Simple script to reset trading data to defaults
// Run this in the browser console when logged into the trading page

const resetTradingData = async () => {
  try {
    console.log('🔄 Resetting trading data...');
    
    // Import the tradingDataService (if available in window)
    if (typeof window.tradingDataService === 'undefined') {
      console.error('❌ tradingDataService not available. Make sure you\'re on the trading page.');
      return;
    }
    
    const userId = await window.tradingDataService.getCurrentUserId();
    if (!userId) {
      console.error('❌ No user logged in');
      return;
    }
    
    // Get current account size from the trading page state
    const accountSize = window.location.search.includes('accountSize=') 
      ? new URLSearchParams(window.location.search).get('accountSize')
      : '5K'; // Default
    
    const { getAccountBalance } = window.tradingDataService;
    const correctBalance = getAccountBalance(accountSize);
    
    const result = await window.tradingDataService.saveTradingData(userId, {
      accountSize,
      balance: correctBalance,
      equity: correctBalance,
      positions: [],
      orders: [],
      tradeHistory: []
    });
    
    if (result.success) {
      console.log('✅ Trading data reset successfully!');
      console.log(`📊 Account Size: ${accountSize}, Balance: $${correctBalance.toLocaleString()}`);
      console.log('🔄 Refresh the page to see the updated values.');
      // Optionally refresh the page
      setTimeout(() => window.location.reload(), 2000);
    } else {
      console.error('❌ Failed to reset trading data:', result.error);
    }
  } catch (error) {
    console.error('❌ Error resetting trading data:', error);
  }
};

// Auto-run the reset
resetTradingData();

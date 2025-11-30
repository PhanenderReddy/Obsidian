// Debug script to check leaderboard data - run in browser console
window.debugLeaderboard = async function() {
  console.log('🔍 Debugging Leaderboard Data...\n');
  
  try {
    // Check if leaderboardService is available
    if (!window.leaderboardService) {
      console.error('❌ leaderboardService not available');
      return;
    }
    
    // Fetch leaderboard data
    console.log('📊 Fetching leaderboard data...');
    const result = await window.leaderboardService.fetchLeaderboardData('all-time', false);
    
    if (result.success) {
      console.log('✅ Leaderboard data fetched successfully');
      console.log(`📈 Total traders: ${result.data.length}`);
      
      if (result.data.length > 0) {
        console.log('\n🏆 Top 3 Traders:');
        result.data.slice(0, 3).forEach((trader, index) => {
          console.log(`${index + 1}. ${trader.name}`);
          console.log(`   P&L: ${trader.pnlDisplay}`);
          console.log(`   Profit: ${trader.profit}`);
          console.log(`   Win Rate: ${trader.winRate}`);
          console.log(`   Trades: ${trader.trades}`);
          console.log(`   Account Size: ${trader.account_size}`);
          console.log('');
        });
        
        console.log('📊 Full Data Structure:');
        console.log(result.data[0]);
      } else {
        console.log('⚠️ No trading data found');
        console.log('💡 Possible solutions:');
        console.log('   1. Users need to start trading');
        console.log('   2. Check if trading_accounts table has data');
        console.log('   3. Verify user authentication');
      }
    } else {
      console.error('❌ Failed to fetch leaderboard data:', result.error);
    }
    
    // Check current user ranking
    console.log('\n👤 Checking current user ranking...');
    const userRanking = await window.leaderboardService.getCurrentUserRanking();
    if (userRanking.success) {
      console.log('✅ Current user ranking:', userRanking.data);
    } else {
      console.error('❌ Failed to get user ranking:', userRanking.error);
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
};

// Function to create sample data (run in browser console)
window.createSampleLeaderboardData = async function() {
  console.log('🌟 Creating sample leaderboard data...\n');
  
  try {
    if (!window.supabase || !window.tradingDataService) {
      console.error('❌ Required services not available');
      return;
    }
    
    // Get current user
    const { data: { user }, error: userError } = await window.supabase.auth.getUser();
    if (userError || !user) {
      console.error('❌ No user logged in');
      return;
    }
    
    console.log(`👤 Creating sample data for user: ${user.email}`);
    
    // Sample trading data
    const sampleData = {
      accountSize: '5K',
      balance: 7500,
      equity: 8250, // +10% profit
      positions: [
        {
          id: Date.now(),
          symbol: 'BTCUSD',
          side: 'buy',
          quantity: 0.1,
          entryPrice: 45000,
          currentPrice: 49500,
          pnl: 450,
          timestamp: new Date().toISOString()
        }
      ],
      orders: [],
      trade_history: [
        { symbol: 'BTCUSD', pnl: 450, side: 'buy', timestamp: new Date().toISOString() },
        { symbol: 'ETHUSD', pnl: 200, side: 'sell', timestamp: new Date().toISOString() },
        { symbol: 'SOLUSD', pnl: 100, side: 'buy', timestamp: new Date().toISOString() },
        { symbol: 'BTCUSD', pnl: -50, side: 'buy', timestamp: new Date().toISOString() }
      ]
    };
    
    // Save the data
    const result = await window.tradingDataService.saveTradingData(user.id, sampleData);
    
    if (result.success) {
      console.log('✅ Sample trading data created successfully!');
      console.log('📊 Refresh the leaderboard to see the data');
      console.log('💡 Expected results:');
      console.log('   - Top Performer: +10.00%');
      console.log('   - Win Rate: 75%');
      console.log('   - Total Trades: 4');
    } else {
      console.error('❌ Failed to create sample data:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  }
};

console.log('🎯 Debug functions loaded!');
console.log('Run window.debugLeaderboard() to check data');
console.log('Run window.createSampleLeaderboardData() to create sample data');

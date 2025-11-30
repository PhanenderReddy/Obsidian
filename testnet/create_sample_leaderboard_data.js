// Script to create sample trading data for leaderboard testing
import { supabase } from './src/lib/supabaseClient.js';

console.log('🌟 Creating sample leaderboard data...\n');

async function createSampleData() {
  try {
    // First, get existing users from profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, full_name, email')
      .limit(10);

    if (profilesError) {
      console.error('❌ Error fetching profiles:', profilesError);
      return;
    }

    console.log(`Found ${profiles?.length || 0} existing profiles`);

    // Sample trading data for different performance levels
    const sampleTradingData = [
      {
        // Top performer - great profits
        account_size: '50K',
        balance: 75000,
        equity: 82500, // +10% profit
        positions: [],
        orders: [],
        trade_history: [
          { symbol: 'BTCUSD', pnl: 2500, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'ETHUSD', pnl: 1800, side: 'sell', timestamp: new Date().toISOString() },
          { symbol: 'SOLUSD', pnl: 1200, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'BTCUSD', pnl: -500, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'APTUSD', pnl: 800, side: 'sell', timestamp: new Date().toISOString() }
        ]
      },
      {
        // Good performer - moderate profits
        account_size: '25K',
        balance: 37500,
        equity: 40125, // +7% profit
        positions: [],
        orders: [],
        trade_history: [
          { symbol: 'BTCUSD', pnl: 1200, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'ETHUSD', pnl: 800, side: 'sell', timestamp: new Date().toISOString() },
          { symbol: 'BTCUSD', pnl: -300, side: 'sell', timestamp: new Date().toISOString() },
          { symbol: 'SOLUSD', pnl: 425, side: 'buy', timestamp: new Date().toISOString() }
        ]
      },
      {
        // Average performer - small profits
        account_size: '10K',
        balance: 15000,
        equity: 15600, // +4% profit
        positions: [],
        orders: [],
        trade_history: [
          { symbol: 'BTCUSD', pnl: 400, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'ETHUSD', pnl: 200, side: 'sell', timestamp: new Date().toISOString() },
          { symbol: 'BTCUSD', pnl: -100, side: 'buy', timestamp: new Date().toISOString() }
        ]
      },
      {
        // Break-even trader
        account_size: '5K',
        balance: 7500,
        equity: 7500, // 0% profit
        positions: [],
        orders: [],
        trade_history: [
          { symbol: 'BTCUSD', pnl: 200, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'ETHUSD', pnl: -200, side: 'sell', timestamp: new Date().toISOString() }
        ]
      },
      {
        // Losing trader
        account_size: '5K',
        balance: 7500,
        equity: 6750, // -10% loss
        positions: [],
        orders: [],
        trade_history: [
          { symbol: 'BTCUSD', pnl: -500, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'ETHUSD', pnl: -250, side: 'sell', timestamp: new Date().toISOString() },
          { symbol: 'BTCUSD', pnl: 100, side: 'buy', timestamp: new Date().toISOString() }
        ]
      }
    ];

    // Create trading accounts for each profile
    for (let i = 0; i < Math.min(profiles?.length || 0, sampleTradingData.length); i++) {
      const profile = profiles[i];
      const tradingData = sampleTradingData[i];
      
      console.log(`Creating trading data for: ${profile.full_name || profile.username}`);
      
      const { data, error } = await supabase
        .from('trading_accounts')
        .upsert({
          user_id: profile.id,
          account_size: tradingData.account_size,
          balance: tradingData.balance,
          equity: tradingData.equity,
          positions: tradingData.positions,
          orders: tradingData.orders,
          trade_history: tradingData.trade_history,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error(`❌ Error creating trading data for ${profile.username}:`, error);
      } else {
        console.log(`✅ Created trading data for ${profile.username}`);
        console.log(`   Account Size: ${tradingData.account_size}`);
        console.log(`   Equity: $${tradingData.equity.toLocaleString()}`);
        console.log(`   P&L: $${(tradingData.equity - tradingData.balance).toFixed(2)}`);
        console.log(`   Trades: ${tradingData.trade_history.length}`);
      }
    }

    console.log('\n🎉 Sample trading data created successfully!');
    console.log('📊 Refresh the leaderboard to see the data');

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  }
}

// Run the script
createSampleData();

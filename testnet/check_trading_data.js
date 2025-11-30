const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkAndFixTradingData() {
  try {
    console.log('🔍 Checking trading data in Supabase...');
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('❌ Error getting current user:', userError);
      return;
    }
    
    if (!user) {
      console.error('❌ No user logged in. Please run this when logged in.');
      return;
    }
    
    console.log('✅ Current user ID:', user.id);
    
    // Check existing trading data
    const { data: tradingData, error: fetchError } = await supabase
      .from('trading_accounts')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('❌ Error fetching trading data:', fetchError);
      return;
    }
    
    if (!tradingData) {
      console.log('📝 No trading data found. Creating new record with default values...');
      
      // Create new trading account with proper default values
      const { data: newData, error: insertError } = await supabase
        .from('trading_accounts')
        .insert({
          user_id: user.id,
          balance: 7500.00,
          equity: 7500.00,
          positions: [],
          orders: [],
          trade_history: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      
      if (insertError) {
        console.error('❌ Error creating trading data:', insertError);
        return;
      }
      
      console.log('✅ Created new trading account:', newData);
    } else {
      console.log('📊 Current trading data:', {
        balance: tradingData.balance,
        equity: tradingData.equity,
        positionsCount: tradingData.positions?.length || 0,
        ordersCount: tradingData.orders?.length || 0,
        tradeHistoryCount: tradingData.trade_history?.length || 0
      });
      
      // Check if values are corrupted
      const isCorrupted = tradingData.balance > 1000000 || tradingData.equity > 1000000;
      
      if (isCorrupted) {
        console.log('🔧 Detected corrupted data. Fixing...');
        
        const { data: updatedData, error: updateError } = await supabase
          .from('trading_accounts')
          .update({
            balance: 7500.00,
            equity: 7500.00,
            positions: [],
            orders: [],
            trade_history: [],
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .select()
          .single();
        
        if (updateError) {
          console.error('❌ Error updating trading data:', updateError);
          return;
        }
        
        console.log('✅ Fixed trading data:', updatedData);
      } else {
        console.log('✅ Trading data looks good!');
      }
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run the function
checkAndFixTradingData().then(() => {
  console.log('🎉 Trading data check completed!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});

import { supabase } from './supabaseClient';
import { getAccountBalance, parseAccountSize } from './accountSizeMapping';

// Trading data service for Supabase operations
export const tradingDataService = {
  // Validate trading data for corruption
  validateTradingData(data, accountSize = null) {
    // Determine correct balance based on account size
    const correctBalance = accountSize ? getAccountBalance(accountSize) : 7500;
    
    const defaultValues = {
      accountSize: accountSize || '5K',
      balance: correctBalance,
      equity: correctBalance,
      positions: [],
      orders: [],
      tradeHistory: []
    };

    if (!data) return defaultValues;
    
    // Check for corrupted values or mismatched account size
    const isCorrupted = data.balance > 1000000 || data.equity > 1000000 || 
                       isNaN(data.balance) || isNaN(data.equity) ||
                       data.balance < 0 || data.equity < 0 ||
                       (accountSize && data.balance !== this.getAccountSizeBalance(accountSize));

    if (isCorrupted) {
      console.warn('🔧 Corrupted or mismatched trading data detected, using defaults:', data);
      return defaultValues;
    }

    return {
      accountSize: accountSize || '5K',
      balance: data.balance || defaultValues.balance,
      equity: data.equity || defaultValues.equity,
      positions: data.positions || defaultValues.positions,
      orders: data.orders || defaultValues.orders,
      tradeHistory: data.tradeHistory || defaultValues.tradeHistory
    };
  },

  // Helper function to get expected balance for account size
  getAccountSizeBalance(accountSize) {
    return getAccountBalance(parseAccountSize(accountSize));
  },
  // Save or update trading account data
  async saveTradingData(userId, data) {
    try {
      const { accountSize, balance, equity, positions, orders, tradeHistory } = data;
      
      const { data: existingData, error: fetchError } = await supabase
        .from('trading_accounts')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error fetching existing trading data:', fetchError);
        return { success: false, error: fetchError };
      }

      if (existingData) {
        // Update existing record
        const { data: updatedData, error: updateError } = await supabase
          .from('trading_accounts')
          .update({
            account_size: accountSize,
            balance,
            equity,
            positions,
            orders,
            trade_history: tradeHistory,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', userId)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating trading data:', updateError);
          return { success: false, error: updateError };
        }

        return { success: true, data: updatedData };
      } else {
        // Insert new record
        const { data: newData, error: insertError } = await supabase
          .from('trading_accounts')
          .insert({
            user_id: userId,
            account_size: accountSize,
            balance,
            equity,
            positions,
            orders,
            trade_history: tradeHistory,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();

        if (insertError) {
          console.error('Error inserting trading data:', insertError);
          return { success: false, error: insertError };
        }

        return { success: true, data: newData };
      }
    } catch (error) {
      console.error('Unexpected error in saveTradingData:', error);
      return { success: false, error };
    }
  },

  // Load trading account data
  async loadTradingData(userId, accountSize = null) {
    try {
      const { data, error } = await supabase
        .from('trading_accounts')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No data found, return default values
          return {
            success: true,
            data: this.validateTradingData(null, accountSize)
          };
        }
        console.error('Error loading trading data:', error);
        return { success: false, error };
      }

      return {
        success: true,
        data: this.validateTradingData({
          accountSize: data.account_size || accountSize,
          balance: data.balance,
          equity: data.equity,
          positions: data.positions,
          orders: data.orders,
          tradeHistory: data.trade_history
        }, accountSize)
      };
    } catch (error) {
      console.error('Unexpected error in loadTradingData:', error);
      return { 
        success: true, 
        data: this.validateTradingData(null, accountSize)
      };
    }
  },

  // Get current user ID
  async getCurrentUserId() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        console.error('Error getting current user:', error);
        return null;
      }
      
      return user?.id;
    } catch (error) {
      console.error('Unexpected error getting user ID:', error);
      return null;
    }
  }
};

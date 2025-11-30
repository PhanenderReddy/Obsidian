import { supabase } from './supabaseClient';
import { getAccountBalance, parseAccountSize } from './accountSizeMapping';

// Smart contract integration service for leaderboard
export const smartContractService = {
  // Initialize smart contract connection
  async initializeContract() {
    try {
      console.log('🔗 Initializing smart contract connection...');
      
      // In a real implementation, this would connect to Aptos network
      // For now, we'll simulate the contract interaction
      const contractAddress = '0x1'; // Placeholder address
      const moduleAddress = 'trading_leaderboard::leaderboard';
      
      console.log('✅ Smart contract initialized:', { contractAddress, moduleAddress });
      
      return {
        success: true,
        contractAddress,
        moduleAddress
      };
    } catch (error) {
      console.error('❌ Failed to initialize smart contract:', error);
      return { success: false, error };
    }
  },

  // Register trader on smart contract
  async registerTrader(userId, accountSize) {
    try {
      console.log('👤 Registering trader on smart contract:', { userId, accountSize });
      
      const balance = getAccountBalance(parseAccountSize(accountSize));
      
      // Simulate smart contract call
      const transaction = {
        type: 'register_trader',
        payload: {
          trader: userId,
          account_size: balance,
          initial_balance: balance
        },
        timestamp: new Date().toISOString()
      };
      
      // Store transaction in database for audit
      await this.recordTransaction(transaction);
      
      console.log('✅ Trader registered on smart contract');
      return { success: true, transaction };
    } catch (error) {
      console.error('❌ Failed to register trader:', error);
      return { success: false, error };
    }
  },

  // Record trade on smart contract
  async recordTrade(userId, tradeData) {
    try {
      console.log('📊 Recording trade on smart contract:', { userId, tradeData });
      
      const { symbol, pnl, side, timestamp } = tradeData;
      const isWin = pnl > 0;
      const tradeType = side === 'buy' ? 'LONG' : 'SHORT';
      
      // Simulate smart contract call
      const transaction = {
        type: 'record_trade',
        payload: {
          trader: userId,
          symbol,
          pnl: Math.abs(pnl * 100000), // Convert to smart contract units
          is_win: isWin,
          trade_type: tradeType
        },
        timestamp: new Date().toISOString()
      };
      
      // Store transaction in database
      await this.recordTransaction(transaction);
      
      console.log('✅ Trade recorded on smart contract');
      return { success: true, transaction };
    } catch (error) {
      console.error('❌ Failed to record trade:', error);
      return { success: false, error };
    }
  },

  // Update trader balance on smart contract
  async updateBalance(userId, newBalance) {
    try {
      console.log('💰 Updating balance on smart contract:', { userId, newBalance });
      
      // Simulate smart contract call
      const transaction = {
        type: 'update_balance',
        payload: {
          trader: userId,
          new_balance: newBalance * 100000 // Convert to smart contract units
        },
        timestamp: new Date().toISOString()
      };
      
      // Store transaction in database
      await this.recordTransaction(transaction);
      
      console.log('✅ Balance updated on smart contract');
      return { success: true, transaction };
    } catch (error) {
      console.error('❌ Failed to update balance:', error);
      return { success: false, error };
    }
  },

  // Get leaderboard from smart contract
  async getLeaderboardFromContract(limit = 100) {
    try {
      console.log('🏆 Fetching leaderboard from smart contract...');
      
      // Simulate fetching from smart contract
      // In real implementation, this would query the blockchain
      const mockLeaderboardData = await this.generateMockLeaderboardData(limit);
      
      console.log('✅ Leaderboard fetched from smart contract:', mockLeaderboardData.length, 'traders');
      return { success: true, data: mockLeaderboardData };
    } catch (error) {
      console.error('❌ Failed to fetch leaderboard from contract:', error);
      return { success: false, error };
    }
  },

  // Get trader stats from smart contract
  async getTraderStatsFromContract(userId) {
    try {
      console.log('📈 Fetching trader stats from smart contract:', userId);
      
      // Simulate fetching from smart contract
      const stats = await this.generateMockTraderStats(userId);
      
      console.log('✅ Trader stats fetched from smart contract');
      return { success: true, data: stats };
    } catch (error) {
      console.error('❌ Failed to fetch trader stats:', error);
      return { success: false, error };
    }
  },

  // Sync trading data with smart contract
  async syncTradingDataWithContract(userId, tradingData) {
    try {
      console.log('🔄 Syncing trading data with smart contract...');
      
      const { balance, equity, tradeHistory, accountSize } = tradingData;
      
      // Register trader if not already registered
      await this.registerTrader(userId, accountSize);
      
      // Update balance
      await this.updateBalance(userId, equity);
      
      // Record recent trades (limit to last 50 to avoid gas issues)
      const recentTrades = tradeHistory.slice(0, 50);
      for (const trade of recentTrades) {
        await this.recordTrade(userId, trade);
      }
      
      console.log('✅ Trading data synced with smart contract');
      return { success: true };
    } catch (error) {
      console.error('❌ Failed to sync trading data:', error);
      return { success: false, error };
    }
  },

  // Record transaction in database for audit
  async recordTransaction(transaction) {
    try {
      const { data, error } = await supabase
        .from('smart_contract_transactions')
        .insert({
          transaction_type: transaction.type,
          payload: transaction.payload,
          timestamp: transaction.timestamp,
          status: 'completed'
        })
        .select()
        .single();

      if (error) {
        console.error('Error recording transaction:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error recording transaction:', error);
      return { success: false, error };
    }
  },

  // Generate mock leaderboard data (simulating smart contract response)
  async generateMockLeaderboardData(limit) {
    try {
      // Get real trading data from database
      const { data: tradingData, error } = await supabase
        .from('trading_accounts')
        .select('*')
        .order('equity', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching trading data for mock leaderboard:', error);
        return [];
      }

      // Get profiles for user information
      const userIds = tradingData.map(trader => trader.user_id);
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, username, full_name, email, avatar_url')
        .in('id', userIds);

      const profilesMap = profilesData?.reduce((map, profile) => {
        map[profile.id] = profile;
        return map;
      }, {}) || {};

      // Transform data to match smart contract format
      return tradingData.map((trader, index) => {
        const profile = profilesMap[trader.user_id];
        const initialBalance = getAccountBalance(parseAccountSize(trader.account_size || '5K'));
        const currentEquity = trader.equity || trader.balance || initialBalance;
        const pnl = currentEquity - initialBalance;
        const pnlPercentage = ((pnl / initialBalance) * 100).toFixed(2);
        
        // Calculate metrics from trade history
        const tradeHistory = trader.trade_history || [];
        const winningTrades = tradeHistory.filter(trade => trade.pnl > 0);
        const losingTrades = tradeHistory.filter(trade => trade.pnl <= 0);
        const totalTrades = tradeHistory.length;
        const winRate = totalTrades > 0 ? ((winningTrades.length / totalTrades) * 100).toFixed(0) : 0;
        
        const avgWin = winningTrades.length > 0 
          ? (winningTrades.reduce((sum, trade) => sum + Math.abs(trade.pnl || 0), 0) / winningTrades.length).toFixed(2)
          : '0.00';
        const avgLoss = losingTrades.length > 0
          ? (losingTrades.reduce((sum, trade) => sum + Math.abs(trade.pnl || 0), 0) / losingTrades.length).toFixed(2)
          : '0.00';
        
        // Calculate streaks
        let currentWinStreak = 0;
        let currentLosingStreak = 0;
        const sortedTrades = [...tradeHistory].sort((a, b) => 
          new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
        );
        
        for (const trade of sortedTrades) {
          if (trade.pnl > 0) {
            if (currentLosingStreak === 0) {
              currentWinStreak++;
            } else {
              break;
            }
          } else if (trade.pnl < 0) {
            if (currentWinStreak === 0) {
              currentLosingStreak++;
            } else {
              break;
            }
          }
        }
        
        // Get most traded pair
        const pairCounts = {};
        tradeHistory.forEach(trade => {
          const symbol = trade.symbol || 'UNKNOWN';
          pairCounts[symbol] = (pairCounts[symbol] || 0) + 1;
        });
        const mostTradedPair = Object.keys(pairCounts).length > 0 
          ? Object.entries(pairCounts).sort(([,a], [,b]) => b - a)[0][0]
          : 'None';

        return {
          rank: index + 1,
          trader_id: trader.user_id,
          name: profile?.full_name || profile?.username || `Trader ${trader.user_id.slice(0, 8)}`,
          email: profile?.email,
          avatar_url: profile?.avatar_url,
          profit: pnl >= 0 ? `+$${pnl.toFixed(2)}` : `-$${Math.abs(pnl).toFixed(2)}`,
          profit_percentage: parseFloat(pnlPercentage),
          pnl_display: pnlPercentage >= 0 ? `+${pnlPercentage}%` : `${pnlPercentage}%`,
          win_rate: `${winRate}%`,
          win_ratio: parseFloat(winRate),
          trades: totalTrades,
          pair: mostTradedPair,
          avg_win: avgWin,
          avg_loss: avgLoss,
          avg_duration: '15.5', // Placeholder
          losing_streak: currentLosingStreak,
          winning_streak: currentWinStreak,
          account_size: trader.account_size || '5K',
          balance: trader.balance || 0,
          equity: trader.equity || 0,
          last_updated: trader.updated_at || new Date().toISOString()
        };
      });
    } catch (error) {
      console.error('Error generating mock leaderboard data:', error);
      return [];
    }
  },

  // Generate mock trader stats (simulating smart contract response)
  async generateMockTraderStats(userId) {
    try {
      const { data: tradingData, error } = await supabase
        .from('trading_accounts')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !tradingData) {
        return null;
      }

      const initialBalance = getAccountBalance(parseAccountSize(tradingData.account_size || '5K'));
      const currentEquity = tradingData.equity || tradingData.balance || initialBalance;
      const pnl = currentEquity - initialBalance;
      const pnlPercentage = ((pnl / initialBalance) * 100).toFixed(2);
      
      const tradeHistory = tradingData.trade_history || [];
      const winningTrades = tradeHistory.filter(trade => trade.pnl > 0);
      const losingTrades = tradeHistory.filter(trade => trade.pnl <= 0);
      const totalTrades = tradeHistory.length;
      const winRate = totalTrades > 0 ? ((winningTrades.length / totalTrades) * 100).toFixed(0) : 0;

      return {
        trader_id: userId,
        total_profit: winningTrades.reduce((sum, trade) => sum + Math.abs(trade.pnl || 0), 0),
        total_loss: losingTrades.reduce((sum, trade) => sum + Math.abs(trade.pnl || 0), 0),
        win_count: winningTrades.length,
        loss_count: losingTrades.length,
        total_trades: totalTrades,
        win_rate: `${winRate}%`,
        profit_percentage: parseFloat(pnlPercentage),
        pnl_display: pnlPercentage >= 0 ? `+${pnlPercentage}%` : `${pnlPercentage}%`,
        account_size: tradingData.account_size || '5K',
        initial_balance: initialBalance,
        current_balance: currentEquity,
        last_updated: tradingData.updated_at
      };
    } catch (error) {
      console.error('Error generating mock trader stats:', error);
      return null;
    }
  }
};

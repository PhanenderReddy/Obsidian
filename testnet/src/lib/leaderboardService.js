import { supabase } from './supabaseClient';
import { smartContractService } from './smartContractService';

// Leaderboard service for fetching and calculating trading performance
export const leaderboardService = {
  // Fetch all trading accounts for leaderboard (with smart contract integration)
  async fetchLeaderboardData(timeframe = 'all-time', useSmartContract = true) {
    try {
      console.log('🔄 Fetching leaderboard data for timeframe:', timeframe, 'Smart Contract:', useSmartContract);
      
      // Try to get data from smart contract first
      if (useSmartContract) {
        const contractResult = await smartContractService.getLeaderboardFromContract(100);
        if (contractResult.success) {
          console.log('✅ Leaderboard data fetched from smart contract');
          return { success: true, data: contractResult.data };
        } else {
          console.warn('⚠️ Smart contract fetch failed, falling back to database');
        }
      }
      
      // Fallback to database if smart contract fails
      console.log('📊 Fetching from database as fallback');
      
      // Get all trading accounts first
      const { data: tradingData, error: tradingError } = await supabase
        .from('trading_accounts')
        .select('*')
        .order('updated_at', { ascending: false });

      if (tradingError) {
        console.error('❌ Error fetching trading data:', tradingError);
        console.error('❌ Error details:', JSON.stringify(tradingError, null, 2));
        return { success: false, error: tradingError };
      }

      // Get profiles for all users
      const userIds = tradingData.map(trader => trader.user_id);
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, full_name, email, avatar_url')
        .in('id', userIds);

      if (profilesError) {
        console.error('❌ Error fetching profiles:', profilesError);
        // Continue without profiles data
      }

      // Create a map for easy lookup
      const profilesMap = profilesData?.reduce((map, profile) => {
        map[profile.id] = profile;
        return map;
      }, {}) || {};

      // Calculate P&L% and other metrics for each trader
      const leaderboardData = tradingData.map(trader => {
        const initialBalance = 7500; // Default starting balance
        const currentEquity = trader.equity || trader.balance || initialBalance;
        const pnl = currentEquity - initialBalance;
        const pnlPercentage = ((pnl / initialBalance) * 100).toFixed(2);
        
        // Calculate win rate from trade history
        const tradeHistory = trader.trade_history || [];
        const winningTrades = tradeHistory.filter(trade => trade.pnl > 0);
        const losingTrades = tradeHistory.filter(trade => trade.pnl <= 0);
        const totalTrades = tradeHistory.length;
        const winRate = totalTrades > 0 ? ((winningTrades.length / totalTrades) * 100).toFixed(0) : 0;
        
        // Calculate average win and loss
        const avgWin = winningTrades.length > 0 
          ? (winningTrades.reduce((sum, trade) => sum + Math.abs(trade.pnl || 0), 0) / winningTrades.length).toFixed(2)
          : '0.00';
        const avgLoss = losingTrades.length > 0
          ? (losingTrades.reduce((sum, trade) => sum + Math.abs(trade.pnl || 0), 0) / losingTrades.length).toFixed(2)
          : '0.00';
        
        // Calculate average trade duration (in minutes, assuming timestamp data)
        const avgDuration = totalTrades > 0 
          ? '15.5' // Placeholder - would need timestamp data
          : '0.0';
        
        // Calculate current streaks
        let currentWinStreak = 0;
        let currentLosingStreak = 0;
        let maxWinStreak = 0;
        let maxLosingStreak = 0;
        let tempWinStreak = 0;
        let tempLosingStreak = 0;
        
        // Sort trades by timestamp (newest first) for current streak
        const sortedTrades = [...tradeHistory].sort((a, b) => 
          new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
        );
        
        // Calculate current streaks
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
        
        // Calculate maximum streaks
        for (const trade of tradeHistory) {
          if (trade.pnl > 0) {
            tempWinStreak++;
            tempLosingStreak = 0;
            maxWinStreak = Math.max(maxWinStreak, tempWinStreak);
          } else if (trade.pnl < 0) {
            tempLosingStreak++;
            tempWinStreak = 0;
            maxLosingStreak = Math.max(maxLosingStreak, tempLosingStreak);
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
        
        // Get trader name from profile
        const profile = profilesMap[trader.user_id];
        const traderName = profile?.full_name || 
                          profile?.username || 
                          `Trader ${trader.user_id.slice(0, 8)}`;

        return {
          user_id: trader.user_id,
          name: traderName,
          email: profile?.email,
          avatar_url: profile?.avatar_url,
          balance: trader.balance || 0,
          equity: trader.equity || 0,
          initialBalance,
          pnl,
          pnlPercentage: parseFloat(pnlPercentage),
          profit: pnl >= 0 ? `+$${pnl.toFixed(2)}` : `-$${Math.abs(pnl).toFixed(2)}`,
          pnlDisplay: pnlPercentage >= 0 ? `+${pnlPercentage}%` : `${pnlPercentage}%`,
          winRate: `${winRate}%`,
          winRatio: winRate,
          trades: totalTrades,
          pair: mostTradedPair,
          avgWin: avgWin,
          avgLoss: avgLoss,
          avgDuration: avgDuration,
          losingStreak: currentLosingStreak,
          winningStreak: currentWinStreak,
          maxWinStreak,
          maxLosingStreak,
          positions: trader.positions || [],
          orders: trader.orders || [],
          lastUpdated: trader.updated_at || new Date().toISOString()
        };
      });

      // Sort by P&L% (descending) as primary criteria
      const sortedData = leaderboardData.sort((a, b) => {
        // Primary sort: P&L% (highest first)
        if (b.pnlPercentage !== a.pnlPercentage) {
          return b.pnlPercentage - a.pnlPercentage;
        }
        // Secondary sort: Total profit (highest first)
        if (b.pnl !== a.pnl) {
          return b.pnl - a.pnl;
        }
        // Tertiary sort: Number of trades (more trades = more experience)
        return b.trades - a.trades;
      });

      // Add rank
      const rankedData = sortedData.map((trader, index) => ({
        ...trader,
        rank: index + 1
      }));

      console.log('✅ Leaderboard data fetched and processed:', {
        totalTraders: rankedData.length,
        timeframe,
        topTrader: rankedData[0]?.name,
        topPnl: rankedData[0]?.pnlDisplay
      });

      return { success: true, data: rankedData };
    } catch (error) {
      console.error('❌ Unexpected error in fetchLeaderboardData:', error);
      return { success: false, error };
    }
  },

  // Get current user's ranking
  async getCurrentUserRanking() {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('❌ Error getting current user:', userError);
        return { success: false, error: userError || 'No user found' };
      }

      const leaderboardResult = await this.fetchLeaderboardData();
      if (!leaderboardResult.success) {
        return leaderboardResult;
      }

      const currentUserData = leaderboardResult.data.find(trader => trader.user_id === user.id);
      
      return {
        success: true,
        data: {
          currentUser: currentUserData,
          totalParticipants: leaderboardResult.data.length,
          userRank: currentUserData?.rank || null,
          percentile: currentUserData ? 
            Math.round(((leaderboardResult.data.length - currentUserData.rank + 1) / leaderboardResult.data.length) * 100) : 0
        }
      };
    } catch (error) {
      console.error('❌ Error getting current user ranking:', error);
      return { success: false, error };
    }
  },

  // Get filtered leaderboard based on timeframe
  async getFilteredLeaderboard(timeframe) {
    try {
      const result = await this.fetchLeaderboardData(timeframe);
      
      if (!result.success) {
        return result;
      }

      // For now, return all data. In a real implementation, 
      // you would filter based on timeframe using created_at timestamps
      let filteredData = result.data;

      // TODO: Implement actual time-based filtering when we have timestamp data
      switch (timeframe) {
        case 'daily':
          // Filter trades from last 24 hours
          filteredData = result.data; // Placeholder
          break;
        case 'weekly':
          // Filter trades from last 7 days
          filteredData = result.data; // Placeholder
          break;
        case 'monthly':
          // Filter trades from last 30 days
          filteredData = result.data; // Placeholder
          break;
        case 'all-time':
        default:
          filteredData = result.data;
          break;
      }

      return { success: true, data: filteredData };
    } catch (error) {
      console.error('❌ Error getting filtered leaderboard:', error);
      return { success: false, error };
    }
  },

  // Calculate P&L% for a single trader
  calculatePnlPercentage(initialBalance, currentEquity) {
    if (!initialBalance || initialBalance === 0) return 0;
    const pnl = currentEquity - initialBalance;
    return ((pnl / initialBalance) * 100).toFixed(2);
  },

  // Get leaderboard statistics
  async getLeaderboardStats() {
    try {
      const result = await this.fetchLeaderboardData();
      
      if (!result.success) {
        return result;
      }

      const data = result.data;
      
      const stats = {
        totalParticipants: data.length,
        averagePnl: data.length > 0 ? data.reduce((sum, trader) => sum + (trader.pnl || 0), 0) / data.length : 0,
        averageWinRate: (() => {
          if (data.length === 0) return 0;
          const validWinRates = data
            .map(trader => {
              const winRateStr = trader.winRate || '0%';
              const numericValue = parseFloat(winRateStr.replace('%', ''));
              return isNaN(numericValue) ? 0 : numericValue;
            })
            .filter(rate => rate > 0);
          
          if (validWinRates.length === 0) return 0;
          return validWinRates.reduce((sum, rate) => sum + rate, 0) / validWinRates.length;
        })(),
        topPerformer: data[0],
        profitableTraders: data.filter(trader => (trader.pnl || 0) > 0).length,
        lossTraders: data.filter(trader => (trader.pnl || 0) < 0).length
      };

      return { success: true, data: stats };
    } catch (error) {
      console.error('❌ Error getting leaderboard stats:', error);
      return { success: false, error };
    }
  },

  // Sync trading data with smart contract
  async syncWithSmartContract(userId, tradingData) {
    try {
      console.log('🔄 Syncing trading data with smart contract...');
      
      const result = await smartContractService.syncTradingDataWithContract(userId, tradingData);
      
      if (result.success) {
        console.log('✅ Trading data synced with smart contract successfully');
      } else {
        console.error('❌ Failed to sync with smart contract:', result.error);
      }
      
      return result;
    } catch (error) {
      console.error('❌ Error syncing with smart contract:', error);
      return { success: false, error };
    }
  },

  // Get real-time leaderboard updates
  async getRealTimeUpdates() {
    try {
      console.log('🔄 Getting real-time leaderboard updates...');
      
      // Try smart contract first for real-time data
      const contractResult = await smartContractService.getLeaderboardFromContract(50);
      if (contractResult.success) {
        return { success: true, data: contractResult.data, source: 'smart_contract' };
      }
      
      // Fallback to database
      const dbResult = await this.fetchLeaderboardData('all-time', false);
      if (dbResult.success) {
        return { success: true, data: dbResult.data, source: 'database' };
      }
      
      return { success: false, error: 'Failed to get real-time updates' };
    } catch (error) {
      console.error('❌ Error getting real-time updates:', error);
      return { success: false, error };
    }
  }
};

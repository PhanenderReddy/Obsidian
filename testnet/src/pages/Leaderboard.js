import React, { useState, useEffect } from 'react';
import '../styles/Leaderboard.css';
import { leaderboardService } from '../lib/leaderboardService';

const Leaderboard = () => {
  const [timeframe, setTimeframe] = useState('weekly');
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [currentUserRanking, setCurrentUserRanking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState('database');
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Load leaderboard data
  const loadLeaderboardData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Loading leaderboard data...');
      
      // Try to get real-time updates if enabled
      let result;
      if (isRealTimeEnabled) {
        result = await leaderboardService.getRealTimeUpdates();
        if (result.success) {
          setDataSource(result.source);
          setLastUpdated(new Date());
        }
      }
      
      // Fallback to regular data if real-time fails or is disabled
      if (!result || !result.success) {
        result = await leaderboardService.getFilteredLeaderboard(timeframe);
        setDataSource('database');
      }
      
      if (result.success) {
        console.log('✅ Leaderboard data loaded:', result.data.length, 'traders');
        setLeaderboardData(result.data);
        
        // Get current user ranking
        const userRankingResult = await leaderboardService.getCurrentUserRanking();
        if (userRankingResult.success) {
          setCurrentUserRanking(userRankingResult.data);
        }
      } else {
        console.error('❌ Failed to load leaderboard data:', result.error);
        setError('Failed to load leaderboard data');
      }
    } catch (error) {
      console.error('❌ Error loading leaderboard data:', error);
      setError('An error occurred while loading the leaderboard');
    } finally {
      setIsLoading(false);
    }
  };

  // Real-time updates
  useEffect(() => {
    if (!isRealTimeEnabled) return;

    const interval = setInterval(async () => {
      try {
        console.log('🔄 Checking for real-time updates...');
        const result = await leaderboardService.getRealTimeUpdates();
        
        if (result.success && result.data.length > 0) {
          setLeaderboardData(result.data);
          setDataSource(result.source);
          setLastUpdated(new Date());
          console.log('✅ Real-time update received from:', result.source);
        }
      } catch (error) {
        console.error('❌ Real-time update failed:', error);
      }
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [isRealTimeEnabled]);

  // Load data on component mount and when timeframe changes
  useEffect(() => {
    loadLeaderboardData();
  }, [timeframe]);

  // Get current user ID for highlighting
  const getCurrentUserId = () => {
    return currentUserRanking?.currentUser?.user_id;
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <h1>📊 Leaderboard</h1>
          <div className="leaderboard-controls">
            <div className="timeframe-selector">
              <button 
                className={timeframe === 'daily' ? 'active' : ''}
                onClick={() => setTimeframe('daily')}
              >
                Daily
              </button>
              <button 
                className={timeframe === 'weekly' ? 'active' : ''}
                onClick={() => setTimeframe('weekly')}
              >
                Weekly
              </button>
              <button 
                className={timeframe === 'monthly' ? 'active' : ''}
                onClick={() => setTimeframe('monthly')}
              >
                Monthly
              </button>
              <button 
                className={timeframe === 'all-time' ? 'active' : ''}
                onClick={() => setTimeframe('all-time')}
              >
                All Time
              </button>
            </div>
            <div className="realtime-controls">
              <label className="realtime-toggle">
                <input
                  type="checkbox"
                  checked={isRealTimeEnabled}
                  onChange={(e) => setIsRealTimeEnabled(e.target.checked)}
                />
                <span>Real-time Updates</span>
              </label>
              <div className="data-source-indicator">
                <span className={`source-badge ${dataSource}`}>
                  {dataSource === 'smart_contract' ? '⛓️ Smart Contract' : '🗄️ Database'}
                </span>
                {lastUpdated && (
                  <span className="last-updated">
                    Last: {lastUpdated.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="leaderboard-table-container">
          {isLoading ? (
            <div className="loading-state">
              <div className="loading-spinner">Loading leaderboard data...</div>
            </div>
          ) : error ? (
            <div className="error-state">
              <p>{error}</p>
              <button onClick={loadLeaderboardData} className="retry-btn">
                Retry
              </button>
            </div>
          ) : leaderboardData.length === 0 ? (
            <div className="empty-state">
              <p>No trading data available yet.</p>
              <p>Start trading to appear on the leaderboard!</p>
            </div>
          ) : (
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Trader</th>
                  <th>Profit</th>
                  <th>Profit %</th>
                  <th>Win Ratio</th>
                  <th>Pair</th>
                  <th>Avg. Win</th>
                  <th>Avg. Loss</th>
                  <th>Avg. Duration</th>
                  <th>Trades</th>
                  <th>Losing Streak</th>
                  <th>Winning Streak</th>
                </tr>
              </thead>
              <tbody>
                {leaderboardData.map((trader) => {
                  // Ensure all required fields exist with default values
                  const safeTrader = {
                    ...trader,
                    profit: trader.profit || '$0.00',
                    pnlDisplay: trader.pnlDisplay || '0.00%',
                    winRate: trader.winRate || '0%',
                    pair: trader.pair || 'None',
                    avgWin: trader.avgWin || '0.00',
                    avgLoss: trader.avgLoss || '0.00',
                    avgDuration: trader.avgDuration || '0.0',
                    trades: trader.trades || 0,
                    losingStreak: trader.losingStreak || 0,
                    winningStreak: trader.winningStreak || 0,
                    rank: trader.rank || 0
                  };

                  return (
                    <tr 
                      key={safeTrader.user_id || `trader-${Math.random()}`} 
                      className={safeTrader.user_id === getCurrentUserId() ? 'current-user' : ''}
                    >
                      <td className="rank">
                        {safeTrader.rank <= 3 ? (
                          <span className={`medal medal-${safeTrader.rank}`}>
                            {safeTrader.rank === 1 ? '🥇' : safeTrader.rank === 2 ? '🥈' : '🥉'}
                          </span>
                        ) : (
                          `#${safeTrader.rank}`
                        )}
                      </td>
                      <td className="trader-name">
                        <div className="trader-info">
                          {safeTrader.avatar_url && (
                            <img 
                              src={safeTrader.avatar_url} 
                              alt={safeTrader.name} 
                              className="avatar"
                            />
                          )}
                          <span>
                            {safeTrader.user_id === getCurrentUserId() ? 
                              <strong>{safeTrader.name}</strong> : 
                              safeTrader.name
                            }
                          </span>
                        </div>
                      </td>
                      <td className={safeTrader.profit && safeTrader.profit.startsWith('+') ? 'profit' : 'loss'}>
                        {safeTrader.profit}
                      </td>
                      <td className={safeTrader.pnlDisplay && safeTrader.pnlDisplay.startsWith('+') ? 'profit' : 'loss'}>
                        <strong>{safeTrader.pnlDisplay}</strong>
                      </td>
                      <td>{safeTrader.winRate}</td>
                      <td>{safeTrader.pair}</td>
                      <td className="profit">+${safeTrader.avgWin}</td>
                      <td className="loss">-${safeTrader.avgLoss}</td>
                      <td>{safeTrader.avgDuration}m</td>
                      <td>{safeTrader.trades}</td>
                      <td className={safeTrader.losingStreak > 3 ? 'loss' : ''}>
                        {safeTrader.losingStreak}
                      </td>
                      <td className={safeTrader.winningStreak > 3 ? 'profit' : ''}>
                        {safeTrader.winningStreak}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="leaderboard-stats">
          {currentUserRanking?.currentUser ? (
            <>
              <div className="stat-card">
                <h3>Your Position</h3>
                <p className="highlight">#{currentUserRanking.currentUser.rank}</p>
                <p>Top {currentUserRanking.percentile}% of traders</p>
              </div>
              <div className="stat-card">
                <h3>Your P&L %</h3>
                <p className="highlight">{currentUserRanking.currentUser.pnlDisplay}</p>
                <p>Profit: {currentUserRanking.currentUser.profit}</p>
              </div>
              <div className="stat-card">
                <h3>Total Traders</h3>
                <p className="highlight">{currentUserRanking.totalParticipants}</p>
                <p>Active traders</p>
              </div>
            </>
          ) : (
            <>
              <div className="stat-card">
                <h3>Total Traders</h3>
                <p className="highlight">{leaderboardData.length}</p>
                <p>Active traders</p>
              </div>
              <div className="stat-card">
                <h3>Top Performer</h3>
                <p className="highlight">{leaderboardData[0]?.pnlDisplay || 'N/A'}</p>
                <p>{leaderboardData[0]?.name || 'N/A'}</p>
              </div>
              <div className="stat-card">
                <h3>Average Win Rate</h3>
                <p className="highlight">
                  {leaderboardData.length > 0 
                    ? (() => {
                        const validWinRates = leaderboardData
                          .map(trader => {
                            // Extract numeric value from winRate string (e.g., "50%" -> 50)
                            const winRateStr = trader.winRate || '0%';
                            const numericValue = parseFloat(winRateStr.replace('%', ''));
                            return isNaN(numericValue) ? 0 : numericValue;
                          })
                          .filter(rate => rate > 0);
                        
                        if (validWinRates.length === 0) return '0.0%';
                        
                        const average = validWinRates.reduce((sum, rate) => sum + rate, 0) / validWinRates.length;
                        return average.toFixed(1) + '%';
                      })()
                    : '0.0%'
                  }
                </p>
                <p>Across all traders</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;

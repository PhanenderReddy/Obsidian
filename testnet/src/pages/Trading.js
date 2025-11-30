import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Trading.css';
import '../styles/TradingRules.css';
import { tradingDataService } from '../lib/tradingDataService';
import { leaderboardService } from '../lib/leaderboardService';
import { getAccountBalance, parseAccountSize } from '../lib/accountSizeMapping';
import { TradingRulesEngine } from '../lib/tradingRulesEngine';
import { TradingCalculator } from '../lib/tradingCalculator';
import { BalanceTracker } from '../lib/balanceTracker';

// Make tradingDataService and account mapping functions available globally for debugging
if (typeof window !== 'undefined') {
  window.tradingDataService = tradingDataService;
  window.leaderboardService = leaderboardService;
  window.getAccountBalance = getAccountBalance;
  window.parseAccountSize = parseAccountSize;
  window.TradingRulesEngine = TradingRulesEngine;
  window.TradingCalculator = TradingCalculator;
  window.BalanceTracker = BalanceTracker;
  
  // Debug functions for leaderboard
  window.debugLeaderboard = async function() {
    console.log('🔍 Debugging Leaderboard Data...\n');
    
    try {
      if (!window.leaderboardService) {
        console.error('❌ leaderboardService not available');
        return;
      }
      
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
          });
        } else {
          console.log('⚠️ No trading data found');
        }
      } else {
        console.error('❌ Failed to fetch leaderboard data:', result.error);
      }
    } catch (error) {
      console.error('❌ Debug error:', error);
    }
  };
  
  window.createSampleLeaderboardData = async function() {
    console.log('🌟 Creating sample leaderboard data...\n');
    
    try {
      if (!window.tradingDataService) {
        console.error('❌ tradingDataService not available');
        return;
      }
      
      const userId = await window.tradingDataService.getCurrentUserId();
      if (!userId) {
        console.error('❌ No user logged in');
        return;
      }
      
      const sampleData = {
        accountSize: '5K',
        balance: 7500,
        equity: 8250, // +10% profit
        positions: [],
        orders: [],
        trade_history: [
          { symbol: 'BTCUSD', pnl: 450, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'ETHUSD', pnl: 200, side: 'sell', timestamp: new Date().toISOString() },
          { symbol: 'SOLUSD', pnl: 100, side: 'buy', timestamp: new Date().toISOString() },
          { symbol: 'BTCUSD', pnl: -50, side: 'buy', timestamp: new Date().toISOString() }
        ]
      };
      
      const result = await window.tradingDataService.saveTradingData(userId, sampleData);
      
      if (result.success) {
        console.log('✅ Sample trading data created successfully!');
        console.log('📊 Expected: Top Performer +10.00%, Win Rate 75%, 4 Trades');
      } else {
        console.error('❌ Failed to create sample data:', result.error);
      }
    } catch (error) {
      console.error('❌ Error creating sample data:', error);
    }
  };
  
  console.log('🎯 Debug functions available!');
  console.log('Run window.debugLeaderboard() to check data');
  console.log('Run window.createSampleLeaderboardData() to create sample data');
  console.log('Run window.debugBalance() to check balance state');
  
  // Debug function for balance
  window.debugBalance = function() {
    console.log('💰 Balance Debug Info:');
    console.log('Current Balance:', window.reactComponent?.state?.balance);
    console.log('Current Equity:', window.reactComponent?.state?.equity);
    console.log('Balance Tracker:', window.balanceTracker);
    console.log('Balance Tracker Current Balance:', window.balanceTracker?.getCurrentBalance());
    console.log('Positions:', window.reactComponent?.state?.positions?.length);
    console.log('Trade History:', window.reactComponent?.state?.tradeHistory?.length);
  };
  
  // Debug function for data persistence
  window.debugDataPersistence = async function() {
    console.log('🔍 Data Persistence Debug:');
    try {
      const userId = await window.tradingDataService.getCurrentUserId();
      if (!userId) {
        console.error('❌ No user logged in');
        return;
      }
      
      console.log('📊 Loading saved data from database...');
      const result = await window.tradingDataService.loadTradingData(userId, '5K');
      
      if (result.success) {
        console.log('✅ Saved data found:', {
          balance: result.data.balance,
          equity: result.data.equity,
          positionsCount: result.data.positions.length,
          tradeHistoryCount: result.data.tradeHistory.length
        });
      } else {
        console.error('❌ Failed to load saved data:', result.error);
      }
    } catch (error) {
      console.error('❌ Error checking data persistence:', error);
    }
  };

  const getCurrentPrice = () => {
    // Get selectedSymbol from component state
    const component = window.reactComponent;
    const symbol = component?.state?.selectedSymbol || 'BTCUSD';
    
    // Simulate current price based on symbol
    const prices = {
      'BTCUSD': 45000 + Math.random() * 5000,
      'ETHUSD': 2500 + Math.random() * 500,
      'SOLUSD': 100 + Math.random() * 20,
      'APTUSD': 10 + Math.random() * 2,
      'EURUSD': 1.08 + Math.random() * 0.02,
      'GBPUSD': 1.25 + Math.random() * 0.02,
      'SPY': 450 + Math.random() * 10,
      'AAPL': 180 + Math.random() * 5,
      'GLD': 190 + Math.random() * 5,
      'USOIL': 75 + Math.random() * 3
    };
    return prices[symbol] || 50000;
  };

  // Debug function for trade execution
  window.debugTradeExecution = function() {
    const component = window.reactComponent;
    if (!component) {
      console.error('❌ React component not available');
      return;
    }
    
    const state = component.state;
    console.log('🔧 Trade Execution Debug:');
    console.log('Current Price:', getCurrentPrice());
    console.log('Order Side:', state.orderSide);
    console.log('Order Quantity:', state.orderQuantity);
    console.log('Order Type:', state.orderType);
    console.log('Trading Rules:', state.tradingRules);
    console.log('Balance Tracker:', state.balanceTracker);
    console.log('Current Balance:', state.balance);
  };
  
  // Make current instances available for debugging
  window.makeAvailableGlobally = (component) => {
    window.reactComponent = component;
    window.tradingRules = component.state.tradingRules;
    window.balanceTracker = component.state.balanceTracker;
  };
}

const Trading = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const chartRef = useRef(null);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [accountSize, setAccountSize] = useState('5K');
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSD');
  const [timeframe, setTimeframe] = useState('D');
  const [balance, setBalance] = useState(getAccountBalance('5K'));
  const [equity, setEquity] = useState(getAccountBalance('5K'));
  const [positions, setPositions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tradeHistory, setTradeHistory] = useState([]);
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderType, setOrderType] = useState('market');
  const [orderSide, setOrderSide] = useState('buy');
  const [orderQuantity, setOrderQuantity] = useState(0.01);
  const [orderPrice, setOrderPrice] = useState(0);
  const [tradingRules, setTradingRules] = useState(null);
  const [violations, setViolations] = useState([]);
  const [tradingDisabled, setTradingDisabled] = useState(false);
  const [balanceTracker, setBalanceTracker] = useState(null);

  // Check for challenge failure after balance updates
  const checkChallengeFailure = () => {
    if (!selectedChallenge || !tradingRules) return;
    
    const initialBalance = getAccountBalance(parseAccountSize(selectedChallenge.accountSize));
    const maxLossAmount = initialBalance * 0.10; // 10% max loss
    const minAllowedBalance = initialBalance - maxLossAmount;
    
    console.log('🔍 Challenge Failure Check:', {
      initialBalance,
      maxLossAmount,
      minAllowedBalance,
      currentBalance: balance,
      hasFailed: balance < minAllowedBalance,
      openPositions: positions.length,
      hasOpenPositions: positions.length > 0
    });
    
    // Only show failure popup if:
    // 1. Balance is below threshold
    // 2. No open positions (all trades closed)
    if (balance < minAllowedBalance && positions.length === 0) {
      console.log('❌ Challenge Failed! Balance below max loss threshold and no open positions');
      handleChallengeFailure();
    }
  };

  // Handle challenge failure
  const handleChallengeFailure = () => {
    // Show confirmation dialog
    const confirmFailure = window.confirm('You have failed the challenge ;(');
    
    if (confirmFailure) {
      // Mark challenge as failed in localStorage
      const challenges = JSON.parse(localStorage.getItem('obsidian_challenges') || '[]');
      const failedChallenge = challenges.find(c => c.id === selectedChallenge.id);
      
      if (failedChallenge) {
        failedChallenge.status = 'FAILED';
        failedChallenge.failedAt = new Date().toISOString();
        localStorage.setItem('obsidian_challenges', JSON.stringify(challenges));
      }
      
      // Redirect to accounts page
      navigate('/app/accounts');
    }
  };

  // Trading symbols
  const symbols = [
    { symbol: 'BTCUSD', name: 'Bitcoin/USD', category: 'Crypto' },
    { symbol: 'ETHUSD', name: 'Ethereum/USD', category: 'Crypto' },
    { symbol: 'SOLUSD', name: 'Solana/USD', category: 'Crypto' },
    { symbol: 'APTUSD', name: 'APTOS/USD', category: 'Crypto' },
    { symbol: 'EURUSD', name: 'Euro/USD', category: 'Forex' },
    { symbol: 'GBPUSD', name: 'British Pound/USD', category: 'Forex' },
    { symbol: 'SPY', name: 'S&P 500 ETF', category: 'Stocks' },
    { symbol: 'AAPL', name: 'Apple Inc.', category: 'Stocks' },
    { symbol: 'GLD', name: 'Gold ETF', category: 'Commodities' },
    { symbol: 'USOIL', name: 'Crude Oil', category: 'Commodities' }
  ];

  const timeframes = [
    { value: '1', label: '1 Minute' },
    { value: '5', label: '5 Minutes' },
    { value: '15', label: '15 Minutes' },
    { value: '60', label: '1 Hour' },
    { value: '240', label: '4 Hours' },
    { value: 'D', label: '1 Day' },
    { value: 'W', label: '1 Week' }
  ];

  // Initialize trading rules engine
  const initializeTradingRules = (challenge) => {
    if (!challenge) return;
    
    const rules = new TradingRulesEngine({
      accountSize: challenge.accountSize,
      profitTarget: challenge.profitTarget,
      maxLoss: challenge.maxLoss,
      maxDailyLoss: challenge.maxDailyLoss,
      minTradingDays: challenge.minTradingDays,
      leverage: challenge.leverage
    });
    
    setTradingRules(rules);
    console.log('🎯 Trading rules initialized:', rules.getStatus());
    
    // Make rules available globally for testing
    if (typeof window !== 'undefined') {
      window.tradingRules = rules;
      window.makeAvailableGlobally({ state: { tradingRules: rules, balanceTracker } });
    }
  };

  // Load trading data from Supabase
  const loadTradingData = async () => {
    try {
      console.log('🔄 Loading trading data...');
      const currentUserId = await tradingDataService.getCurrentUserId();
      if (!currentUserId) {
        console.error('❌ No user logged in');
        setIsLoading(false);
        return;
      }
      
      console.log('✅ User ID found:', currentUserId);
      setUserId(currentUserId);
      
      // Extract account size from challenge
      let currentAccountSize = '5K'; // Default
      if (selectedChallenge && selectedChallenge.accountSize) {
        currentAccountSize = parseAccountSize(selectedChallenge.accountSize);
        setAccountSize(currentAccountSize);
      }
      
      console.log('📊 Using account size:', currentAccountSize);
      
      const result = await tradingDataService.loadTradingData(currentUserId, currentAccountSize);
      if (result.success) {
        const data = result.data;
        console.log('📊 Trading data loaded:', {
          accountSize: currentAccountSize,
          balance: data.balance,
          equity: data.equity,
          positionsCount: data.positions.length,
          ordersCount: data.orders.length,
          tradeHistoryCount: data.tradeHistory.length
        });
        
        setBalance(data.balance);
        setEquity(data.equity);
        setPositions(data.positions);
        setOrders(data.orders);
        setTradeHistory(data.tradeHistory);
        
        // Update account size if loaded from database
        if (data.accountSize && data.accountSize !== accountSize) {
          setAccountSize(data.accountSize);
        }
        
        // Reinitialize balance tracker with loaded balance
        if (balanceTracker) {
          balanceTracker.resetBalance(data.balance);
          console.log('💰 Balance tracker reset to loaded balance:', data.balance);
        } else {
          // Initialize balance tracker if it doesn't exist
          const tracker = new BalanceTracker(data.balance);
          setBalanceTracker(tracker);
          console.log('💰 Balance tracker initialized with loaded balance:', data.balance);
        }
      } else {
        console.error('❌ Failed to load trading data:', result.error);
      }
    } catch (error) {
      console.error('❌ Error loading trading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Save trading data to Supabase
  const saveTradingData = async () => {
    if (!userId) return;
    
    try {
      console.log('💾 Saving trading data...', {
        accountSize,
        balance,
        equity,
        positionsCount: positions.length,
        ordersCount: orders.length,
        tradeHistoryCount: tradeHistory.length
      });
      
      const result = await tradingDataService.saveTradingData(userId, {
        accountSize,
        balance,
        equity,
        positions,
        orders,
        tradeHistory
      });
      
      if (result.success) {
        console.log('✅ Trading data saved successfully');
        
        // Sync with smart contract after saving
        await syncWithSmartContract();
      } else {
        console.error('❌ Failed to save trading data:', result.error);
      }
    } catch (error) {
      console.error('❌ Error saving trading data:', error);
    }
  };

  // Sync trading data with smart contract
  const syncWithSmartContract = async () => {
    if (!userId) return;
    
    try {
      console.log('🔗 Syncing with smart contract...');
      
      const tradingData = {
        accountSize,
        balance,
        equity,
        positions,
        orders,
        tradeHistory
      };
      
      const syncResult = await leaderboardService.syncWithSmartContract(userId, tradingData);
      
      if (syncResult.success) {
        console.log('✅ Successfully synced with smart contract');
      } else {
        console.warn('⚠️ Smart contract sync failed, but trading data was saved');
      }
    } catch (error) {
      console.error('❌ Error syncing with smart contract:', error);
    }
  };

  useEffect(() => {
    // Load trading data on component mount
    loadTradingData();
  }, []);

  // Initialize challenge after data is loaded
  useEffect(() => {
    if (!isLoading && userId) {
      initializeChallenge();
    }
  }, [isLoading, userId]);

  // Initialize challenge after data is loaded
  const initializeChallenge = () => {
    let challenge = null;
    if (location.state?.challenge) {
      challenge = location.state.challenge;
    } else {
      // Try to get from recent challenge
      const stored = localStorage.getItem('obsidian_challenges');
      if (stored) {
        const challenges = JSON.parse(stored);
        if (challenges.length > 0) {
          challenge = challenges[challenges.length - 1];
        }
      }
    }
    
    if (challenge) {
      setSelectedChallenge(challenge);
      // Extract and set account size
      const size = parseAccountSize(challenge.accountSize);
      setAccountSize(size);
      
      // Only set initial balance if no saved balance exists
      const correctBalance = getAccountBalance(size);
      console.log('🔍 Balance check:', {
        correctBalance,
        currentBalance: balance,
        currentEquity: equity,
        isInitialBalance: balance === correctBalance && equity === correctBalance
      });
      
      if (balance === correctBalance && equity === correctBalance) {
        // Balance is still at initial value, set it from challenge
        setBalance(correctBalance);
        setEquity(correctBalance);
        console.log('💰 Setting initial balance from challenge:', correctBalance);
      } else {
        console.log('💰 Keeping saved balance:', { balance, equity });
      }
      
      // Initialize balance tracker with current balance (only if not already initialized)
      if (!balanceTracker) {
        const currentBalanceForTracker = balance || correctBalance;
        const tracker = new BalanceTracker(currentBalanceForTracker);
        setBalanceTracker(tracker);
        console.log('💰 Balance tracker initialized with:', currentBalanceForTracker);
        
        // Make balance tracker available globally for debugging
        if (typeof window !== 'undefined') {
          window.balanceTracker = tracker;
          window.makeAvailableGlobally({ state: { tradingRules, balanceTracker: tracker } });
        }
      } else {
        console.log('💰 Balance tracker already exists, keeping current balance:', balanceTracker.getCurrentBalance());
      }
      
      // Initialize trading rules
      initializeTradingRules(challenge);
    }

    // Initialize TradingView widget
    initTradingView();

    // Simulate real-time price updates
    const priceInterval = setInterval(() => {
      updatePrices();
    }, 3000);

    return () => clearInterval(priceInterval);
  };

  useEffect(() => {
    // Reload trading data when challenge or account size changes
    if (userId) {
      loadTradingData();
    }
  }, [selectedChallenge, accountSize]);

  // Auto-save trading data when important values change
  useEffect(() => {
    if (!isLoading && userId) {
      saveTradingData();
    }
  }, [balance, equity, positions, orders, tradeHistory]);

  useEffect(() => {
    // Reinitialize chart when timeframe or symbol changes
    if (selectedSymbol && timeframe) {
      initTradingView();
    }
  }, [selectedSymbol, timeframe]);

  const initTradingView = () => {
    if (typeof window !== 'undefined' && window.TradingView) {
      // Clear previous chart
      const container = document.getElementById('tradingview_chart');
      if (container) {
        container.innerHTML = '';
      }
      
      console.log('Initializing TradingView with:', { symbol: selectedSymbol, interval: timeframe });
      
      new window.TradingView.widget({
        container_id: 'tradingview_chart',
        width: '100%',
        height: '100%',
        symbol: selectedSymbol,
        interval: timeframe,
        timezone: 'Etc/UTC',
        theme: 'dark',
        style: '1',
        locale: 'en',
        toolbar_bg: '#1e1e1e',
        enable_publishing: false,
        hide_top_toolbar: false,
        hide_legend: false,
        save_image: false,
        container_style: 'position: absolute; width: 100%; height: 100%;',
        studies: [
          'Volume@tv-basicstudies',
          'MACD@tv-basicstudies'
        ],
        disabled_features: [
          'use_localstorage_for_settings',
          'volume_force_overlay',
          'header_symbol_search',
          'header_compare',
          'header_screenshot',
          'header_settings',
          'header_undo_redo'
        ],
        enabled_features: [
          'study_templates'
        ],
        overrides: {
          'paneProperties.background': '#0d1117',
          'paneProperties.vertGridProperties.color': '#1c2128',
          'paneProperties.horzGridProperties.color': '#1c2128',
          'symbolWatermarkProperties.transparency': 90,
          'scalesProperties.textColor': '#58a6ff',
          'mainSeriesProperties.candleStyle.wickUpColor': '#3fb950',
          'mainSeriesProperties.candleStyle.wickDownColor': '#f85149',
          'mainSeriesProperties.candleStyle.upColor': '#3fb950',
          'mainSeriesProperties.candleStyle.downColor': '#f85149',
          'mainSeriesProperties.candleStyle.borderUpColor': '#3fb950',
          'mainSeriesProperties.candleStyle.borderDownColor': '#f85149'
        }
      });
    } else {
      console.error('TradingView widget not available');
    }
  };

  const updatePrices = () => {
    // Simulate price updates for positions
    setPositions(prev => {
      const updatedPositions = prev.map(position => {
        const newCurrentPrice = position.currentPrice * (1 + (Math.random() - 0.5) * 0.002);
        const pnl = TradingCalculator.calculatePnL(position, newCurrentPrice);
        
        return {
          ...position,
          currentPrice: newCurrentPrice,
          pnl
        };
      });

      // Update equity based on total PnL (balance stays the same during price updates)
      const totalPnL = updatedPositions.reduce((sum, pos) => sum + pos.pnl, 0);
      // Balance should remain unchanged during price updates
      // Only equity changes based on unrealized PnL
      const currentEquity = balance + totalPnL;
      setEquity(currentEquity);

      // Check for violations if trading rules are initialized
      if (tradingRules) {
        // Update rules engine with current PnL
        const status = tradingRules.getStatus();
        
        // Update trading status based on violations
        if (status.tradingDisabled !== tradingDisabled) {
          setTradingDisabled(status.tradingDisabled);
          setViolations(status.violations);
          
          if (status.tradingDisabled) {
            console.warn('⚠️ Trading disabled due to rule violations:', status.violations);
          }
        }
      }

      return updatedPositions;
    });
  };

  const handlePlaceOrder = () => {
    if (!tradingRules || tradingDisabled) {
      console.error('❌ Trading is disabled due to rule violations');
      return;
    }

    const currentPrice = getCurrentPrice();
    
    // Find existing position in same symbol for potential reversal
    const existingPosition = positions.find(p => p.symbol === selectedSymbol);
    
    // Validate trade logic with TradingView standards
    const validation = TradingCalculator.validateTradeLogic({
      side: orderSide,
      quantity: orderQuantity,
      type: orderType,
      price: orderType === 'market' ? currentPrice : orderPrice
    }, positions);
    
    if (!validation.valid) {
      console.error('❌ Trade validation failed:', validation.errors);
      setViolations(validation.errors);
      return;
    }

    // Check margin requirements against trading rules with pyramiding
    const rulesValidation = tradingRules.validateTrade('open', orderQuantity, currentPrice, orderSide);
    
    if (!rulesValidation.allowed) {
      console.error('❌ Trade not allowed by rules:', rulesValidation.violations);
      setViolations(rulesValidation.violations);
      return;
    }

    // Process trade execution with TradingView-style position reversal
    const execution = TradingCalculator.processTradeExecution({
      side: orderSide,
      quantity: orderQuantity,
      type: orderType,
      price: orderType === 'market' ? currentPrice : orderPrice
    }, currentPrice, tradingRules.parseLeverage(), existingPosition);

    const order = {
      id: Date.now(),
      symbol: selectedSymbol,
      type: orderType,
      side: orderSide,
      quantity: execution.actualQuantity,
      price: execution.executionPrice,
      timestamp: new Date().toISOString(),
      status: 'filled',
      commission: execution.commission,
      marginReturned: execution.marginReturned || 0
    };

    // Process position through rules engine for pyramiding tracking
    tradingRules.processTrade({
      type: 'open',
      side: orderSide,
      quantity: execution.actualQuantity,
      entryPrice: execution.executionPrice,
      exitPrice: null,
      commission: execution.commission
    });

    // Create position for filled orders
    if (order.type === 'market') {
      const position = {
        id: Date.now(),
        symbol: order.symbol,
        side: order.side,
        quantity: order.quantity,
        entryPrice: order.price,
        currentPrice: order.price,
        pnl: 0,
        timestamp: order.timestamp,
        commission: execution.commission
      };
      setPositions(prev => [...prev, position]);

      // Add to trade history
      const trade = {
        ...order,
        pnl: 0,
        timestamp: order.timestamp
      };
      setTradeHistory(prev => [trade, ...prev]);

      // Update balance using balance tracker
      if (balanceTracker) {
        const transaction = balanceTracker.recordPositionOpen(
          order.symbol,
          order.side,
          order.quantity,
          order.price,
          execution.marginRequired,
          execution.commission
        );
        
        // If margin was returned from position reversal, add it back
        if (execution.marginReturned > 0) {
          transaction.balanceAfter += execution.marginReturned;
          console.log('💰 Margin returned from position reversal:', execution.marginReturned);
        }
        
        setBalance(transaction.balanceAfter);
        console.log('💰 Balance updated after position open:', {
          previousBalance: balanceTracker.getCurrentBalance(),
          newBalance: transaction.balanceAfter,
          marginUsed: execution.marginRequired,
          commission: execution.commission,
          marginReturned: execution.marginReturned || 0,
          totalCost: execution.totalCost
        });
        
        // Check for challenge failure after balance update
        checkChallengeFailure();
      } else {
        // Fallback if balance tracker not initialized
        setBalance(prev => {
          const newBalance = prev - execution.totalCost;
          console.log('💰 Balance Update (fallback - position open):', {
            previousBalance: prev,
            totalCost: execution.totalCost,
            newBalance
          });
          
          // Check for challenge failure after balance update
          setTimeout(() => checkChallengeFailure(), 100);
          return newBalance;
        });
      }
      
      console.log('✅ Position opened:', {
        symbol: order.symbol,
        side: order.side,
        sideDescription: orderSide === 'buy' ? 'LONG (profit when price goes UP)' : 'SHORT (profit when price goes DOWN)',
        quantity: order.quantity,
        entryPrice: order.price,
        marginUsed: execution.marginRequired,
        commission: execution.commission,
        marginReturned: execution.marginReturned || 0,
        totalCost: execution.totalCost,
        expectedBehavior: orderSide === 'buy' 
          ? 'Price ↑ = Profit, Price ↓ = Loss'
          : 'Price ↑ = Loss, Price ↓ = Profit',
        pyramidingInfo: rulesValidation.pyramidingInfo
      });
    }

    setOrders(prev => [order, ...prev]);
    setShowOrderForm(false);
    setViolations([]);
  };

  const handleClosePosition = (positionId) => {
    if (!tradingRules) {
      console.error('❌ Trading rules not initialized');
      return;
    }

    const position = positions.find(p => p.id === positionId);
    if (position) {
      const currentPrice = getCurrentPrice();
      
      // Process position closure with correct PnL calculation
      const closure = TradingCalculator.processPositionClosure(position, currentPrice);
      
      // Process trade through rules engine
      const tradeResult = tradingRules.processTrade({
        type: 'close',
        side: position.side,
        quantity: position.quantity,
        entryPrice: position.entryPrice,
        exitPrice: closure.exitPrice,
        commission: closure.commission
      });

      // Add to trade history
      const trade = {
        id: Date.now(),
        symbol: position.symbol,
        type: 'market',
        side: position.side === 'buy' ? 'sell' : 'buy',
        quantity: position.quantity,
        price: closure.exitPrice,
        pnl: closure.netPnL,
        commission: closure.commission,
        timestamp: new Date().toISOString()
      };
      setTradeHistory(prev => [trade, ...prev]);

      // Update balance using balance tracker
      if (balanceTracker) {
        const transaction = balanceTracker.recordPositionClose(
          position.symbol,
          position.side,
          position.quantity,
          position.entryPrice,
          closure.exitPrice,
          closure.marginReturned,
          closure.commission,
          closure.pnl
        );
        setBalance(transaction.balanceAfter);
        console.log('💰 Balance updated after position close:', {
          previousBalance: balanceTracker.getCurrentBalance(),
          newBalance: transaction.balanceAfter,
          marginReturned: closure.marginReturned,
          commission: closure.commission,
          pnl: closure.pnl
        });
        
        // Check for challenge failure after balance update
        checkChallengeFailure();
      } else {
        // Fallback if balance tracker not initialized
        setBalance(prev => {
          const newBalance = prev + closure.netPnL;
          console.log('💰 Balance Update (fallback - position close):', {
            previousBalance: prev,
            netPnL: closure.netPnL,
            newBalance
          });
          
          // Check for challenge failure after balance update
          setTimeout(() => checkChallengeFailure(), 100);
          return newBalance;
        });
      }

      // Update equity based on total PnL
      const status = tradingRules.getStatus();
      setEquity(status.currentEquity);

      // Update violations and trading status
      setViolations(status.violations);
      setTradingDisabled(status.tradingDisabled);

      // Remove position
      setPositions(prev => prev.filter(p => p.id !== positionId));
      
      console.log('✅ Position closed:', {
        symbol: position.symbol,
        side: position.side,
        sideDescription: position.side === 'buy' ? 'LONG POSITION' : 'SHORT POSITION',
        entryPrice: position.entryPrice,
        exitPrice: closure.exitPrice,
        priceDirection: closure.exitPrice > position.entryPrice ? 'UP ↑' : 'DOWN ↓',
        grossPnL: closure.pnl,
        commission: closure.commission,
        netPnL: closure.netPnL,
        marginReturned: closure.marginReturned,
        totalReturn: closure.totalReturn,
        result: closure.netPnL >= 0 ? 'PROFIT' : 'LOSS',
        explanation: position.side === 'buy' 
          ? closure.exitPrice > position.entryPrice 
            ? 'Price went UP as expected for LONG → Profit'
            : 'Price went DOWN against LONG → Loss'
          : closure.exitPrice < position.entryPrice
            ? 'Price went DOWN as expected for SHORT → Profit'
            : 'Price went UP against SHORT → Loss',
        totalPnL: tradeResult.totalPnL,
        violations: status.violations
      });

      // Check if challenge is complete
      if (status.profitTargetReached) {
        console.log('🎉 Profit target reached! Challenge completed!');
      } else if (status.maxLossReached) {
        console.log('❌ Maximum loss reached! Challenge failed!');
      }
    }
  };

  const getCurrentPrice = () => {
    // Simulate current price based on symbol
    const basePrices = {
      'BTCUSD': 45000 + Math.random() * 2000,
      'ETHUSD': 3000 + Math.random() * 200,
      'EURUSD': 1.08 + Math.random() * 0.02,
      'GBPUSD': 1.27 + Math.random() * 0.02,
      'SPY': 450 + Math.random() * 10,
      'AAPL': 180 + Math.random() * 5,
      'GLD': 180 + Math.random() * 5,
      'USOIL': 75 + Math.random() * 3
    };
    return basePrices[selectedSymbol] || 100;
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  const InverseformatNumber = (num) => {
    const opposite = -num;
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(opposite);
  };

  const formatPercent = (num) => {
    return `${num >= 0 ? '' : '-'}${num.toFixed(2)}%`;
  };

  const InverseformatPercent = (num) => {
    return `${num >= 0 ? '-' : ''}${num.toFixed(2)}%`;
  };

  // Get trading rules status
  const getTradingStatus = () => {
    if (!tradingRules) return null;
    return tradingRules.getStatus();
  };

  return (
    <div className="trading-page">
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner">Loading trading data...</div>
        </div>
      )}
      <div className="trading-header">
        <div className="header-left">
          <button className="back-btn" onClick={() => navigate('/app/accounts')}>
            ← Back to Accounts
          </button>
          {selectedChallenge && (
            <div className="challenge-info">
              <h3>{selectedChallenge.step} - {selectedChallenge.accountSize}</h3>
              <span className="challenge-status">{selectedChallenge.status}</span>
              <span className="account-size-display">Account Size: ${getAccountBalance(accountSize).toLocaleString()}</span>
              
              {/* Trading Rules Status */}
              {getTradingStatus() && (
                <div className="trading-rules-status">
                  <div className="rule-item">
                    <span className="rule-label">Profit Target:</span>
                    <span className="rule-value">${(getAccountBalance(accountSize) * 0.10).toLocaleString()} (10%)</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-label">Max Loss:</span>
                    <span className="rule-value">${(getAccountBalance(accountSize) * 0.10).toLocaleString()} (10%)</span>
                  </div>
                </div>
              )}
              
              {/* Violations Alert */}
              {violations.length > 0 && (
                <div className="violations-alert">
                  <strong>⚠️ Trading Violations:</strong>
                  <ul>
                    {violations.map((violation, index) => (
                      <li key={index}>{violation}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="header-center">
          <div className="symbol-selector">
            <select 
              value={selectedSymbol} 
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="symbol-select"
            >
              {symbols.map(symbol => (
                <option key={symbol.symbol} value={symbol.symbol}>
                  {symbol.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="header-right">
          <div className="account-info">
            <div className="balance-info">
              <span className="label">Balance:</span>
              <span className="balance">${formatNumber(balance)}</span>
            </div>
            <div className="equity-info">
              <span className="label">Equity:</span>
              <span className="equity">${formatNumber(equity)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="trading-main">
        <div className="chart-section">
          <div className="chart-header">
            <div className="timeframe-selector">
              {timeframes.map(tf => (
                <button
                  key={tf.value}
                  className={`timeframe-btn ${timeframe === tf.value ? 'active' : ''}`}
                  onClick={() => setTimeframe(tf.value)}
                >
                  {tf.label}
                </button>
              ))}
            </div>
            <div className="chart-tools">
              <button className="tool-btn">📊</button>
              <button className="tool-btn">📈</button>
              <button className="tool-btn">⚙️</button>
            </div>
          </div>
          <div className="chart-container">
            <div id="tradingview_chart"></div>
          </div>
        </div>

        <div className="trading-sidebar">
          <div className="order-panel">
            <div className="order-tabs">
              <button 
                className={`tab ${orderSide === 'buy' ? 'active' : ''}`}
                onClick={() => setOrderSide('buy')}
              >
                Sell/Short
              </button>
              <button 
                className={`tab ${orderSide === 'sell' ? 'active' : ''}`}
                onClick={() => setOrderSide('sell')}
              >
                Buy/Long
              </button>
            </div>

            <div className="order-form">
              <div className="form-group">
                <label>Order Type</label>
                <select 
                  value={orderType} 
                  onChange={(e) => setOrderType(e.target.value)}
                  className="form-input"
                >
                  <option value="market">Market</option>
                  <option value="limit">Limit</option>
                  <option value="stop">Stop</option>
                </select>
              </div>

              {orderType !== 'market' && (
                <div className="form-group">
                  <label>Price</label>
                  <input
                    type="number"
                    value={orderPrice}
                    onChange={(e) => setOrderPrice(parseFloat(e.target.value))}
                    className="form-input"
                    placeholder="Enter price"
                  />
                </div>
              )}

              <div className="form-group">
                <label>Quantity (Lots)</label>
                <input
                  type="number"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(parseFloat(e.target.value))}
                  className="form-input"
                  step="0.01"
                  min="0.01"
                />
              </div>

              <button 
                className={`place-order-btn ${orderSide} ${tradingDisabled ? 'disabled' : ''}`}
                onClick={handlePlaceOrder}
                disabled={tradingDisabled}
              >
                {tradingDisabled ? 'Trading Disabled' : `${orderSide === 'buy' ? 'Sell' : 'Buy'} ${selectedSymbol}`}
              </button>
            </div>
          </div>

          <div className="positions-panel">
            <h3>Positions ({positions.length})</h3>
            <div className="positions-list">
              {positions.length === 0 ? (
                <p className="no-positions">No open positions</p>
              ) : (
                positions.map(position => (
                  <div key={position.id} className="position-item">
                    <div className="position-header">
                      <span className="symbol">{position.symbol}</span>
                      <span className={`side ${position.side}`}>
                        {position.side === 'buy' ? 'SHORT' : 'LONG'}
                      </span>
                      <button 
                        className="close-btn"
                        onClick={() => handleClosePosition(position.id)}
                      >
                        Close
                      </button>
                    </div>
                    <div className="position-details">
                      <div className="position-explanation">
                        <small>
                          {position.side === 'buy' 
                            ? '📉 SHORT: Profit when price goes DOWN'
                            : '📈 LONG: Profit when price goes UP'
                          }
                        </small>
                      </div>
                      <div className="detail-row">
                        <span>Size:</span>
                        <span>{position.quantity}</span>
                      </div>
                      <div className="detail-row">
                        <span>Entry:</span>
                        <span>${formatNumber(position.entryPrice)}</span>
                      </div>
                      <div className="detail-row">
                        <span>Current:</span>
                        <span className={position.currentPrice > position.entryPrice ? (position.side === "sell" ? 'price-up' : 'price-down') : (position.side === "buy" ? 'price-up' : 'price-down')}>
                          ${formatNumber(position.currentPrice)} 
                          {position.currentPrice > position.entryPrice ? ' ↑' : ' ↓'}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span>PnL:</span>
                        <span className={`pnl ${position.side === "sell" ? (position.pnl >= 0 ? 'loss': 'profit'): (position.pnl < 0 ? 'profit': 'loss')}`}>
                          {/* ${position.pnl <0 ? InverseformatNumber(position.pnl) : formatNumber(position.pnl)} ${ position.pnl <0 ? InverseformatPercent(position.pnl / (position.entryPrice * position.quantity) * 100) : formatPercent(position.pnl / (position.entryPrice * position.quantity) * 100)} */}
                          {position.side === "sell" ? InverseformatNumber(position.pnl) : InverseformatNumber(position.pnl)} {position.side === "sell" ? InverseformatPercent(position.pnl / (position.entryPrice * position.quantity) * 100) : InverseformatPercent(position.pnl / (position.entryPrice * position.quantity) * 100)}
                        </span>
                      </div>
                      {/* <div className="detail-row"> */}
                        {/* <span>Result:</span> */}
                        {/* <span className={`result ${position.pnl >= 0 ? 'loss' : 'profit'}`}>
                          {position.pnl >= 0 ? '❌ LOSS' : '✅ PROFIT'}
                          {position.side === 'buy' 
                            ? position.currentPrice > position.entryPrice 
                              ? ' (Price ↓ against)'
                              : ' (Price ↑ as expected)'
                            : position.currentPrice < position.entryPrice
                              ? ' (Price ↑ against)'
                              : ' (Price ↓ as expected)'
                          }
                        </span> */}
                      {/* </div> */}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="trading-footer">
        <div className="trade-history-panel">
          <h3>Recent Trades</h3>
          <div className="trade-history-list">
            {[...tradeHistory].slice(0, 10).reverse().map(trade => (
              <div key={trade.id} className="trade-item">
                <span className="trade-price">${formatNumber(trade.price)}</span>
                <span className="trade-quantity">{trade.quantity}</span>
                <span className="trade-time">{new Date(trade.timestamp).toLocaleTimeString()}</span>
                <span className={`trade-side ${trade.side === "buy" ? "sell" : "buy"}`}>{(trade.side === "buy" ? "sell" : "buy").toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trading;

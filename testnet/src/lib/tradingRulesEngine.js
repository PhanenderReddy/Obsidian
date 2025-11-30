// Trading Rules Engine - Implements smart contract business logic
export class TradingRulesEngine {
  constructor(challengeConfig) {
    this.config = challengeConfig;
    this.initialBalance = this.getInitialBalance();
    this.dailyPnL = 0;
    this.totalPnL = 0;
    this.tradingDays = 0;
    this.lastTradingDate = null;
    this.maxDailyLossReached = false;
    this.maxLossReached = false;
    this.profitTargetReached = false;
    
    // TradingView pyramiding controls
    this.pyramidingLimit = this.config.pyramiding || 1; // Default TradingView behavior
    this.currentPyramidingCount = { buy: 0, sell: 0 };
    this.lastPositionSide = null;
    
    // Initialize daily tracking
    this.resetDailyPnL();
  }

  getInitialBalance() {
    // Extract numeric value from account size (e.g., "5K" -> 5000)
    const accountSize = this.config.accountSize || '5K';
    const sizeMap = {
      '5K': 5000,
      '10K': 10000,
      '25K': 25000,
      '50K': 50000,
      '100K': 100000
    };
    return sizeMap[accountSize.replace(/[$,\s]/g, '').toUpperCase()] || 5000;
  }

  parsePercentage(percentStr) {
    if (!percentStr || percentStr === '-') return null;
    const cleanStr = percentStr.replace('%', '').trim();
    const parsed = parseFloat(cleanStr);
    return isNaN(parsed) ? null : parsed / 100;
  }

  getProfitTarget() {
    const profitTarget = this.parsePercentage(this.config.profitTarget);
    return profitTarget ? this.initialBalance * profitTarget : null;
  }

  getMaxLoss() {
    const maxLoss = this.parsePercentage(this.config.maxLoss);
    return maxLoss ? this.initialBalance * maxLoss : null;
  }

  getMaxDailyLoss() {
    const maxDailyLoss = this.parsePercentage(this.config.maxDailyLoss);
    return maxDailyLoss ? this.initialBalance * maxDailyLoss : null;
  }

  getMinTradingDays() {
    if (!this.config.minTradingDays || this.config.minTradingDays === '-') return null;
    const daysStr = this.config.minTradingDays.toString();
    return parseInt(daysStr.replace(/\D/g, '')) || null;
  }

  // Check if trade is allowed based on rules with pyramiding
  validateTrade(tradeType, quantity, price, side = null) {
    const violations = [];

    // Check if maximum loss already reached
    if (this.maxLossReached) {
      violations.push('Maximum loss limit reached - trading disabled');
    }

    // Check if daily loss limit reached
    if (this.maxDailyLossReached) {
      violations.push('Daily loss limit reached - trading disabled');
    }

    // Check if profit target already reached
    if (this.profitTargetReached) {
      violations.push('Profit target reached - trading completed');
    }

    // TradingView pyramiding validation - DISABLED
    // Pyramiding limits have been removed to allow unlimited position opening
    if (false && side && this.pyramidingLimit > 0) {
      if (this.lastPositionSide === side && this.currentPyramidingCount[side] >= this.pyramidingLimit) {
        violations.push(`Pyramiding limit reached: ${this.currentPyramidingCount[side]}/${this.pyramidingLimit} ${side} positions`);
      }
    }

    // Calculate potential margin requirement
    const marginRequired = this.calculateMarginRequirement(tradeType, quantity, price);
    const currentEquity = this.initialBalance + this.totalPnL;
    
    if (marginRequired > currentEquity) {
      violations.push('Insufficient margin for trade');
    }

    return {
      allowed: violations.length === 0,
      violations,
      marginRequired,
      currentEquity,
      pyramidingInfo: {
        limit: this.pyramidingLimit,
        current: side ? this.currentPyramidingCount[side] : 0,
        side
      }
    };
  }

  calculateMarginRequirement(tradeType, quantity, price) {
    // Simplified margin calculation based on leverage
    const leverage = this.parseLeverage();
    const positionValue = quantity * price;
    return positionValue / leverage;
  }

  parseLeverage() {
    const leverageStr = this.config.leverage || '1:100';
    const match = leverageStr.match(/1:(\d+)/);
    return match ? parseInt(match[1]) : 100;
  }

  // Process a trade and update PnL with pyramiding tracking
  processTrade(trade) {
    const { type, side, quantity, entryPrice, exitPrice, commission = 0 } = trade;
    
    let pnl = 0;
    if (type === 'close') {
      // Calculate PnL for closed position
      if (side === 'buy') {
        pnl = (exitPrice - entryPrice) * quantity - commission;
      } else {
        pnl = (entryPrice - exitPrice) * quantity - commission;
      }
      
      // Check if we need to reset daily PnL (new day)
      this.checkAndResetDailyPnL();
      
      // Update tracking variables
      this.totalPnL += pnl;
      this.dailyPnL += pnl;
      
      // Reset pyramiding count when position is closed
      if (this.lastPositionSide === side) {
        this.currentPyramidingCount[side] = 0;
        this.lastPositionSide = null;
      }
      
      console.log('📊 Trade Processed:', {
        type,
        side,
        entryPrice,
        exitPrice,
        quantity,
        commission,
        pnl,
        totalPnL: this.totalPnL,
        dailyPnL: this.dailyPnL,
        maxDailyLoss: this.getMaxDailyLoss(),
        maxLoss: this.getMaxLoss(),
        pyramidingReset: side
      });
    } else if (type === 'open') {
      // Update pyramiding count for new position
      if (this.lastPositionSide === side) {
        this.currentPyramidingCount[side]++;
      } else {
        // Reset opposite side count and increment new side
        if (this.lastPositionSide) {
          this.currentPyramidingCount[this.lastPositionSide] = 0;
        }
        this.currentPyramidingCount[side] = 1;
        this.lastPositionSide = side;
      }
      
      console.log('📈 Position Opened:', {
        side,
        quantity,
        pyramidingCount: this.currentPyramidingCount[side],
        pyramidingLimit: this.pyramidingLimit
      });
    }

    // Check rule violations
    this.checkRuleViolations();

    return {
      pnl,
      totalPnL: this.totalPnL,
      dailyPnL: this.dailyPnL,
      violations: this.getCurrentViolations(),
      marginCall: this.isMarginCall(),
      tradingDisabled: this.isTradingDisabled(),
      pyramidingInfo: {
        limit: this.pyramidingLimit,
        current: this.currentPyramidingCount,
        lastSide: this.lastPositionSide
      }
    };
  }

  checkRuleViolations() {
    const maxLoss = this.getMaxLoss();
    const maxDailyLoss = this.getMaxDailyLoss();
    const profitTarget = this.getProfitTarget();

    // Check maximum loss
    if (maxLoss && this.totalPnL <= -maxLoss) {
      this.maxLossReached = true;
    }

    // Check daily loss
    if (maxDailyLoss && this.dailyPnL <= -maxDailyLoss) {
      this.maxDailyLossReached = true;
    }

    // Check profit target
    if (profitTarget && this.totalPnL >= profitTarget) {
      this.profitTargetReached = true;
    }
  }

  getCurrentViolations() {
    const violations = [];
    const maxLoss = this.getMaxLoss();
    const maxDailyLoss = this.getMaxDailyLoss();
    const profitTarget = this.getProfitTarget();

    if (maxLoss && this.totalPnL <= -maxLoss) {
      violations.push(`Maximum loss reached: $${Math.abs(this.totalPnL).toFixed(2)}`);
    }

    if (maxDailyLoss && this.dailyPnL <= -maxDailyLoss) {
      violations.push(`Daily loss reached: $${Math.abs(this.dailyPnL).toFixed(2)}`);
    }

    if (profitTarget && this.totalPnL >= profitTarget) {
      violations.push(`Profit target reached: $${this.totalPnL.toFixed(2)}`);
    }

    return violations;
  }

  isMarginCall() {
    const currentEquity = this.initialBalance + this.totalPnL;
    const marginCallLevel = this.initialBalance * 0.25; // 25% margin call
    return currentEquity <= marginCallLevel;
  }

  isTradingDisabled() {
    return this.maxLossReached || this.maxDailyLossReached || this.profitTargetReached || this.isMarginCall();
  }

  // Check if it's a new day and reset daily PnL if needed
  checkAndResetDailyPnL() {
    const today = new Date().toDateString();
    if (this.lastTradingDate !== today) {
      this.resetDailyPnL();
      this.lastTradingDate = today;
      console.log('📅 New trading day detected, daily PnL reset');
    }
  }

  // Reset daily PnL (called at start of new trading day)
  resetDailyPnL() {
    this.dailyPnL = 0;
    this.maxDailyLossReached = false;
    console.log('🔄 Daily PnL reset to 0');
  }

  // Manual reset for debugging
  forceResetDailyPnL() {
    console.log('🔧 Force resetting daily PnL for debugging...');
    this.resetDailyPnL();
  }

  // Update trading days
  updateTradingDays() {
    const today = new Date().toDateString();
    if (this.lastTradingDate !== today && this.hasTradedToday()) {
      this.tradingDays++;
      this.lastTradingDate = today;
      this.resetDailyPnL();
    }
  }

  hasTradedToday() {
    // This would be tracked by the main trading component
    return true; // Simplified for now
  }

  // Get current status
  getStatus() {
    const profitTarget = this.getProfitTarget();
    const maxLoss = this.getMaxLoss();
    const maxDailyLoss = this.getMaxDailyLoss();
    const minTradingDays = this.getMinTradingDays();

    return {
      initialBalance: this.initialBalance,
      currentEquity: this.initialBalance + this.totalPnL,
      totalPnL: this.totalPnL,
      dailyPnL: this.dailyPnL,
      tradingDays: this.tradingDays,
      profitTarget,
      maxLoss,
      maxDailyLoss,
      minTradingDays,
      profitTargetReached: this.profitTargetReached,
      maxLossReached: this.maxLossReached,
      maxDailyLossReached: this.maxDailyLossReached,
      violations: this.getCurrentViolations(),
      tradingDisabled: this.isTradingDisabled(),
      marginCall: this.isMarginCall(),
      progress: {
        profitTargetProgress: profitTarget ? (this.totalPnL / profitTarget) * 100 : 0,
        maxLossProgress: maxLoss ? (Math.max(0, -this.totalPnL) / maxLoss) * 100 : 0,
        dailyLossProgress: maxDailyLoss ? (Math.max(0, -this.dailyPnL) / maxDailyLoss) * 100 : 0,
        tradingDaysProgress: minTradingDays ? (this.tradingDays / minTradingDays) * 100 : 0
      }
    };
  }
}

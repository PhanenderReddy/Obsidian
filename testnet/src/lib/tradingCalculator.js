// Trading Calculation Utilities - Fixes PnL calculations for buy/sell positions

export class TradingCalculator {
  // Calculate PnL for a position
  static calculatePnL(position, currentPrice) {
    const { side, entryPrice, quantity } = position;
    
    if (side === 'buy') {
      // Long position: Profit when price goes up
      return (currentPrice - entryPrice) * quantity;
    } else {
      // Short position: Profit when price goes down
      return (entryPrice - currentPrice) * quantity;
    }
  }

  // Calculate PnL percentage
  static calculatePnLPercentage(position, currentPrice) {
    const pnl = this.calculatePnL(position, currentPrice);
    const positionValue = position.entryPrice * position.quantity;
    return (pnl / positionValue) * 100;
  }

  // Calculate position size according to TradingView standards
  static calculatePositionSize(accountSize, riskAmount, riskPercentage, leverage = 100) {
    // TradingView position sizing logic
    let risk = riskAmount;
    
    // If risk is specified as percentage
    if (riskPercentage !== null && riskPercentage !== undefined) {
      risk = (riskPercentage / 100) * accountSize;
    }
    
    // Calculate maximum position size based on risk and leverage
    const maxPositionValue = accountSize * leverage;
    const riskAdjustedPositionSize = risk * leverage; // Risk * leverage gives position size
    
    return {
      positionSize: Math.min(riskAdjustedPositionSize, maxPositionValue),
      riskAmount: risk,
      marginRequired: riskAdjustedPositionSize / leverage
    };
  }

  // Calculate margin requirement based on leverage
  static calculateMarginRequired(quantity, price, leverage = 100) {
    const positionValue = quantity * price;
    return positionValue / leverage;
  }

  // Calculate commission
  static calculateCommission(quantity, price, commissionRate = 0.0002) {
    return quantity * price * commissionRate;
  }

  // Process trade execution with TradingView-style position reversal
  static processTradeExecution(order, currentPrice, leverage = 100, existingPosition = null) {
    const { side, quantity, type } = order;
    const price = type === 'market' ? currentPrice : order.price;
    
    // TradingView position reversal logic
    let actualQuantity = quantity;
    let marginReturned = 0;
    
    if (existingPosition && existingPosition.side !== side) {
      // Position reversal: add existing position size to new order
      actualQuantity = quantity + existingPosition.quantity;
      marginReturned = this.calculateMarginRequired(existingPosition.quantity, existingPosition.entryPrice, leverage);
      console.log('🔄 Position Reversal:', {
        existingSide: existingPosition.side,
        existingQuantity: existingPosition.quantity,
        newSide: side,
        newQuantity: quantity,
        totalQuantity: actualQuantity,
        marginReturned
      });
    }
    
    // Calculate margin requirement for actual quantity
    const marginRequired = this.calculateMarginRequired(actualQuantity, price, leverage);
    
    // Calculate commission based on actual quantity
    const commission = this.calculateCommission(actualQuantity, price);
    
    return {
      executionPrice: price,
      actualQuantity,
      marginRequired,
      commission,
      marginReturned,
      totalCost: marginRequired + commission - marginReturned
    };
  }

  // Process position closure
  static processPositionClosure(position, currentPrice) {
    const pnl = this.calculatePnL(position, currentPrice);
    const commission = this.calculateCommission(position.quantity, currentPrice);
    const netPnL = pnl - commission;
    
    // Return margin (this was deducted when opening position)
    const marginReturned = this.calculateMarginRequired(
      position.quantity, 
      position.entryPrice, 
      100 // Default leverage
    );
    
    return {
      pnl,
      commission,
      netPnL,
      marginReturned,
      totalReturn: marginReturned + netPnL, // This is what gets added back to balance
      exitPrice: currentPrice
    };
  }

  // Validate trade logic according to TradingView standards
  static validateTradeLogic(order, currentPositions = []) {
    const errors = [];
    
    // TradingView allows multiple positions in same direction (pyramiding)
    // Only validate basic trade requirements
    
    // Check quantity
    if (order.quantity <= 0) {
      errors.push('Quantity must be greater than 0');
    }
    
    // Check price for limit orders
    if (order.type === 'limit' && (!order.price || order.price <= 0)) {
      errors.push('Limit order price must be greater than 0');
    }
    
    // Check for sufficient margin (basic check)
    if (!order.price || order.price <= 0) {
      errors.push('Order price must be specified');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Format PnL with sign
  static formatPnL(pnl) {
    const sign = pnl >= 0 ? '+' : '';
    return `${sign}$${pnl.toFixed(2)}`;
  }

  // Format PnL percentage with sign
  static formatPnLPercentage(pnl, entryPrice, quantity) {
    const percentage = this.calculatePnLPercentage({ entryPrice, quantity }, entryPrice + pnl);
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(2)}%`;
  }
}

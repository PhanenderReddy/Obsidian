// Balance Tracking System - Ensures correct balance management
export class BalanceTracker {
  constructor(initialBalance) {
    this.initialBalance = initialBalance;
    this.currentBalance = initialBalance;
    this.transactions = [];
  }

  // Record opening a position (margin + commission deducted)
  recordPositionOpen(symbol, side, quantity, price, marginUsed, commission) {
    const totalDeducted = marginUsed + commission;
    const transaction = {
      id: Date.now(),
      type: 'POSITION_OPEN',
      symbol,
      side,
      quantity,
      price,
      marginUsed,
      commission,
      amount: -totalDeducted, // Deduct both margin and commission
      balanceBefore: this.currentBalance,
      balanceAfter: this.currentBalance - totalDeducted,
      timestamp: new Date().toISOString()
    };

    this.currentBalance = transaction.balanceAfter;
    this.transactions.push(transaction);
    
    console.log('💸 Position Opened:', {
      symbol,
      side,
      marginUsed: `$${marginUsed.toFixed(2)} (deducted from balance)`,
      commission: `$${commission.toFixed(2)} (deducted from balance)`,
      totalDeducted: `$${totalDeducted.toFixed(2)}`,
      balanceBefore: transaction.balanceBefore,
      balanceAfter: transaction.balanceAfter,
      note: 'Total cost deducted from balance, margin returned on close'
    });

    return transaction;
  }

  // Record closing a position (margin returned + PnL)
  recordPositionClose(symbol, side, quantity, entryPrice, exitPrice, marginReturned, commission, pnl) {
    const netPnL = pnl - commission;
    const totalReceived = marginReturned + netPnL; // Return margin + net PnL

    const transaction = {
      id: Date.now(),
      type: 'POSITION_CLOSE',
      symbol,
      side,
      quantity,
      entryPrice,
      exitPrice,
      marginReturned,
      commission,
      pnl,
      amount: totalReceived,
      balanceBefore: this.currentBalance,
      balanceAfter: this.currentBalance + totalReceived,
      timestamp: new Date().toISOString()
    };

    this.currentBalance = transaction.balanceAfter;
    this.transactions.push(transaction);
    
    console.log('💰 Position Closed:', {
      symbol,
      side,
      pnl: `$${pnl.toFixed(2)}`,
      commission: `$${commission.toFixed(2)}`,
      netPnL: `$${netPnL.toFixed(2)}`,
      marginReturned: `$${marginReturned.toFixed(2)} (returned to balance)`,
      totalReceived: `$${totalReceived.toFixed(2)}`,
      balanceBefore: transaction.balanceBefore,
      balanceAfter: transaction.balanceAfter,
      balanceChange: `$${(transaction.balanceAfter - transaction.balanceBefore).toFixed(2)}`,
      expectedBehavior: side === 'buy' 
        ? exitPrice > entryPrice 
          ? '✅ Price UP as expected for LONG → Profit'
          : '❌ Price DOWN against LONG → Loss'
        : exitPrice < entryPrice
          ? '✅ Price DOWN as expected for SHORT → Profit'
          : '❌ Price UP against SHORT → Loss',
      result: netPnL >= 0 ? 'PROFIT ✅' : 'LOSS ❌',
      debug: {
        pnlCalculation: `${side === 'buy' ? '(entryPrice - exitPrice)' : '(exitPrice - entryPrice)'} * quantity = ${side === 'buy' ? `(${entryPrice} - ${exitPrice})` : `(${exitPrice} - ${entryPrice})`} * ${quantity} = ${pnl.toFixed(2)}`,
        netPnLCalculation: `pnl - commission = ${pnl.toFixed(2)} - ${commission.toFixed(2)} = ${netPnL.toFixed(2)}`,
        balanceCalculation: `balanceBefore + netPnL = ${transaction.balanceBefore.toFixed(2)} + ${netPnL.toFixed(2)} = ${transaction.balanceAfter.toFixed(2)}`
      }
    });

    return transaction;
  }

  // Get current balance
  getCurrentBalance() {
    return this.currentBalance;
  }

  // Reset balance to a specific value (for loading saved data)
  resetBalance(newBalance) {
    this.currentBalance = newBalance;
    console.log('💰 Balance tracker reset to:', newBalance);
  }

  // Get transaction history
  getTransactions() {
    return this.transactions;
  }

  // Get balance summary
  getBalanceSummary() {
    const opens = this.transactions.filter(t => t.type === 'POSITION_OPEN');
    const closes = this.transactions.filter(t => t.type === 'POSITION_CLOSE');
    
    const totalMarginUsed = opens.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalMarginReturned = closes.reduce((sum, t) => sum + t.marginReturned, 0);
    const totalPnL = closes.reduce((sum, t) => sum + t.netPnL, 0);
    const totalCommissions = [...opens, ...closes].reduce((sum, t) => sum + t.commission, 0);

    return {
      initialBalance: this.initialBalance,
      currentBalance: this.currentBalance,
      netChange: this.currentBalance - this.initialBalance,
      totalMarginUsed,
      totalMarginReturned,
      totalPnL,
      totalCommissions,
      openPositions: opens.length - closes.length,
      totalTransactions: this.transactions.length
    };
  }

  // Validate balance integrity
  validateBalance() {
    const calculatedBalance = this.initialBalance + 
      this.transactions.reduce((sum, t) => sum + t.amount, 0);
    
    const isValid = Math.abs(calculatedBalance - this.currentBalance) < 0.01;
    
    if (!isValid) {
      console.error('❌ Balance validation failed:', {
        trackedBalance: this.currentBalance,
        calculatedBalance,
        difference: calculatedBalance - this.currentBalance
      });
    }
    
    return isValid;
  }

  // Reset to initial balance
  reset() {
    this.currentBalance = this.initialBalance;
    this.transactions = [];
    console.log('🔄 Balance tracker reset to initial balance:', this.initialBalance);
  }
}

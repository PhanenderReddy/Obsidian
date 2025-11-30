// RUN THIS IN BROWSER CONSOLE TO ADD SAMPLE DATA FOR TESTING
// Copy and paste this entire script into the browser console when on the accounts page

(async function addSampleData() {
  try {
    // Add sample challenge
    const challengeService = new ChallengeService();
    const sampleChallenge = {
      id: 'sample-challenge-1',
      title: 'CHALLENGE 1',
      price: '₹5,000',
      originalPrice: '₹10,000',
      discount: '50% OFF',
      profitTarget: '10%',
      maxDrawdown: '5%',
      dailyDrawdown: '4%',
      minTradingDays: '3 days',
      maxTradingDays: 'Unlimited',
      profitSplit: 'Up to 90%',
      purchaseDate: new Date().toISOString(),
      status: 'active',
      progress: {
        currentProfit: '2.3%',
        currentDrawdown: '1.2%',
        tradingDays: 1,
        totalTrades: 15,
        winRate: '73%',
        equity: '₹5,230',
        phase: 'Evaluation'
      },
      transactionHash: '0xsample123456789',
      network: 'testnet'
    };
    
    challengeService.saveChallenge(sampleChallenge);
    console.log('✅ Sample challenge created');
    
    // Add sample payment transaction
    const paymentService = new PaymentHistoryService();
    const samplePayment = {
      challengeId: 'sample-challenge-1',
      challengeTitle: 'CHALLENGE 1',
      amountINR: 5000,
      amountAPT: 0.1,
      amountInOctas: 10000000,
      transactionHash: '0xsample123456789abcdef',
      senderAddress: '0x1234567890abcdef1234567890abcdef12345678',
      recipientAddress: '0xmerchant_address_here',
      network: 'testnet',
      status: 'completed',
      paymentMethod: 'aptos'
    };
    
    await paymentService.savePaymentTransaction(samplePayment);
    console.log('✅ Sample payment transaction created');
    
    alert('✅ Sample data created successfully! Refresh the page to see the challenge and test View History.');
    
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
    alert('❌ Error: ' + error.message);
  }
})();

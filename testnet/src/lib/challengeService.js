class ChallengeService {
  constructor() {
    this.storageKey = 'obsidian_challenges';
    this.initializeChallenges();
  }

  // Initialize challenges (no longer auto-creates sample data)
  initializeChallenges() {
    // Only create sample data if explicitly needed for testing
    // Comment out this block if you don't want auto-generated sample data
    /*
    const existing = this.getChallenges();
    if (existing.length === 0) {
      // Add sample challenge for demonstration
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
      this.saveChallenge(sampleChallenge);
      
      // Also create a sample payment transaction
      this.createSamplePayment();
    }
    */
  }
  
  // Create sample payment transaction for testing
  async createSamplePayment() {
    try {
      // Dynamically import to avoid circular dependencies
      const { default: PaymentHistoryService } = await import('./paymentHistoryService');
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
      console.log('Sample payment transaction created');
    } catch (error) {
      console.error('Error creating sample payment:', error);
    }
  }

  // Save a purchased challenge
  saveChallenge(challengeData) {
    try {
      const challenges = this.getChallenges();
      
      // Check if challenge already exists
      const existingIndex = challenges.findIndex(c => c.id === challengeData.id);
      
      const challenge = {
        ...challengeData,
        purchaseDate: challengeData.purchaseDate || new Date().toISOString(),
        status: challengeData.status || 'active',
        progress: challengeData.progress || this.getDefaultProgress()
      };

      if (existingIndex >= 0) {
        // Update existing challenge
        challenges[existingIndex] = challenge;
      } else {
        // Add new challenge
        challenges.push(challenge);
      }

      localStorage.setItem(this.storageKey, JSON.stringify(challenges));
      return challenge;
    } catch (error) {
      console.error('Error saving challenge:', error);
      return null;
    }
  }

  // Get all challenges
  getChallenges() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting challenges:', error);
      return [];
    }
  }

  // Get challenge by ID
  getChallenge(id) {
    try {
      const challenges = this.getChallenges();
      return challenges.find(c => c.id === id) || null;
    } catch (error) {
      console.error('Error getting challenge:', error);
      return null;
    }
  }

  // Delete challenge
  deleteChallenge(id) {
    try {
      const challenges = this.getChallenges();
      const filtered = challenges.filter(c => c.id !== id);
      localStorage.setItem(this.storageKey, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting challenge:', error);
      return false;
    }
  }

  // Update challenge progress
  updateChallengeProgress(id, progress) {
    try {
      const challenges = this.getChallenges();
      const challengeIndex = challenges.findIndex(c => c.id === id);
      
      if (challengeIndex >= 0) {
        challenges[challengeIndex].progress = {
          ...challenges[challengeIndex].progress,
          ...progress
        };
        localStorage.setItem(this.storageKey, JSON.stringify(challenges));
        return challenges[challengeIndex];
      }
      return null;
    } catch (error) {
      console.error('Error updating challenge progress:', error);
      return null;
    }
  }

  // Get default progress for new challenges
  getDefaultProgress() {
    return {
      currentProfit: '0%',
      currentDrawdown: '0%',
      tradingDays: 0,
      totalTrades: 0,
      winRate: '0%',
      equity: '₹0',
      phase: 'Starting'
    };
  }

  // Get challenges by status
  getChallengesByStatus(status) {
    try {
      const challenges = this.getChallenges();
      return challenges.filter(c => c.status === status);
    } catch (error) {
      console.error('Error getting challenges by status:', error);
      return [];
    }
  }

  // Get challenge statistics
  getChallengeStatistics() {
    try {
      const challenges = this.getChallenges();
      const active = challenges.filter(c => c.status === 'active').length;
      const completed = challenges.filter(c => c.status === 'completed').length;
      const failed = challenges.filter(c => c.status === 'failed').length;
      
      return {
        total: challenges.length,
        active,
        completed,
        failed,
        totalInvested: challenges.reduce((sum, c) => {
          const price = parseInt(c.price.replace('₹', '').replace(',', ''));
          return sum + price;
        }, 0)
      };
    } catch (error) {
      console.error('Error getting statistics:', error);
      return {
        total: 0,
        active: 0,
        completed: 0,
        failed: 0,
        totalInvested: 0
      };
    }
  }

  // Simulate progress updates (for demo purposes)
  simulateProgressUpdates() {
    const challenges = this.getChallenges();
    challenges.forEach(challenge => {
      if (challenge.status === 'active') {
        // Random progress updates
        const currentProfit = (Math.random() * 8).toFixed(1);
        const currentDrawdown = (Math.random() * 3).toFixed(1);
        const tradingDays = Math.floor(Math.random() * 5) + 1;
        const totalTrades = Math.floor(Math.random() * 50) + 10;
        const winRate = Math.floor(Math.random() * 30) + 60;
        const equity = parseInt(challenge.price.replace('₹', '').replace(',', '')) + Math.floor(Math.random() * 1000);
        
        this.updateChallengeProgress(challenge.id, {
          currentProfit: `${currentProfit}%`,
          currentDrawdown: `${currentDrawdown}%`,
          tradingDays,
          totalTrades,
          winRate: `${winRate}%`,
          equity: `₹${equity}`,
          phase: tradingDays >= 3 ? 'Verification' : 'Evaluation'
        });
      }
    });
  }
}

export default ChallengeService;

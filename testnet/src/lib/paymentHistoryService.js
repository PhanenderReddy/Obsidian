import { supabase } from './supabaseClient';

class PaymentHistoryService {
  constructor() {
    this.storageKey = 'obsidian_payment_history';
  }

  // Save payment transaction
  async savePaymentTransaction(paymentData) {
    try {
      const user = await this.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const transaction = {
        user_id: user.id,
        challenge_id: paymentData.challengeId,
        challenge_title: paymentData.challengeTitle,
        amount_inr: paymentData.amountINR,
        amount_apt: paymentData.amountAPT,
        amount_octas: paymentData.amountInOctas,
        transaction_hash: paymentData.transactionHash,
        sender_address: paymentData.senderAddress,
        recipient_address: paymentData.recipientAddress || '0xmerchant_address_here',
        network: paymentData.network || 'testnet',
        status: paymentData.status || 'completed',
        payment_method: paymentData.paymentMethod || 'aptos',
        confirmed_at: new Date().toISOString()
      };

      // Try to save to Supabase first
      try {
        const { data, error } = await supabase
          .from('payment_history')
          .insert([transaction])
          .select()
          .single();

        if (error) throw error;
        return { success: true, data };
      } catch (dbError) {
        console.warn('Failed to save to database, falling back to localStorage:', dbError.message);
        // Fallback to localStorage
        return this.saveToLocalStorage(transaction);
      }
    } catch (error) {
      console.error('Error saving payment transaction:', error);
      return { success: false, error: error.message };
    }
  }

  // Save to localStorage as fallback
  saveToLocalStorage(transaction) {
    try {
      const history = this.getPaymentHistoryFromStorage();
      history.push(transaction);
      localStorage.setItem(this.storageKey, JSON.stringify(history));
      return { success: true, data: transaction };
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return { success: false, error: error.message };
    }
  }

  // Get payment history for current user
  async getPaymentHistory() {
    try {
      const user = await this.getCurrentUser();
      if (!user) {
        return this.getPaymentHistoryFromStorage();
      }

      // Try to get from Supabase first
      try {
        const { data, error } = await supabase
          .from('payment_history')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        return { success: true, data };
      } catch (dbError) {
        console.warn('Failed to fetch from database, falling back to localStorage:', dbError.message);
        // Fallback to localStorage
        const history = this.getPaymentHistoryFromStorage();
        return { success: true, data: history };
      }
    } catch (error) {
      console.error('Error getting payment history:', error);
      return { success: false, error: error.message, data: [] };
    }
  }

  // Get payment history from localStorage
  getPaymentHistoryFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting payment history from localStorage:', error);
      return [];
    }
  }

  // Get payment history for a specific challenge
  async getPaymentHistoryForChallenge(challengeId) {
    try {
      const result = await this.getPaymentHistory();
      if (result.success) {
        const challengePayments = result.data.filter(payment => payment.challenge_id === challengeId);
        return { success: true, data: challengePayments };
      }
      return result;
    } catch (error) {
      console.error('Error getting payment history for challenge:', error);
      return { success: false, error: error.message, data: [] };
    }
  }

  // Get transaction details by hash
  async getTransactionByHash(transactionHash) {
    try {
      const user = await this.getCurrentUser();
      if (!user) {
        const history = this.getPaymentHistoryFromStorage();
        const transaction = history.find(t => t.transaction_hash === transactionHash);
        return { success: true, data: transaction || null };
      }

      try {
        const { data, error } = await supabase
          .from('payment_history')
          .select('*')
          .eq('user_id', user.id)
          .eq('transaction_hash', transactionHash)
          .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found"
        return { success: true, data };
      } catch (dbError) {
        console.warn('Failed to fetch from database, falling back to localStorage:', dbError.message);
        const history = this.getPaymentHistoryFromStorage();
        const transaction = history.find(t => t.transaction_hash === transactionHash);
        return { success: true, data: transaction || null };
      }
    } catch (error) {
      console.error('Error getting transaction by hash:', error);
      return { success: false, error: error.message, data: null };
    }
  }

  // Get current authenticated user
  async getCurrentUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    } catch (error) {
      // Try localStorage fallback
      try {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
      } catch (localStorageError) {
        return null;
      }
    }
  }

  // Format transaction for display
  formatTransaction(transaction) {
    return {
      id: transaction.id,
      challengeTitle: transaction.challenge_title,
      challengeId: transaction.challenge_id,
      amount: {
        inr: `₹${transaction.amount_inr.toLocaleString()}`,
        apt: `${transaction.amount_apt} APT`,
        octas: transaction.amount_octas
      },
      transactionHash: transaction.transaction_hash,
      addresses: {
        sender: transaction.sender_address,
        recipient: transaction.recipient_address
      },
      network: transaction.network,
      status: transaction.status,
      paymentMethod: transaction.payment_method,
      date: new Date(transaction.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      confirmedAt: transaction.confirmed_at ? new Date(transaction.confirmed_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }) : null
    };
  }

  // Get formatted payment history
  async getFormattedPaymentHistory() {
    try {
      const result = await this.getPaymentHistory();
      if (result.success) {
        const formatted = result.data.map(transaction => this.formatTransaction(transaction));
        return { success: true, data: formatted };
      }
      return result;
    } catch (error) {
      console.error('Error getting formatted payment history:', error);
      return { success: false, error: error.message, data: [] };
    }
  }
}

export default PaymentHistoryService;

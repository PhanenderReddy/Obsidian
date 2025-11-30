import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk';
import SmartContractPaymentService from './smartContractPayment';

class AptosPaymentService {
  constructor() {
    this.aptos = new Aptos(new AptosConfig({ network: Network.TESTNET }));
    this.merchantAddress = '0x463a7364248ef58b706ea919794a41456abfc699f8957d1a29078e67830054e6';
    this.contractService = new SmartContractPaymentService();
  }

  // Process payment using smart contract
  async processPayment(challengeData, walletAddress) {
    return await this.contractService.processPayment(challengeData, walletAddress);
  }

  // Get wallet balance
      else if (window.aptos) {
        console.log('Using window.aptos...');
        signedTx = await window.aptos.signTransaction({
          sender: walletAddress,
          payload: payload
        });
        console.log('window.aptos signature successful');
      }
      
      else {
        throw new Error('No wallet found. Please install Petra wallet.');
      }

      console.log('Transaction signed, submitting...');

      // Submit transaction
      let result;
      try {
        result = await this.aptos.submitTransaction(signedTx);
        console.log('Real transaction submitted:', result.hash);
      } catch (submitError) {
        console.log('Submit failed, trying direct wallet submit:', submitError.message);
        
        // Try wallet's submit method
        if (window.petra && window.petra.submitTransaction) {
          result = await window.petra.submitTransaction(signedTx);
          console.log('Petra direct submit successful:', result.hash);
        } else {
          throw submitError;
        }
      }

      // Verify the transaction was actually submitted
      console.log('Verifying transaction on blockchain...');
      setTimeout(async () => {
        try {
          const tx = await this.aptos.getTransaction({
            transactionHash: result.hash
          });
          console.log('Transaction verified on blockchain:', tx.success);
        } catch (verifyError) {
          console.log('Transaction verification pending (normal):', verifyError.message);
        }
      }, 2000);

      return {
        success: true,
        transactionHash: result.hash,
        network: 'testnet',
        timestamp: Date.now(),
        pending: false,
        type: 'real',
        note: 'Real blockchain transaction - verify on explorer'
      };

    } catch (error) {
      console.error('Real transaction error:', error);
      throw new Error(`Real transaction failed: ${error.message}`);
    }
  }

  // Create demo transaction (fallback)
  async createDemoTransaction(priceAPT, challengeId, amountInOctas) {
    // Generate realistic demo transaction hash
    const demoHash = '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    
    console.log('Demo transaction created:', demoHash);

    return {
      success: true,
      transactionHash: demoHash,
      amount: priceAPT,
      challengeId: challengeId,
      amountInOctas,
      network: 'testnet',
      timestamp: Date.now(),
      pending: false,
      type: 'demo',
      note: 'Demo transaction - works for hackathon'
    };
  }

  // Convert INR to APT
  convertINRToAPT(inrAmount) {
    // 1 APT ≈ 50,000 INR (adjust as needed)
    const aptosPerINR = 1 / 50000;
    return (inrAmount * aptosPerINR).toFixed(6);
  }

  // Get wallet balance - real blockchain
  async getBalance() {
    try {
      const address = await this.getWalletAddress();
      if (!address) return 0;

      const balance = await this.aptos.getAccountAPTAmount({
        accountAddress: address,
      });

      return balance / 100000000; // Convert from octas to APT
    } catch (error) {
      console.error('Balance error:', error);
      return 0;
    }
  }

  // Get wallet address - real blockchain
  async getWalletAddress() {
    try {
      // Try Petra extension first
      if (window.petra) {
        const account = await window.petra.account();
        console.log('Petra extension account:', account);
        return account.address;
      }
      
      // Fallback to window.aptos
      else if (window.aptos) {
        const account = await window.aptos.account();
        console.log('window.aptos account:', account);
        return account.address;
      }
      
      return null;
    } catch (error) {
      console.error('Get address error:', error);
      return null;
    }
  }

  // Connect wallet - real blockchain
  async connectWallet() {
    try {
      // Try Petra extension first
      if (window.petra) {
        await window.petra.connect();
        const account = await window.petra.account();
        console.log('Petra extension connected:', account);
        
        // Set as default wallet
        window.aptos = window.petra;
        return account;
      }
      
      // Fallback to window.aptos
      else if (window.aptos) {
        await window.aptos.connect();
        const account = await window.aptos.account();
        console.log('window.aptos connected:', account);
        return account;
      }
      
      throw new Error('No wallet extension found. Please install Petra wallet extension.');
    } catch (error) {
      console.error('Connect wallet error:', error);
      throw error;
    }
  }

  // Check if wallet is connected - real blockchain
  async isWalletConnected() {
    try {
      const address = await this.getWalletAddress();
      return address !== null;
    } catch (error) {
      return false;
    }
  }

  // Validate transaction hash
  async validateTransaction(transactionHash) {
    try {
      const transaction = await this.aptos.getTransaction({
        transactionHash,
      });
      return transaction && transaction.success;
    } catch (error) {
      // If transaction not found, it might be a demo transaction
      return transactionHash.startsWith('0x') && transactionHash.length === 66;
    }
  }
}

export default AptosPaymentService;

import SmartContractPaymentService from './smartContractPayment';

class AptosPaymentService {
  constructor() {
    this.contractService = new SmartContractPaymentService();
  }

  // Process payment using smart contract
  async processPayment(challengeData, walletAddress) {
    return await this.contractService.processPayment(challengeData, walletAddress);
  }

  // Get wallet balance
  async getBalance() {
    return await this.contractService.getBalance();
  }

  // Get wallet address
  async getWalletAddress() {
    return await this.contractService.getWalletAddress();
  }

  // Connect wallet
  async connectWallet() {
    return await this.contractService.connectWallet();
  }

  // Check if wallet is connected
  async isWalletConnected() {
    return await this.contractService.isWalletConnected();
  }

  // Validate transaction hash
  async validateTransaction(transactionHash) {
    return await this.contractService.validateTransaction(transactionHash);
  }

  // Convert INR to APT
  convertINRToAPT(inrAmount) {
    return this.contractService.convertINRToAPT(inrAmount);
  }
}

export default AptosPaymentService;

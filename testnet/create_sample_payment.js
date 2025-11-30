// Run this script in the browser console to create a sample payment transaction
// This will allow you to test the View History functionality

// Import and use the PaymentHistoryService
import PaymentHistoryService from './src/lib/paymentHistoryService.js';

async function createSamplePayment() {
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
  
  try {
    const result = await paymentService.savePaymentTransaction(samplePayment);
    console.log('Sample payment created:', result);
    alert('Sample payment transaction created! You can now test View History.');
  } catch (error) {
    console.error('Error creating sample payment:', error);
  }
}

// Execute the function
createSamplePayment();

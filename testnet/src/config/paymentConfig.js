// Payment configuration for Aptos transactions
export const PAYMENT_CONFIG = {
  // Merchant address that will receive challenge payments
  // IMPORTANT: Replace this with your actual merchant wallet address
  MERCHANT_ADDRESS: process.env.REACT_APP_MERCHANT_ADDRESS || '0xd11a5b3a006ff35d07fcda80fca3672d39465fe02e66e6d7fe9a00392b97e641',
  
  // Network configuration
  NETWORK: process.env.REACT_APP_APTOS_NETWORK || 'testnet',
  
  // Transaction settings
  TRANSACTION_SETTINGS: {
    GAS_UNIT_PRICE: 100,
    MAX_GAS_AMOUNT: 10000,
    TRANSACTION_EXPIRATION_SECONDS: 600
  }
};

// Helper function to validate merchant address
export function validateMerchantAddress(address) {
  if (!address || address === '0xmerchant_address_here') {
    throw new Error('Merchant address not configured. Please set REACT_APP_MERCHANT_ADDRESS in your environment variables or update PAYMENT_CONFIG.MERCHANT_ADDRESS');
  }
  
  if (!address.startsWith('0x') || address.length !== 66) {
    throw new Error('Invalid merchant address format. Must be a valid Aptos address (66 characters starting with 0x)');
  }
  
  return true;
}

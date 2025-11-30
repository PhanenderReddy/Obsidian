// Account size mapping for trading balances
export const ACCOUNT_SIZE_MAP = {
  '5K': 5000,
  '10K': 10000,
  '25K': 25000,
  '50K': 50000,
  '100K': 100000
};

// Get account balance from account size string
export const getAccountBalance = (accountSize) => {
  return ACCOUNT_SIZE_MAP[accountSize] || 7500; // Default fallback
};

// Parse account size from various formats
export const parseAccountSize = (accountSizeString) => {
  if (!accountSizeString) return '5K';
  
  // Handle different formats: '5K', '$5K', '5k', '5000', etc.
  const cleanSize = accountSizeString.toString().toUpperCase().replace(/[$,\s]/g, '');
  
  // Direct mapping
  if (ACCOUNT_SIZE_MAP[cleanSize]) {
    return cleanSize;
  }
  
  // Handle numeric format
  const numericValue = parseInt(cleanSize);
  if (numericValue) {
    // Find closest account size
    const sizes = Object.keys(ACCOUNT_SIZE_MAP);
    for (const size of sizes) {
      if (ACCOUNT_SIZE_MAP[size] === numericValue) {
        return size;
      }
    }
  }
  
  return '5K'; // Default fallback
};

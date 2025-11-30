// Wallet detection and global window.aptos setup
window.addEventListener('load', () => {
  // Check if Petra wallet is installed
  if (typeof window.petra !== 'undefined') {
    window.aptos = window.petra;
    console.log('Petra wallet detected');
  }
  // Check if Martian wallet is installed
  else if (typeof window.martian !== 'undefined') {
    window.aptos = window.martian;
    console.log('Martian wallet detected');
  }
  // Check if Pontem wallet is installed
  else if (typeof window.pontem !== 'undefined') {
    window.aptos = window.pontem;
    console.log('Pontem wallet detected');
  }
  // Check if Rise wallet is installed
  else if (typeof window.rise !== 'undefined') {
    window.aptos = window.rise;
    console.log('Rise wallet detected');
  }
  else {
    console.log('No Aptos wallet detected. Please install Petra or Martian wallet.');
    // You can show a user-friendly message here
  }
});

// Listen for wallet connection changes
if (typeof window !== 'undefined') {
  window.addEventListener('aptos_accountChanged', (account) => {
    console.log('Account changed:', account);
    // Handle account change
    window.location.reload();
  });

  window.addEventListener('aptos_networkChanged', (network) => {
    console.log('Network changed:', network);
    // Handle network change
  });
}

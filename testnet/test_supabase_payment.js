// TEST SUPABASE PAYMENT INTEGRATION
// Run this in browser console to test Supabase payment storage

async function testSupabasePayment() {
  console.log('🧪 Testing Supabase Payment Integration...');
  
  try {
    // Test 1: Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      console.error('❌ User not authenticated:', authError);
      alert('Please sign in first to test Supabase payment integration');
      return;
    }
    
    console.log('✅ User authenticated:', user.email);
    
    // Test 2: Save a test payment transaction
    const paymentService = new PaymentHistoryService();
    
    const testPayment = {
      challengeId: 'test-' + Date.now(),
      challengeTitle: 'TEST CHALLENGE',
      amountINR: 100,
      amountAPT: 0.002,
      amountInOctas: 200000,
      transactionHash: '0xtest' + Date.now().toString(16),
      senderAddress: '0xtest_sender_address_' + Date.now(),
      recipientAddress: '0xmerchant_address_here',
      network: 'testnet',
      status: 'completed',
      paymentMethod: 'aptos'
    };
    
    console.log('💾 Saving test payment:', testPayment);
    
    const saveResult = await paymentService.savePaymentTransaction(testPayment);
    
    if (saveResult.success) {
      console.log('✅ Payment saved to Supabase:', saveResult);
      
      // Test 3: Retrieve the payment
      console.log('📋 Retrieving payment history...');
      const historyResult = await paymentService.getFormattedPaymentHistory();
      
      if (historyResult.success) {
        console.log('✅ Payment history retrieved:', historyResult.data);
        
        const savedPayment = historyResult.data.find(p => p.transactionHash === testPayment.transactionHash);
        if (savedPayment) {
          console.log('✅ Found saved payment:', savedPayment);
          alert('✅ Supabase integration working! Transaction hash: ' + savedPayment.transactionHash);
        } else {
          console.error('❌ Saved payment not found in history');
        }
      } else {
        console.error('❌ Failed to retrieve payment history:', historyResult.error);
      }
    } else {
      console.error('❌ Failed to save payment:', saveResult.error);
      alert('❌ Supabase save failed: ' + saveResult.error);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    alert('❌ Test failed: ' + error.message);
  }
}

// Auto-run the test
testSupabasePayment();

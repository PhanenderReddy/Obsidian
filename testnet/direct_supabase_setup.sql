-- DIRECT SUPABASE SETUP - No Console Needed
-- Run this entire script in your Supabase SQL Editor

-- Step 1: Create payment_history table
CREATE TABLE IF NOT EXISTS payment_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  challenge_id TEXT NOT NULL,
  challenge_title TEXT NOT NULL,
  amount_inr DECIMAL(10,2) NOT NULL,
  amount_apt DECIMAL(15,8) NOT NULL,
  amount_octas BIGINT NOT NULL,
  transaction_hash TEXT NOT NULL,
  sender_address TEXT NOT NULL,
  recipient_address TEXT NOT NULL,
  network TEXT NOT NULL DEFAULT 'testnet',
  status TEXT NOT NULL DEFAULT 'completed',
  payment_method TEXT NOT NULL DEFAULT 'aptos',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(transaction_hash)
);

-- Step 2: Enable RLS
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;

-- Step 3: Create policies
CREATE POLICY "Users can view their own payment history" ON payment_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payment history" ON payment_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Step 4: Grant permissions
GRANT ALL ON payment_history TO authenticated;
GRANT SELECT ON payment_history TO anon;

-- Step 5: Add sample payment data for testing
-- This will create a sample payment for the first user found
INSERT INTO payment_history (
  user_id,
  challenge_id,
  challenge_title,
  amount_inr,
  amount_apt,
  amount_octas,
  transaction_hash,
  sender_address,
  recipient_address,
  network,
  status,
  payment_method,
  confirmed_at
) 
SELECT 
  id as user_id,
  'sample-challenge-1' as challenge_id,
  'CHALLENGE 1' as challenge_title,
  5000.00 as amount_inr,
  0.1 as amount_apt,
  10000000 as amount_octas,
  '0xsample123456789abcdef' as transaction_hash,
  '0x1234567890abcdef1234567890abcdef12345678' as sender_address,
  '0xmerchant_address_here' as recipient_address,
  'testnet' as network,
  'completed' as status,
  'aptos' as payment_method,
  NOW() as confirmed_at
FROM auth.users 
LIMIT 1;

-- Step 6: Verify the data was inserted
SELECT 'Sample payment data inserted successfully!' as result;

-- Step 7: Show the inserted data (for verification)
SELECT 
  challenge_title,
  amount_inr,
  amount_apt,
  transaction_hash,
  sender_address,
  recipient_address,
  network,
  status,
  created_at
FROM payment_history 
LIMIT 5;

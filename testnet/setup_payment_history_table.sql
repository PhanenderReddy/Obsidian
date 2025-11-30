-- Payment History Table Setup for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Create the payment_history table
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
  status TEXT NOT NULL DEFAULT 'completed', -- pending, completed, failed
  payment_method TEXT NOT NULL DEFAULT 'aptos', -- aptos, other
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  
  -- Ensure unique transaction hash
  UNIQUE(transaction_hash)
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_payment_history_user_id ON payment_history(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_challenge_id ON payment_history(challenge_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_created_at ON payment_history(created_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;

-- Create policies for users to only access their own data
CREATE POLICY "Users can view their own payment history" ON payment_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payment history" ON payment_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Grant necessary permissions
GRANT ALL ON payment_history TO authenticated;
GRANT SELECT ON payment_history TO anon;

-- Add comment
COMMENT ON TABLE payment_history IS 'Records of all payment transactions for challenge purchases';

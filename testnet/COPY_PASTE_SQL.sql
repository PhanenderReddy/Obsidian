-- COPY THIS ENTIRE CODE AND PASTE IN SUPABASE SQL EDITOR
-- Go to: https://bueznbshxgzxyprrqhbv.supabase.co
-- Click "SQL Editor" → "New query" → Paste → Run

CREATE TABLE IF NOT EXISTS trading_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  balance DECIMAL(15,2) DEFAULT 7500.00 NOT NULL,
  equity DECIMAL(15,2) DEFAULT 7500.00 NOT NULL,
  positions JSONB DEFAULT '[]' NOT NULL,
  orders JSONB DEFAULT '[]' NOT NULL,
  trade_history JSONB DEFAULT '[]' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id)
);

ALTER TABLE trading_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own trading data" ON trading_accounts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trading data" ON trading_accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trading data" ON trading_accounts
  FOR UPDATE USING (auth.uid() = user_id);

GRANT ALL ON trading_accounts TO authenticated;
GRANT SELECT ON trading_accounts TO anon;

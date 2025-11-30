-- UPDATE LEADERBOARD SCHEMA FOR P&L% CALCULATION
-- COPY THIS ENTIRE CODE AND PASTE IN SUPABASE SQL EDITOR
-- Go to: https://bueznbshxgzxyprrqhbv.supabase.co
-- Click "SQL Editor" → "New query" → Paste → Run

-- Add initial_balance column to trading_accounts table
ALTER TABLE trading_accounts 
ADD COLUMN IF NOT EXISTS initial_balance DECIMAL(15,2) DEFAULT 7500.00 NOT NULL;

-- Add challenge_id column for challenge-specific leaderboards
ALTER TABLE trading_accounts 
ADD COLUMN IF NOT EXISTS challenge_id UUID;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trading_accounts_equity ON trading_accounts(equity DESC);
CREATE INDEX IF NOT EXISTS idx_trading_accounts_updated_at ON trading_accounts(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_trading_accounts_challenge_id ON trading_accounts(challenge_id);

-- Create a function to calculate P&L%
CREATE OR REPLACE FUNCTION calculate_pnl_percentage(
  initial_balance DECIMAL, 
  current_equity DECIMAL
) RETURNS DECIMAL AS $$
BEGIN
  IF initial_balance IS NULL OR initial_balance = 0 THEN
    RETURN 0;
  END IF;
  
  RETURN ROUND(((current_equity - initial_balance) / initial_balance) * 100, 2);
END;
$$ LANGUAGE plpgsql;

-- Create a view for leaderboard data with calculated fields
CREATE OR REPLACE VIEW leaderboard_view AS
SELECT 
  ta.user_id,
  ta.balance,
  ta.equity,
  ta.initial_balance,
  COALESCE(ta.initial_balance, 7500.00) as effective_initial_balance,
  calculate_pnl_percentage(COALESCE(ta.initial_balance, 7500.00), ta.equity) as pnl_percentage,
  (ta.equity - COALESCE(ta.initial_balance, 7500.00)) as pnl_amount,
  ta.positions,
  ta.orders,
  ta.trade_history,
  ta.created_at,
  ta.updated_at,
  ta.challenge_id,
  -- Calculate win rate
  CASE 
    WHEN jsonb_array_length(ta.trade_history) > 0 THEN
      ROUND(
        (SELECT COUNT(*)::DECIMAL 
         FROM jsonb_array_elements(ta.trade_history) AS trade 
         WHERE (trade->>'pnl')::DECIMAL > 0) * 100 / 
        jsonb_array_length(ta.trade_history), 0
      )
    ELSE 0
  END as win_rate,
  jsonb_array_length(ta.trade_history) as total_trades
FROM trading_accounts ta;

-- Create a function to get leaderboard data
CREATE OR REPLACE FUNCTION get_leaderboard_data(
  p_challenge_id UUID DEFAULT NULL,
  p_timeframe TEXT DEFAULT 'all-time'
) RETURNS TABLE (
  user_id UUID,
  name TEXT,
  pnl_percentage DECIMAL,
  pnl_amount DECIMAL,
  win_rate DECIMAL,
  total_trades INTEGER,
  rank_position INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    lv.user_id,
    COALESCE(p.full_name, p.username, 'Trader ' || SUBSTRING(lv.user_id::TEXT, 1, 8)),
    lv.pnl_percentage,
    lv.pnl_amount,
    lv.win_rate,
    lv.total_trades,
    ROW_NUMBER() OVER (ORDER BY lv.pnl_percentage DESC, lv.pnl_amount DESC, lv.total_trades DESC)
  FROM leaderboard_view lv
  LEFT JOIN auth.users u ON lv.user_id = u.id
  LEFT JOIN profiles p ON lv.user_id = p.id
  WHERE p_challenge_id IS NULL OR lv.challenge_id = p_challenge_id
  ORDER BY lv.pnl_percentage DESC, lv.pnl_amount DESC, lv.total_trades DESC;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT ALL ON leaderboard_view TO authenticated;
GRANT SELECT ON leaderboard_view TO anon;
GRANT EXECUTE ON FUNCTION calculate_pnl_percentage TO authenticated;
GRANT EXECUTE ON FUNCTION get_leaderboard_data TO authenticated;

-- Update existing records to have initial_balance (if they don't already)
UPDATE trading_accounts 
SET initial_balance = 7500.00 
WHERE initial_balance IS NULL;

-- Create a trigger to automatically set initial_balance for new records
CREATE OR REPLACE FUNCTION set_initial_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.initial_balance IS NULL THEN
    NEW.initial_balance := 7500.00;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_initial_balance
  BEFORE INSERT ON trading_accounts
  FOR EACH ROW
  EXECUTE FUNCTION set_initial_balance();

COMMENT ON TABLE trading_accounts IS 'Trading accounts with P&L% calculation support';
COMMENT ON COLUMN trading_accounts.initial_balance IS 'Initial balance for P&L% calculation';
COMMENT ON COLUMN trading_accounts.challenge_id IS 'Optional challenge ID for challenge-specific leaderboards';
COMMENT ON VIEW leaderboard_view IS 'Pre-calculated leaderboard data with P&L% and win rate';
COMMENT ON FUNCTION calculate_pnl_percentage IS 'Calculates profit/loss percentage from initial balance and current equity';

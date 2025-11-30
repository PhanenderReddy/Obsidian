-- Add account_size column to trading_accounts table
ALTER TABLE trading_accounts ADD COLUMN account_size TEXT DEFAULT '5K';

-- Update existing records to have proper account sizes based on their balance
UPDATE trading_accounts 
SET account_size = CASE 
  WHEN balance = 5000 THEN '5K'
  WHEN balance = 10000 THEN '10K'
  WHEN balance = 25000 THEN '25K'
  WHEN balance = 50000 THEN '50K'
  WHEN balance = 100000 THEN '100K'
  ELSE '5K'
END
WHERE account_size IS NULL OR account_size = '';

-- Create index for faster queries
CREATE INDEX idx_trading_accounts_user_size ON trading_accounts(user_id, account_size);

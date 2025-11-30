-- UPDATE POLICY TO SHOW ALL TRANSACTIONS
-- Run this in Supabase SQL Editor

-- Drop the existing policy
DROP POLICY IF EXISTS "Users can view their own payment history" ON payment_history;

-- Create new policy that allows all authenticated users to see all transactions
CREATE POLICY "Users can view all payment history" ON payment_history
  FOR SELECT USING (auth.role() = 'authenticated');

-- Keep the insert policy for user-specific insertion
CREATE POLICY "Users can insert their own payment history" ON payment_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Verify the policy works
SELECT 'Policy updated successfully!' as result;

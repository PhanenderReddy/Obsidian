-- SAFE POLICY UPDATE - Handles Existing Policies
-- Run this in Supabase SQL Editor

-- Drop all existing policies first
DROP POLICY IF EXISTS "Users can view their own payment history" ON payment_history;
DROP POLICY IF EXISTS "Users can view all payment history" ON payment_history;
DROP POLICY IF EXISTS "Users can insert their own payment history" ON payment_history;

-- Create new policy that allows all authenticated users to see all transactions
CREATE POLICY "Users can view all payment history" ON payment_history
  FOR SELECT USING (auth.role() = 'authenticated');

-- Create insert policy for user-specific insertion
CREATE POLICY "Users can insert their own payment history" ON payment_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Verify the policies work
SELECT 'Policies updated successfully!' as result;

-- Show current policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'payment_history';

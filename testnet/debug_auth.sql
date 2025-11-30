-- DEBUG: Check User Authentication and Data
-- Run this to see what's happening

-- Step 1: Check if you have users
SELECT 
  'Total Users' as info,
  COUNT(*) as count
FROM auth.users;

-- Step 2: Check current user (if you run this while logged in)
SELECT 
  'Current Auth User ID' as info,
  auth.uid() as user_id;

-- Step 3: Check all payment history data
SELECT 
  'All Payment History Records' as info,
  COUNT(*) as count
FROM payment_history;

-- Step 4: Show payment history with user info
SELECT 
  'Payment History Details' as info,
  ph.user_id,
  au.email as user_email,
  ph.challenge_title,
  ph.amount_inr,
  ph.transaction_hash,
  ph.created_at
FROM payment_history ph
LEFT JOIN auth.users au ON ph.user_id = au.id
ORDER BY ph.created_at DESC;

-- Step 5: Check if current user can access data
SELECT 
  'Payment History for Current User' as info,
  ph.challenge_title,
  ph.amount_inr,
  ph.transaction_hash
FROM payment_history ph
WHERE ph.user_id = auth.uid()
ORDER BY ph.created_at DESC;

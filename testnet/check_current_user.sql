-- CHECK CURRENT LOGGED IN USER
-- Run this while logged into your app

SELECT 
  'Current Authenticated User' as info,
  auth.uid() as current_user_id,
  'Email:' as email_label,
  (SELECT email FROM auth.users WHERE id = auth.uid()) as current_email;

-- Also show what this user can see
SELECT 
  'Transactions Current User Can See' as info,
  challenge_title,
  amount_inr,
  transaction_hash,
  created_at
FROM payment_history 
WHERE user_id = auth.uid()
ORDER BY created_at DESC;

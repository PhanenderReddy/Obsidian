-- UPDATE EXISTING PROFILES WITH GMAIL NAMES
-- COPY THIS ENTIRE CODE AND PASTE IN SUPABASE SQL EDITOR

-- Update existing profiles with names from auth.users
UPDATE profiles 
SET 
  username = COALESCE(
    (SELECT raw_user_meta_data->>'full_name' FROM auth.users WHERE auth.users.id = profiles.id),
    (SELECT split_part(email, '@', 1) FROM auth.users WHERE auth.users.id = profiles.id),
    username
  ),
  full_name = COALESCE(
    (SELECT raw_user_meta_data->>'full_name' FROM auth.users WHERE auth.users.id = profiles.id),
    (SELECT split_part(email, '@', 1) FROM auth.users WHERE auth.users.id = profiles.id),
    full_name
  ),
  email = COALESCE(
    (SELECT email FROM auth.users WHERE auth.users.id = profiles.id),
    email
  ),
  avatar_url = COALESCE(
    (SELECT raw_user_meta_data->>'avatar_url' FROM auth.users WHERE auth.users.id = profiles.id),
    avatar_url
  )
WHERE EXISTS (
  SELECT 1 FROM auth.users WHERE auth.users.id = profiles.id
);

-- Create profiles for users who don't have one yet
INSERT INTO profiles (id, username, full_name, email, avatar_url)
SELECT 
  id,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
  email,
  raw_user_meta_data->>'avatar_url'
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles)
AND email IS NOT NULL;

-- Show the results
SELECT 
  p.id,
  p.username,
  p.full_name,
  p.email,
  u.email as auth_email
FROM profiles p
LEFT JOIN auth.users u ON u.id = p.id
ORDER BY p.created_at DESC;

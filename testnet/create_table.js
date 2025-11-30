import { createClient } from '@supabase/supabase-js';

// Your Supabase credentials
const supabaseUrl = 'https://bueznbshxgzxyprrqhbv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1ZXpuYnNoeGd6eHlwcnJxaGJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MDk5MzksImV4cCI6MjA3OTk4NTkzOX0.1RhPhlrlV9pVoBBd_Mm5UOKiLU_HbxhyifTpxpHySk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTradingTable() {
  console.log('🚀 Creating trading_accounts table...');
  
  try {
    // First, let's try to use the RPC function to execute SQL
    // This might not work with anon key, but let's try
    const sql = `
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
      
      CREATE POLICY IF NOT EXISTS "Users can view their own trading data" ON trading_accounts
        FOR SELECT USING (auth.uid() = user_id);
        
      CREATE POLICY IF NOT EXISTS "Users can insert their own trading data" ON trading_accounts
        FOR INSERT WITH CHECK (auth.uid() = user_id);
        
      CREATE POLICY IF NOT EXISTS "Users can update their own trading data" ON trading_accounts
        FOR UPDATE USING (auth.uid() = user_id);
    `;
    
    console.log('⚠️  Automatic table creation requires admin privileges.');
    console.log('');
    console.log('📋 MANUAL SETUP REQUIRED:');
    console.log('');
    console.log('1. Go to: https://bueznbshxgzxyprrqhbv.supabase.co');
    console.log('2. Click "SQL Editor" in the left sidebar');
    console.log('3. Click "New query"');
    console.log('4. Copy and paste this SQL:');
    console.log('');
    console.log('-- Trading Accounts Table Setup');
    console.log('CREATE TABLE IF NOT EXISTS trading_accounts (');
    console.log('  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,');
    console.log('  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,');
    console.log('  balance DECIMAL(15,2) DEFAULT 7500.00 NOT NULL,');
    console.log('  equity DECIMAL(15,2) DEFAULT 7500.00 NOT NULL,');
    console.log('  positions JSONB DEFAULT \'[]\' NOT NULL,');
    console.log('  orders JSONB DEFAULT \'[]\' NOT NULL,');
    console.log('  trade_history JSONB DEFAULT \'[]\' NOT NULL,');
    console.log('  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,');
    console.log('  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,');
    console.log('  UNIQUE(user_id)');
    console.log(');');
    console.log('');
    console.log('-- Enable Row Level Security');
    console.log('ALTER TABLE trading_accounts ENABLE ROW LEVEL SECURITY;');
    console.log('');
    console.log('-- Create policies for user access');
    console.log('CREATE POLICY "Users can view their own trading data" ON trading_accounts');
    console.log('  FOR SELECT USING (auth.uid() = user_id);');
    console.log('');
    console.log('CREATE POLICY "Users can insert their own trading data" ON trading_accounts');
    console.log('  FOR INSERT WITH CHECK (auth.uid() = user_id);');
    console.log('');
    console.log('CREATE POLICY "Users can update their own trading data" ON trading_accounts');
    console.log('  FOR UPDATE USING (auth.uid() = user_id);');
    console.log('');
    console.log('5. Click "Run" button');
    console.log('6. Wait for "Success" message');
    console.log('');
    console.log('✅ After running the SQL, your trade history will persist!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('');
    console.log('Please follow the manual setup instructions above.');
  }
}

createTradingTable();

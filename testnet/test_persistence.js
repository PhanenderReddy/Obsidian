import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bueznbshxgzxyprrqhbv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1ZXpuYnNoeGd6eHlwcnJxaGJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MDk5MzksImV4cCI6MjA3OTk4NTkzOX0.1RhPhlrlV9pVoBBd_Mm5UOKiLU_HbxhyifTpxpHySk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testTradePersistence() {
  console.log('🧪 Testing trade history persistence...');
  
  try {
    // Test if we can read from the trading_accounts table
    const { data, error } = await supabase
      .from('trading_accounts')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('❌ Table access error:', error.message);
      console.log('');
      console.log('📋 The trading_accounts table needs to be created!');
      console.log('Please run this SQL in your Supabase SQL Editor:');
      console.log('');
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
      console.log('ALTER TABLE trading_accounts ENABLE ROW LEVEL SECURITY;');
      console.log('');
      console.log('CREATE POLICY "Users can view their own trading data" ON trading_accounts');
      console.log('  FOR SELECT USING (auth.uid() = user_id);');
      console.log('');
      console.log('CREATE POLICY "Users can insert their own trading data" ON trading_accounts');
      console.log('  FOR INSERT WITH CHECK (auth.uid() = user_id);');
      console.log('');
      console.log('CREATE POLICY "Users can update their own trading data" ON trading_accounts');
      console.log('  FOR UPDATE USING (auth.uid() = user_id);');
      
    } else {
      console.log('✅ Table exists and is accessible!');
      console.log('Sample data:', data);
      console.log('');
      console.log('🔄 Trade history persistence should be working.');
      console.log('If trades are still disappearing, the issue might be:');
      console.log('1. User not authenticated');
      console.log('2. Auto-save not triggering');
      console.log('3. Data loading issue');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testTradePersistence();

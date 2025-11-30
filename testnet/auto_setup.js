import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bueznbshxgzxyprrqhbv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1ZXpuYnNoeGd6eHlwcnJxaGJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MDk5MzksImV4cCI6MjA3OTk4NTkzOX0.1RhPhlrlV9pVoBBd_Mm5UOKiLU_HbxhyifTpxpHySk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupDatabase() {
  console.log('🚀 Setting up your trading database automatically...');
  
  try {
    // First, let's try to create the table using a direct approach
    const { data, error } = await supabase
      .from('trading_accounts')
      .select('*')
      .limit(1);
    
    if (error && error.code === 'PGRST116') {
      console.log('📋 Table doesn\'t exist yet. Creating it...');
      
      // We need to use the SQL editor for table creation
      console.log('⚠️  Automatic table creation requires SQL Editor access.');
      console.log('📝 Here\'s what you need to do:');
      console.log('');
      console.log('1. Go to: https://bueznbshxgzxyprrqhbv.supabase.co');
      console.log('2. Click on "SQL Editor" in the left sidebar');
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
      console.log('');
      console.log('✅ After running the SQL, your trading data will persist automatically!');
      
    } else {
      console.log('✅ Table already exists! Your trading data should persist.');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    console.log('');
    console.log('📋 Manual setup instructions:');
    console.log('1. Go to your Supabase project');
    console.log('2. Open SQL Editor');
    console.log('3. Run the SQL from setup_trading_table.sql');
  }
}

setupDatabase();

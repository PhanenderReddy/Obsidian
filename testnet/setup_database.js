const { createClient } = require('@supabase/supabase-js');

// Your Supabase credentials
const supabaseUrl = 'https://bueznbshxgzxyprrqhbv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1ZXpuYnNoeGd6eHlwcnJxaGJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MDk5MzksImV4cCI6MjA3OTk4NTkzOX0.1RhPhlrlV9pVoBBd_Mm5UOKiLU_HbxhyifTpxpHySk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupTradingTable() {
  try {
    console.log('Setting up trading_accounts table...');
    
    // This SQL creates the table and sets up RLS
    const sql = `
      -- Create the trading_accounts table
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

      -- Enable RLS
      ALTER TABLE trading_accounts ENABLE ROW LEVEL SECURITY;

      -- Create policies
      CREATE POLICY IF NOT EXISTS "Users can view their own trading data" ON trading_accounts
        FOR SELECT USING (auth.uid() = user_id);
        
      CREATE POLICY IF NOT EXISTS "Users can insert their own trading data" ON trading_accounts
        FOR INSERT WITH CHECK (auth.uid() = user_id);
        
      CREATE POLICY IF NOT EXISTS "Users can update their own trading data" ON trading_accounts
        FOR UPDATE USING (auth.uid() = user_id);
    `;
    
    // Execute the SQL using the Supabase SQL function
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      console.error('Error setting up table:', error);
      console.log('\nNOTE: You may need to run the SQL manually in the Supabase SQL Editor.');
      console.log('Please copy the contents of setup_trading_table.sql and run it in your Supabase project.');
    } else {
      console.log('Trading table setup completed successfully!');
    }
    
  } catch (error) {
    console.error('Setup failed:', error.message);
    console.log('\nPlease run the SQL manually in Supabase SQL Editor:');
    console.log('1. Go to your Supabase project');
    console.log('2. Click on SQL Editor');
    console.log('3. Copy and paste the contents of setup_trading_table.sql');
    console.log('4. Run the query');
  }
}

setupTradingTable();

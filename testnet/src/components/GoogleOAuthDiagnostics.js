import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const GoogleOAuthDiagnostics = () => {
  const [diagnostics, setDiagnostics] = useState({
    supabaseUrl: null,
    supabaseKey: null,
    supabaseClient: null,
    googleProviderEnabled: null,
    errors: [],
    warnings: [],
    success: [],
  });

  useEffect(() => {
    const runDiagnostics = async () => {
      const newDiagnostics = {
        supabaseUrl: null,
        supabaseKey: null,
        supabaseClient: null,
        googleProviderEnabled: null,
        errors: [],
        warnings: [],
        success: [],
      };

      // Check 1: Environment Variables
      const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
      const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

      newDiagnostics.supabaseUrl = supabaseUrl;
      newDiagnostics.supabaseKey = supabaseKey;

      if (!supabaseUrl) {
        newDiagnostics.errors.push(
          '❌ REACT_APP_SUPABASE_URL is missing from .env.local'
        );
      } else if (supabaseUrl.includes('your-project-id')) {
        newDiagnostics.errors.push(
          '❌ REACT_APP_SUPABASE_URL contains placeholder "your-project-id". Update .env.local with actual project URL'
        );
      } else if (supabaseUrl.startsWith('https://') && supabaseUrl.includes('supabase.co')) {
        newDiagnostics.success.push('✅ Supabase URL is set correctly');
      } else {
        newDiagnostics.errors.push(
          '❌ REACT_APP_SUPABASE_URL format looks incorrect'
        );
      }

      if (!supabaseKey) {
        newDiagnostics.errors.push(
          '❌ REACT_APP_SUPABASE_ANON_KEY is missing from .env.local'
        );
      } else if (supabaseKey.startsWith('sb_publishable_')) {
        newDiagnostics.success.push('✅ Supabase Publishable Key is correct');
      } else {
        newDiagnostics.errors.push(
          '❌ REACT_APP_SUPABASE_ANON_KEY format looks incorrect'
        );
      }

      // Check 2: Supabase Client
      if (supabase && supabase.auth) {
        newDiagnostics.supabaseClient = 'Connected';
        newDiagnostics.success.push('✅ Supabase client is initialized');
      } else {
        newDiagnostics.supabaseClient = 'Failed';
        newDiagnostics.errors.push('❌ Supabase client failed to initialize');
      }

      // Check 3: Google Provider
      try {
        const { data: providers, error } = await supabase
          .from('_supabase_auth_providers')
          .select('*')
          .eq('name', 'google')
          .single();

        if (error && error.code !== 'PGRST116') {
          newDiagnostics.warnings.push(
            '⚠️ Cannot verify Google provider (might be normal). Check Supabase dashboard manually'
          );
        } else if (providers) {
          newDiagnostics.googleProviderEnabled = true;
          newDiagnostics.success.push('✅ Google provider is enabled in Supabase');
        } else {
          newDiagnostics.googleProviderEnabled = false;
          newDiagnostics.errors.push(
            '❌ Google provider is NOT enabled in Supabase'
          );
        }
      } catch (err) {
        newDiagnostics.warnings.push(
          '⚠️ Could not check provider status. Visit Supabase dashboard → Authentication → Providers → Google to verify'
        );
      }

      // Check 4: Browser Environment
      if (typeof window !== 'undefined') {
        newDiagnostics.success.push('✅ Running in browser environment');
      }

      // Check 5: Local Storage
      const userInStorage = localStorage.getItem('user');
      if (userInStorage) {
        newDiagnostics.warnings.push(
          '⚠️ User already logged in. Logout first to test Google sign-in'
        );
      } else {
        newDiagnostics.success.push('✅ No user logged in (ready to test)');
      }

      setDiagnostics(newDiagnostics);

      // Log to console
      console.log('🔍 Google OAuth Diagnostics:');
      console.log('URL:', supabaseUrl);
      console.log('Key:', supabaseKey?.substring(0, 20) + '...');
      console.log('Client:', newDiagnostics.supabaseClient);
      console.log('Errors:', newDiagnostics.errors);
      console.log('Warnings:', newDiagnostics.warnings);
      console.log('Success:', newDiagnostics.success);
    };

    runDiagnostics();
  }, []);

  return (
    <div style={{
      padding: '20px',
      maxWidth: '600px',
      fontFamily: 'monospace',
      fontSize: '12px',
      backgroundColor: '#f5f5f5',
      borderRadius: '8px',
      margin: '20px 0',
      border: '1px solid #ddd'
    }}>
      <h3>🔍 Google OAuth Diagnostics</h3>

      <div style={{ marginBottom: '15px' }}>
        <strong>Environment Variables:</strong>
        <div style={{ padding: '10px', backgroundColor: '#fff', marginTop: '5px', borderRadius: '4px' }}>
          <div>SUPABASE_URL: {diagnostics.supabaseUrl || 'NOT SET'}</div>
          <div>SUPABASE_KEY: {diagnostics.supabaseKey?.substring(0, 20)}...</div>
        </div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <strong>Status:</strong>
        <div style={{ padding: '10px', backgroundColor: '#fff', marginTop: '5px', borderRadius: '4px' }}>
          <div>Supabase Client: {diagnostics.supabaseClient}</div>
          <div>Google Provider: {diagnostics.googleProviderEnabled ? 'Enabled' : 'Disabled or Unknown'}</div>
        </div>
      </div>

      {diagnostics.errors.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <strong style={{ color: '#d32f2f' }}>Errors ({diagnostics.errors.length}):</strong>
          <div style={{ padding: '10px', backgroundColor: '#ffebee', marginTop: '5px', borderRadius: '4px' }}>
            {diagnostics.errors.map((error, idx) => (
              <div key={idx} style={{ marginBottom: '5px', color: '#d32f2f' }}>
                {error}
              </div>
            ))}
          </div>
        </div>
      )}

      {diagnostics.warnings.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <strong style={{ color: '#f57c00' }}>Warnings ({diagnostics.warnings.length}):</strong>
          <div style={{ padding: '10px', backgroundColor: '#fff3e0', marginTop: '5px', borderRadius: '4px' }}>
            {diagnostics.warnings.map((warning, idx) => (
              <div key={idx} style={{ marginBottom: '5px', color: '#f57c00' }}>
                {warning}
              </div>
            ))}
          </div>
        </div>
      )}

      {diagnostics.success.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <strong style={{ color: '#388e3c' }}>Success ({diagnostics.success.length}):</strong>
          <div style={{ padding: '10px', backgroundColor: '#e8f5e9', marginTop: '5px', borderRadius: '4px' }}>
            {diagnostics.success.map((message, idx) => (
              <div key={idx} style={{ marginBottom: '5px', color: '#388e3c' }}>
                {message}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px', fontSize: '11px' }}>
        <strong>Next Steps:</strong>
        <ol style={{ margin: '5px 0' }}>
          <li>Fix any errors shown above</li>
          <li>Restart the development server</li>
          <li>Verify Google provider is enabled in Supabase</li>
          <li>Try Google sign-in again</li>
        </ol>
      </div>
    </div>
  );
};

export default GoogleOAuthDiagnostics;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleOAuthCallback } from '../lib/api';

const OAuthCallback = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const processCallback = async () => {
      try {
        // Process the OAuth callback
        const result = await handleOAuthCallback();

        if (result.success) {
          // Successfully authenticated, redirect to dashboard
          setTimeout(() => {
            navigate('/app/accounts');
          }, 1000);
        } else {
          setError(result.error || 'Authentication failed');
          setLoading(false);
        }
      } catch (err) {
        setError(err.message || 'An error occurred during authentication');
        setLoading(false);
      }
    };

    processCallback();
  }, [navigate]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 100%)',
      color: '#fff',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {loading && (
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(255,255,255,0.1)',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }} />
          <h2 style={{ marginBottom: '10px' }}>Processing Authentication</h2>
          <p style={{ opacity: 0.7 }}>Please wait...</p>
          <style>{`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}

      {error && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          background: 'rgba(239, 68, 68, 0.1)',
          borderRadius: '8px',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          maxWidth: '400px'
        }}>
          <h2 style={{ marginBottom: '10px', color: '#ef4444' }}>Authentication Error</h2>
          <p style={{ marginBottom: '20px', opacity: 0.8 }}>{error}</p>
          <button
            onClick={() => navigate('/login')}
            style={{
              padding: '10px 20px',
              background: '#667eea',
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Back to Login
          </button>
        </div>
      )}
    </div>
  );
};

export default OAuthCallback;

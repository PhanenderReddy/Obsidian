import React, { useState, useEffect } from 'react';
import '../styles/Settings.css';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '+1 (555) 123-4567',
    country: 'United States',
    timezone: 'Eastern Time (ET)',
    notifications: {
      email: true,
      push: true,
      sms: false,
      news: true
    },
    security: {
      twoFactor: true,
      emailVerification: true,
      loginAlerts: true
    },
    tradingPreferences: {
      theme: 'dark',
      defaultView: 'dashboard',
      defaultPair: 'BTC/USD',
      leverage: '10x',
      orderConfirmation: true
    }
  });

  // Update form data when user data is available
  useEffect(() => {
    if (user) {
      const nameParts = (user.name || '').split(' ');
      setFormData(prev => ({
        ...prev,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNestedChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission
    alert('Settings saved successfully!');
  };

  const renderProfileTab = () => (
    <div className="settings-section">
      <h2>Profile Information</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
          />
        </div>
        <div className="form-group">
          <label>Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleInputChange}
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            disabled
          />
          <span className="field-note">Contact support to change your email</span>
        </div>
        <div className="form-group">
          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
          />
        </div>
        <div className="form-group">
          <label>Country</label>
          <select
            name="country"
            value={formData.country}
            onChange={handleInputChange}
          >
            <option>United States</option>
            <option>Canada</option>
            <option>United Kingdom</option>
            <option>Australia</option>
            <option>Other</option>
          </select>
        </div>
        <div className="form-group">
          <label>Time Zone</label>
          <select
            name="timezone"
            value={formData.timezone}
            onChange={handleInputChange}
          >
            <option>Eastern Time (ET)</option>
            <option>Central Time (CT)</option>
            <option>Mountain Time (MT)</option>
            <option>Pacific Time (PT)</option>
            <option>GMT</option>
          </select>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary">Save Changes</button>
          <button type="button" className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="settings-section">
      <h2>Notification Preferences</h2>
      <form onSubmit={handleSubmit}>
        <div className="toggle-group">
          <h3>Email Notifications</h3>
          <div className="toggle-item">
            <label className="switch">
              <input
                type="checkbox"
                checked={formData.notifications.email}
                onChange={(e) => handleNestedChange('notifications', 'email', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
            <div className="toggle-label">
              <h4>Email Notifications</h4>
              <p>Receive important account notifications via email</p>
            </div>
          </div>
          
          <div className="toggle-item">
            <label className="switch">
              <input
                type="checkbox"
                checked={formData.notifications.news}
                onChange={(e) => handleNestedChange('notifications', 'news', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
            <div className="toggle-label">
              <h4>Newsletter</h4>
              <p>Receive our weekly newsletter with trading insights</p>
            </div>
          </div>
        </div>

        <div className="toggle-group">
          <h3>Push Notifications</h3>
          <div className="toggle-item">
            <label className="switch">
              <input
                type="checkbox"
                checked={formData.notifications.push}
                onChange={(e) => handleNestedChange('notifications', 'push', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
            <div className="toggle-label">
              <h4>Push Notifications</h4>
              <p>Receive real-time alerts on your device</p>
            </div>
          </div>
        </div>

        <div className="toggle-group">
          <h3>SMS Alerts</h3>
          <div className="toggle-item">
            <label className="switch">
              <input
                type="checkbox"
                checked={formData.notifications.sms}
                onChange={(e) => handleNestedChange('notifications', 'sms', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
            <div className="toggle-label">
              <h4>SMS Alerts</h4>
              <p>Receive critical alerts via text message</p>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">Save Preferences</button>
        </div>
      </form>
    </div>
  );

  const renderSecurityTab = () => (
    <div className="settings-section">
      <h2>Security Settings</h2>
      <form onSubmit={handleSubmit}>
        <div className="security-item">
          <div className="security-icon">🔒</div>
          <div className="security-details">
            <h3>Password</h3>
            <p>Last changed 2 months ago</p>
          </div>
          <button type="button" className="btn-secondary">Change Password</button>
        </div>

        <div className="security-item">
          <div className="security-icon">🔑</div>
          <div className="security-details">
            <h3>Two-Factor Authentication</h3>
            <p>Add an extra layer of security to your account</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={formData.security.twoFactor}
              onChange={(e) => handleNestedChange('security', 'twoFactor', e.target.checked)}
            />
            <span className="slider round"></span>
          </label>
        </div>

        <div className="security-item">
          <div className="security-icon">✉️</div>
          <div className="security-details">
            <h3>Email Verification</h3>
            <p>Require email verification for login from new devices</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={formData.security.emailVerification}
              onChange={(e) => handleNestedChange('security', 'emailVerification', e.target.checked)}
            />
            <span className="slider round"></span>
          </label>
        </div>

        <div className="security-item">
          <div className="security-icon">🚨</div>
          <div className="security-details">
            <h3>Login Alerts</h3>
            <p>Get notified when someone logs into your account</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={formData.security.loginAlerts}
              onChange={(e) => handleNestedChange('security', 'loginAlerts', e.target.checked)}
            />
            <span className="slider round"></span>
          </label>
        </div>

        <div className="security-sessions">
          <h3>Active Sessions</h3>
          <div className="session-item">
            <div className="session-details">
              <div className="session-icon">💻</div>
              <div>
                <h4>Windows 10 • Chrome</h4>
                <p>New York, US • Active now</p>
              </div>
            </div>
            <button type="button" className="btn-text">Sign Out</button>
          </div>
          <div className="session-item">
            <div className="session-details">
              <div className="session-icon">📱</div>
              <div>
                <h4>iOS 15 • Safari</h4>
                <p>Los Angeles, US • 2 hours ago</p>
              </div>
            </div>
            <button type="button" className="btn-text">Sign Out</button>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">Save Security Settings</button>
        </div>
      </form>
    </div>
  );

  const renderTradingTab = () => (
    <div className="settings-section">
      <h2>Trading Preferences</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Default View</label>
          <select
            value={formData.tradingPreferences.defaultView}
            onChange={(e) => handleNestedChange('tradingPreferences', 'defaultView', e.target.value)}
          >
            <option value="dashboard">Dashboard</option>
            <option value="trading">Trading View</option>
            <option value="portfolio">Portfolio</option>
          </select>
        </div>

        <div className="form-group">
          <label>Default Trading Pair</label>
          <select
            value={formData.tradingPreferences.defaultPair}
            onChange={(e) => handleNestedChange('tradingPreferences', 'defaultPair', e.target.value)}
          >
            <option value="BTC/USD">BTC/USD</option>
            <option value="ETH/USD">ETH/USD</option>
            <option value="XRP/USD">XRP/USD</option>
            <option value="SOL/USD">SOL/USD</option>
          </select>
        </div>

        <div className="form-group">
          <label>Default Leverage</label>
          <select
            value={formData.tradingPreferences.leverage}
            onChange={(e) => handleNestedChange('tradingPreferences', 'leverage', e.target.value)}
          >
            <option value="1x">1x (No Leverage)</option>
            <option value="2x">2x</option>
            <option value="5x">5x</option>
            <option value="10x">10x</option>
            <option value="20x">20x</option>
            <option value="50x">50x</option>
            <option value="100x">100x</option>
          </select>
        </div>

        <div className="form-group">
          <label>Theme</label>
          <div className="theme-options">
            <label className={`theme-option ${formData.tradingPreferences.theme === 'light' ? 'active' : ''}`}>
              <input
                type="radio"
                name="theme"
                value="light"
                checked={formData.tradingPreferences.theme === 'light'}
                onChange={() => handleNestedChange('tradingPreferences', 'theme', 'light')}
              />
              <div className="theme-preview light">
                <span>Light</span>
              </div>
            </label>
            <label className={`theme-option ${formData.tradingPreferences.theme === 'dark' ? 'active' : ''}`}>
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={formData.tradingPreferences.theme === 'dark'}
                onChange={() => handleNestedChange('tradingPreferences', 'theme', 'dark')}
              />
              <div className="theme-preview dark">
                <span>Dark</span>
              </div>
            </label>
            <label className={`theme-option ${formData.tradingPreferences.theme === 'system' ? 'active' : ''}`}>
              <input
                type="radio"
                name="theme"
                value="system"
                checked={formData.tradingPreferences.theme === 'system'}
                onChange={() => handleNestedChange('tradingPreferences', 'theme', 'system')}
              />
              <div className="theme-preview system">
                <span>System</span>
              </div>
            </label>
          </div>
        </div>

        <div className="form-group checkbox-group">
          <label className="checkbox-container">
            Show order confirmation
            <input
              type="checkbox"
              checked={formData.tradingPreferences.orderConfirmation}
              onChange={(e) => handleNestedChange('tradingPreferences', 'orderConfirmation', e.target.checked)}
            />
            <span className="checkmark"></span>
          </label>
          <p className="hint">Show confirmation dialog before executing trades</p>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">Save Preferences</button>
          <button type="button" className="btn-secondary">Reset to Default</button>
        </div>
      </form>
    </div>
  );

  const renderBillingTab = () => (
    <div className="settings-section">
      <h2>Billing & Payments</h2>
      <div className="billing-container">
        <div className="billing-card">
          <h3>Current Plan</h3>
          <div className="plan-details">
            <h2>Pro Trader</h2>
            <p className="price">$29.99<span>/month</span></p>
            <p className="renews">Renews on January 15, 2024</p>
            <button className="btn-outline">Change Plan</button>
          </div>
          <div className="plan-features">
            <h4>Plan Features:</h4>
            <ul>
              <li>✅ Unlimited Trading</li>
              <li>✅ Advanced Charting</li>
              <li>✅ Priority Support</li>
              <li>✅ Lower Fees (0.1%)</li>
              <li>✅ API Access</li>
            </ul>
          </div>
        </div>

        <div className="payment-methods">
          <div className="section-header">
            <h3>Payment Methods</h3>
            <button className="btn-text">+ Add New</button>
          </div>
          
          <div className="payment-method">
            <div className="payment-icon">
              <i className="fab fa-cc-visa"></i>
            </div>
            <div className="payment-details">
              <h4>Visa ending in 4242</h4>
              <p>Expires 04/25</p>
            </div>
            <div className="payment-actions">
              <button className="btn-text">Edit</button>
              <button className="btn-text danger">Remove</button>
            </div>
          </div>

          <div className="billing-address">
            <h3>Billing Address</h3>
            <p>{formData.firstName && formData.lastName ? `${formData.firstName} ${formData.lastName}` : user?.name || 'User'}<br />
            123 Main St<br />
            New York, NY 10001<br />
            United States</p>
            <button className="btn-text">Update Address</button>
          </div>
        </div>
      </div>

      <div className="billing-history">
        <h3>Billing History</h3>
        <table className="billing-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Invoice</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nov 15, 2023</td>
              <td>Pro Trader Subscription</td>
              <td>$29.99</td>
              <td><span className="status-badge paid">Paid</span></td>
              <td><button className="btn-text">Download</button></td>
            </tr>
            <tr>
              <td>Oct 15, 2023</td>
              <td>Pro Trader Subscription</td>
              <td>$29.99</td>
              <td><span className="status-badge paid">Paid</span></td>
              <td><button className="btn-text">Download</button></td>
            </tr>
            <tr>
              <td>Sep 15, 2023</td>
              <td>Pro Trader Subscription</td>
              <td>$29.99</td>
              <td><span className="status-badge refunded">Refunded</span></td>
              <td><button className="btn-text">Download</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderHelpTab = () => (
    <div className="settings-section">
      <h2>Help & Support</h2>
      <div className="help-container">
        <div className="help-search">
          <input type="text" placeholder="Search help articles..." />
          <button className="btn-primary">Search</button>
        </div>

        <div className="help-categories">
          <div className="help-card">
            <div className="help-icon">📚</div>
            <h3>Knowledge Base</h3>
            <p>Browse our comprehensive guides and tutorials</p>
            <button className="btn-text">View Articles →</button>
          </div>
          
          <div className="help-card">
            <div className="help-icon">❓</div>
            <h3>FAQs</h3>
            <p>Find answers to common questions</p>
            <button className="btn-text">View FAQs →</button>
          </div>
          
          <div className="help-card">
            <div className="help-icon">💬</div>
            <h3>Live Chat</h3>
            <p>Chat with our support team 24/7</p>
            <button className="btn-primary">Start Chat</button>
          </div>
          
          <div className="help-card">
            <div className="help-icon">✉️</div>
            <h3>Email Support</h3>
            <p>We'll get back to you within 24 hours</p>
            <button className="btn-outline">Send Email</button>
          </div>
        </div>

        <div className="contact-support">
          <h3>Contact Support</h3>
          <div className="contact-methods">
            <div className="contact-method">
              <h4>Email</h4>
              <p>support@obsidian.com</p>
              <button className="btn-text">Send Email</button>
            </div>
            <div className="contact-method">
              <h4>Phone</h4>
              <p>+1 (800) 123-4567</p>
              <p>Available 24/7</p>
            </div>
            <div className="contact-method">
              <h4>Office Hours</h4>
              <p>Monday - Friday</p>
              <p>9:00 AM - 6:00 PM EST</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-sidebar">
          <div className="user-profile">
            <div className="avatar">
              {formData.firstName && formData.lastName 
                ? `${formData.firstName[0]}${formData.lastName[0]}`.toUpperCase()
                : (user?.name || 'User').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
              }
            </div>
            <div className="user-info">
              <h3>{formData.firstName && formData.lastName ? `${formData.firstName} ${formData.lastName}` : user?.name || 'User'}</h3>
              <p>{user?.email || formData.email}</p>
            </div>
          </div>
          <nav className="settings-nav">
            <button 
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <i className="fas fa-user"></i> Profile
            </button>
            
            <button 
              className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <i className="fas fa-bell"></i> Notifications
            </button>
            
            <button 
              className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <i className="fas fa-shield-alt"></i> Security
            </button>
            
            <button 
              className={`nav-item ${activeTab === 'trading' ? 'active' : ''}`}
              onClick={() => setActiveTab('trading')}
            >
              <i className="fas fa-chart-line"></i> Trading Preferences
            </button>
            
            <button 
              className={`nav-item ${activeTab === 'billing' ? 'active' : ''}`}
              onClick={() => setActiveTab('billing')}
            >
              <i className="fas fa-credit-card"></i> Billing & Payments
            </button>
            
            <button 
              className={`nav-item ${activeTab === 'help' ? 'active' : ''}`}
              onClick={() => setActiveTab('help')}
            >
              <i className="fas fa-question-circle"></i> Help & Support
            </button>
            
            <div className="nav-divider"></div>
            
            <button className="nav-item logout">
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </nav>
        </div>
        
        <div className="settings-content">
          {activeTab === 'profile' && renderProfileTab()}
          {activeTab === 'notifications' && renderNotificationsTab()}
          {activeTab === 'security' && renderSecurityTab()}
          {activeTab === 'trading' && renderTradingTab()}
          {activeTab === 'billing' && renderBillingTab()}
          {activeTab === 'help' && renderHelpTab()}
        </div>
      </div>
    </div>
  );
};

export default Settings;

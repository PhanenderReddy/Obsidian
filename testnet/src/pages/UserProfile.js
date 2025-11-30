import React, { useState, useEffect } from 'react';
import '../styles/UserProfile.css';
import { User, Lock, Settings, LogOut, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    setFormData(userData);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const handleSave = () => {
    localStorage.setItem('user', JSON.stringify(formData));
    setUser(formData);
    setEditMode(false);
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <Link to="/dashboard" className="back-btn">
          <ArrowLeft size={20} />
          Back
        </Link>
        <h1>Account Settings</h1>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <button 
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={18} />
            Profile
          </button>
          <button 
            className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <Lock size={18} />
            Security
          </button>
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={18} />
            Settings
          </button>
          <button className="tab-btn logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>

        <div className="profile-main">
          {activeTab === 'profile' && (
            <div className="profile-section">
              <div className="section-header">
                <h2>Profile Information</h2>
                {!editMode && <button className="edit-btn" onClick={() => setEditMode(true)}>Edit Profile</button>}
              </div>

              {editMode ? (
                <form className="profile-form">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      value={formData.name || ''}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input 
                      type="email" 
                      value={formData.email || ''}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="form-actions">
                    <button type="button" onClick={handleSave} className="save-btn">Save Changes</button>
                    <button type="button" onClick={() => setEditMode(false)} className="cancel-btn">Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="profile-info">
                  <div className="info-item">
                    <label>Full Name</label>
                    <p>{user.name}</p>
                  </div>
                  <div className="info-item">
                    <label>Email</label>
                    <p>{user.email}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="profile-section">
              <h2>Security Settings</h2>
              <div className="security-options">
                <div className="security-item">
                  <h3>Change Password</h3>
                  <p>Update your password regularly for better security</p>
                  <button className="change-password-btn">Change Password</button>
                </div>
                <div className="security-item">
                  <h3>Two-Factor Authentication</h3>
                  <p>Add an extra layer of security to your account</p>
                  <button className="enable-2fa-btn">Enable 2FA</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="profile-section">
              <h2>Preferences</h2>
              <div className="settings-options">
                <div className="setting-item">
                  <div>
                    <h3>Email Notifications</h3>
                    <p>Receive updates about your exams and trading</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span></span>
                  </label>
                </div>
                <div className="setting-item">
                  <div>
                    <h3>Dark Mode</h3>
                    <p>Use dark theme for better visibility</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span></span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;

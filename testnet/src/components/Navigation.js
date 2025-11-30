import React, { useState } from 'react';
import '../styles/Navigation.css';
import { Menu, X, User, Home, Plus, Trophy, Target, ListChecks, Award, Calendar, Users, Settings, LogOut, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  // If user is authenticated render the compact vertical sidebar
  if (user) {
    return (
      <aside className="sidebar">
        <div className="sidebar-top">
          <Link to="/app/accounts" className="sidebar-brand" title="Home">
            <div className="logo-icon">
              <Home size={24} strokeWidth={1.5} />
            </div>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <Link to="/app/accounts" className="icon-btn" title="New Account">
            <Plus size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <Link to="/app/rewards" className="icon-btn" title="Rewards">
            <Trophy size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <Link to="/app/competitions" className="icon-btn" title="Competitions">
            <Target size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <Link to="/app/leaderboard" className="icon-btn" title="Leaderboard">
            <ListChecks size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <Link to="/app/certificates" className="icon-btn" title="Certificates">
            <Award size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <Link to="/app/calendar" className="icon-btn" title="Economic Calendar">
            <Calendar size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <Link to="/app/affiliate" className="icon-btn" title="Affiliate">
            <Users size={20} strokeWidth={2} className="nav-icon" />
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/app/settings" className="icon-btn" title="Settings">
            <Settings size={20} strokeWidth={2} className="nav-icon" />
          </Link>
          <button onClick={handleLogout} className="icon-btn" title="Logout">
            <LogOut size={20} strokeWidth={2} className="nav-icon" />
          </button>
        </div>
      </aside>
    );
  }

  // Fallback: unauthenticated top navigation
  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <div className="logo-glow"></div>
            <span className="logo-symbol">◈</span>
          </div>
          <span className="logo-text">Obsidian</span>
        </Link>

        <div className={`nav-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <Link to="/" className="nav-link">Home</Link>
          <a href="#features" className="nav-link">Features</a>
          <a href="#challenges" className="nav-link">Challenges</a>
          <a href="#how-it-works" className="nav-link">How It Works</a>
          <a href="#faq" className="nav-link">FAQ</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="nav-btn sign-in">Sign In</Link>
          <Link to="/login" className="nav-btn sign-up">
            <span>Get Started</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
};

export default Navigation;

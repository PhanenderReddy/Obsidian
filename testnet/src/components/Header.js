import React from 'react';
import './Header.css';
import { Settings } from 'lucide-react';

const Header = () => {
  return (
    <div className="header">
      <div className="header-left">
        <h1>Trading Dashboard</h1>
      </div>
      <div className="header-right">
        <button className="settings-btn">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
};

export default Header;

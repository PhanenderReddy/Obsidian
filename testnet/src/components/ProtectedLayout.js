import React from 'react';
import { Outlet } from 'react-router-dom';
import Navigation from './Navigation';
import '../styles/ProtectedLayout.css';

const ProtectedLayout = () => {
  return (
    <div className="protected-layout">
      <Navigation />
      <div className="protected-content">
        <Outlet />
      </div>
    </div>
  );
};

export default ProtectedLayout;

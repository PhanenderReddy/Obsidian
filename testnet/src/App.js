import React from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ExamSimulator from './pages/ExamSimulator';
import Auth from './pages/Auth';
import UserProfile from './pages/UserProfile';
import ExamResults from './pages/ExamResults';
import OAuthCallback from './pages/OAuthCallback';
import Accounts from './pages/Accounts';
import Rewards from './pages/Rewards';
import Competitions from './pages/Competitions';
import Leaderboard from './pages/Leaderboard';
import Certificates from './pages/Certificates';
import Calendar from './pages/Calendar';
import Affiliate from './pages/Affiliate';
import Settings from './pages/Settings';
import ChallengePurchase from './pages/ChallengePurchase';
import Trading from './pages/Trading';
import ProtectedLayout from './components/ProtectedLayout';
import { AuthProvider } from './context/AuthContext';
// safety fallback in case the imported component isn't available during HMR
const ProtectedLayoutSafe = ProtectedLayout || (() => <div />);

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem('user');
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/auth/callback" element={<OAuthCallback />} />
          
          {/* Protected Routes */}
            <Route path="/app" element={<ProtectedRoute><ProtectedLayoutSafe /></ProtectedRoute>}>
              <Route path="accounts" element={<Accounts />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="exam" element={<ExamSimulator />} />
              <Route path="exam-results" element={<ExamResults />} />
              <Route path="user-profile" element={<UserProfile />} />
              <Route path="rewards" element={<Rewards />} />
              <Route path="competitions" element={<Competitions />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="certificates" element={<Certificates />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="affiliate" element={<Affiliate />} />
              <Route path="settings" element={<Settings />} />
              <Route path="challenge-purchase" element={<ChallengePurchase />} />
              <Route path="trading" element={<Trading />} />
            </Route>
          
          {/* 404 Page */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

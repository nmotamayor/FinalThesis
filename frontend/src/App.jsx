// frontend/src/App.jsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppRouter from './components/AppRouter';

import CredentialList from './components/CredentialList';
import VerifyCredential from './components/VerifyCredential';
import IssueCredential from './components/IssueCredentialForm';
import ProveCredentialOwnership from './components/ProveCredentialOwnership';

import './DarkTheme.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <AppRouter />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<IssueCredential />} />
            <Route path="/verify" element={<VerifyCredential />} />
            <Route path="/credentials" element={<CredentialList />} />
            <Route path="/prove-ownership" element={<ProveCredentialOwnership />} />
          </Routes>
        </main>
        
        <footer className="app-footer">
          <div>© 2025 HealthID - Blockchain Identity Management</div>
          <div className="footer-links">
            <span>Origin Protocol</span>
            <span className="version">v0.1.0</span>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

/**
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Verify from './pages/Verify';
import Header from './components/Header';
import { ConnectButton } from '@rainbow-me/rainbowkit';


function App() {
  return (
    <Router>
      <Header />
      <div className="p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/verify" element={<Verify />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
*/
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import AppRouter from './components/AppRouter';
import Home from './pages/Home';
import CredentialList from './components/CredentialList';
import VerifyCredential from './components/VerifyCredential';
import IssueCredential from './components/IssueCredentialForm';
import './DarkTheme.css'; // Import the dark theme CSS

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
            <Route path="/prove-ownership" element={<VerifyCredential />} />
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


/** NEWEST VERSION TO FIX 
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppHeader from './components/AppHeader';
import Home from './pages/Home';
import Verify from './pages/Verify';
import IssueCredentialForm from './components/IssueCredentialForm';
import CredentialList from './components/CredentialList';
import { useAccount } from 'wagmi';
import { CredentialProvider } from './context/CredentialContext';
import './DarkTheme.css';

function App() {
  const { isConnected } = useAccount();

  return (
    <CredentialProvider>
      <Router>
        <div className="app-container min-h-screen flex flex-col">
          <AppHeader />
          
          <main className="app-main flex-grow">
            {!isConnected ? (
              <div className="connect-container p-8 max-w-lg mx-auto my-16 bg-gray-800 rounded-lg shadow-lg text-center">
                <h2 className="text-xl font-bold mb-4">Connect Your Wallet</h2>
                <p className="mb-6 text-gray-300">
                  Please connect your wallet to access the HealthID DApp features.
                </p>
              </div>
            ) : (
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/verify" element={<Verify />} />
                <Route path="/issue" element={<IssueCredentialForm onIssued={() => {}} />} />
                <Route path="/credentials" element={<CredentialList />} />
              </Routes>
            )}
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
    </CredentialProvider>
  );
}

export default App;

*/
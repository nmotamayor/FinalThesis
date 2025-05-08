/** FOR NEWEST VERSION
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';

const AppHeader = () => {
  const location = useLocation();
  const { address } = useAccount();
  
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  return (
    <header className="app-header">
      <div className="header-container max-w-6xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="app-title">HealthID DApp</h1>
          
          <div className="wallet-connection">
            <ConnectButton />
          </div>
        </div>
        
        <nav className="main-nav">
          <ul className="nav-tabs flex border-b border-gray-700">
            <li>
              <Link to="/" className={`nav-tab ${isActive('/') ? 'active' : ''}`}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/verify" className={`nav-tab ${isActive('/verify') ? 'active' : ''}`}>
                Verify
              </Link>
            </li>
            <li>
              <Link to="/credentials" className={`nav-tab ${isActive('/credentials') ? 'active' : ''}`}>
                Credential List
              </Link>
            </li>
            <li>
              <Link to="/issue" className={`nav-tab ${isActive('/issue') ? 'active' : ''}`}>
                Issue Credential
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default AppHeader;

*/
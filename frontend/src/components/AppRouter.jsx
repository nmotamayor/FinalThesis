import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAccount } from 'wagmi';

const AppRouter = () => {
  const location = useLocation();
  const { address } = useAccount();
  
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  return (
    <div className="app-header">
      <h1 className="app-title">HealthID DApp</h1>
      
      <div className="wallet-info">
        <div className="eth-balance">
          <span>9,999.9 ETH</span>
          <span className="wallet-address">
            0xf3...2266
            <span className="dropdown-icon">▼</span>
          </span>
        </div>
      </div>
      
      <nav className="nav-tabs">
        <Link to="/" className={`nav-tab ${isActive('/') ? 'active' : ''}`}>
          Dashboard
        </Link>
        <Link to="/verify" className={`nav-tab ${isActive('/verify') ? 'active' : ''}`}>
          Verify
        </Link>
        <Link to="/credentials" className={`nav-tab ${isActive('/credentials') ? 'active' : ''}`}>
          Credential List
        </Link>
        <Link to="/prove-ownership" className={`nav-tab ${isActive('/prove-ownership') ? 'active' : ''}`}>
          Prove Ownership
        </Link>
      </nav>
    </div>
  );
};

export default AppRouter;
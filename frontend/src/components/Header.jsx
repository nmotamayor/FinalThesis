/**
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';

const Header = () => {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-12">
            <h1 className="text-xl font-semibold">
              <Link to="/">ERC 725</Link>
            </h1>
            
            <nav className="flex space-x-8">
              <Link 
                to="/" 
                className={`px-1 py-1 ${
                  isActive('/') ? 'text-black border-b-2 border-black' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Identities
              </Link>
              <Link 
                to="/verify" 
                className={`px-1 py-1 ${
                  isActive('/verify') ? 'text-black border-b-2 border-black' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Wallets
              </Link>
            </nav>
          </div>
          
          <div className="flex items-center">
            <div className="mr-4 text-green-600 font-medium">
              Balance: $800.00
            </div>
            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

*/
import React from 'react';
import { Link } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
  
const Header = () => {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-semibold">ERC 725</Link>
            
            <nav className="hidden md:flex space-x-6">
              <Link 
                to="/" 
                className="px-1 py-1 text-black border-b-2 border-black"
              >
                Identities
              </Link>
              <Link 
                to="/wallets" 
                className="px-1 py-1 text-gray-600 hover:text-gray-900"
              >
                Wallets
              </Link>
            </nav>
          </div>
          
          <div className="flex items-center">
            <div className="mr-4 text-green-600 font-medium">
              Balance: $800.00
            </div>
            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
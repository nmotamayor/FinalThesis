// frontend/components/Header.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';

const Header = () => {
  return (
    <header className="bg-gray-800 text-white px-4 py-2 flex justify-between items-center">
      <h1 className="text-lg font-semibold">HealthID DApp</h1>
      <nav className="space-x-4">
        <Link to="/">Dashboard</Link>
        <Link to="/verify">Verify</Link>
      </nav>
      <ConnectButton />
    </header>
  );
};

export default Header;

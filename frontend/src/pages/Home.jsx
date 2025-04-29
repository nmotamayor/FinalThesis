// frontend/pages/Home.jsx
import React from 'react';
import { useAccount } from 'wagmi';
import CredentialVerifier from '@/components/CredentialVerifier';
import CredentialList from '@/components/CredentialList';

const HomePage = () => {
  const { address: userAddress, isConnected } = useAccount();

  return (
    <div className="max-w-2xl mx-auto p-4 text-white">
      <h1 className="text-2xl font-bold mb-4">HealthID Dashboard</h1>

      <p className="mb-4">
        {isConnected
          ? `✅ Connected as ${userAddress}`
          : '❌ Wallet not connected. Connect to see credentials.'}
      </p>

      {isConnected && (
        <>
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-2">Verify Credential</h2>
            <CredentialVerifier />
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">Your Issued Credentials</h2>
            <CredentialList userAddress={userAddress} />
          </section>
        </>
      )}
    </div>
  );
};

export default HomePage;

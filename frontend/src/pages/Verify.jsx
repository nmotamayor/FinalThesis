
import { useState } from 'react';
import { useAccount } from 'wagmi';
import ProveCredentialOwnership from '../components/ProveCredentialOwnership';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function Verify() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState('standard');
  const [userAddress, setUserAddress] = useState('');
  const [credentials, setCredentials] = useState([]);
  
  // Tab options
  const tabs = [
    { id: 'standard', label: 'Credential List' },
    { id: 'ownership', label: 'Prove Ownership' }
  ];

  async function handleFetch() {
    const targetAddress = userAddress || address;
    if (!targetAddress) return;
    
    const res = await fetch(`http://localhost:5000/api/credentials/list/${targetAddress}`);
    const data = await res.json();
    if (data.success) setCredentials(data.credentials);
  }

  return (
    <div>
      {!isConnected ? (
        <div className="text-center p-8 bg-white rounded-xl shadow-md">
          <h2 className="text-xl mb-4">Connect Your Wallet</h2>
          <p className="mb-4">Connect your wallet to verify credentials or prove credential ownership.</p>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {/* Tabs navigation */}
          <div className="flex border-b">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`flex-1 py-3 font-medium text-center focus:outline-none ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          
          {/* Tab content */}
          <div className="p-6">
            {activeTab === 'standard' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Verify Credentials</h2>
                <div className="flex space-x-2 mb-4">
                  <input
                    type="text"
                    placeholder={address || "Enter user address"}
                    value={userAddress}
                    onChange={(e) => setUserAddress(e.target.value)}
                    className="border p-2 w-full max-w-md"
                  />
                  <button 
                    onClick={handleFetch} 
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                  >
                    Fetch Credentials
                  </button>
                </div>

                <div className="mt-4">
                  {credentials.length > 0 ? (
                    credentials.map((cred, i) => (
                      <div key={i} className="border p-2 mb-2 rounded">
                        <p><b>Type:</b> {cred.claimType}</p>
                        <p><b>Issuer:</b> {cred.issuer}</p>
                        <p><b>Hash:</b> {cred.claimHash}</p>
                        <p><b>Revoked:</b> {cred.revoked ? 'Yes' : 'No'}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">No credentials found. Please fetch credentials first.</p>
                  )}
                </div>
              </div>
            )}
            
            {activeTab === 'ownership' && <ProveCredentialOwnership />}
          </div>
        </div>
      )}
      
      {/* Features explanation */}
      <div className="mt-8 p-6 bg-gray-100 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4">Verification Methods</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-bold text-lg">Standard Verification</h3>
            <p>View credentials associated with an address, including their type, issuer, hash, and revocation status.</p>
          </div>
          
          <div>
            <h3 className="font-bold text-lg">Zero-Knowledge Ownership Proof</h3>
            <p>Prove you own a credential without revealing your private information. This uses zero-knowledge proofs to maintain privacy.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
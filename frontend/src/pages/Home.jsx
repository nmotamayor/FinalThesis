/**
import React, { useState } from 'react';
import CredentialVerifier from '@/components/CredentialVerifier';
import CredentialList from '@/components/CredentialList';
import IssueCredentialForm from '@/components/IssueCredentialForm';
import { useAccount } from 'wagmi';

const HomePage = () => {
  const { address: userAddress, isConnected } = useAccount();
  const [refreshFlag, setRefreshFlag] = useState(false); 

  return (
    <div className="max-w-2xl mx-auto p-4 text-white">
      <h1 className="text-2xl font-bold mb-4">HealthID Dashboard</h1>

      <p className="mb-4">
        {isConnected
          ? `Connected as ${userAddress}`
          : 'Wallet not connected. Connect to see credentials.'}
      </p>

      {isConnected && (
        <>
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-2">Verify Credential</h2>
            <IssueCredentialForm onIssued={() => setRefreshFlag(prev => !prev)} /> {}
            <CredentialVerifier />
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">Your Issued Credentials</h2>
            <CredentialList userAddress={userAddress} refreshFlag={refreshFlag} /> {}
          </section>
        </>
      )}
    </div>
  );
};

export default HomePage;
*/

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from 'wagmi';
import IdentityList from '../components/IdentityList';
import CertifierList from '../components/CertifierList';
import ProtectedContractList from '../components/ProtectedContractList';
import AddIdentityModal from '../components/modals/AddIdentityModal';
import AddCertifierModal from '../components/modals/AddCertifierModal';
import AddProtectedContractModal from '../components/modals/AddProtectedContractModal';
import WalletSelector from '../components/WalletSelector';

const Home = () => {
  const { address, isConnected } = useAccount();
  
  // State for active wallet
  const [activeWallet, setActiveWallet] = useState('');
  const [wallets, setWallets] = useState([
    { id: '0x313AaD', name: 'Consumer Wallet' },
    { id: '0x56BEaa', name: 'Certifier Wallet' },
    { id: '0xCd5e74', name: 'Contract Wallet' }
  ]);
  
  // State for identities, certifiers, and protected contracts
  const [identities, setIdentities] = useState([]);
  const [certifiers, setCertifiers] = useState([]);
  const [protectedContracts, setProtectedContracts] = useState([]);
  
  // State for modals
  const [showIdentityModal, setShowIdentityModal] = useState(false);
  const [showCertifierModal, setShowCertifierModal] = useState(false);
  const [showProtectedContractModal, setShowProtectedContractModal] = useState(false);
  
  // Selected items
  const [selectedIdentity, setSelectedIdentity] = useState(null);
  const [selectedCertifier, setSelectedCertifier] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);

  // Mock data loading - replace with actual contract calls
  useEffect(() => {
    if (isConnected) {
      loadData();
    }
  }, [isConnected, activeWallet]);

  const loadData = () => {
    // This would be replaced with actual calls to the blockchain
    // Mock data for now
    setIdentities([
      { id: 1, name: 'Alice', address: '0xDF7269', owner: '0x313AaD', claims: [], pendingClaims: [] }
    ]);
    
    setCertifiers([
      { id: 1, name: 'Github', address: '0x747825', owner: '0x56BEaa', url: 'https://example.com/verify-github' }
    ]);
    
    setProtectedContracts([
      { 
        id: 1, 
        name: 'Listing', 
        address: '0xB2A401', 
        owner: '0xCd5e74', 
        requiredCertifiers: [{ id: 1, name: 'Github', claimType: 'Has Github' }]
      }
    ]);

    // Set initial active wallet if not set
    if (!activeWallet) {
      setActiveWallet('0x313AaD');
    }
  };

  // Functions to add new items
  const handleAddIdentity = (name) => {
    // This would call a smart contract to create a new identity
    const newIdentity = {
      id: identities.length + 1,
      name,
      address: `0x${Math.random().toString(16).substr(2, 6).toUpperCase()}`,
      owner: activeWallet,
      claims: [],
      pendingClaims: []
    };
    
    setIdentities([...identities, newIdentity]);
    setShowIdentityModal(false);
  };

  const handleAddCertifier = (name, url) => {
    // This would call a smart contract to create a new certifier
    const newCertifier = {
      id: certifiers.length + 1,
      name,
      url,
      address: `0x${Math.random().toString(16).substr(2, 6).toUpperCase()}`,
      owner: activeWallet
    };
    
    setCertifiers([...certifiers, newCertifier]);
    setShowCertifierModal(false);
  };

  const handleAddProtectedContract = (name, requiredCertifier) => {
    // Find the certifier by name
    const certifier = certifiers.find(c => c.name === requiredCertifier);
    
    if (!certifier) return;
    
    // This would call a smart contract to create a new protected contract
    const newContract = {
      id: protectedContracts.length + 1,
      name,
      address: `0x${Math.random().toString(16).substr(2, 6).toUpperCase()}`,
      owner: activeWallet,
      requiredCertifiers: [{ id: certifier.id, name: certifier.name, claimType: `Has ${certifier.name}` }]
    };
    
    setProtectedContracts([...protectedContracts, newContract]);
    setShowProtectedContractModal(false);
  };

  // Function to handle wallet change
  const handleWalletChange = (walletId) => {
    setActiveWallet(walletId);
    // Reset selections when wallet changes
    setSelectedIdentity(null);
    setSelectedCertifier(null);
    setSelectedContract(null);
  };

  // This will be used to check if the current wallet can add different types of items
  const canAddIdentity = () => activeWallet === '0x313AaD'; // Only consumer wallet
  const canAddCertifier = () => activeWallet === '0x56BEaa'; // Only certifier wallet
  const canAddProtectedContract = () => activeWallet === '0xCd5e74'; // Only contract wallet

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white shadow rounded-lg">
        <h1 className="text-2xl font-bold mb-4">ERC-725 Identity Management</h1>
        <p className="mb-4">Please connect your wallet to use this application.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Wallet Selector */}
      <div className="mb-6">
        <h2 className="text-gray-600 mb-2">Active wallet:</h2>
        <WalletSelector 
          wallets={wallets} 
          activeWallet={activeWallet}
          onWalletChange={handleWalletChange}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div>
          {/* Identities Section */}
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Identities</h2>
              {canAddIdentity() && (
                <button 
                  className="text-blue-600 hover:text-blue-800"
                  onClick={() => setShowIdentityModal(true)}
                >
                  + Add an Identity
                </button>
              )}
            </div>
            <IdentityList 
              identities={identities} 
              activeWallet={activeWallet}
              onSelectIdentity={setSelectedIdentity}
              selectedIdentity={selectedIdentity}
            />
          </div>

          {/* Certifiers Section */}
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Certifiers</h2>
              {canAddCertifier() && (
                <button 
                  className="text-blue-600 hover:text-blue-800"
                  onClick={() => setShowCertifierModal(true)}
                >
                  + Add a Certifier
                </button>
              )}
            </div>
            <CertifierList 
              certifiers={certifiers} 
              activeWallet={activeWallet}
              onSelectCertifier={setSelectedCertifier}
              selectedCertifier={selectedCertifier}
            />
          </div>

          {/* Protected Contracts Section */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Protected Contracts</h2>
              {canAddProtectedContract() && (
                <button 
                  className="text-blue-600 hover:text-blue-800"
                  onClick={() => setShowProtectedContractModal(true)}
                >
                  + Add a Protected Contract
                </button>
              )}
            </div>
            <ProtectedContractList 
              protectedContracts={protectedContracts} 
              activeWallet={activeWallet}
              onSelectContract={setSelectedContract}
              selectedContract={selectedContract}
              certifiers={certifiers}
            />
          </div>
        </div>

        {/* Right Column - Details */}
        <div className="bg-white p-6 rounded-lg shadow">
          {selectedIdentity ? (
            <div>
              <h2 className="text-xl font-bold mb-4">{selectedIdentity.name}</h2>
              <p className="text-gray-600 mb-2">Address: {selectedIdentity.address}</p>
              <p className="text-gray-600 mb-4">Owner: {selectedIdentity.owner}</p>
              
              <h3 className="font-bold mb-2">Claims</h3>
              {selectedIdentity.claims.length > 0 ? (
                <ul className="divide-y">
                  {selectedIdentity.claims.map(claim => (
                    <li key={claim.id} className="py-2">
                      <p><strong>Type:</strong> {claim.type}</p>
                      <p><strong>Issuer:</strong> {claim.issuer}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No claims yet.</p>
              )}

              <h3 className="font-bold mt-4 mb-2">Pending Claims</h3>
              {selectedIdentity.pendingClaims.length > 0 ? (
                <ul className="divide-y">
                  {selectedIdentity.pendingClaims.map(claim => (
                    <li key={claim.id} className="py-2 flex justify-between items-center">
                      <div>
                        <p><strong>Type:</strong> {claim.type}</p>
                        <p><strong>Issuer:</strong> {claim.issuer}</p>
                      </div>
                      {selectedIdentity.owner === activeWallet && (
                        <button className="bg-green-500 text-white px-4 py-1 rounded hover:bg-green-600">
                          Approve
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No pending claims.</p>
              )}
            </div>
          ) : selectedCertifier ? (
            <div>
              <h2 className="text-xl font-bold mb-4">{selectedCertifier.name}</h2>
              <p className="text-gray-600 mb-2">Address: {selectedCertifier.address}</p>
              <p className="text-gray-600 mb-2">Owner: {selectedCertifier.owner}</p>
              <p className="text-gray-600 mb-4">URL: {selectedCertifier.url}</p>
              
              {selectedCertifier.owner === activeWallet && (
                <div className="mt-6">
                  <h3 className="font-bold mb-4">Add Claim to Identity</h3>
                  <div className="border p-4 rounded">
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Identity Address
                      </label>
                      <input 
                        type="text"
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        placeholder="0x..."
                      />
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Claim Type
                      </label>
                      <select className="w-full border border-gray-300 rounded px-3 py-2">
                        <option value={`Has ${selectedCertifier.name}`}>Has {selectedCertifier.name}</option>
                      </select>
                    </div>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                      Add Claim
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : selectedContract ? (
            <div>
              <h2 className="text-xl font-bold mb-4">{selectedContract.name}</h2>
              <p className="text-gray-600 mb-2">Address: {selectedContract.address}</p>
              <p className="text-gray-600 mb-4">Owner: {selectedContract.owner}</p>
              
              <h3 className="font-bold mb-2">Required Claims</h3>
              <ul className="divide-y">
                {selectedContract.requiredCertifiers.map(certifier => (
                  <li key={certifier.id} className="py-2">
                    <p><strong>Certifier:</strong> {certifier.name}</p>
                    <p><strong>Claim Type:</strong> {certifier.claimType}</p>
                  </li>
                ))}
              </ul>
              
              <div className="mt-6">
                <h3 className="font-bold mb-4">Run Protected Method</h3>
                <div className="border p-4 rounded">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Claim Type
                    </label>
                    <select className="w-full border border-gray-300 rounded px-3 py-2">
                      {selectedContract.requiredCertifiers.map(certifier => (
                        <option key={certifier.id} value={certifier.claimType}>
                          {certifier.claimType}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Check Claim
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold mb-4">Identity</h2>
              <p className="mb-4">Controlled by Keys. Has Claims, can add Claims to other identities.</p>
              
              <h2 className="text-xl font-bold mb-4">Protected Contract</h2>
              <p className="mb-4">A contract only allowing interactions from Identities holding Claims from a trusted Certifier.</p>
              
              <h2 className="text-xl font-bold mb-4">Certifier</h2>
              <p className="mb-4">Also an Identity. Trusted by Protected Contracts to certify Identities with Claims.</p>
              
              <h2 className="text-xl font-bold mb-4">Claim</h2>
              <p className="mb-4">Some data on one Identity that provably came from another Identity.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showIdentityModal && (
        <AddIdentityModal 
          onClose={() => setShowIdentityModal(false)}
          onAddIdentity={handleAddIdentity}
        />
      )}
      
      {showCertifierModal && (
        <AddCertifierModal
          onClose={() => setShowCertifierModal(false)}
          onAddCertifier={handleAddCertifier}
        />
      )}
      
      {showProtectedContractModal && (
        <AddProtectedContractModal
          onClose={() => setShowProtectedContractModal(false)}
          onAddProtectedContract={handleAddProtectedContract}
          certifiers={certifiers}
        />
      )}
    </div>
  );
};

export default Home;
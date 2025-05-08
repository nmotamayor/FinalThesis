import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import '../DarkTheme.css';

// Import SVG icons as React components
const PersonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
  </svg>
);

const CertifierIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
    <path d="M7.5 1.866a1 1 0 0 0-.5 0V1c0-.552-.448-1-1-1a1.5 1.5 0 0 0-1.5 1.5v1.89a2.78 2.78 0 0 0 0 5.22v1.89A1.5 1.5 0 0 0 6 15c.552 0 1-.448 1-1v-.866a1 1 0 0 0 .5 0V14c0 .552.448 1 1 1a1.5 1.5 0 0 0 1.5-1.5v-1.89a2.78 2.78 0 0 0 0-5.22V1.5A1.5 1.5 0 0 0 8.5 0c-.552 0-1 .448-1 1v.866zM8 15h.5a.5.5 0 0 0 .5-.5v-1.89a1.775 1.775 0 0 1 0-3.22V7.5a.5.5 0 0 0-.5-.5H8v8zm-.5-8H7a.5.5 0 0 0-.5.5v1.89c0 1.15-.894 2.054-1.995 2.097C4.502 11.074 4.5 11.081 4.5 11.09v1.91a.5.5 0 0 0 .5.5H7V7z"/>
  </svg>
);

const ContractIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M5 4a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm-.5 2.5A.5.5 0 0 1 5 6h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zM5 8a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm0 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1H5z"/>
    <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2zm10-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
  </svg>
);

const GithubIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
  </svg>
);

// Component for wallet selector
const WalletSelector = ({ wallets, activeWallet, onWalletChange }) => {
  return (
    <div className="wallet-selector">
      <h2>Active wallet:</h2>
      <div className="wallet-buttons">
        {wallets.map(wallet => (
          <button
            key={wallet.id}
            onClick={() => onWalletChange(wallet.id)}
            className={`wallet-btn ${activeWallet === wallet.id ? 'active' : ''}`}
          >
            {wallet.id}
          </button>
        ))}
      </div>
    </div>
  );
};

// Component for displaying identity list
const IdentityList = ({ identities, activeWallet, onSelectIdentity, selectedIdentity }) => {
  return (
    <div className="entity-list">
      {identities.map(identity => (
        <div 
          key={identity.id}
          onClick={() => onSelectIdentity(identity)}
          className={`entity-item ${selectedIdentity && selectedIdentity.id === identity.id ? 'selected' : ''}`}
        >
          <div className="entity-left">
            <span className="entity-icon"><PersonIcon /></span>
            <span className="entity-name">{identity.name}</span>
          </div>
          <div className="entity-details">
            <span>{identity.address}</span>
            <span>{identity.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Component for displaying certifier list
const CertifierList = ({ certifiers, activeWallet, onSelectCertifier, selectedCertifier }) => {
  return (
    <div className="entity-list">
      {certifiers.map(certifier => (
        <div 
          key={certifier.id}
          onClick={() => onSelectCertifier(certifier)}
          className={`entity-item ${selectedCertifier && selectedCertifier.id === certifier.id ? 'selected' : ''}`}
        >
          <div className="entity-left">
            <span className="entity-icon">
              {certifier.name === 'Github' ? <GithubIcon /> : <CertifierIcon />}
            </span>
            <span className="entity-name">{certifier.name}</span>
          </div>
          <div className="entity-details">
            <span>{certifier.address}</span>
            <span>{certifier.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Component for displaying protected contract list
const ProtectedContractList = ({ protectedContracts, activeWallet, onSelectContract, selectedContract }) => {
  return (
    <div className="entity-list">
      {protectedContracts.map(contract => (
        <div 
          key={contract.id}
          onClick={() => onSelectContract(contract)}
          className={`entity-item ${selectedContract && selectedContract.id === contract.id ? 'selected' : ''}`}
        >
          <div className="entity-left">
            <span className="entity-icon"><ContractIcon /></span>
            <span className="entity-name">{contract.name}</span>
          </div>
          <div className="entity-details">
            <span>{contract.address}</span>
            <span>{contract.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Component for displaying entity details
const EntityDetails = ({ selectedIdentity, selectedCertifier, selectedContract, activeWallet }) => {
  if (selectedIdentity) {
    return (
      <div className="detail-panel">
        <h2>{selectedIdentity.name}</h2>
        <div className="detail-info">
          <p><span className="detail-label">Address:</span> <span className="detail-address">{selectedIdentity.address}</span></p>
          <p><span className="detail-label">Owner:</span> <span className="detail-address">{selectedIdentity.owner}</span></p>
        </div>
        
        <div className="claims-section">
          <h3>Claims</h3>
          {selectedIdentity.claims && selectedIdentity.claims.length > 0 ? (
            <div className="claims-list">
              {selectedIdentity.claims.map((claim, index) => (
                <div key={index} className="claim-item">
                  <p><strong>Type:</strong> {claim.type}</p>
                  <p><strong>Issuer:</strong> {claim.issuer}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-claims">No claims yet.</p>
          )}
        </div>

        <div className="claims-section">
          <h3>Pending Claims</h3>
          {selectedIdentity.pendingClaims && selectedIdentity.pendingClaims.length > 0 ? (
            <div className="claims-list">
              {selectedIdentity.pendingClaims.map((claim, index) => (
                <div key={index} className="claim-item">
                  <div>
                    <p><strong>Type:</strong> {claim.type}</p>
                    <p><strong>Issuer:</strong> {claim.issuer}</p>
                  </div>
                  {selectedIdentity.owner === activeWallet && (
                    <button className="btn btn-primary">Approve</button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="no-claims">No pending claims.</p>
          )}
        </div>
      </div>
    );
  } else if (selectedCertifier) {
    return (
      <div className="detail-panel">
        <h2>{selectedCertifier.name}</h2>
        <div className="detail-info">
          <p><span className="detail-label">Address:</span> <span className="detail-address">{selectedCertifier.address}</span></p>
          <p><span className="detail-label">Owner:</span> <span className="detail-address">{selectedCertifier.owner}</span></p>
          <p><span className="detail-label">URL:</span> <span className="detail-address">{selectedCertifier.url}</span></p>
        </div>
        
        {selectedCertifier.owner === activeWallet && (
          <div className="form-section">
            <h3>Add Claim to Identity</h3>
            <div className="form-container">
              <div className="form-group">
                <label className="form-label">Identity Address</label>
                <input type="text" className="form-input" placeholder="0x..." />
              </div>
              <div className="form-group">
                <label className="form-label">Claim Type</label>
                <select className="form-select">
                  <option value={`Has ${selectedCertifier.name}`}>Has {selectedCertifier.name}</option>
                </select>
              </div>
              <button className="btn btn-primary">Add Claim</button>
            </div>
          </div>
        )}
      </div>
    );
  } else if (selectedContract) {
    return (
      <div className="detail-panel">
        <h2>{selectedContract.name}</h2>
        <div className="detail-info">
          <p><span className="detail-label">Address:</span> <span className="detail-address">{selectedContract.address}</span></p>
          <p><span className="detail-label">Owner:</span> <span className="detail-address">{selectedContract.owner}</span></p>
        </div>
        
        <div className="claims-section">
          <h3>Required Claims</h3>
          <div className="claims-list">
            {selectedContract.requiredCertifiers && selectedContract.requiredCertifiers.map((certifier, index) => (
              <div key={index} className="claim-item">
                <p><strong>Certifier:</strong> {certifier.name}</p>
                <p><strong>Claim Type:</strong> {certifier.claimType}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="form-section">
          <h3>Run Protected Method</h3>
          <div className="form-container">
            <div className="form-group">
              <label className="form-label">Claim Type</label>
              <select className="form-select">
                {selectedContract.requiredCertifiers && selectedContract.requiredCertifiers.map((certifier, index) => (
                  <option key={index} value={certifier.claimType}>
                    {certifier.claimType}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary">Check Claim</button>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className="detail-panel">
        <h2>Identity</h2>
        <p>Controlled by Keys. Has Claims, can add Claims to other identities.</p>
        
        <h2>Protected Contract</h2>
        <p>A contract only allowing interactions from Identites holding Claims from a trusted Certifier.</p>
        
        <h2>Certifier</h2>
        <p>Also an Identity. Trusted by Protected Contracts to certify Identities with Claims.</p>
        
        <h2>Claim</h2>
        <p>Some data on one Identity that provably came from another Identity.</p>
      </div>
    );
  }
};

// Modal components
const AddIdentityModal = ({ onClose, onAddIdentity }) => {
  const [name, setName] = useState('');

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Deploy a new Identity contract:</h2>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alice"
            />
          </div>
        </div>
        <div className="modal-footer">
          <button 
            onClick={onClose}
            className="btn btn-cancel"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (name) {
                onAddIdentity(name);
              }
            }}
            className="btn btn-primary"
            disabled={!name}
          >
            Deploy
          </button>
        </div>
      </div>
    </div>
  );
};

const AddCertifierModal = ({ onClose, onAddCertifier }) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Add a new Certifier:</h2>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Github"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Verification URL</label>
            <input
              type="text"
              className="form-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/verify"
            />
          </div>
        </div>
        <div className="modal-footer">
          <button 
            onClick={onClose}
            className="btn btn-cancel"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (name && url) {
                onAddCertifier(name, url);
              }
            }}
            className="btn btn-primary"
            disabled={!name || !url}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

const AddProtectedContractModal = ({ onClose, onAddProtectedContract, certifiers }) => {
  const [name, setName] = useState('');
  const [requiredCertifier, setRequiredCertifier] = useState('');

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Add a Protected Contract:</h2>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Listing"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Required Certifier</label>
            <select
              className="form-select"
              value={requiredCertifier}
              onChange={(e) => setRequiredCertifier(e.target.value)}
            >
              <option value="">Select a certifier</option>
              {certifiers.map(certifier => (
                <option key={certifier.id} value={certifier.name}>
                  {certifier.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button 
            onClick={onClose}
            className="btn btn-cancel"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (name && requiredCertifier) {
                onAddProtectedContract(name, requiredCertifier);
              }
            }}
            className="btn btn-primary"
            disabled={!name || !requiredCertifier}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

// Main component
const BlockchainIdentityManager = () => {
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
      <div className="container">
        <div className="app-header">
          <h1 className="app-title">ERC 725</h1>
        </div>
        <div className="connect-wallet-container">
          <h2>Connect Your Wallet</h2>
          <p>Please connect your wallet to use the application.</p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1 className="app-title">ERC 725</h1>
        <div className="wallet-info">
          <p className="balance">Balance: $800.00</p>
          <div className="eth-balance">
            <span>9,999.9 ETH</span>
            <span className="wallet-address">
              0xf3...2266
              <span className="dropdown-icon">▼</span>
            </span>
          </div>
        </div>
      </div>

      {/* Wallet Selector */}
      <div className="wallet-selector">
        <h2>Active wallet:</h2>
        <div className="wallet-buttons">
          {wallets.map(wallet => (
            <button
              key={wallet.id}
              onClick={() => handleWalletChange(wallet.id)}
              className={`wallet-btn ${activeWallet === wallet.id ? 'active' : ''}`}
            >
              {wallet.id}
            </button>
          ))}
        </div>
      </div>

      <div className="content-grid">
        <div className="left-column">
          {/* Identities Section */}
          <div className="section">
            <div className="section-header">
              <h2 className="section-heading">Identities</h2>
              {canAddIdentity() && (
                <button 
                  className="add-btn"
                  onClick={() => setShowIdentityModal(true)}
                >
                  <PlusIcon /> Add an Identity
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
          <div className="section">
            <div className="section-header">
              <h2 className="section-heading">Certifiers</h2>
              {canAddCertifier() && (
                <button 
                  className="add-btn"
                  onClick={() => setShowCertifierModal(true)}
                >
                  <PlusIcon /> Add a Certifier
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
          <div className="section">
            <div className="section-header">
              <h2 className="section-heading">Protected Contracts</h2>
              {canAddProtectedContract() && (
                <button 
                  className="add-btn"
                  onClick={() => setShowProtectedContractModal(true)}
                >
                  <PlusIcon /> Add a Protected Contract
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
        <div className="right-column">
          <EntityDetails 
            selectedIdentity={selectedIdentity}
            selectedCertifier={selectedCertifier}
            selectedContract={selectedContract}
            activeWallet={activeWallet}
          />
        </div>
      </div>

      <div className="app-footer">
        <div>© 2025 HealthID - Blockchain Identity Management</div>
        <div>
          <span>Origin Protocol</span>
          <span className="version">v0.1.0</span>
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

export default BlockchainIdentityManager;
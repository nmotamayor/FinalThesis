import React from 'react';

// Component for displaying details of the selected entity (Identity, Certifier, or Protected Contract)
const EntityDetails = ({ 
  selectedIdentity, 
  selectedCertifier, 
  selectedContract, 
  activeWallet 
}) => {
  
  // If an identity is selected
  if (selectedIdentity) {
    return (
      <div>
        <h2 className="text-xl font-bold mb-4">{selectedIdentity.name}</h2>
        <p className="text-gray-600 mb-2">Address: {selectedIdentity.address}</p>
        <p className="text-gray-600 mb-4">Owner: {selectedIdentity.owner}</p>
        
        <h3 className="font-bold mb-2">Claims</h3>
        {selectedIdentity.claims && selectedIdentity.claims.length > 0 ? (
          <ul className="divide-y">
            {selectedIdentity.claims.map((claim, index) => (
              <li key={index} className="py-2">
                <p><strong>Type:</strong> {claim.type}</p>
                <p><strong>Issuer:</strong> {claim.issuer}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No claims yet.</p>
        )}

        <h3 className="font-bold mt-4 mb-2">Pending Claims</h3>
        {selectedIdentity.pendingClaims && selectedIdentity.pendingClaims.length > 0 ? (
          <ul className="divide-y">
            {selectedIdentity.pendingClaims.map((claim, index) => (
              <li key={index} className="py-2 flex justify-between items-center">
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
    );
  }
  
  // If a certifier is selected
  else if (selectedCertifier) {
    return (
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
    );
  }
  
  // If a protected contract is selected
  else if (selectedContract) {
    return (
      <div>
        <h2 className="text-xl font-bold mb-4">{selectedContract.name}</h2>
        <p className="text-gray-600 mb-2">Address: {selectedContract.address}</p>
        <p className="text-gray-600 mb-4">Owner: {selectedContract.owner}</p>
        
        <h3 className="font-bold mb-2">Required Claims</h3>
        <ul className="divide-y">
          {selectedContract.requiredCertifiers && selectedContract.requiredCertifiers.map((certifier, index) => (
            <li key={index} className="py-2">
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
                {selectedContract.requiredCertifiers && selectedContract.requiredCertifiers.map((certifier, index) => (
                  <option key={index} value={certifier.claimType}>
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
    );
  }
  
  // Default view when nothing is selected
  else {
    return (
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
    );
  }
};

export default EntityDetails;
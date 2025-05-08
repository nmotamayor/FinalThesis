import React from 'react';

const IdentityList = ({ identities, activeWallet, onSelectIdentity, selectedIdentity }) => {
  return (
    <div className="space-y-2">
      {identities.map(identity => (
        <div 
          key={identity.id}
          onClick={() => onSelectIdentity(identity)}
          className={`flex justify-between items-center p-3 border rounded cursor-pointer hover:bg-gray-50 ${
            selectedIdentity && selectedIdentity.id === identity.id ? 'border-blue-500 bg-blue-50' : ''
          }`}
        >
          <div className="flex items-center">
            <span className="text-gray-600 mr-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
            </span>
            <span>{identity.name}</span>
          </div>
          <div className="flex">
            <span className="text-xs text-gray-500 font-mono">{identity.address}</span>
            <span className="ml-4 text-xs text-gray-500 font-mono">{identity.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default IdentityList;
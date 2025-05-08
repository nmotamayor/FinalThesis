import React from 'react';

const ProtectedContractList = ({ protectedContracts, activeWallet, onSelectContract, selectedContract, certifiers }) => {
  return (
    <div className="space-y-2">
      {protectedContracts.map(contract => (
        <div 
          key={contract.id}
          onClick={() => onSelectContract(contract)}
          className={`flex justify-between items-center p-3 border rounded cursor-pointer hover:bg-gray-50 ${
            selectedContract && selectedContract.id === contract.id ? 'border-blue-500 bg-blue-50' : ''
          }`}
        >
          <div className="flex items-center">
            <span className="text-green-600 mr-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
              </svg>
            </span>
            <span>{contract.name}</span>
          </div>
          <div className="flex">
            <span className="text-xs text-gray-500 font-mono">{contract.address}</span>
            <span className="ml-4 text-xs text-gray-500 font-mono">{contract.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProtectedContractList;
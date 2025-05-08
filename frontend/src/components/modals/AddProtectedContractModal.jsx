import React, { useState } from 'react';

const AddProtectedContractModal = ({ onClose, onAddProtectedContract, certifiers }) => {
  const [name, setName] = useState('');
  const [requiredCertifier, setRequiredCertifier] = useState('');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-auto">
        <h2 className="text-xl font-bold mb-4">Add a Protected Contract:</h2>
        <div className="mb-4">
          <label className="block mb-1">Name</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Listing"
          />
        </div>
        <div className="mb-4">
          <label className="block mb-1">Required Certifier</label>
          <select
            className="w-full border border-gray-300 rounded p-2"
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
        <div className="flex justify-end space-x-2">
          <button 
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (name && requiredCertifier) {
                onAddProtectedContract(name, requiredCertifier);
              }
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={!name || !requiredCertifier}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddProtectedContractModal;
import React, { useState } from 'react';

const AddCertifierModal = ({ onClose, onAddCertifier }) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-auto">
        <h2 className="text-xl font-bold mb-4">Add a new Certifier:</h2>
        <div className="mb-4">
          <label className="block mb-1">Name</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Github"
          />
        </div>
        <div className="mb-4">
          <label className="block mb-1">Verification URL</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded p-2"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/verify"
          />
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
              if (name && url) {
                onAddCertifier(name, url);
              }
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={!name || !url}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddCertifierModal;
import React, { useState } from 'react';
import { useAccount } from 'wagmi';

const CredentialVerifier = () => {
  const {address} = useAccount();
  const [hash, setHash] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const verifyCredential = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`http://localhost:5000/api/credentials/searchByHash/${address}/${hash}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Credential not found');
      setResult(data.credential);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-xl shadow bg-white max-w-xl mx-auto mt-6">
      <h2 className="text-xl font-bold mb-4">Verify Credential by IPFS Hash</h2>
      <div className="flex flex-col space-y-3">
        <input
          type="text"
          value={hash}
          onChange={(e) => setHash(e.target.value)}
          className="border px-3 py-2 rounded"
          placeholder="Enter IPFS hash (claimHash)"
        />
        <button
          onClick={verifyCredential}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
        >
          Verify
        </button>

        {loading && <p>Loading...</p>}
        {error && <p className="text-red-500"> {error}</p>}

        {result && (
          <div className="bg-gray-100 p-4 rounded border mt-4">
            <p><strong>Type:</strong> {result.claimType}</p>
            <p><strong>Issuer:</strong> {result.issuer}</p>
            <p><strong>Hash:</strong> {result.claimHash}</p>
            <p><strong>Revoked:</strong> {result.revoked ? 'Yes' : 'No'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CredentialVerifier;

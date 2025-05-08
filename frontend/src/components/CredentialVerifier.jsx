import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { SearchIcon, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const CredentialVerifier = () => {
  const { address } = useAccount();
  const [hash, setHash] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const verifyCredential = async () => {
    if (!hash.trim()) {
      setError("Please enter an IPFS hash");
      return;
    }
    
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
    <div className="bg-white rounded-xl shadow-md overflow-hidden mt-6">
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Verify Credential by IPFS Hash</h2>
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:space-x-2 space-y-2 md:space-y-0">
            <input
              type="text"
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-lg flex-grow focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter IPFS hash (claimHash)"
            />
            <button
              onClick={verifyCredential}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg transition flex items-center justify-center disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center">
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Verifying...
                </span>
              ) : (
                <span className="flex items-center">
                  <SearchIcon className="w-4 h-4 mr-2" />
                  Verify
                </span>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-lg flex items-center">
              <XCircle className="w-5 h-5 mr-2 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="mt-4">
              <div className={`flex items-center p-3 rounded-lg mb-3 ${
                result.revoked 
                  ? 'bg-red-100 text-red-700' 
                  : 'bg-green-100 text-green-700'
              }`}>
                {result.revoked ? (
                  <XCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                ) : (
                  <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                )}
                <span className="font-medium">
                  This credential is {result.revoked ? 'REVOKED' : 'VALID'}
                </span>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg border">
                <h3 className="font-medium mb-3">Credential Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium">{result.claimType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Issuer:</span>
                    <span className="font-mono truncate max-w-[240px]">{result.issuer}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-600">Hash:</span>
                    <span className="font-mono text-xs break-all mt-1">{result.claimHash}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CredentialVerifier;
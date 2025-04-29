// src/components/CredentialList.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const CredentialList = ({ userAddress }) => {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    if (!userAddress) return;

    const fetchCredentials = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/credentials/list/${userAddress}`);
        setCredentials(response.data.credentials || []);
      } catch (err) {
        console.error('Failed to fetch credentials:', err);
        setCredentials([]);
      } finally {
        setLoading(false);
      }
    };
    console.log("✅ CredentialList.jsx rendered");

    fetchCredentials();
  }, [userAddress]);

  const toggleExpand = (index) => {
    console.log(`🔄 Toggling index: ${index}, current: ${expandedIndex}`);
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  if (!userAddress) return <p className="text-gray-500">Connect wallet to view your credentials.</p>;
  if (loading) return <p>Loading credentials...</p>;

  return (
    <div className="mt-6 space-y-4">
      {credentials.length === 0 ? (
        <p className="text-gray-500">No credentials found.</p>
      ) : (
        credentials.map((cred, index) => (
          <div
            key={index}
            className="border rounded-xl p-4 bg-white text-black shadow-md cursor-pointer hover:bg-gray-50"
            onClick={() => toggleExpand(index)}
          >
            <div className="flex justify-between items-center">
              <p className="font-semibold">Credential {index + 1}</p>
              <span
                className={`text-xs font-medium px-2 py-1 rounded ${
                  cred.revoked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                }`}
              >
                {cred.revoked ? 'Revoked ❌' : 'Valid ✅'}
              </span>
            </div>

            {expandedIndex === index && (
              <div className="mt-3 text-sm space-y-1">
                <p><strong>Type:</strong> {cred.claimType}</p>
                <p><strong>Issuer:</strong> {cred.issuer}</p>
                <p><strong>Hash:</strong> {cred.claimHash}</p>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default CredentialList;

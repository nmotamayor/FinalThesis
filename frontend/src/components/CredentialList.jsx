// frontend/components/CredentialList.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const CredentialList = ({ userAddress }) => {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);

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

    fetchCredentials();
  }, [userAddress]);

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
            className={`border rounded-xl p-4 ${cred.revoked ? 'bg-red-50 border-red-400' : 'bg-white border-gray-200'} shadow-sm`}
          >
            <p><strong>Type:</strong> {cred.claimType}</p>
            <p><strong>Hash:</strong> {cred.claimHash}</p>
            <p><strong>Issuer:</strong> {cred.issuer}</p>
            <p><strong>Revoked:</strong> {cred.revoked ? 'Yes ❌' : 'No ✅'}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default CredentialList;

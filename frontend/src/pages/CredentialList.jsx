// src/pages/CredentialList.jsx
import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import axios from 'axios';

export default function CredentialList() {
  const { address } = useAccount();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCredentials = async () => {
      if (!address) return;
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:5000/api/credentials/list/${address}`
        );
        setCredentials(res.data.credentials);
      } catch (err) {
        console.error('Failed to fetch credentials:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCredentials();
  }, [address]);
  
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">My Credentials</h2>
      {loading ? (
        <p>Loading...</p>
      ) : credentials.length === 0 ? (
        <p>No credentials found.</p>
      ) : (
        <ul className="space-y-4">
          {credentials.map((cred, index) => (
            <li
              key={index}
              className="border p-4 rounded-lg bg-gray-800 text-white"
            >
              <p><strong>Type:</strong> {cred.claimType}</p>
              <p><strong>Issuer:</strong> {cred.issuer}</p>
              <p><strong>Hash:</strong> {cred.claimHash}</p>
              <p>
                <strong>Status:</strong>{' '}
                {cred.revoked ? (
                  <span className="text-red-400">Revoked</span>
                ) : (
                  <span className="text-green-400">Valid</span>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

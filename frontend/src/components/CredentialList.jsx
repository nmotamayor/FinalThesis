import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { writeContract, waitForTransactionReceipt } from 'wagmi/actions';
import { useConfig } from 'wagmi';
import { abi as credentialAbi } from '@/contracts/CredentialManager.json';
import deployedAddresses from '../../../deployedAddresses.json';

const typeLabels = {
  1: 'Medical License',
  2: 'Hospital Auth',
  3: 'Insurance Approval',
};

const CredentialList = ({ userAddress, refreshFlag }) => {
  const config = useConfig();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [status, setStatus] = useState('');
  const [showRevokedOnly, setShowRevokedOnly] = useState(false); // ✅ New state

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

  useEffect(() => {
    if (!userAddress) return;
    console.log('CredentialList.jsx rendered');
    setLoading(true);
    fetchCredentials();
  }, [userAddress, refreshFlag]);

  const toggleExpand = (index) => {
    console.log(`Toggling index: ${index}, current: ${expandedIndex}`);
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const handleRevoke = async (index) => {
    try {
      const tx = await writeContract(config, {
        address: deployedAddresses.CredentialManager,
        abi: credentialAbi,
        functionName: 'revokeCredential',
        args: [userAddress, index],
      });

      console.log('Revoking credential...', tx.hash);
      setStatus(`Revoking credential...`);

      await waitForTransactionReceipt({ config, hash: tx.hash });

      setStatus('Credential revoked');
      setExpandedIndex(null);
      setLoading(true);
      await fetchCredentials();

      setTimeout(() => setStatus(''), 4000);
    } catch (err) {
      console.error('Failed to revoke credential:', err);
      setStatus('Failed to revoke credential');
      setTimeout(() => setStatus(''), 4000);
    }
  };

  if (!userAddress) return <p className="text-gray-500">Connect wallet to view your credentials.</p>;
  if (loading) return <p>Loading credentials...</p>;

  return (
    <div className="mt-6 space-y-4">
      {status && <p className="text-sm font-medium text-yellow-300 mt-2">{status}</p>}

      {credentials.length === 0 ? (
        <p className="text-gray-500">No credentials found.</p>
      ) : (
        <>
          {/* ✅ Checkbox toggle */}
          <div className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              checked={showRevokedOnly}
              onChange={(e) => setShowRevokedOnly(e.target.checked)}
            />
            <label className="text-sm">Show only revoked</label>
          </div>

          {/* ✅ Filter and map credentials */}
          {credentials
            .filter((cred) => !showRevokedOnly || cred.revoked)
            .map((cred, index) => (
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
                    {cred.revoked ? 'Revoked' : 'Valid'}
                  </span>
                </div>

                {expandedIndex === index && (
                  <div className="mt-3 text-sm space-y-1">
                    <p>
                      <strong>Type:</strong> {typeLabels[cred.claimType] || cred.claimType}
                    </p>
                    <p>
                      <strong>Issuer:</strong> {cred.issuer}
                    </p>
                    <p>
                      <strong>Hash:</strong> {cred.claimHash}
                    </p>

                    {cred.issuer.toLowerCase() === userAddress.toLowerCase() && !cred.revoked && (
                      <button
                        className="mt-2 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded disabled:opacity-50"
                        disabled={status.includes('Revoking')}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRevoke(index);
                        }}
                      >
                        {status.includes('Revoking') ? 'Revoking...' : 'Revoke'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
        </>
      )}
    </div>
  );
};

export default CredentialList;

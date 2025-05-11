import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { writeContract, waitForTransactionReceipt } from 'wagmi/actions';
import { useAccount, useConfig } from 'wagmi';
import { abi as credentialAbi } from '@/contracts/CredentialManager.json';
import deployedAddresses from '../../../deployedAddresses.json';

const typeLabels = {
  1: 'Medical License',
  2: 'Hospital Authorization',
  3: 'Insurance Approval',
};

const CredentialList = () => {
  const config = useConfig();
  const { address: userAddress } = useAccount();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, valid, revoked
  const [status, setStatus] = useState('');

  const fetchCredentials = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/credentials/list/${userAddress}`);
      setCredentials(res.data.credentials || []);
    } catch (err) {
      console.error('Error fetching credentials:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userAddress) {
      setLoading(true);
      fetchCredentials();
    }
  }, [userAddress]);

  const handleRevoke = async (index) => {
    try {
      const tx = await writeContract(config, {
        address: deployedAddresses.CredentialManager,
        abi: credentialAbi,
        functionName: 'revokeCredential',
        args: [userAddress, index],
      });

      setStatus('Revoking...');
      await waitForTransactionReceipt({ config, hash: tx.hash });

      setStatus('Revoked successfully');
      fetchCredentials();
      setTimeout(() => setStatus(''), 3000);
    } catch (err) {
      console.error('Revocation failed:', err);
      setStatus('Revocation failed');
      setTimeout(() => setStatus(''), 3000);
    }
  };

  const filteredCredentials = credentials.filter(cred => {
    if (filter === 'all') return true;
    if (filter === 'valid') return !cred.revoked;
    if (filter === 'revoked') return cred.revoked;
    return true;
  });

  if (!userAddress) {
    return <p className="text-gray-500">Connect your wallet to view credentials.</p>;
  }

  if (loading) {
    return <p>Loading credentials...</p>;
  }

  return (
    <div className="container">
      <h1 className="section-heading">Credential List</h1>
      <p>View and manage your credentials</p>

      <div className="tabs">
        <div className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</div>
        <div className={`tab ${filter === 'valid' ? 'active' : ''}`} onClick={() => setFilter('valid')}>Valid</div>
        <div className={`tab ${filter === 'revoked' ? 'active' : ''}`} onClick={() => setFilter('revoked')}>Revoked</div>
      </div>

      {status && <p className="text-yellow-500 mt-2">{status}</p>}

      {filteredCredentials.length === 0 ? (
        <p>No credentials found.</p>
      ) : (
        <div className="credentials-list">
          {filteredCredentials.map((cred, index) => (
            <div key={index} className="credential-item">
              <div className="credential-header">
                <div className="credential-type">{typeLabels[cred.claimType] || 'Unknown Type'}</div>
                <div className={`status-indicator status-${cred.revoked ? 'invalid' : 'valid'}`}>
                  {cred.revoked ? 'Revoked' : 'Valid'}
                </div>
              </div>

              <div className="credential-details">
                <div className="credential-label">Issuer:</div>
                <div className="credential-value">{cred.issuer}</div>

                <div className="credential-label">Hash:</div>
                <div className="credential-value">{cred.claimHash}</div>
              </div>

              {!cred.revoked && cred.issuer.toLowerCase() === userAddress.toLowerCase() && (
                <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleRevoke(index)}
                    disabled={status === 'Revoking...'}
                  >
                    Revoke
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="info-box" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginTop: 0 }}>Managing Credentials</h3>
        <p>
          Valid credentials can be used to prove identity claims. Revoked credentials are no longer valid but kept for audit.
        </p>
      </div>
    </div>
  );
};

export default CredentialList;

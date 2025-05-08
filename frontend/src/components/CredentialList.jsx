import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

const CredentialList = () => {
  const { address } = useAccount();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'valid', 'revoked'
  
  useEffect(() => {
    // Mock fetching credentials
    const fetchCredentials = async () => {
      // This would be replaced with actual API call
      setTimeout(() => {
        const mockCredentials = [
          {
            id: 1,
            type: 'Medical License',
            issuer: '0x56BEaa',
            hash: '0x7a4e3b5c2d1f8a9e6b7c5d3a1f2e8d4c6b5a3f2e',
            revoked: false,
            issuedAt: '2024-12-15'
          },
          {
            id: 2,
            type: 'Hospital Authorization',
            issuer: '0x56BEaa',
            hash: '0x3f2e1d8c7b6a5f4e9d8c7b6a5f4e3d2c1f8a9e7b',
            revoked: false,
            issuedAt: '2025-01-22'
          },
          {
            id: 3,
            type: 'Insurance Approval',
            issuer: '0x56BEaa',
            hash: '0x5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e',
            revoked: true,
            issuedAt: '2024-11-10'
          }
        ];
        
        setCredentials(mockCredentials);
        setLoading(false);
      }, 1000);
    };
    
    fetchCredentials();
  }, [address]);
  
  const filteredCredentials = credentials.filter(cred => {
    if (filter === 'all') return true;
    if (filter === 'valid') return !cred.revoked;
    if (filter === 'revoked') return cred.revoked;
    return true;
  });
  
  const handleRevokeCredential = (id) => {
    // This would call your contract method
    setCredentials(prev => prev.map(cred => 
      cred.id === id ? { ...cred, revoked: true } : cred
    ));
  };
  
  if (loading) {
    return (
      <div className="container">
        <h1 className="section-heading">Credential List</h1>
        <div className="spinner" style={{ margin: '3rem auto' }}></div>
        <p style={{ textAlign: 'center' }}>Loading credentials...</p>
      </div>
    );
  }
  
  return (
    <div className="container">
      <h1 className="section-heading">Credential List</h1>
      <p>View and manage your credentials</p>
      
      <div className="tabs">
        <div 
          className={`tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </div>
        <div 
          className={`tab ${filter === 'valid' ? 'active' : ''}`}
          onClick={() => setFilter('valid')}
        >
          Valid
        </div>
        <div 
          className={`tab ${filter === 'revoked' ? 'active' : ''}`}
          onClick={() => setFilter('revoked')}
        >
          Revoked
        </div>
      </div>
      
      {filteredCredentials.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p>No credentials found.</p>
        </div>
      ) : (
        <div className="credentials-list">
          {filteredCredentials.map(credential => (
            <div key={credential.id} className="credential-item">
              <div className="credential-header">
                <div className="credential-type">{credential.type}</div>
                <div className={`status-indicator status-${credential.revoked ? 'invalid' : 'valid'}`}>
                  {credential.revoked ? 'Revoked' : 'Valid'}
                </div>
              </div>
              
              <div className="credential-details">
                <div className="credential-label">Issuer:</div>
                <div className="credential-value">{credential.issuer}</div>
                
                <div className="credential-label">Hash:</div>
                <div className="credential-value">{credential.hash}</div>
                
                <div className="credential-label">Issued:</div>
                <div className="credential-value">{credential.issuedAt}</div>
              </div>
              
              {!credential.revoked && (
                <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => handleRevokeCredential(credential.id)}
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
          Valid credentials can be used to prove identity claims to protected contracts.
          Revoked credentials are no longer valid but are kept for record-keeping purposes.
        </p>
      </div>
    </div>
  );
};

export default CredentialList;
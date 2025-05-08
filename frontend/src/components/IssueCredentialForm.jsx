import React, { useState } from 'react';
import { useAccount } from 'wagmi';

const IssueCredential = () => {
  const { address } = useAccount();
  const [name, setName] = useState('');
  const [credentialType, setCredentialType] = useState('');
  const [claimHash, setClaimHash] = useState('');
  const [status, setStatus] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const generateRandomHash = () => {
    // Generate a random hash for demo purposes
    const randomHash = '0x' + Array.from({length: 64}, () => 
      Math.floor(Math.random() * 16).toString(16)).join('');
    setClaimHash(randomHash);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !credentialType || !claimHash) {
      setStatus('Please fill in all fields');
      return;
    }
    
    setIsProcessing(true);
    setStatus('Submitting transaction...');
    
    // Simulate contract interaction
    setTimeout(() => {
      setStatus('Transaction sent, waiting for confirmation...');
      
      // Simulate blockchain confirmation
      setTimeout(() => {
        setStatus('Credential issued successfully!');
        setIsProcessing(false);
        
        // Reset form after a short delay
        setTimeout(() => {
          setName('');
          setCredentialType('');
          setClaimHash('');
          setStatus('');
        }, 3000);
      }, 2000);
    }, 1500);
  };
  
  return (
    <div className="container">
      <h1 className="section-heading">Issue New Credential</h1>
      <p>Create a new credential on the blockchain</p>
      
      <div className="card">
        {status && (
          <div 
            className={`${
              status.includes('success') 
                ? 'bg-green-50 text-green-700 border-green-300' 
                : status.includes('error') 
                  ? 'bg-red-50 text-red-700 border-red-300'
                  : 'bg-blue-50 text-blue-700 border-blue-300'
            }`}
            style={{
              padding: '0.75rem',
              borderRadius: '0.375rem',
              marginBottom: '1.5rem',
              border: '1px solid'
            }}
          >
            {isProcessing && (
              <div className="spinner" style={{ display: 'inline-block', marginRight: '0.5rem', verticalAlign: 'middle' }}></div>
            )}
            {status}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Recipient Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alice"
              disabled={isProcessing}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Credential Type</label>
            <select
              className="form-select"
              value={credentialType}
              onChange={(e) => setCredentialType(e.target.value)}
              disabled={isProcessing}
            >
              <option value="">Select type</option>
              <option value="1">Medical License</option>
              <option value="2">Hospital Authorization</option>
              <option value="3">Insurance Approval</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Claim Hash</label>
            <div className="input-with-button" style={{ display: 'flex' }}>
              <input
                className="form-input monospace"
                style={{ borderRadius: '0.375rem 0 0 0.375rem' }}
                type="text"
                value={claimHash}
                onChange={(e) => setClaimHash(e.target.value)}
                placeholder="0x..."
                disabled={isProcessing}
              />
              <button
                type="button"
                onClick={generateRandomHash}
                disabled={isProcessing}
                className="btn btn-secondary"
                style={{ borderRadius: '0 0.375rem 0.375rem 0', marginLeft: '-1px' }}
              >
                Generate
              </button>
            </div>
          </div>
          
          <div style={{ marginTop: '1.5rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isProcessing || !name || !credentialType || !claimHash}
            >
              {isProcessing ? 'Processing...' : 'Deploy Credential'}
            </button>
          </div>
        </form>
      </div>
      
      <div className="info-box" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginTop: 0 }}>About Credentials</h3>
        <p>
          Credentials represent claims about an identity that are stored on the blockchain.
          Once issued, credentials can be verified by other parties without revealing private information.
        </p>
      </div>
    </div>
  );
};

export default IssueCredential;
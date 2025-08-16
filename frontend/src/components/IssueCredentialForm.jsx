// FINAL version for IssueCredentialForm.jsx

import React, { useState } from 'react';
import { useAccount, useConfig } from 'wagmi';
import { writeContract } from 'wagmi/actions';
import { abi } from '@/contracts/CredentialManager.json';
import deployedAddresses from '../../../deployedAddresses.json';
import { sha256, toUtf8Bytes } from 'ethers';

const CONTRACT_ADDRESS = deployedAddresses.CredentialManager;

// This utility function MUST match the one in your backend
function stringToNumber(str) {
  const hash = sha256(toUtf8Bytes(str)).substring(2); // Use ethers sha256 and remove '0x'
  return BigInt('0x' + hash.substring(0, 16)).toString();
}

const IssueCredentialForm = ({ onIssued }) => {
  const config = useConfig();
  const { address: issuerAddress } = useAccount(); // This is the issuer's address
  
  // Form state
  const [recipientAddress, setRecipientAddress] = useState('');
  const [credentialType, setCredentialType] = useState('1'); // Default to Medical License
  
  // Generated data
  const [privateCredentialContent, setPrivateCredentialContent] = useState('');
  const [claimHashForTx, setClaimHashForTx] = useState('');
  
  // UI State
  const [status, setStatus] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleGenerateHash = () => {
    if (!recipientAddress || !credentialType) {
      alert("Please enter a Recipient Address and select a Credential Type first.");
      return;
    }
    // Create a simple, deterministic string from the form content
    const content = `${recipientAddress.toLowerCase()}-${credentialType}`;
    setPrivateCredentialContent(content);

    // Generate the numeric hash that the circuit understands
    const numericHash = stringToNumber(content);
    setClaimHashForTx(numericHash);
    
    setStatus(`Hash generated for content: "${content}". Ready to deploy.`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!claimHashForTx) {
      setStatus('Please generate the hash before deploying.');
      return;
    }

    try {
      setIsProcessing(true);
      setStatus('Submitting transaction...');

      const txHash = await writeContract(config, {
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'issueCredential',
        args: [recipientAddress, BigInt(credentialType), claimHashForTx],
      });
      
      setStatus(`Transaction sent! Waiting for confirmation... TxHash: ${txHash}`);
      // You can add logic here to wait for the receipt if needed
      // For the demo, showing the hash is enough.
      
    } catch (err) {
      console.error('Error issuing credential:', err);
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <h1>Issue New Credential</h1>
      <p>Create a new credential on the blockchain.</p>

      <div className="card" style={{ padding: '1.5rem', background: '#f9fafb', borderRadius: '8px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Recipient Address</label>
            <input
              type="text"
              className="form-input"
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              placeholder="0x..."
              disabled={isProcessing}
            />
          </div>

          <div className="form-group">
            <label>Credential Type</label>
            <select
              className="form-select"
              value={credentialType}
              onChange={(e) => setCredentialType(e.target.value)}
              disabled={isProcessing}
            >
              <option value="1">Medical License</option>
              <option value="2">Hospital Authorization</option>
              <option value="3">Insurance Approval</option>
            </select>
          </div>

          <div className="form-group">
            <label>Private Content / Generated Hash</label>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <button type="button" onClick={handleGenerateHash} disabled={isProcessing || !recipientAddress} className="btn btn-secondary">
                  Generate Hash
                </button>
                <input
                  type="text"
                  className="form-input monospace"
                  value={claimHashForTx}
                  readOnly
                  placeholder="Click 'Generate Hash'"
                />
            </div>
             {privateCredentialContent && <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>Based on content: "{privateCredentialContent}"</p>}
          </div>
          
          <button type="submit" className="btn btn-primary" disabled={isProcessing || !claimHashForTx}>
            {isProcessing ? 'Processing...' : 'Deploy Credential'}
          </button>
        </form>

        {status && <div style={{ marginTop: '1rem', padding: '1rem', border: '1px solid #ccc', borderRadius: '4px' }}>{status}</div>}
      </div>
    </div>
  );
};

export default IssueCredentialForm;
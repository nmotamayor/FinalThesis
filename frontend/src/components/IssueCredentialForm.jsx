import React, { useState, useEffect } from 'react';
import { useAccount, useConfig, useWaitForTransactionReceipt } from 'wagmi';
import { writeContract } from 'wagmi/actions';
import { abi } from '@/contracts/CredentialManager.json';
import deployedAddresses from '../../../deployedAddresses.json';

const CONTRACT_ADDRESS = deployedAddresses.CredentialManager;

const IssueCredentialForm = ({ onIssued }) => {
  const config = useConfig();
  const { address } = useAccount();
  const [name, setName] = useState('');
  const [credentialType, setCredentialType] = useState('');
  const [claimHash, setClaimHash] = useState('');
  const [status, setStatus] = useState('');
  const [txHash, setTxHash] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const { isLoading, isSuccess, isError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
    enabled: !!txHash,
    onSettled(data, error) {
      console.log('Transaction receipt settled', { data, error });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      setStatus('Credential issued successfully!');
      setIsProcessing(false);

      setTimeout(() => {
        setName('');
        setCredentialType('');
        setClaimHash('');
        setStatus('');
        if (onIssued) onIssued();
      }, 2500);
    } else if (isError) {
      setStatus('Transaction failed');
      setIsProcessing(false);
    }
  }, [isSuccess, isError]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !credentialType || !claimHash) {
      setStatus('Please fill in all fields');
      return;
    }

    try {
      setIsProcessing(true);
      setStatus('Submitting transaction...');

      const txHash = await writeContract(config, {
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'issueCredential',
        args: [address, Number(credentialType), claimHash],
      });

      if (!txHash) throw new Error('No transaction hash returned');
      setTxHash(txHash);
      setStatus('Transaction sent, waiting for confirmation...');
    } catch (err) {
      console.error('Error issuing credential:', err);
      setStatus('Error issuing credential');
      setIsProcessing(false);
    }
  };

  const generateRandomHash = () => {
    const randomHash = '0x' + Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    setClaimHash(randomHash);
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
                : status.includes('fail') || status.includes('error')
                ? 'bg-red-50 text-red-700 border-red-300'
                : 'bg-blue-50 text-blue-700 border-blue-300'
            }`}
            style={{
              padding: '0.75rem',
              borderRadius: '0.375rem',
              marginBottom: '1.5rem',
              border: '1px solid',
            }}
          >
            {isProcessing && (
              <div
                className="spinner"
                style={{
                  display: 'inline-block',
                  marginRight: '0.5rem',
                  verticalAlign: 'middle',
                }}
              ></div>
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
                style={{
                  borderRadius: '0 0.375rem 0.375rem 0',
                  marginLeft: '-1px',
                }}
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

export default IssueCredentialForm;

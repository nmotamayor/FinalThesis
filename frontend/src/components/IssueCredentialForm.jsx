import React, { useState } from 'react';
import { useAccount, useConfig } from 'wagmi';
import { writeContract } from 'wagmi/actions';
import { abi } from '@/contracts/CredentialManager.json';
import deployedAddresses from '../../../deployedAddresses.json';
import { sha256, toUtf8Bytes } from 'ethers';

const CONTRACT_ADDRESS = deployedAddresses.CredentialManager;

// Correct hashing utility
function stringToNumber(str) {
  const hash = sha256(toUtf8Bytes(str)).substring(2);
  return BigInt('0x' + hash.substring(0, 16)).toString();
}

const IssueCredentialForm = ({ onIssued }) => {
  const config = useConfig();
  const { address } = useAccount(); // This is the issuer address

  // State from your original component
  const [recipientAddress, setRecipientAddress] = useState(''); // Changed from 'name'
  const [credentialType, setCredentialType] = useState('1');
  const [claimHash, setClaimHash] = useState('');
  
  const [status, setStatus] = useState('');
  const [txHash, setTxHash] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [privateCredentialContent, setPrivateCredentialContent] = useState('');


  // Corrected handler for generating a deterministic hash
  const handleGenerateDeterministicHash = () => {
    if (!recipientAddress || !credentialType) {
      setStatus("Please provide Recipient Address and Credential Type.");
      return;
    }
    const content = `${recipientAddress.toLowerCase()}-${credentialType}`;
    setPrivateCredentialContent(content);
    const numericHash = stringToNumber(content);
    setClaimHash(numericHash);
    setStatus(`Hash generated from "${content}".`);
  };

  // Corrected submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!recipientAddress || !credentialType || !claimHash) {
      setStatus('Please fill all fields and generate a hash.');
      return;
    }

    try {
      setIsProcessing(true);
      setStatus('Submitting transaction...');
      const hash = await writeContract(config, {
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'issueCredential',
        args: [recipientAddress, BigInt(credentialType), claimHash],
      });
      setTxHash(hash);
      setStatus('Transaction sent, waiting for confirmation...');
    } catch (err) {
      console.error('Error issuing credential:', err);
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Your original JSX structure with updated logic
  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">Issue New Credential</h1>
        <p className="text-gray-400 mb-6">Create a new credential on the blockchain</p>

        <div className="card bg-gray-800 border border-gray-700 rounded-lg p-6">
          {status && <div className="mb-4 p-3 rounded-md bg-gray-700 text-center text-sm">{status}</div>}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-group">
              <label className="block text-sm font-medium text-gray-300 mb-1">Recipient Address</label>
              <input
                type="text"
                className="form-input w-full bg-gray-900 border-gray-600 rounded-md shadow-sm"
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                placeholder="0x..."
                disabled={isProcessing}
              />
            </div>

            <div className="form-group">
              <label className="block text-sm font-medium text-gray-300 mb-1">Credential Type</label>
              <select
                className="form-select w-full bg-gray-900 border-gray-600 rounded-md shadow-sm"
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
              <label className="block text-sm font-medium text-gray-300 mb-1">Claim Hash</label>
              <div className="flex items-center space-x-2">
                <input
                  className="form-input flex-grow bg-gray-900 border-gray-600 rounded-md shadow-sm monospace"
                  type="text"
                  value={claimHash}
                  readOnly
                  placeholder="<-- Generate from content"
                  disabled={isProcessing}
                />
                <button
                  type="button"
                  onClick={handleGenerateDeterministicHash}
                  disabled={isProcessing}
                  className="btn btn-secondary whitespace-nowrap"
                >
                  Generate
                </button>
              </div>
               {privateCredentialContent && <p className="text-xs text-gray-500 mt-1">Generated from: "{privateCredentialContent}"</p>}
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isProcessing || !claimHash}
              >
                {isProcessing ? 'Processing...' : 'Deploy Credential'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default IssueCredentialForm;
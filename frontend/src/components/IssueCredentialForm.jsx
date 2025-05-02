import React, { useState, useEffect } from 'react';
import { useAccount, useConfig, useWaitForTransactionReceipt } from 'wagmi';
import { writeContract } from 'wagmi/actions';
import { abi } from '@/contracts/CredentialManager.json';
import deployedAddresses from '../../../deployedAddresses.json';
import axios from 'axios';

const CONTRACT_ADDRESS = deployedAddresses.CredentialManager;

const IssueCredentialForm = ({ onIssued }) => {
  const config = useConfig();
  const { address } = useAccount();
  const [claimType, setClaimType] = useState('');
  const [claimHash, setClaimHash] = useState('');
  const [status, setStatus] = useState('');
  const [txHash, setTxHash] = useState('');

  const { isLoading, isSuccess, isError } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
    enabled: !!txHash,
    onSettled(data, error) {
      console.log('Receipt settled', { data, error });
    }
  });

  useEffect(() => {
    if (isSuccess) {
      setStatus('Credential issued successfully!');

      // 2. Store in backend AFTER successful on-chain issuance
      axios.post('http://localhost:5000/api/credentials/store', {
        issuer: address,
        claimType,
        claimHash,
      })
      .then(() => {
        console.log('✅ Stored in backend');
      })
      .catch((err) => {
        console.error('⚠️ Backend store failed:', err);
      });

      // Refresh UI after a short delay
      setTimeout(() => {
        if (onIssued) onIssued();
      }, 1000);

    } else if (isError) {
      setStatus('Transaction failed');
    }
  }, [isSuccess, isError]);

  useEffect(() => {
    console.log('🔍 useWaitForTransactionReceipt', { txHash, isLoading, isSuccess, isError });
  }, [txHash, isLoading, isSuccess, isError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Submitting...');

    try {
      // 1. Call contract first
      const txHash = await writeContract(config, {
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'issueCredential',
        args: [address, Number(claimType), claimHash],
      });

      console.log('🧾 Transaction hash:', txHash);
      if (!txHash) throw new Error('No transaction hash returned!');

      setTxHash(txHash);
      setStatus('Waiting for confirmation...');

    } catch (err) {
      console.error(err);
      setStatus('Error issuing credential');
    }
  };

  return (
    <div className="border p-4 rounded-xl bg-white text-black shadow-md mt-6 max-w-md">
      <h2 className="text-xl font-bold mb-4">Issue Credential</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block font-medium">Claim Type</label>
          <select
            className="w-full border p-2 rounded"
            value={claimType}
            onChange={(e) => setClaimType(e.target.value)}
            required
          >
            <option value="">Select type</option>
            <option value="1">Medical License</option>
            <option value="2">Hospital Auth</option>
            <option value="3">Insurance Approval</option>
          </select>
        </div>
        <div>
          <label className="block font-medium">Claim Hash</label>
          <input
            className="w-full border p-2 rounded"
            type="text"
            value={claimHash}
            onChange={(e) => setClaimHash(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          disabled={isLoading}
        >
          Issue
        </button>
      </form>
      {status && <p className="mt-3 text-sm font-semibold">{status}</p>}
    </div>
  );
};

export default IssueCredentialForm;

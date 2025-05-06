import React, { useState } from 'react';
import { useAccount, useConfig, useWaitForTransactionReceipt } from 'wagmi';
import { writeContract } from 'wagmi/actions';
import deployedAddresses from '../../../deployedAddresses.json';
import axios from 'axios';

// ABI for the verifier contract - needed for the verifyProof function
const verifierAbi = [
  {
    "inputs": [
      { "internalType": "uint256[2]", "name": "_pA", "type": "uint256[2]" },
      { "internalType": "uint256[2][2]", "name": "_pB", "type": "uint256[2][2]" },
      { "internalType": "uint256[2]", "name": "_pC", "type": "uint256[2]" },
      { "internalType": "uint256[2]", "name": "_pubSignals", "type": "uint256[2]" }
    ],
    "name": "verifyProof",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  }
];

const VERIFIER_CONTRACT_ADDRESS = deployedAddresses.CredentialOwnershipVerifier;

const ProveCredentialOwnership = () => {
  const config = useConfig();
  const { address } = useAccount();
  const [claimHash, setClaimHash] = useState('');
  const [privateCredentialHash, setPrivateCredentialHash] = useState('');
  const [status, setStatus] = useState('');
  const [txHash, setTxHash] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [proofGenTime, setProofGenTime] = useState(null);
  const [verificationTime, setVerificationTime] = useState(null);
  const [gasUsed, setGasUsed] = useState(null);
  
  const { isSuccess, isError, data } = useWaitForTransactionReceipt({
    hash: txHash,
    confirmations: 1,
    enabled: !!txHash
  });

  // Called when the user clicks the "Prove Ownership" button
  const handleGenerateProof = async () => {
    setIsLoading(true);
    setStatus('Generating proof...');
    setVerificationResult(null);
    setProofGenTime(null);
    setVerificationTime(null);
    setGasUsed(null);
    
    try {
      const startTime = Date.now();
      
      // Call the API to generate the proof
      const response = await axios.post('http://localhost:5000/api/proofs/generate', {
        claimHash,
        privateCredentialHash,
        address
      });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to generate proof');
      }
      
      // Set the proof generation time
      const genTime = response.data.metrics?.proofGenerationTimeMs || (Date.now() - startTime);
      setProofGenTime(genTime);
      
      setStatus(`Proof generated in ${genTime}ms! Verifying on-chain...`);
      
      // Verify the proof on-chain
      const verifyStartTime = Date.now();
      await verifyProofOnChain(response.data.proof);
      setVerificationTime(Date.now() - verifyStartTime);
      
    } catch (error) {
      console.error('Error generating or verifying proof:', error);
      setStatus(`Error: ${error.message}`);
      setIsLoading(false);
    }
  };
  
  // Called after proof generation to verify on-chain
  const verifyProofOnChain = async (proof) => {
    try {
      // Format proof for the verifier contract
      const { a, b, c, publicSignals } = proof;
      
      // First estimate gas
      const gasEstimate = await writeContract.estimateGas(config, {
        address: VERIFIER_CONTRACT_ADDRESS,
        abi: verifierAbi,
        functionName: 'verifyProof',
        args: [a, b, c, publicSignals],
      });
      
      // Add 20% gas buffer
      const gasLimit = Math.floor(Number(gasEstimate) * 1.2);
      
      // Call the verifier contract
      const tx = await writeContract(config, {
        address: VERIFIER_CONTRACT_ADDRESS,
        abi: verifierAbi,
        functionName: 'verifyProof',
        args: [a, b, c, publicSignals],
        gas: gasLimit
      });
      
      setTxHash(tx);
      setStatus('Waiting for blockchain confirmation...');
      
    } catch (error) {
      console.error('Error verifying proof on-chain:', error);
      setStatus(`Error: ${error.message}`);
      setIsLoading(false);
    }
  };
  
  // Listen for transaction success/error
  React.useEffect(() => {
    if (isSuccess && data) {
      setStatus('Verification successful!');
      setVerificationResult(true);
      setGasUsed(Number(data.gasUsed.toString()));
      setIsLoading(false);
    } else if (isError) {
      setStatus('Verification failed!');
      setVerificationResult(false);
      setIsLoading(false);
    }
  }, [isSuccess, isError, data]);
  
  return (
    <div className="border p-4 rounded-xl bg-white text-black shadow-md mt-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Prove Credential Ownership</h2>
      <p className="text-gray-600 mb-4">
        Prove you own a credential without revealing private information.
      </p>
      
      <div className="space-y-3">
        <div>
          <label className="block font-medium">Claim Hash</label>
          <input
            className="w-full border p-2 rounded"
            type="text"
            value={claimHash}
            onChange={(e) => setClaimHash(e.target.value)}
            placeholder="Public claim hash from blockchain"
            required
          />
        </div>
        
        <div>
          <label className="block font-medium">Private Credential Hash</label>
          <input
            className="w-full border p-2 rounded"
            type="password"
            value={privateCredentialHash}
            onChange={(e) => setPrivateCredentialHash(e.target.value)}
            placeholder="Your private credential hash"
            required
          />
        </div>
        
        <button
          type="button"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded w-full"
          onClick={handleGenerateProof}
          disabled={isLoading || !claimHash || !privateCredentialHash}
        >
          {isLoading ? 'Processing...' : 'Prove Ownership'}
        </button>
      </div>
      
      {status && (
        <div className="mt-4 p-3 rounded">
          <p className="font-semibold">{status}</p>
        </div>
      )}
      
      {verificationResult !== null && (
        <div className={`mt-4 p-3 rounded ${verificationResult ? 'bg-green-100' : 'bg-red-100'}`}>
          <h3 className="font-bold">Verification Result:</h3>
          <p>
            {verificationResult 
              ? 'Successfully verified! You have proven credential ownership without revealing private data.' 
              : 'Verification failed. Please check your inputs and try again.'}
          </p>
          
          {verificationResult && proofGenTime && (
            <div className="mt-2 text-sm">
              <p><strong>Proof Generation:</strong> {proofGenTime}ms</p>
              {verificationTime && <p><strong>Verification Time:</strong> {verificationTime}ms</p>}
              {gasUsed && <p><strong>Gas Used:</strong> {gasUsed}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProveCredentialOwnership;
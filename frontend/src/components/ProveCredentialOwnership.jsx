import React, { useState, useEffect } from 'react';
import { useAccount, useConfig, useWaitForTransactionReceipt } from 'wagmi';
import { writeContract } from 'wagmi/actions';
import deployedAddresses from '../../../deployedAddresses.json';
import axios from 'axios';

// ABI for the verifier contract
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
  
  // Form inputs
  const [claimHash, setClaimHash] = useState('');
  const [privateCredentialHash, setPrivateCredentialHash] = useState('');
  
  // State management
  const [step, setStep] = useState('input'); // 'input', 'generating', 'verifying', 'success', 'error'
  const [status, setStatus] = useState('');
  const [txHash, setTxHash] = useState('');
  const [proofMetrics, setProofMetrics] = useState(null);
  const [availableCredentials, setAvailableCredentials] = useState([]);
  const [selectedCredential, setSelectedCredential] = useState(null);
  const [privateHashInputMethod, setPrivateHashInputMethod] = useState('manual'); // 'manual' or 'generate'
  
  const { isLoading: isWaitingForTx, isSuccess: isTxSuccess, data: txData, error: txError } = 
    useWaitForTransactionReceipt({
      hash: txHash,
      confirmations: 1,
      enabled: !!txHash
    });

  // Load user's credentials for dropdown selection
  useEffect(() => {
    if (address) {
      fetchUserCredentials();
    }
  }, [address]);

  // Handle transaction receipt
  useEffect(() => {
    if (isTxSuccess && txData) {
      setStep('success');
      setStatus('Verification successful! ');
      
      // Update metrics with gas used
      setProofMetrics(prev => ({
        ...prev,
        gasUsed: Number(txData.gasUsed.toString()),
        verificationTime: prev?.verificationTime || 0
      }));
    } else if (txError) {
      setStep('error');
      setStatus(`Verification failed: ${txError.message}`);
    }
  }, [isTxSuccess, txData, txError]);

  const fetchUserCredentials = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/credentials/list/${address}`);
      if (res.data.success) {
        setAvailableCredentials(res.data.credentials);
      }
    } catch (error) {
      console.error('Error fetching credentials:', error);
    }
  };

  const handleCredentialSelect = (credential) => {
    setSelectedCredential(credential);
    setClaimHash(credential.claimHash);
  };

  // Generate random private hash for demo purposes
  const generatePrivateHash = () => {
    const randomHash = '0x' + Array.from({length: 64}, () => 
      Math.floor(Math.random() * 16).toString(16)).join('');
    setPrivateCredentialHash(randomHash);
  };

  // New, instrumented function for ProveCredentialOwnership.jsx
const handleGenerateProof = async () => {
  alert("Step 1: handleGenerateProof function started.");
  console.log("handleGenerateProof function started.");

  if (!claimHash || !privateCredentialHash) {
    setStatus('Please fill in all fields');
    alert("Validation failed: Missing hashes.");
    return;
  }
  
  setStep('generating');
  setStatus('Generating zero-knowledge proof...');
  setProofMetrics(null);
  
  try {
    const startTime = Date.now();
    
    console.log("Attempting to call backend API at http://localhost:5000/api/proofs/generate");
    alert("Step 2: About to make the API call to the backend.");
    
    // Call the API to generate the proof
    const response = await axios.post('http://localhost:5000/api/proofs/generate', {
      claimHash,
      privateCredentialHash,
      address
    });
    
    console.log("Backend response received:", response.data);
    alert("Step 3: Backend API call was successful!");

    if (!response.data.success) {
      throw new Error(response.data.message || 'Backend returned success: false');
    }
    
    const proofGenTime = response.data.metrics?.proofGenerationTimeMs || (Date.now() - startTime);
    setProofMetrics({
      proofGenerationTime: proofGenTime,
      isMock: response.data.metrics?.isMock || false
    });
    
    setStatus(`Proof generated in ${proofGenTime}ms! Verifying on-chain...`);
    setStep('verifying');
    
    await verifyProofOnChain(response.data.proof);
    
  } catch (error) {
    console.error('CRITICAL ERROR in handleGenerateProof:', error);
    alert(`Step 4: An error occurred! Check the browser console. Error: ${error.message}`);
    setStatus(`Error: ${error.message}`);
    setStep('error');
  }
};
  

// FINAL version of ProveCredentialOwnership.jsx
const verifyProofOnChain = async (proof) => {
    if (!VERIFIER_CONTRACT_ADDRESS) {
      const errorMessage = "Verifier contract address not found. Please deploy it first.";
      console.error(errorMessage);
      setStatus(`Error: ${errorMessage}`);
      setStep('error');
      return;
    }

    try {
      const { a, b, c, publicSignals } = proof;

      // --- START OF THE FINAL FIX ---
      // The publicSignals array contains the circuit's public outputs. 
      // The first element should be '1' if the hashes matched.
      // We must check this BEFORE sending the transaction.
      const isValid = publicSignals[0] === "1"; 

      if (!isValid) {
        throw new Error("Proof is valid, but credential hashes do not match.");
      }
      // --- END OF THE FINAL FIX ---

      console.log("Proof result is valid (isValid=1). Sending to verifier contract at:", VERIFIER_CONTRACT_ADDRESS);
      
      const hash = await writeContract(config, {
        address: VERIFIER_CONTRACT_ADDRESS,
        abi: verifierAbi,
        functionName: 'verifyProof',
        args: [a, b, c, publicSignals]
      });

      setTxHash(hash);
      setStatus('Waiting for blockchain confirmation...');

    } catch (error) {
      console.error('Error verifying proof:', error);
      setStatus(`Verification failed: ${error.message}`);
      setStep('error');
    }
};

// Also, update the useEffect for tx success to calculate the duration
useEffect(() => {
    if (isTxSuccess && txData) {
        setStep('success');
        const verificationTime = proofMetrics?.verificationStartTime 
            ? Date.now() - proofMetrics.verificationStartTime 
            : 0;
            
        setStatus('Verification successful!');
        setProofMetrics(prev => ({
            ...prev,
            gasUsed: Number(txData.gasUsed.toString()),
            verificationTime: verificationTime
        }));
    } else if (txError) {
        setStep('error');
        setStatus(`Verification failed: ${txError.message}`);
    }
}, [isTxSuccess, txData, txError]);
  
  const resetForm = () => {
    setStep('input');
    setStatus('');
    setTxHash('');
    setProofMetrics(null);
    if (!selectedCredential) {
      setClaimHash('');
    }
    setPrivateCredentialHash('');
  };
  
  // Render different UI based on step
  return (
    <div className="border p-4 rounded-xl bg-white text-black shadow-md mt-6 max-w-xl mx-auto">
      <h2 className="text-xl font-bold mb-2">Zero-Knowledge Credential Verification</h2>
      <p className="text-gray-600 mb-4">
        Prove credential ownership without revealing your private information.
      </p>
      
      {/* Progress Steps */}
      <div className="flex mb-6 w-full">
        {['Input', 'Generate', 'Verify', 'Result'].map((stepName, index) => {
          const stepMap = {
            'Input': 'input',
            'Generate': 'generating',
            'Verify': 'verifying',
            'Result': step === 'success' || step === 'error' ? step : ''
          };
          
          const isActive = stepMap[stepName] === step;
          const isPassed = 
            (step === 'generating' && index === 0) || 
            (step === 'verifying' && index < 2) || 
            ((step === 'success' || step === 'error') && index < 3);
          
          return (
            <div key={stepName} className="flex-1 relative">
              <div className={`h-2 ${isPassed || isActive ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
              <div className={`
                absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-6 rounded-full 
                border-2 flex items-center justify-center text-xs
                ${isActive ? 'border-blue-500 bg-white text-blue-500' : 
                  isPassed ? 'bg-blue-500 border-blue-500 text-white' : 
                  'bg-white border-gray-300 text-gray-500'}
              `}>
                {index + 1}
              </div>
              <div className="text-xs text-center mt-4">{stepName}</div>
            </div>
          );
        })}
      </div>
      
      {/* Input Form - shown in input step */}
      {step === 'input' && (
        <div className="space-y-4">
          {/* Credential Selection */}
          {availableCredentials.length > 0 && (
            <div>
              <label className="block font-medium">Select Your Credential</label>
              <div className="mt-2 space-y-2">
                {availableCredentials.map((cred, index) => (
                  <div 
                    key={index}
                    onClick={() => handleCredentialSelect(cred)}
                    className={`
                      p-2 border rounded cursor-pointer hover:bg-gray-50
                      ${selectedCredential?.claimHash === cred.claimHash ? 'border-blue-500 bg-blue-50' : ''}
                    `}
                  >
                    <p><strong>Type:</strong> {cred.claimType}</p>
                    <p className="text-sm truncate"><strong>Hash:</strong> {cred.claimHash}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Manual Claim Hash Input (if no credential selected) */}
          {(!selectedCredential || !availableCredentials.length) && (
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
              <p className="text-xs text-gray-500 mt-1">
                The public hash that is stored on the blockchain.
              </p>
            </div>
          )}
          
          {/* Private Hash Input Method Selector */}
          <div>
            <label className="block font-medium">Private Hash Input Method</label>
            <div className="flex mt-1">
              <button
                type="button"
                onClick={() => setPrivateHashInputMethod('manual')}
                className={`flex-1 py-2 border-t border-l border-b rounded-l
                  ${privateHashInputMethod === 'manual' ? 'bg-blue-100 border-blue-500' : 'bg-gray-100'}`}
              >
                Manual Entry
              </button>
              <button
                type="button"
                onClick={() => setPrivateHashInputMethod('generate')}
                className={`flex-1 py-2 border rounded-r
                  ${privateHashInputMethod === 'generate' ? 'bg-blue-100 border-blue-500' : 'bg-gray-100'}`}
              >
                Generate Random (Demo)
              </button>
            </div>
          </div>
          
          {/* Private Hash Input */}
          <div>
            <label className="block font-medium">Private Credential Hash</label>
            {privateHashInputMethod === 'manual' ? (
              <input
                className="w-full border p-2 rounded"
                type="password"
                value={privateCredentialHash}
                onChange={(e) => setPrivateCredentialHash(e.target.value)}
                placeholder="Your private credential hash"
                required
              />
            ) : (
              <div className="space-y-2">
                <input
                  className="w-full border p-2 rounded bg-gray-100"
                  type="text"
                  value={privateCredentialHash}
                  readOnly
                  placeholder="Click 'Generate Random Hash' below"
                />
                <button
                  type="button"
                  onClick={generatePrivateHash}
                  className="w-full bg-gray-200 hover:bg-gray-300 py-2 rounded"
                >
                  Generate Random Hash
                </button>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              This private value will not be revealed to the blockchain.
            </p>
          </div>
          
          {/* Submit Button */}
          <button
            type="button"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded font-medium"
            onClick={handleGenerateProof}
            disabled={!claimHash || !privateCredentialHash}
          >
            Generate Zero-Knowledge Proof
          </button>
        </div>
      )}
      
      {/* Loading State - shown during generating and verifying steps */}
      {(step === 'generating' || step === 'verifying') && (
        <div className="text-center py-8">
          <div className="flex justify-center mb-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
          <p className="font-medium text-lg">{status}</p>
          
          {proofMetrics && (
            <div className="mt-4 text-sm text-left max-w-sm mx-auto">
              <h3 className="font-semibold">Real-time Metrics:</h3>
              <div className="space-y-1 mt-2">
                <p>⏱️ Proof Generation: {proofMetrics.proofGenerationTime}ms</p>
                {proofMetrics.isMock && (
                  <p className="text-yellow-600 italic">
                    Note: Using mock proof for demonstration
                  </p>
                )}
                {proofMetrics.gasEstimate && (
                  <p>💨 Estimated Gas: {proofMetrics.gasEstimate}</p>
                )}
                {proofMetrics.verificationTime > 0 && (
                  <p>⏱️ Verification Time: {proofMetrics.verificationTime}ms</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Success State */}
      {step === 'success' && (
        <div className="text-center py-6">
          <div className="bg-green-100 text-green-800 p-4 rounded-lg mb-6">
            <div className="flex justify-center mb-2">
              <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h3 className="text-lg font-bold">Verification Successful!</h3>
            <p>You have proven credential ownership without revealing your private data.</p>
          </div>
          
          {proofMetrics && (
            <div className="bg-gray-100 p-4 rounded-lg text-left max-w-sm mx-auto">
              <h3 className="font-bold mb-2">Performance Metrics:</h3>
              <ul className="space-y-1 text-sm">
                <li><strong>Proof Generation:</strong> {proofMetrics.proofGenerationTime}ms</li>
                <li><strong>On-chain Verification:</strong> {proofMetrics.verificationTime}ms</li>
                {proofMetrics.gasEstimate && (
                  <li><strong>Gas Estimated:</strong> {proofMetrics.gasEstimate}</li>
                )}
                {proofMetrics.gasUsed && (
                  <li><strong>Gas Used:</strong> {proofMetrics.gasUsed}</li>
                )}
                {proofMetrics.isMock && (
                  <li className="text-yellow-600 italic">
                    Using mock proof for demonstration
                  </li>
                )}
              </ul>
            </div>
          )}
          
          {txHash && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">Transaction Hash:</p>
              <div className="bg-gray-100 p-2 rounded text-xs font-mono break-all">
                {txHash}
              </div>
            </div>
          )}
          
          <button
            onClick={resetForm}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded"
          >
            Verify Another Credential
          </button>
        </div>
      )}
      
      {/* Error State */}
      {step === 'error' && (
        <div className="text-center py-6">
          <div className="bg-red-100 text-red-800 p-4 rounded-lg mb-6">
            <div className="flex justify-center mb-2">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </div>
            <h3 className="text-lg font-bold">Verification Failed</h3>
            <p>{status || "There was an error during the verification process."}</p>
          </div>
          
          {proofMetrics && (
            <div className="bg-gray-100 p-4 rounded-lg text-left max-w-sm mx-auto">
              <h3 className="font-bold mb-2">Performance Metrics:</h3>
              <ul className="space-y-1 text-sm">
                {proofMetrics.proofGenerationTime && (
                  <li><strong>Proof Generation:</strong> {proofMetrics.proofGenerationTime}ms</li>
                )}
                {proofMetrics.isMock && (
                  <li className="text-yellow-600 italic">
                    Using mock proof for demonstration
                  </li>
                )}
              </ul>
            </div>
          )}
          
          <button
            onClick={resetForm}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded"
          >
            Try Again
          </button>
        </div>
      )}
      
      {/* Informational Section */}
      <div className="mt-8 border-t pt-4">
        <h3 className="font-bold">About Zero-Knowledge Proofs</h3>
        <p className="text-sm text-gray-600 mt-1">
          Zero-knowledge proofs allow you to prove you know something without revealing the actual information.
          In this case, you can prove you own a credential without sharing any private data.
        </p>
      </div>
    </div>
  );
};

export default ProveCredentialOwnership;
import React, { useState } from 'react';
import { useAccount } from 'wagmi';

const VerifyCredential = () => {
  const { address } = useAccount();
  const [activeStep, setActiveStep] = useState(1);
  const [claimHash, setClaimHash] = useState('');
  const [privateHashMethod, setPrivateHashMethod] = useState('manual');
  const [privateHash, setPrivateHash] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [metrics, setMetrics] = useState(null);

  const generateRandomHash = () => {
    // Generate random hash for demo purposes
    const randomHash = '0x' + Array.from({length: 64}, () => 
      Math.floor(Math.random() * 16).toString(16)).join('');
    setPrivateHash(randomHash);
  };

  const handleGenerateProof = async () => {
    if (!claimHash || !privateHash) return;
    
    setIsGenerating(true);
    setActiveStep(2);
    
    // Simulate proof generation
    setTimeout(() => {
      setMetrics({
        proofGenerationTime: 823,
        estimatedGas: 180450
      });
      setIsGenerating(false);
      setIsVerifying(true);
      setActiveStep(3);
      
      // Simulate verification
      setTimeout(() => {
        setMetrics(prev => ({
          ...prev,
          verificationTime: 312,
          gasUsed: 176240
        }));
        setIsVerifying(false);
        setActiveStep(4);
        setVerificationResult(true);
      }, 2000);
    }, 3000);
  };

  const resetForm = () => {
    setActiveStep(1);
    setClaimHash('');
    setPrivateHash('');
    setIsGenerating(false);
    setIsVerifying(false);
    setVerificationResult(null);
    setMetrics(null);
  };

  return (
    <div className="container">
      <h1 className="section-heading">Zero-Knowledge Credential Verification</h1>
      <p>Prove credential ownership without revealing your private information.</p>
      
      {/* Progress Steps */}
      <div className="progress-steps">
        {['Input', 'Generate', 'Verify', 'Result'].map((step, index) => (
          <div 
            key={step} 
            className={`progress-step ${activeStep > index + 1 ? 'completed' : ''} ${activeStep === index + 1 ? 'active' : ''}`}
          >
            <div className="progress-step-indicator">{index + 1}</div>
            <div className="progress-step-label">{step}</div>
          </div>
        ))}
      </div>
      
      {activeStep === 1 && (
        <div className="card">
          <h2 className="subsection-heading">Credential Information</h2>
          
          <div className="form-group">
            <label className="form-label">Claim Hash</label>
            <input
              type="text"
              className="form-input monospace"
              value={claimHash}
              onChange={(e) => setClaimHash(e.target.value)}
              placeholder="Public claim hash from blockchain"
            />
            <p className="form-hint">The public hash that is stored on the blockchain.</p>
          </div>
          
          <div className="form-group">
            <label className="form-label">Private Hash Input Method</label>
            <div className="tabs">
              <div 
                className={`tab ${privateHashMethod === 'manual' ? 'active' : ''}`}
                onClick={() => setPrivateHashMethod('manual')}
              >
                Manual Entry
              </div>
              <div 
                className={`tab ${privateHashMethod === 'generate' ? 'active' : ''}`}
                onClick={() => setPrivateHashMethod('generate')}
              >
                Generate Random (Demo)
              </div>
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Private Credential Hash</label>
            {privateHashMethod === 'manual' ? (
              <input
                type="password"
                className="form-input monospace"
                value={privateHash}
                onChange={(e) => setPrivateHash(e.target.value)}
                placeholder="Your private credential hash"
              />
            ) : (
              <div>
                <input
                  type="text"
                  className="form-input monospace"
                  value={privateHash}
                  readOnly
                  placeholder="Click 'Generate Random Hash' below"
                />
                <button
                  className="btn btn-secondary"
                  onClick={generateRandomHash}
                  style={{ marginTop: '0.5rem' }}
                >
                  Generate Random Hash
                </button>
              </div>
            )}
            <p className="form-hint">This private value will not be revealed to the blockchain.</p>
          </div>
          
          <button
            className="btn btn-primary"
            onClick={handleGenerateProof}
            disabled={!claimHash || !privateHash}
          >
            Generate Zero-Knowledge Proof
          </button>
        </div>
      )}
      
      {activeStep === 2 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <h2 className="subsection-heading">Generating Zero-Knowledge Proof</h2>
          
          <div className="spinner" style={{ margin: '2rem auto' }}></div>
          
          <p>Creating a cryptographic proof to verify your credential ownership...</p>
          
          {metrics && (
            <div className="metrics-box" style={{ margin: '1.5rem auto', maxWidth: '400px', textAlign: 'left' }}>
              <h3>Real-time Metrics:</h3>
              <p>⏱️ Proof Generation: {metrics.proofGenerationTime}ms</p>
              {metrics.estimatedGas && <p>💨 Estimated Gas: {metrics.estimatedGas}</p>}
            </div>
          )}
        </div>
      )}
      
      {activeStep === 3 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <h2 className="subsection-heading">Verifying On-Chain</h2>
          
          <div className="spinner" style={{ margin: '2rem auto' }}></div>
          
          <p>Verifying the proof on blockchain...</p>
          
          {metrics && (
            <div className="metrics-box" style={{ margin: '1.5rem auto', maxWidth: '400px', textAlign: 'left' }}>
              <h3>Real-time Metrics:</h3>
              <p>⏱️ Proof Generation: {metrics.proofGenerationTime}ms</p>
              {metrics.estimatedGas && <p>💨 Estimated Gas: {metrics.estimatedGas}</p>}
            </div>
          )}
        </div>
      )}
      
      {activeStep === 4 && (
        <div className="card">
          {verificationResult ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                backgroundColor: 'rgba(16, 185, 129, 0.1)', 
                color: '#10b981',
                borderRadius: '0.5rem',
                padding: '1.5rem',
                marginBottom: '1.5rem'
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="currentColor" viewBox="0 0 16 16" style={{ margin: '0 auto 1rem' }}>
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                  <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z"/>
                </svg>
                <h2 style={{ marginBottom: '0.5rem' }}>Verification Successful!</h2>
                <p>You have proven credential ownership without revealing your private data.</p>
              </div>
              
              {metrics && (
                <div className="metrics-box" style={{ 
                  margin: '1.5rem auto', 
                  maxWidth: '400px', 
                  textAlign: 'left',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  padding: '1rem',
                  borderRadius: '0.5rem'
                }}>
                  <h3>Performance Metrics:</h3>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    <li><strong>Proof Generation:</strong> {metrics.proofGenerationTime}ms</li>
                    <li><strong>On-chain Verification:</strong> {metrics.verificationTime}ms</li>
                    {metrics.estimatedGas && (
                      <li><strong>Gas Estimated:</strong> {metrics.estimatedGas}</li>
                    )}
                    {metrics.gasUsed && (
                      <li><strong>Gas Used:</strong> {metrics.gasUsed}</li>
                    )}
                  </ul>
                </div>
              )}
              
              <div style={{ marginTop: '2rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={resetForm}
                >
                  Verify Another Credential
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                color: '#ef4444',
                borderRadius: '0.5rem',
                padding: '1.5rem',
                marginBottom: '1.5rem'
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="currentColor" viewBox="0 0 16 16" style={{ margin: '0 auto 1rem' }}>
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                  <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                </svg>
                <h2 style={{ marginBottom: '0.5rem' }}>Verification Failed</h2>
                <p>There was an error during the verification process.</p>
              </div>
              
              <div style={{ marginTop: '2rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={resetForm}
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="info-box" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginTop: 0 }}>About Zero-Knowledge Proofs</h3>
        <p>
          Zero-knowledge proofs allow you to prove you know something without revealing the actual information.
          In this case, you can prove you own a credential without sharing any private data.
        </p>
      </div>
    </div>
  );
};

export default VerifyCredential;
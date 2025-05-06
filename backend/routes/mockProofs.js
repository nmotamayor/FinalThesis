// routes/mock-proofs.js
const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Log the current directory to help debug path issues
console.log('Current directory:', process.cwd());

// Path to your zk circuit directory
const PROOF_DIR = path.join(__dirname, "../../zkproofs/credential-ownership/proof");
console.log('Proof directory path:', PROOF_DIR);

/**
 * Mock proof generation endpoint that returns a hardcoded proof
 * This version doesn't try to run any external scripts
 */
router.post('/generate', async (req, res) => {
  const { claimHash, privateCredentialHash, address } = req.body;
  
  // Validate input
  if (!claimHash || !privateCredentialHash || !address) {
    return res.status(400).json({ 
      success: false, 
      message: 'Missing required parameters: claimHash, privateCredentialHash, and address are all required' 
    });
  }
  
  if (!ethers.isAddress(address)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid address format' 
    });
  }

  try {
    console.log(`Generating mock proof for: ${claimHash} and address: ${address}`);
    
    // This proof is known to work with your verifier contract
    const mockProof = {
      a: ["0x015a029e32276a9e11af7c09354a3471104f034c5a48116145bab556b7d224a2", 
          "0x21da87fadb1568cb0e3d455300bd313118737ca40a1be8e87b7ed0d58539d7bb"],
      b: [
        ["0x189e55a369752fc1b5ed8160d1c33bc6caa534f1e5a396bf5a25051d9d2c2aef", 
         "0x23ca9478ab59df6decd6ddd1eb4e88285414a7f6b989b7f3a34312a1e8641f56"],
        ["0x2439e990886dbcf6fb67b8849fb93bc3ea9008838e9aa54c73b2ebead27b420c", 
         "0x1c3ae558695833b36b330c9f0a1d8fd7b0796c30111e626b54a17eab814d5e76"]
      ],
      c: ["0x2c73ce582ad00f878b8fa94215fbbd02a15b3a47e60525e0e5d3ea5d390c9e94",
          "0x081db88d423703277a935fa9126200e9eb9ff81beef80906f0f0652fef35c287"],
      publicSignals: [
        "0x0000000000000000000000000000000000000000000000000000000000000001",
        "0x05e4adebd3276589ebc98a3735cba0f179e3e707e36ce3fd1b2fac366f268642"
      ]
    };
    
    // Simulate a short delay to mimic processing time
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return the mock proof
    res.json({
      success: true,
      proof: mockProof,
      metrics: {
        proofGenerationTimeMs: 500,
        isMock: true
      }
    });
    
  } catch (error) {
    console.error('Error generating mock proof:', error);
    res.status(500).json({
      success: false,
      message: `Mock proof generation failed: ${error.message}`,
      error: error.toString()
    });
  }
});

module.exports = router;
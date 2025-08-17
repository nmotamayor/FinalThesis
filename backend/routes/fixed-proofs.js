const express = require('express');
const router = express.Router();
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');
const crypto = require('crypto');

// Circuit file paths
const CIRCUIT_DIR = path.join(__dirname, "../../zkproofs/credential-ownership");
const BUILD_DIR = path.join(CIRCUIT_DIR, "build");
const JS_DIR = path.join(BUILD_DIR, "CredentialOwnership_js");
const PROOF_DIR = path.join(CIRCUIT_DIR, "proof");
const WASM_PATH = path.join(JS_DIR, "CredentialOwnership.wasm");
const GENERATE_WITNESS_PATH = path.join(JS_DIR, "generate_witness.js");
const WITNESS_CALCULATOR_PATH = path.join(JS_DIR, "witness_calculator.js");
const VERIFICATION_DIR = path.join(CIRCUIT_DIR, "verification");
const ZKEY_PATH = path.join(VERIFICATION_DIR, "CredentialOwnership_final.zkey");

// Verify required files exist
const requiredFiles = [
  GENERATE_WITNESS_PATH,
  WITNESS_CALCULATOR_PATH,
  WASM_PATH,
  ZKEY_PATH
];

const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));

/**
 * Convert a string to a numeric representation suitable for the ZK circuit
 * Uses SHA-256 hashing and converts to a BigInt
 * @param {string} str - Input string to convert
 * @returns {string} Numeric representation as string
 */
function stringToNumber(str) {
  // Hash the string to get a deterministic representation
  const hash = crypto.createHash('sha256').update(str).digest('hex');
  
  // Convert to a BigInt and then to a string for the circuit
  // Take only the first 16 characters of the hash to ensure it fits in circuit constraints
  return BigInt('0x' + hash.substring(0, 16)).toString();
}

/**
 * Generate ZK proof for credential ownership with string-to-numeric conversion
 * @route POST /generate
 * @param {string} claimHash - The hash of the claim
 * @param {string} privateCredentialHash - The private credential hash
 * @param {string} address - The user's address
 * @returns {Object} ZK proof and generation metrics
 */
router.post('/generate', async (req, res) => {
  const { claimHash, privateCredentialHash, address } = req.body;
  
  // Input validation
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

  console.log(`Generating proof for claim: ${claimHash} and address: ${address}`);
  
  // Check for missing circuit files
  if (missingFiles.length > 0) {
    console.log('Circuit files not available, using mock proof');
    return useMockProof(res);
  }
  
  try {
    // Convert the private string to a numeric format for the circuit
    const numericPrivateHash = stringToNumber(privateCredentialHash);
    
    console.log('Using pre-computed public hash and converting private hash for circuit compatibility');
    
    // Create input file for the circuit
    // The public 'claimHash' is already in the correct numeric format from the frontend.
    // The 'privateCredentialHash' is the raw string that needs conversion.
    const inputJson = {
      privateCredentialHash: numericPrivateHash,
      claimHash: claimHash
    };
    
    // Ensure proof directory exists
    if (!fs.existsSync(PROOF_DIR)) {
      fs.mkdirSync(PROOF_DIR, { recursive: true });
    }
    
    const inputPath = path.join(PROOF_DIR, 'input.json');
    fs.writeFileSync(inputPath, JSON.stringify(inputJson, null, 2));
    
    // Generate witness
    console.log('Generating witness...');
    const startTime = Date.now();
    try {
      const witnessOutputPath = path.join(PROOF_DIR, 'witness.wtns');
      const witnessGenCommand = `node "${GENERATE_WITNESS_PATH}" "${WASM_PATH}" "${inputPath}" "${witnessOutputPath}"`;
      
      execSync(witnessGenCommand, { 
        stdio: 'inherit',
        timeout: 30000 
      });
      
      console.log('Witness generation completed');
    } catch (error) {
      console.error('Error generating witness:', error);
      return useMockProof(res);
    }
    
    // Generate proof
    console.log('Generating proof...');
    try {
      const proofOutputPath = path.join(PROOF_DIR, 'proof.json');
      const publicOutputPath = path.join(PROOF_DIR, 'public.json');
      const witnessPath = path.join(PROOF_DIR, 'witness.wtns');
      
      const proveCommand = `snarkjs groth16 prove "${ZKEY_PATH}" "${witnessPath}" "${proofOutputPath}" "${publicOutputPath}"`;
      
      execSync(proveCommand, { 
        stdio: 'inherit',
        timeout: 60000 
      });
      
      console.log('Proof generation completed');
    } catch (error) {
      console.error('Error generating proof:', error);
      return useMockProof(res);
    }
    
    // Return generated proof
    const proofPath = path.join(PROOF_DIR, 'proof.json');
    const publicPath = path.join(PROOF_DIR, 'public.json');
    
    if (fs.existsSync(proofPath) && fs.existsSync(publicPath)) {
      const proofJson = JSON.parse(fs.readFileSync(proofPath));
      const publicJson = JSON.parse(fs.readFileSync(publicPath));
      
      // Format proof for verifier contract
      const formattedProof = {
        a: [proofJson.pi_a[0], proofJson.pi_a[1]],
        b: [
          [proofJson.pi_b[0][0], proofJson.pi_b[0][1]],
          [proofJson.pi_b[1][0], proofJson.pi_b[1][1]]
        ],
        c: [proofJson.pi_c[0], proofJson.pi_c[1]],
        publicSignals: publicJson
      };
      
      const proofGenTime = Date.now() - startTime;
      
      return res.json({
        success: true,
        proof: formattedProof,
        metrics: {
          proofGenerationTimeMs: proofGenTime,
          isMock: false
        }
      });
    } else {
      return useMockProof(res);
    }
    
  } catch (error) {
    console.error('Error in proof generation process:', error);
    res.status(500).json({
      success: false,
      message: `Proof generation failed: ${error.message}`,
      error: error.toString()
    });
  }
});

/**
 * Returns a mock proof for testing purposes
 * @param {Object} res - Express response object
 */
function useMockProof(res) {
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
  
  return res.json({
    success: true,
    proof: mockProof,
    metrics: {
      proofGenerationTimeMs: 500,
      isMock: true
    }
  });
}

module.exports = router;
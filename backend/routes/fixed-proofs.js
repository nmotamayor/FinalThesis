// routes/fixed-proofs.js - Modified to match the actual circuit inputs
const express = require('express');
const router = express.Router();
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');
const crypto = require('crypto');

// Log the current directory to help debug path issues
console.log('Current directory:', process.cwd());

// CORRECTED PATHS: Based on the directory structure
const CIRCUIT_DIR = path.join(__dirname, "../../zkproofs/credential-ownership");
const BUILD_DIR = path.join(CIRCUIT_DIR, "build");
const JS_DIR = path.join(BUILD_DIR, "CredentialOwnership_js");
const PROOF_DIR = path.join(CIRCUIT_DIR, "proof");
const WASM_PATH = path.join(JS_DIR, "CredentialOwnership.wasm");
const GENERATE_WITNESS_PATH = path.join(JS_DIR, "generate_witness.js");
const WITNESS_CALCULATOR_PATH = path.join(JS_DIR, "witness_calculator.js");
const VERIFICATION_DIR = path.join(CIRCUIT_DIR, "verification");
const ZKEY_PATH = path.join(VERIFICATION_DIR, "CredentialOwnership_final.zkey");

// Log all paths to help debug
console.log('Circuit directory path:', CIRCUIT_DIR);
console.log('Build directory path:', BUILD_DIR);
console.log('JS directory path:', JS_DIR);
console.log('Proof directory path:', PROOF_DIR);
console.log('WASM file path:', WASM_PATH);
console.log('Generate witness path:', GENERATE_WITNESS_PATH);
console.log('Witness calculator path:', WITNESS_CALCULATOR_PATH);
console.log('Verification directory path:', VERIFICATION_DIR);
console.log('ZKey path:', ZKEY_PATH);

// Check if all required files exist
console.log('Checking for required files...');
const requiredFiles = [
  GENERATE_WITNESS_PATH,
  WITNESS_CALCULATOR_PATH,
  WASM_PATH,
  ZKEY_PATH
];

const missingFiles = [];
for (const file of requiredFiles) {
  if (fs.existsSync(file)) {
    console.log(`✅ Found: ${file}`);
  } else {
    console.log(`❌ Missing: ${file}`);
    missingFiles.push(file);
  }
}

/**
 * Convert a string to a numeric representation suitable for the ZK circuit
 * Uses SHA-256 hashing and converts to a BigInt
 */
function stringToNumber(str) {
  // Hash the string to get a deterministic representation
  const hash = crypto.createHash('sha256').update(str).digest('hex');
  
  // Convert to a BigInt and then to a string for the circuit
  // Take only the first 16 characters of the hash to ensure it fits in the circuit constraints
  return BigInt('0x' + hash.substring(0, 16)).toString();
}

/**
 * Generate ZK proof for credential ownership
 * Takes a claimHash and privateCredentialHash, generates a ZK proof
 * that the user knows the private hash without revealing it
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

  console.log(`Generating proof for claim: ${claimHash} and address: ${address}`);
  
  // Check if any required files are missing
  if (missingFiles.length > 0) {
    console.log('Missing required files:', missingFiles);
    console.log('Using mock proof instead');
    return useMockProof(res);
  }
  
  try {
    // Convert string inputs to numeric format for the circuit
    const numericClaimHash = stringToNumber(claimHash);
    const numericPrivateHash = stringToNumber(privateCredentialHash);
    
    console.log('Converted inputs to numeric format:');
    console.log(`- Original claimHash: ${claimHash}`);
    console.log(`- Numeric claimHash: ${numericClaimHash}`);
    console.log(`- Original privateHash: ${privateCredentialHash}`);
    console.log(`- Numeric privateHash: ${numericPrivateHash}`);
    
    // 1. Create input file for the circuit - ONLY INCLUDE INPUTS THE CIRCUIT EXPECTS
    const inputJson = {
      privateCredentialHash: numericPrivateHash,
      claimHash: numericClaimHash
      // Remove ownerAddress as it's not defined in the circuit
    };
    
    // Ensure proof directory exists
    if (!fs.existsSync(PROOF_DIR)) {
      fs.mkdirSync(PROOF_DIR, { recursive: true });
      console.log('Created proof directory:', PROOF_DIR);
    }
    
    const inputPath = path.join(PROOF_DIR, 'input.json');
    fs.writeFileSync(inputPath, JSON.stringify(inputJson, null, 2));
    console.log('Created input file at:', inputPath);
    console.log('Input content:', JSON.stringify(inputJson, null, 2));
    
    // 2. Attempt to run the witness generation
    console.log('Generating witness...');
    const startTime = Date.now();
    try {
      // Use path.join for constructing paths to handle Windows/Unix differences
      const witnessOutputPath = path.join(PROOF_DIR, 'witness.wtns');
      
      // Use quotes around paths to handle spaces
      const witnessGenCommand = `node "${GENERATE_WITNESS_PATH}" "${WASM_PATH}" "${inputPath}" "${witnessOutputPath}"`;
      console.log('Running command:', witnessGenCommand);
      
      execSync(witnessGenCommand, { 
        stdio: 'inherit',
        // Increase timeout for complex circuits
        timeout: 30000 
      });
      
      console.log('Witness generation completed!');
    } catch (error) {
      console.error('Error generating witness:', error);
      console.log('Falling back to mock proof');
      return useMockProof(res);
    }
    
    // 3. Generate the proof
    console.log('Generating proof...');
    try {
      const proofOutputPath = path.join(PROOF_DIR, 'proof.json');
      const publicOutputPath = path.join(PROOF_DIR, 'public.json');
      const witnessPath = path.join(PROOF_DIR, 'witness.wtns');
      
      const proveCommand = `snarkjs groth16 prove "${ZKEY_PATH}" "${witnessPath}" "${proofOutputPath}" "${publicOutputPath}"`;
      console.log('Running command:', proveCommand);
      
      execSync(proveCommand, { 
        stdio: 'inherit',
        // Increase timeout for proof generation
        timeout: 60000 
      });
      
      console.log('Proof generation completed!');
    } catch (error) {
      console.error('Error generating proof:', error);
      console.log('Falling back to mock proof');
      return useMockProof(res);
    }
    
    // 4. Check if the proof files exist
    if (fs.existsSync(path.join(PROOF_DIR, 'proof.json')) && 
        fs.existsSync(path.join(PROOF_DIR, 'public.json'))) {
      // Use the generated proof files
      console.log('Using proof files from:', PROOF_DIR);
      
      const proofJson = JSON.parse(fs.readFileSync(path.join(PROOF_DIR, 'proof.json')));
      const publicJson = JSON.parse(fs.readFileSync(path.join(PROOF_DIR, 'public.json')));
      
      // Format the proof for the verifier contract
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
      
      // Return the proof and metrics
      return res.json({
        success: true,
        proof: formattedProof,
        metrics: {
          proofGenerationTimeMs: proofGenTime,
          isMock: false
        }
      });
    } else {
      // Fall back to mock proof if no proof files found
      console.log('Proof files not found, using mock proof');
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

// Helper function to return a mock proof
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
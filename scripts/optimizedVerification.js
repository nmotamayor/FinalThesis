// scripts/optimizedVerification.js
const hre = require("hardhat");
const { BigNumber, providers, Contract } = require("ethers");
const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

// Utility functions
const bn = (x) => BigNumber.from(x);
const tup = (a) => Object.freeze(a); // Keep tuple length fixed

/**
 * Verify proof using direct zkSnark calldata generation
 * This is the most reliable method for on-chain verification
 */
async function verifyWithZkEsc(verifierContract, proofDir) {
  console.log("⚙️ Verifying with direct zkSnark calldata generation (recommended method)");
  
  try {
    // Generate calldata directly using snarkjs zkesc
    const rawCalldata = execSync(
      `snarkjs zkesc ${proofDir}/public.json ${proofDir}/proof.json`,
      { encoding: "utf8" }
    ).trim();
    
    // Parse the raw calldata
    const calldataArray = JSON.parse(`[${rawCalldata}]`);
    
    // Format the proof parameters exactly as the verifier contract expects
    const a = tup(calldataArray[0].map(bn));
    const b = tup(calldataArray[1].map(pair => tup(pair.map(bn))));
    const c = tup(calldataArray[2].map(bn));
    const publicSignals = tup(calldataArray[3].map(bn));
    
    // Log the formatted proof for debugging
    console.log("Proof parameters from zkesc:");
    console.log({
      a: a.map(x => x.toHexString()),
      b: b.map(arr => arr.map(x => x.toHexString())),
      c: c.map(x => x.toHexString()),
      publicSignals: publicSignals.map(x => x.toHexString())
    });
    
    // Verify the proof on-chain
    const result = await verifierContract.verifyProof(a, b, c, publicSignals);
    console.log("✅ Verification result:", result);
    return result;
    
  } catch (error) {
    console.error("❌ Error verifying with zkesc:", error);
    return false;
  }
}

/**
 * Alternative method: Verify proof using JSON files directly
 * This is useful for debugging or when zkesc isn't available
 */
async function verifyWithJsonFiles(verifierContract, proofDir) {
  console.log("\n⚙️ Verifying using JSON files directly (alternative method)");
  
  try {
    // Read and parse the proof files
    const proofJson = JSON.parse(fs.readFileSync(path.join(proofDir, "proof.json")));
    const pubJson = JSON.parse(fs.readFileSync(path.join(proofDir, "public.json")));
    
    // Format the proof parameters
    const a = [bn(proofJson.pi_a[0]), bn(proofJson.pi_a[1])];
    const b = [
      [bn(proofJson.pi_b[0][0]), bn(proofJson.pi_b[0][1])],
      [bn(proofJson.pi_b[1][0]), bn(proofJson.pi_b[1][1])]
    ];
    const c = [bn(proofJson.pi_c[0]), bn(proofJson.pi_c[1])];
    const publicSignals = pubJson.map(input => bn(input));
    
    // Log the formatted proof for debugging
    console.log("Proof parameters from JSON files:");
    console.log({
      a: a.map(x => x.toHexString()),
      b: b.map(arr => arr.map(x => x.toHexString())),
      c: c.map(x => x.toHexString()),
      publicSignals: publicSignals.map(x => x.toHexString())
    });
    
    // Verify the proof on-chain
    const result = await verifierContract.verifyProof(a, b, c, publicSignals);
    console.log("✅ Verification result:", result);
    return result;
    
  } catch (error) {
    console.error("❌ Error verifying with JSON files:", error);
    return false;
  }
}

/**
 * Main function: Initialize contracts and run verification methods
 */
async function main() {
  // Setup
  const addr = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6"; // Your contract address
  const abi = (await hre.artifacts.readArtifact("CredentialOwnershipVerifier")).abi;
  const provider = new providers.JsonRpcProvider("http://127.0.0.1:8545");
  const verifier = new Contract(addr, abi, provider);
  
  // Path to proof files
  const proofDir = path.join(__dirname, "../zkproofs/credential-ownership/proof");
  
  // Run verification methods
  const zkEscResult = await verifyWithZkEsc(verifier, proofDir);
  
  // Only try JSON verification if zkEsc failed
  if (!zkEscResult) {
    console.log("\n⚠️ zkEsc verification failed, trying alternative method...");
    await verifyWithJsonFiles(verifier, proofDir);
  }
  /** 
  console.log("\n📝 THESIS RECOMMENDATION:");
  console.log("For your master thesis, we recommend using the direct zkSnark calldata generation method");
  console.log("as it ensures the proof format matches exactly what the verifier contract expects.");
  console.log("\nThis approach is more robust for production systems because:");
  console.log("1. It eliminates potential formatting issues between proof generation and verification");
  console.log("2. It uses the same tooling (snarkjs) for both proof generation and formatting");
  console.log("3. It's less prone to errors from manual JSON parsing/formatting");
  */
}

main().catch(console.error);
// Deploy the new state-changing wrapper

const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("Deploying ProofRegistry wrapper...");
  
  // Get existing deployed addresses
  const deployedAddresses = require("../deployedAddresses.json");
  const verifierAddress = deployedAddresses.CredentialOwnershipVerifier;
  
  if (!verifierAddress) {
    console.log("CredentialOwnershipVerifier not found. Deploy it first!");
    return;
  }
  
  console.log(`Using existing verifier: ${verifierAddress}`);
  
  // Deploy ProofRegistry
  const ProofRegistry = await hre.ethers.getContractFactory("ProofRegistry");
  const proofRegistry = await ProofRegistry.deploy(verifierAddress);
  
  // Wait for deployment (compatible with different ethers versions)
  let deployedAddress;
  try {
    if (proofRegistry.deployed) {
      await proofRegistry.deployed();
      deployedAddress = proofRegistry.address;
    } else {
      // ethers v6 pattern
      await proofRegistry.waitForDeployment();
      deployedAddress = proofRegistry.target || await proofRegistry.getAddress();
    }
  } catch (error) {
    // Fallback - just use the address
    deployedAddress = proofRegistry.address || proofRegistry.target;
    console.log(`Using fallback address detection: ${deployedAddress}`);
  }
  
  console.log(`ProofRegistry deployed to: ${deployedAddress}`);
  
  // Update deployedAddresses.json
  deployedAddresses.ProofRegistry = deployedAddress;
  
  fs.writeFileSync(
    "deployedAddresses.json", 
    JSON.stringify(deployedAddresses, null, 2)
  );
  
  console.log("Updated deployedAddresses.json");
  
  // Test the deployment
  console.log("\nTesting deployment...");
  
  try {
    // Get contract instance for testing
    const deployedProofRegistry = await hre.ethers.getContractAt("ProofRegistry", deployedAddress);
    
    // Test read-only verification
    const proof = {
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
    
    const readOnlyResult = await deployedProofRegistry.verifyProofReadOnly(
      proof.a, proof.b, proof.c, proof.publicSignals
    );
    console.log(`Read-only verification: ${readOnlyResult}`);
    
    // Test gas estimation for state-changing version
    const gasEstimate = await deployedProofRegistry.estimateGas.verifyAndStore(
      proof.a, proof.b, proof.c, proof.publicSignals
    );
    console.log(`State-changing gas estimate: ${gasEstimate.toString()}`);
    
    console.log("\n READY FOR BENCHMARKING!");
    console.log("Use 'verifyAndStore' for state-changing gas measurements");
    console.log("Use 'verifyProofReadOnly' for read-only verification");
    
  } catch (error) {
    console.log(`Test failed: ${error.message}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
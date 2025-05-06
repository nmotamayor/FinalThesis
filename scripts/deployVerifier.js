const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log(" Deploying CredentialOwnershipVerifier...");
  const Verifier = await hre.ethers.getContractFactory("CredentialOwnershipVerifier");
  const verifier = await Verifier.deploy();

  await verifier.waitForDeployment();
  const verifierAddress = verifier.target;
  console.log(" Verifier deployed to:", verifierAddress);
  
  // Update deployedAddresses.json with the new contract address
  const filePath = path.join(__dirname, "..", "deployedAddresses.json");
  const deployedAddresses = JSON.parse(fs.readFileSync(filePath));
  
  // Add the new contract address
  deployedAddresses.CredentialOwnershipVerifier = verifierAddress;
  
  // Write the updated addresses back to the file
  fs.writeFileSync(filePath, JSON.stringify(deployedAddresses, null, 2));
  
  console.log(" Updated deployedAddresses.json with the verifier address!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
// scripts/deployVerifier.js
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying Verifier contract...");

  const Verifier = await hre.ethers.getContractFactory("CredentialOwnershipVerifier");
  const verifier = await Verifier.deploy();
  await verifier.waitForDeployment();
  const verifierAddress = await verifier.getAddress();
  console.log("CredentialOwnershipVerifier deployed to:", verifierAddress);

  // Update the deployedAddresses.json file
  const filePath = path.join(__dirname, "..", "deployedAddresses.json");
  const deployedAddresses = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  
  deployedAddresses.CredentialOwnershipVerifier = verifierAddress;

  fs.writeFileSync(filePath, JSON.stringify(deployedAddresses, null, 2));

  console.log("Verifier address saved to deployedAddresses.json!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
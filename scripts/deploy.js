const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying contracts...");

  const ClaimRegistry = await hre.ethers.getContractFactory("ClaimRegistry");
  const claimRegistry = await ClaimRegistry.deploy();
  await claimRegistry.waitForDeployment();
  console.log("📝 ClaimRegistry deployed to:", await claimRegistry.getAddress());

  const CredentialManager = await hre.ethers.getContractFactory("CredentialManager");
  const credentialManager = await CredentialManager.deploy(await claimRegistry.getAddress());
  await credentialManager.waitForDeployment();
  console.log("📝 CredentialManager deployed to:", await credentialManager.getAddress());

  const Identity = await hre.ethers.getContractFactory("Identity");
  const identity = await Identity.deploy();
  await identity.waitForDeployment();
  console.log("📝 Identity deployed to:", await identity.getAddress());

  // Save deployed addresses
  const deployedAddresses = {
    ClaimRegistry: await claimRegistry.getAddress(),
    CredentialManager: await credentialManager.getAddress(),
    Identity: await identity.getAddress(),
  };

  const filePath = path.join(__dirname, "..", "deployedAddresses.json");
  fs.writeFileSync(filePath, JSON.stringify(deployedAddresses, null, 2));

  console.log("\n✅ All contracts deployed and addresses saved to deployedAddresses.json!");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});

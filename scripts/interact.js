const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🔗 Connecting to deployed contracts...");

  // Read addresses
  const deployedAddresses = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployedAddresses.json")));
  const { ClaimRegistry, CredentialManager, Identity } = deployedAddresses;

  // Attach to contracts
  const claimRegistry = await hre.ethers.getContractAt("ClaimRegistry", ClaimRegistry);
  const credentialManager = await hre.ethers.getContractAt("CredentialManager", CredentialManager);

  console.log("✅ Contracts connected!");

  // 1️⃣ Issue a credential
  console.log("\n🏥 Issuing credential to Identity...");

  const claimType = 1;
  const credentialHash = "QmExampleHash123";

  const tx = await credentialManager.issueCredential(Identity, claimType, credentialHash);
  await tx.wait();

  console.log("✅ Credential issued!");

  // 2️⃣ Fetch issued credentials
  console.log("\n🔍 Fetching credentials for Identity...");

  const claimCount = await credentialManager.getClaimCount(Identity);
  console.log(`Found ${claimCount} credential(s):\n`);

  for (let i = 0; i < claimCount; i++) {
    const [claimType, issuer, claimHash, revoked] = await credentialManager.getCredential(Identity, i);

    console.log(`Credential ${i + 1}:`);
    console.log(`  Type: ${claimType}`);
    console.log(`  Issuer: ${issuer}`);
    console.log(`  Hash: ${claimHash}`);
    console.log(`  Revoked: ${revoked}`);
    console.log();
  }
}

main().catch((error) => {
  console.error("❌ Interaction failed:", error);
  process.exitCode = 1;
});

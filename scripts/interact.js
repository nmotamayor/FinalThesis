const hre = require("hardhat");

async function main() {
  console.log("🔗 Connecting to deployed contracts...");

  const addresses = require("../deployedAddresses.json");

  const credentialManager = await hre.ethers.getContractAt("CredentialManager", addresses.CredentialManager);
  const identityAddress = addresses.Identity;

  console.log("✅ Contracts connected!\n");

  // 📜 Step 1: Issue multiple credentials
  console.log("🚀 Issuing multiple credentials...");

  const credentialsToIssue = [
    { type: 1, hash: "QmMedicalLicenseHash" },
    { type: 2, hash: "QmHospitalAuthorizationHash" },
    { type: 3, hash: "QmInsuranceApprovalHash" }
  ];

  for (const credential of credentialsToIssue) {
    const tx = await credentialManager.issueCredential(identityAddress, credential.type, credential.hash);
    await tx.wait();
    console.log(`✅ Issued credential type ${credential.type}`);
  }

  // 📋 Step 2: Fetch all credentials (before revocation)
  console.log("\n📋 Credentials BEFORE any revocation:");
  await printCredentials(credentialManager, identityAddress);

  // ❌ Step 3: Revoke the second credential
  console.log("\n❌ Revoking credential at index 1...");
  const revokeTx = await credentialManager.revokeCredential(identityAddress, 1);
  await revokeTx.wait();
  console.log("✅ Credential revoked!\n");

  // 📋 Step 4: Fetch all credentials again (after revocation)
  console.log("📋 Credentials AFTER revocation:");
  await printCredentials(credentialManager, identityAddress);
}

async function printCredentials(credentialManager, identityAddress) {
  const claimCount = await credentialManager.getClaimCount(identityAddress);
  console.log(`🔍 Found ${claimCount} credential(s):\n`);

  for (let i = 0; i < claimCount; i++) {
    const [claimType, issuer, claimHash, revoked] = await credentialManager.getCredential(identityAddress, i);

    console.log(`🧾 Credential ${i + 1}:`);
    console.log(`  📄 Type: ${claimType}`);
    console.log(`  👤 Issuer: ${issuer}`);
    console.log(`  🔗 Hash: ${claimHash}`);
    console.log(`  🚫 Revoked: ${revoked}`);
    console.log();
  }
}

main().catch((error) => {
  console.error("❌ Interaction failed:", error);
  process.exitCode = 1;
});

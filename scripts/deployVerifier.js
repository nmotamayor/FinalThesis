const hre = require("hardhat");

async function main() {
  console.log("📦 Deploying CredentialOwnershipVerifier...");
  const Verifier = await hre.ethers.getContractFactory("CredentialOwnershipVerifier");
  const verifier = await Verifier.deploy();

  await verifier.waitForDeployment();
  console.log("✅ Verifier deployed to:", verifier.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

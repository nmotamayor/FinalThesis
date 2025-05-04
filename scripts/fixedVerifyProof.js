// scripts/fixedVerifyProof.js
const hre = require("hardhat");
const { BigNumber, providers, Contract } = require("ethers");   // v5
const fs = require("fs");
const path = require("path");

const bn = (x) => BigNumber.from(x);          // string -> BigNumber

async function main() {
  const addr = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";   // your contract address
  const abi = (await hre.artifacts.readArtifact("CredentialOwnershipVerifier")).abi;
  const provider = new providers.JsonRpcProvider("http://127.0.0.1:8545");
  const verifier = new Contract(addr, abi, provider);

  /* ------------ load proof & public ------------- */
  const proofDir = path.join(__dirname, "../zkproofs/credential-ownership/proof");
  const proofJson = JSON.parse(fs.readFileSync(path.join(proofDir, "proof.json")));
  const pubJson = JSON.parse(fs.readFileSync(path.join(proofDir, "public.json")));

  // Extract pi_a, pi_b, pi_c from proof.json
  const { pi_a, pi_b, pi_c } = proofJson;

  // Format proof parameters exactly as expected by the verifier contract
  const a = [bn(pi_a[0]), bn(pi_a[1])];
  
  const b = [
    [bn(pi_b[0][0]), bn(pi_b[0][1])],
    [bn(pi_b[1][0]), bn(pi_b[1][1])]
  ];
  
  const c = [bn(pi_c[0]), bn(pi_c[1])];
  
  // Format public inputs
  const publicSignals = pubJson.map(input => bn(input));

  console.log("Proof values:", {
    a: a.map(x => x.toHexString()),
    b: b.map(arr => arr.map(x => x.toHexString())),
    c: c.map(x => x.toHexString()),
    publicSignals: publicSignals.map(x => x.toHexString())
  });

  // Also log the raw values for debugging
  console.log("Raw proof from file:", { pi_a, pi_b, pi_c, pubJson });

  try {
    const ok = await verifier.verifyProof(a, b, c, publicSignals);
    console.log("✅ Verification result:", ok);
  } catch (error) {
    console.error("❌ Verification failed with error:", error.message);
    // If there's a revert, try to get the reason
    if (error.data) {
      console.error("Revert reason:", error.data);
    }
  }
}

main().catch(console.error);
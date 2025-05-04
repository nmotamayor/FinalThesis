const hre  = require("hardhat");
const fs   = require("fs");
const path = require("path");

async function main () {
  const verifierAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";   // <‑ paste last deploy
  const Verifier = await hre.ethers.getContractAt("CredentialOwnershipVerifier", verifierAddress);

  // read proof & public signals
  const proof  = JSON.parse(fs.readFileSync(
    path.join(__dirname,"../zkproofs/credential-ownership/proof/proof.json")));
  const pubRaw = JSON.parse(fs.readFileSync(
    path.join(__dirname,"../zkproofs/credential-ownership/proof/public.json")));
  const pub    = pubRaw.map(x => x.toString()).reverse();   // we’re sending [claimHash , isValid]

  const a = [proof.pi_a[0], proof.pi_a[1]];
  const b = [
    [proof.pi_b[0][0], proof.pi_b[0][1]],
    [proof.pi_b[1][0], proof.pi_b[1][1]],
  ];
  const c = [proof.pi_c[0], proof.pi_c[1]];

  console.log("a =", a);
  console.log("b =", b);
  console.log("c =", c);
  console.log("public =", pub);

  const ok = await Verifier.verifyProof(a, b, c, pub);
  console.log("verifyProof returned ->", ok);
}

main().catch(err => { console.error(err); process.exit(1); });

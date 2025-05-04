const hre  = require("hardhat");
const fs   = require("fs");
const path = require("path");

const bi = (x) => BigInt(x);   // safe for ethers v6 encoder

async function main () {
  const addr = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const Verifier = await hre.ethers.getContractAt("CredentialOwnershipVerifier", addr);

  const proof  = JSON.parse(fs.readFileSync(
      path.join(__dirname,"../zkproofs/credential-ownership/proof/proof.json")));
  const pubRaw = JSON.parse(fs.readFileSync(
      path.join(__dirname,"../zkproofs/credential-ownership/proof/public.json")));

  /* build tuples with bigint elements → fixed length is respected */
  const toBig = (x) => BigInt(x);

  const a = [ toBig(pi_a[0]), toBig(pi_a[1]) ];
  const b = [
    [ toBig(pi_b[0][0]), toBig(pi_b[0][1]) ],
    [ toBig(pi_b[1][0]), toBig(pi_b[1][1]) ]
  ];
  const c = [ toBig(pi_c[0]), toBig(pi_c[1]) ];
  const publicSignals = [ toBig(pubRaw[0]), toBig(pubRaw[1]) ];   // 2 elements
  await verifier.verifyProof(a, b, c, publicSignals);


  console.log({ a, b, c, publicSignals });   // inspect once
  
  

  console.log("✅ On‑chain verification result:", ok);
}

main().catch(e => { console.error(e); process.exit(1); });

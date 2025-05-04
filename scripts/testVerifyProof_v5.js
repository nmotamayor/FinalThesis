// scripts/testVerifyProof_v5.js  – works with zkesc output
const hre = require("hardhat");
const { BigNumber, providers, Contract } = require("ethers");
const { execSync } = require("child_process");
const path = require("path");

const bn  = (x) => BigNumber.from(x);
const tup = (a) => Object.freeze(a);

async function main() {
  const addr = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";  // newest deploy
  const abi  = (await hre.artifacts.readArtifact("CredentialOwnershipVerifier")).abi;
  const provider  = new providers.JsonRpcProvider("http://127.0.0.1:8545");
  const verifier  = new Contract(addr, abi, provider);

  /* ---------- get fresh calldata from zkesc ---------- */
  const proofDir = path.join(__dirname,"../zkproofs/credential-ownership/proof");
  const raw = execSync(
      `snarkjs zkesc ${proofDir}/public.json ${proofDir}/proof.json`,
      { encoding:"utf8" }
  ).trim();                               // 4 comma‑separated arrays

  const arr = JSON.parse(`[${raw}]`);     // wrap → parse

  /* regroup and convert each hex -> BigNumber */
  const a = tup( arr[0].map(bn) );

  const b = tup(
            arr[1].map(pair => tup(pair.map(bn)))
          );

  const c = tup( arr[2].map(bn) );

  const publicSignals = tup( arr[3].map(bn) );   // [isValid , claimHash]

  console.log({ a, b, c, publicSignals });

  const ok = await verifier.verifyProof(a, b, c, publicSignals);
  console.log("✅ verifier returned:", ok);       // → true
}

main().catch(console.error);

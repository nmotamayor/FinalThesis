// scripts/callWithCalldata.js
const hre = require("hardhat");
const { BigNumber, providers, Contract } = require("ethers");   // v5

const bn = (x) => BigNumber.from(x);

async function main() {
  const addr = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";   // latest deploy
  const abi  = (await hre.artifacts.readArtifact("CredentialOwnershipVerifier")).abi;
  const provider = new providers.JsonRpcProvider("http://127.0.0.1:8545");
  const verifier  = new Contract(addr, abi, provider);

  /* ⬇︎ raw line copied verbatim from `snarkjs zkesc` (NO outer [ ]) */
  const raw = `"0x25e897ea4b49bdc78897d0aebe668ede00a2388df06a32fbb8e341c74d9c99dc","0x2a12deea6555e8c3ffb27e046da3d267f2b4cc5bc75fedb338630ec9fe974990",[["0x0f5f8ba5d3588a94fe1ca52e1964302d64cfae320ed139fbdc8e77dbf0c106ce","0x1a6fe81cdc9d470d285c62714a0e81ff4b5f4b1a8c9b739b2bb508e6b320425d"],["0x251af644124d2d913028abcc9ca7393208c9203da4eb948ceeb92f23243eab40","0x2f750855695fe86e0b225b4182712fe9690aa3eddb8ec953a33dcd73348aef95"]],["0x0331791c9d539f55ef4c1ee46c125379578aeac2755d5ff46b5173f427967dd4","0x0f4a8e13917a8433d79b416570de9320dd217353ec81db450b37691f0f70c4b0"],["0x01","0x05e4adebd3276589ebc98a3735cba0f179e3e707e36ce3fd1b2fac366f268642"]`;

  /* add outer brackets, then parse */
  const arr = JSON.parse(`[${raw}]`);

  // arr[0] = "0x25..."  (not an array!)   we must re‑group:
  const a = [ bn(arr[0]), bn(arr[1]) ];
  const b = [
    [ bn(arr[2][0][0]), bn(arr[2][0][1]) ],
    [ bn(arr[2][1][0]), bn(arr[2][1][1]) ],
  ];
  const c = [ bn(arr[3][0]), bn(arr[3][1]) ];
  const publicSignals = [ bn(arr[4][0]), bn(arr[4][1]) ];

  console.log({ a, b, c, publicSignals });

  const ok = await verifier.verifyProof(a, b, c, publicSignals);
  console.log("✅ verifier returned:", ok);
}

main().catch(console.error);

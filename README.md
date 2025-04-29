<span style="font-size: 26px; font-weight: bold;">HealthID Smart Contracts </span>

This repository contains the smart contract system for decentralized healthcare identity and credential management on Ethereum-compatible networks. Currently this project implements a decentralized credential issuance and verification system using Ethereum smart contracts and a Node.js REST API. It allows hospitals and institutions to issue, revoke, and verify identity-based credentials such as medical licenses or hospital access.

<span style="font-size: 22px; font-weight: bold;">Architecture</span>
<img src="image.png" alt="Description" width="600" height="auto"/>

<span style="font-size: 22px; font-weight: bold;">Core Components </span>

contracts/
<ul style="font-size: 18px;">

<li>ClaimRegistry.sol: Stores issued credentials per identity.</li>
<li>CredentialManager.sol: Issues, fetches, and revokes credentials.</li>
<li>Identity.sol: Simple identity contract to simulate a healthcare professional.</li>

</ul>

scripts/
<ul style="font-size: 18px;">

<li>deploy.js: Deploys the contracts and saves deployed addresses.</li>
<li>interact.js: Issues and fetches credentials for testing purposes.</li>

</ul>
deployedAddresses.json: Stores deployed contract addresses.

backend/
A Node.js Express server that enables hospitals to:
<ul style="font-size: 18px;">
<li>Verify a credential by claim type</li>

<li>Search credentials by IPFS hash</li>

<li>List all credentials</li>

<li>Count all and active credentials</li>

<li>List only revoked credentials</li>
</ul>

<span style="font-size: 22px; font-weight: bold;">Requirements </span>
Node.js (v18+ recommended)
Hardhat (local blockchain testing)
dotenv (for managing secrets like private keys)

Setup
    npm install

Create a .env file:
    PRIVATE_KEY=your_private_key
    POLYGONSCAN_API_KEY=your_polygonscan_api_key

<span style="font-size: 22px; font-weight: bold;">Useful Commands: </span>

Start a local blockchain node:
    npx hardhat node

Deploy smart contracts locally:
    npx hardhat run scripts/deploy.js --network localhost

Interact with deployed contracts:
    npx hardhat run scripts/interact.js --network localhost

Start backend server:
    node backend/server.js

Interact via REST API endpoints

<span style="font-size: 22px; font-weight: bold;">REST API Endpoints </span>

<table>
  <thead>
    <tr>
      <th style="text-align:left;">Method</th>
      <th style="text-align:left;">Endpoint</th>
      <th style="text-align:left;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET</code></td>
      <td><code>/api/credentials/verify/:userAddress/:claimType</code></td>
      <td>Verify a credential by type</td>
    </tr>
    <tr>
      <td><code>GET</code></td>
      <td><code>/api/credentials/list/:userAddress</code></td>
      <td>List all credentials for a user</td>
    </tr>
    <tr>
      <td><code>GET</code></td>
      <td><code>/api/credentials/searchByHash/:claimHash</code></td>
      <td>Search for a credential by IPFS hash</td>
    </tr>
    <tr>
      <td><code>GET</code></td>
      <td><code>/api/credentials/listRevoked/:userAddress</code></td>
      <td>List only revoked credentials</td>
    </tr>
    <tr>
      <td><code>GET</code></td>
      <td><code>/api/credentials/count/:userAddress</code></td>
      <td>Get total credential count</td>
    </tr>
    <tr>
      <td><code>GET</code></td>
      <td><code>/api/credentials/countActive/:userAddress</code></td>
      <td>Get active (non-revoked) credential count</td>
    </tr>
    <tr>
      <td><code>GET</code></td>
      <td><code>/</code></td>
      <td>Health check endpoint</td>
    </tr>
  </tbody>
</table>









<span style="font-size: 22px; font-weight: bold;">Current Functionality Demoed</span>

<ul style="font-size: 18px;">

<li>Issuing credentials</li>
<li>Revoking credentials </li>
<li>Verifying credential status via API </li>
<li>Credential filtering by type and revocation status</li>

</ul>

<span style="font-size: 22px; font-weight: bold;"> Security Notes </span>

<ul style="font-size: 18px;">

<li>Credential hashes (e.g., IPFS) stored off-chain. </li>
<li>Revocation and issuer validation is enforced at the smart contract level.</li>
<li>No personal identifiers stored on-chain.</li>

</ul>

# HealthID Backend Server (Node.js + Express)

This backend provides REST API endpoints for hospitals and trusted parties to verify credentials issued on the HealthID smart contract system.

## Setup

1. Install dependencies:
    cd backend
    npm install

Create a config.js:

module.exports = {
  RPC_URL: "http://127.0.0.1:8545", // Local Hardhat node
  CredentialManagerAddress: require('../deployedAddresses.json').CredentialManager
};

Start your local Hardhat node:
    npx hardhat node

Deploy smart contracts:
    npx hardhat run scripts/deploy.js --network localhost


Start the backend server:
    cd backend
    node server.js
Server will be running at: http://localhost:5000

API Endpoints

Endpoint	Purpose
GET /	HealthID backend health check
GET /api/credentials/verify/:userAddress/:claimType	Fetch a credential for a user by claim type
GET /api/credentials/list/:userAddress	List all credentials for a user
GET /api/credentials/listRevoked/:userAddress	List only revoked credentials
GET /api/credentials/count/:userAddress	Count all credentials
GET /api/credentials/countActive/:userAddress	Count only active (non-revoked) credentials
GET /api/credentials/searchByHash/:claimHash	Find credentials by IPFS claim hash

Notes
    This backend reads directly from the blockchain via ethers.js.

    Smart contracts must be deployed locally or to a testnet.

    Uses ABI files compiled by Hardhat automatically.
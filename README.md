HealthID Smart Contracts

This repository contains the smart contract system for decentralized healthcare identity and credential management on Ethereum-compatible networks.

Structure
contracts/

    ClaimRegistry.sol: Stores issued credentials per identity.

    CredentialManager.sol: Issues, fetches, and revokes credentials.

    Identity.sol: Simple identity contract to simulate a healthcare professional.

scripts/

    deploy.js: Deploys the contracts and saves deployed addresses.

    interact.js: Issues and fetches credentials for testing purposes.

deployedAddresses.json: Stores deployed contract addresses.

🛠 Requirements
Node.js (v18+ recommended)
Hardhat (local blockchain testing)
dotenv (for managing secrets like private keys)

Setup
    npm install

Create a .env file:
    PRIVATE_KEY=your_private_key
    POLYGONSCAN_API_KEY=your_polygonscan_api_key

Useful Commands:

Start a local blockchain node:
    npx hardhat node

Deploy contracts locally:
    npx hardhat run scripts/deploy.js --network localhost

Interact with deployed contracts:
    npx hardhat run scripts/interact.js --network localhost
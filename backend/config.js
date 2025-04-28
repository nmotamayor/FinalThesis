require('dotenv').config();
const deployedAddresses = require('../deployedAddresses.json'); // <- Correct

module.exports = {
  RPC_URL: process.env.LOCAL_RPC_URL || "http://127.0.0.1:8545",
  ClaimRegistryAddress: deployedAddresses.ClaimRegistry,
  CredentialManagerAddress: deployedAddresses.CredentialManager,
};

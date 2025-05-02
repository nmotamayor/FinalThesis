const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
const config = require('../config');

const CredentialManagerABI = require('../../artifacts/contracts/CredentialManager.sol/CredentialManager.json').abi; // We'll generate this after

const provider = new ethers.JsonRpcProvider(config.RPC_URL);
const credentialManager = new ethers.Contract(
  config.CredentialManagerAddress,
  CredentialManagerABI,
  provider
);

// Verify a specific credential by user and claim type
router.get('/verify/:userAddress/:claimType', async (req, res) => {
  const { userAddress, claimType } = req.params;

  try {
    const claimCount = await credentialManager.getClaimCount(userAddress);

    for (let i = 0; i < claimCount; i++) {
      const credential = await credentialManager.getCredential(userAddress, i);
      if (credential.claimType.toString() === claimType) {
        return res.json({ 
            success: true, 
            credential: {
              claimType: credential.claimType.toString(),
              issuer: credential.issuer,
              claimHash: credential.claimHash,
              revoked: credential.revoked
            }
          });
          
      }
    }

    res.status(404).json({ success: false, message: "Credential not found" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// List ALL credentials for a user
router.get('/list/:userAddress', async (req, res) => {
  const { userAddress } = req.params;

  try {
    const claimCount = await credentialManager.getClaimCount(userAddress);
    const credentials = [];

    for (let i = 0; i < claimCount; i++) {
      const credential = await credentialManager.getCredential(userAddress, i);
      credentials.push({
        claimType: credential.claimType.toString(),
        issuer: credential.issuer,
        claimHash: credential.claimHash,
        revoked: credential.revoked
      });      
    }

    res.json({ success: true, credentials });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

// Search for a credential by claim hash
router.get('/searchByHash/:userAddress/:claimHash', async (req, res) => {
    const { userAddress, claimHash } = req.params;
  
    try {
      const claimCount = await credentialManager.getClaimCount(userAddress);
      for (let i = 0; i < claimCount; i++) {
        const credential = await credentialManager.getCredential(userAddress, i);
        if (credential.claimHash === claimHash) {
          return res.json({
            success: true,
            credential: {
              claimType: credential.claimType.toString(),
              issuer: credential.issuer,
              claimHash: credential.claimHash,
              revoked: credential.revoked
            }
          });
        }
      }
      res.status(404).json({ success: false, message: "Credential hash not found" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

// List only revoked credentials for a user
router.get('/listRevoked/:userAddress', async (req, res) => {
    const { userAddress } = req.params;
  
    try {
      const claimCount = await credentialManager.getClaimCount(userAddress);
      const revokedCredentials = [];
  
      for (let i = 0; i < claimCount; i++) {
        const credential = await credentialManager.getCredential(userAddress, i);
        if (credential.revoked) {
          revokedCredentials.push({
            claimType: credential.claimType.toString(),
            issuer: credential.issuer,
            claimHash: credential.claimHash,
            revoked: credential.revoked
          });
        }
      }
  
      res.json({ success: true, revokedCredentials });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

// Get how many credentials a user has
router.get('/count/:userAddress', async (req, res) => {
    const { userAddress } = req.params;
  
    try {
      const claimCount = await credentialManager.getClaimCount(userAddress);
  
      res.json({ success: true, claimCount: claimCount.toString() });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

// Get how many ACTIVE (non-revoked) credentials a user has
router.get('/countActive/:userAddress', async (req, res) => {
    const { userAddress } = req.params;
  
    try {
      const claimCount = await credentialManager.getClaimCount(userAddress);
      let activeCount = 0;
  
      for (let i = 0; i < claimCount; i++) {
        const credential = await credentialManager.getCredential(userAddress, i);
        if (!credential.revoked) {
          activeCount++;
        }
      }
  
      res.json({ success: true, activeClaimCount: activeCount.toString() });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/store', async (req, res) => {
    const { issuer, claimType, claimHash } = req.body;
  
      // Quick validation: basic format
    if (!ethers.isAddress(issuer) || !claimType || !claimHash) {
      return res.status(400).json({ message: 'Missing or invalid fields' });
    }

    try {
      // Could store to DB here, for now just logging.
      console.log('Storing credential:', { issuer, claimType, claimHash });
      res.status(200).json({ message: 'Stored' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Failed to store' });
    }
  });
  
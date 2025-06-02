const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredentialManager", function () {
  let claimRegistry, credentialManager, identity;
  let deployer, otherUser;

  beforeEach(async function () {
    [deployer, otherUser] = await ethers.getSigners();

    const ClaimRegistry = await ethers.getContractFactory("ClaimRegistry");
    claimRegistry = await ClaimRegistry.deploy();

    const CredentialManager = await ethers.getContractFactory("CredentialManager");
    credentialManager = await CredentialManager.deploy(claimRegistry.target);

    const Identity = await ethers.getContractFactory("Identity");
    identity = await Identity.deploy();
  });

  it("Should issue and revoke a credential correctly", async function () {
    // Issue a credential
    const claimType = 1;
    const credentialHash = "QmTestHash";
    await credentialManager.issueCredential(identity.target, claimType, credentialHash);

    // Check that claim count is 1
    const claimCount = await credentialManager.getClaimCount(identity.target);
    expect(claimCount).to.equal(1);

    // Revoke the credential
    await credentialManager.revokeCredential(identity.target, 0);

    // Fetch credential after revocation
    const credential = await credentialManager.getCredential(identity.target, 0);

    expect(credential.revoked).to.be.true;
  });
});

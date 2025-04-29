const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredentialManager - Multiple Credentials", function () {
  let credentialManager, identity, owner, other;

  beforeEach(async function () {
    [owner, other] = await ethers.getSigners();

    const ClaimRegistry = await ethers.getContractFactory("ClaimRegistry");
    const claimRegistry = await ClaimRegistry.deploy();
    await claimRegistry.waitForDeployment();

    const CredentialManager = await ethers.getContractFactory("CredentialManager");
    credentialManager = await CredentialManager.deploy(await claimRegistry.getAddress());
    await credentialManager.waitForDeployment();

    const Identity = await ethers.getContractFactory("Identity");
    identity = await Identity.deploy();
    await identity.waitForDeployment();
  });

  it("Should issue multiple credentials and revoke one", async function () {
    const identityAddress = await identity.getAddress();

    // Issue 3 credentials
    await credentialManager.issueCredential(identityAddress, 1, "QmMedicalLicenseHash");
    await credentialManager.issueCredential(identityAddress, 2, "QmHospitalAuthorizationHash");
    await credentialManager.issueCredential(identityAddress, 3, "QmInsuranceApprovalHash");

    const claimCount = await credentialManager.getClaimCount(identityAddress);
    expect(claimCount).to.equal(3);

    // Revoke the second credential
    await credentialManager.revokeCredential(identityAddress, 1);

    // Check the revoked status
    const [, , , revoked0] = await credentialManager.getCredential(identityAddress, 0);
    const [, , , revoked1] = await credentialManager.getCredential(identityAddress, 1);
    const [, , , revoked2] = await credentialManager.getCredential(identityAddress, 2);

    expect(revoked0).to.equal(false);
    expect(revoked1).to.equal(true);
    expect(revoked2).to.equal(false);
  });
});

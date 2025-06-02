// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./ClaimRegistry.sol";

/**
 * @title CredentialManager
 * @dev Coordinator contract for managing credentials through ClaimRegistry
 */
contract CredentialManager {
    ClaimRegistry public claimRegistry;

    constructor(address _claimRegistryAddress) {
        claimRegistry = ClaimRegistry(_claimRegistryAddress);
    }

    /**
     * @dev Issues a new credential to a user
     * @param _user The user receiving the credential
     * @param _claimType The type of claim being issued
     * @param _credentialHash The hash of the credential data
     */
    function issueCredential(
        address _user,
        uint256 _claimType,
        string memory _credentialHash
    ) external {
        claimRegistry.addClaim(_user, _claimType, _credentialHash);
    }

    /**
     * @dev Revokes a credential for a user
     * @param _user The user whose credential is being revoked
     * @param _index The index of the credential to revoke
     */
    function revokeCredential(address _user, uint256 _index) external {
        (, , , bool revoked) = getCredential(_user, _index);
        require(!revoked, "Credential already revoked");
        claimRegistry.revokeClaim(_user, _index);
    }

    /**
     * @dev Retrieves a specific credential for a user
     * @param _user The user whose credential is being queried
     * @param index The index of the credential
     * @return claimType The type of the claim
     * @return issuer The address that issued the claim
     * @return claimHash The hash of the claim data
     * @return revoked Whether the claim has been revoked
     */
    function getCredential(address _user, uint256 index) 
        public 
        view 
        returns (
            uint256 claimType,
            address issuer,
            string memory claimHash,
            bool revoked
        ) 
    {
        ClaimRegistry.Claim memory claim = claimRegistry.getClaims(_user)[index];
        return (claim.claimType, claim.issuer, claim.claimHash, claim.revoked);
    }

    /**
     * @dev Returns the total number of claims for a user
     * @param _user The user whose claim count is being queried
     * @return The number of claims
     */
    function getClaimCount(address _user) public view returns (uint256) {
        return claimRegistry.getClaims(_user).length;
    }
}
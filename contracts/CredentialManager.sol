// SPDX-License-Identifier: MIT
// Optional coordinator
pragma solidity ^0.8.19;

import "./ClaimRegistry.sol";

contract CredentialManager {
    ClaimRegistry public claimRegistry;

    constructor(address _claimRegistryAddress) {
        claimRegistry = ClaimRegistry(_claimRegistryAddress);
    }

    function issueCredential(
        address _user,
        uint256 _claimType,
        string memory _credentialHash
    ) external {
        claimRegistry.addClaim(_user, _claimType, _credentialHash);
    }

    function revokeCredential(address _user, uint256 _index) external {
        (, address issuer, , bool revoked) = getCredential(_user, _index);
        require(!revoked, "Credential already revoked");
        //Removed for now require(issuer == msg.sender, "Only issuer can revoke");
        claimRegistry.revokeClaim(_user, _index);
    }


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

    function getClaimCount(address _user) public view returns (uint256) {
        return claimRegistry.getClaims(_user).length;
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ClaimRegistry {
    struct Claim {
        uint256 claimType;
        address issuer;
        string claimHash; // IPFS hash or off-chain credential
        bool revoked;
    }

    mapping(address => Claim[]) public claims;

    event ClaimAdded(address indexed identity, uint256 indexed claimType, address indexed issuer, string claimHash);
    event ClaimRevoked(address indexed identity, uint256 indexed claimType, address indexed issuer);

    function addClaim(
        address _identity,
        uint256 _claimType,
        string memory _claimHash
    ) public {
        Claim memory newClaim = Claim({
            claimType: _claimType,
            issuer: msg.sender,
            claimHash: _claimHash,
            revoked: false
        });

        claims[_identity].push(newClaim);
        emit ClaimAdded(_identity, _claimType, msg.sender, _claimHash);
    }

    function revokeClaim(address _identity, uint256 _claimIndex) public {
        Claim storage claim = claims[_identity][_claimIndex];
        require(claim.issuer == msg.sender, "Not issuer");
        claim.revoked = true;
        emit ClaimRevoked(_identity, claim.claimType, msg.sender);
    }

    function getClaims(address _identity) public view returns (Claim[] memory) {
        return claims[_identity];
    }
}

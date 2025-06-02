// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./CredentialOwnershipVerifier.sol";

/**
 * @title ProofRegistry
 * @dev Wrapper contract that adds state-changing functionality to the ZK verifier
 * This enables gas measurement while preserving the original read-only verifier
 */
contract ProofRegistry {
    CredentialOwnershipVerifier public immutable verifier;
    
    // Store verified proofs to make this a state-changing operation
    mapping(bytes32 => bool) public verifiedProofs;
    mapping(bytes32 => address) public proofVerifiers; // Who verified it
    mapping(bytes32 => uint256) public verificationTimestamps;
    
    // Events for tracking
    event ProofVerified(
        bytes32 indexed proofHash, 
        address indexed verifier, 
        uint256 timestamp,
        bool result
    );
    
    constructor(address _verifierAddress) {
        verifier = CredentialOwnershipVerifier(_verifierAddress);
    }
    
    /**
     * @dev Verify proof AND store the result (state-changing for gas measurement)
     * @param _pA Proof point A
     * @param _pB Proof point B  
     * @param _pC Proof point C
     * @param _pubSignals Public signals
     * @return bool Verification result
     */
    function verifyAndStore(
        uint[2] calldata _pA,
        uint[2][2] calldata _pB, 
        uint[2] calldata _pC,
        uint[2] calldata _pubSignals
    ) external returns (bool) {
        // Call the original verifier (this does the heavy computation)
        bool result = verifier.verifyProof(_pA, _pB, _pC, _pubSignals);
        
        // Create unique hash for this proof
        bytes32 proofHash = keccak256(abi.encode(_pA, _pB, _pC, _pubSignals));
        
        // Store the result (this makes it state-changing)
        verifiedProofs[proofHash] = result;
        proofVerifiers[proofHash] = msg.sender;
        verificationTimestamps[proofHash] = block.timestamp;
        
        // Emit event
        emit ProofVerified(proofHash, msg.sender, block.timestamp, result);
        
        return result;
    }
    
    /**
     * @dev Read-only verification (original functionality)
     */
    function verifyProofReadOnly(
        uint[2] calldata _pA,
        uint[2][2] calldata _pB,
        uint[2] calldata _pC, 
        uint[2] calldata _pubSignals
    ) external view returns (bool) {
        return verifier.verifyProof(_pA, _pB, _pC, _pubSignals);
    }
    
    /**
     * @dev Check if a specific proof has been verified before
     */
    function isProofVerified(bytes32 _proofHash) external view returns (bool) {
        return verifiedProofs[_proofHash];
    }
    
    /**
     * @dev Get verification details for a proof
     */
    function getVerificationDetails(bytes32 _proofHash) 
        external 
        view 
        returns (bool verified, address verifierAddr, uint256 timestamp) 
    {
        return (
            verifiedProofs[_proofHash],
            proofVerifiers[_proofHash], 
            verificationTimestamps[_proofHash]
        );
    }
    
    /**
     * @dev Batch verify multiple proofs (for testing/benchmarking)
     */
    function batchVerifyAndStore(
        uint[2][] calldata _pA,
        uint[2][2][] calldata _pB,
        uint[2][] calldata _pC,
        uint[2][] calldata _pubSignals
    ) external returns (bool[] memory results) {
        require(_pA.length == _pB.length && 
                _pB.length == _pC.length && 
                _pC.length == _pubSignals.length, 
                "Array length mismatch");
        
        results = new bool[](_pA.length);
        
        for (uint i = 0; i < _pA.length; i++) {
            results[i] = this.verifyAndStore(_pA[i], _pB[i], _pC[i], _pubSignals[i]);
        }
        
        return results;
    }
}
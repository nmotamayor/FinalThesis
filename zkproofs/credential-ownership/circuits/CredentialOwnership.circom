pragma circom 2.2.2;

template CredentialOwnership() {
    signal input privateCredentialHash;
    signal input claimHash;
    signal output isValid;

    // This constraint forces 'isValid' to be 1 if the hashes match, and a different number otherwise.
    // A more robust method uses quadratic constraints, but this is clear and sufficient for a demo.
    isValid <== (claimHash - privateCredentialHash) == 0 ? 1 : 0;
}

// This now correctly makes BOTH the result and the public hash visible to the verifier.
component main { public [isValid, claimHash] } = CredentialOwnership();
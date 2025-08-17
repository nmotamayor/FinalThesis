pragma circom 2.2.2;

include "../../../node_modules/circomlib/circuits/comparators.circom";

template CredentialOwnership() {
    signal input privateCredentialHash;
    signal input claimHash;
    signal output isValid;

    // Use the standard IsEqual component from circomlib to check for equality.
    // This component correctly implements the check using only quadratic constraints.
    component isEqual = IsEqual();
    isEqual.in[0] <== privateCredentialHash;
    isEqual.in[1] <== claimHash;

    // The output 'out' of IsEqual is 1 if inputs are equal, 0 otherwise.
    isValid <== isEqual.out;
}

// 'isValid' is an output, making it the first public signal.
// 'claimHash' is a public input, making it the second.
component main { public [claimHash] } = CredentialOwnership();

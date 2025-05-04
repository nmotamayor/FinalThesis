pragma circom 2.2.2;

template CredentialOwnership() {
    signal input privateCredentialHash;
    signal input claimHash;          // private input

    signal output isValid;           // public output (always 1 on match)

    isValid <== 1 - (claimHash - privateCredentialHash) * (claimHash - privateCredentialHash);
}

// claimHash is public, isValid is public automatically (output)
component main {public [claimHash]} = CredentialOwnership();

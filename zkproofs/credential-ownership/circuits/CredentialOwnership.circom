pragma circom 2.2.2;

template CredentialOwnership() {
    signal input claimHash;
    signal input privateCredentialHash;

    signal output isValid;

    isValid <== 1 - (claimHash - privateCredentialHash) * (claimHash - privateCredentialHash);
}

component main = CredentialOwnership();

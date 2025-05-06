// scripts/testProofApi.js
const axios = require('axios');

async function testProofGeneration() {
  console.log('Testing proof generation API...');
  
  try {
    const response = await axios.post('http://localhost:5000/api/proofs/generate', {
      claimHash: 'QmTestClaimHash',
      privateCredentialHash: 'TestPrivateHash123',
      address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
    });
    
    if (response.data.success) {
      console.log('API call successful!');
      console.log('Proof generation time:', response.data.metrics.proofGenerationTimeMs, 'ms');
      console.log('Is mock proof:', response.data.metrics.isMock);
      
      // Print the first few characters of each component to verify format
      const { a, b, c, publicSignals } = response.data.proof;
      console.log('\nProof format:');
      console.log('a[0]:', a[0].substring(0, 20), '...');
      console.log('a[1]:', a[1].substring(0, 20), '...');
      console.log('b[0][0]:', b[0][0].substring(0, 20), '...');
      console.log('c[0]:', c[0].substring(0, 20), '...');
      console.log('publicSignals[0]:', publicSignals[0]);
      
      console.log('\nThis proof should now work with your verifier contract.');
    } else {
      console.log('API returned an error:', response.data.message);
    }
  } catch (error) {
    console.error('Error calling API:', error.message);
    if (error.response) {
      console.error('Server returned:', error.response.data);
    }
  }
}

testProofGeneration().catch(console.error);
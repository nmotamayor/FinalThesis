const hre = require("hardhat");
const { ethers } = require("hardhat");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const Table = require("cli-table");

async function main() {
  console.log(" Zero-Knowledge Proof Benchmarking");
  console.log("=====================================");

  // Setup - using ethers from hardhat
  const deployedAddresses = require("../deployedAddresses.json");
  const verifierAddress = deployedAddresses.CredentialOwnershipVerifier;
  console.log(` Verifier contract: ${verifierAddress}`);
  
  // Get the verifier contract
  const VerifierFactory = await ethers.getContractFactory("CredentialOwnershipVerifier");
  const verifier = await VerifierFactory.attach(verifierAddress);
  
  // Get the first account (signer)
  const [signer] = await ethers.getSigners();
  console.log(` Using account: ${signer.address}`);
  
  // Results collection
  const results = {
    proofGenerationTimes: [],
    gasEstimates: [],
    gasUsed: [],
    verificationTimes: [],
    txHashes: []  // Store transaction hashes for reference
  };
  
  // Number of iterations - can be adjusted
  const iterations = 5;  // Increased from 3 to 5 for better statistical significance
  
  console.log(` Running ${iterations} iterations of proof generation and verification...`);
  
  for (let i = 0; i < iterations; i++) {
    console.log(`\n Iteration ${i + 1}/${iterations}`);
    
    // 1. Generate a proof
    console.log(" Generating proof...");
    try {
      const startTime = Date.now();
      
      // Call backend to generate proof
      const response = await axios.post("http://localhost:5000/api/proofs/generate", {
        claimHash: `QmTestClaimHash_${i}`,
        privateCredentialHash: `TestPrivateHash123_${i}`,
        address: signer.address
      });
      
      if (!response.data.success) {
        throw new Error(`Failed to generate proof: ${response.data.message}`);
      }
      
      const proof = response.data.proof;
      const endTime = Date.now();
      
      // Add the generation time either from metrics or measured here
      const proofGenTime = response.data.metrics?.proofGenerationTimeMs || (endTime - startTime);
      results.proofGenerationTimes.push(proofGenTime);
      console.log(` Proof generation took ${proofGenTime}ms`);
      
      // Log if using a mock proof
      if (response.data.metrics?.isMock) {
        console.log(" Using mock proof (not a real ZK proof)");
      }
      
      // 2. Measure the verification time and gas usage
      console.log(" Verifying proof on-chain...");
      
      // First, estimate the gas cost
      const verifyStartTime = Date.now();
      const gasEstimate = await verifier.verifyProof.estimateGas(
        proof.a, proof.b, proof.c, proof.publicSignals
      );
      
      // Store gas estimate as a number, not BigInt
      const gasEstimateNumber = Number(gasEstimate.toString());
      results.gasEstimates.push(gasEstimateNumber);
      console.log(` Estimated gas: ${gasEstimateNumber}`);
      
      // Calculate gas buffer (20% more than estimated)
      const gasBuffer = Math.floor(gasEstimateNumber * 1.2);
      
      try {
        // Create the transaction data manually (working approach from v4)
        const data = verifier.interface.encodeFunctionData(
          "verifyProof",
          [proof.a, proof.b, proof.c, proof.publicSignals]
        );
        
        // Create transaction object
        const tx = {
          to: verifierAddress,
          data: data,
          gasLimit: gasBuffer,
        };
        
        // Send the transaction using the signer
        const txResponse = await signer.sendTransaction(tx);
        console.log(`Transaction sent with hash: ${txResponse.hash}`);
        results.txHashes.push(txResponse.hash);
        
        // Wait for confirmation - compatible with multiple ethers versions
        let receipt;
        let attempts = 0;
        const maxAttempts = 30;
        
        while (!receipt && attempts < maxAttempts) {
          attempts++;
          await new Promise(resolve => setTimeout(resolve, 1000));
          receipt = await ethers.provider.getTransactionReceipt(txResponse.hash);
          if (attempts % 5 === 0) {
            console.log(` Waiting for confirmation... (${attempts}/${maxAttempts})`);
          }
        }
        
        if (!receipt) {
          throw new Error("Transaction confirmation timeout");
        }
        
        // Calculate the verification time
        const verifyEndTime = Date.now();
        const verificationTime = verifyEndTime - verifyStartTime;
        results.verificationTimes.push(verificationTime);
        
        // Store gas used as a number, not BigInt
        const gasUsedNumber = Number(receipt.gasUsed.toString());
        results.gasUsed.push(gasUsedNumber);
        
        console.log(` Verification took ${verificationTime}ms`);
        console.log(` Gas used: ${gasUsedNumber}`);
        
        // Check if verification was successful (assuming it returns a boolean)
        console.log(` Verification successful: ${receipt.status === 1}`);
        
      } catch (error) {
        console.error(` Error executing transaction:`, error);
        results.verificationTimes.push(0);
        results.gasUsed.push(0);
      }
      
    } catch (error) {
      console.error(` Error in iteration ${i + 1}:`, error);
    }
  }
  
  // Calculate average metrics and additional statistics
  const stats = {
    proofGeneration: calculateDetailedStats(results.proofGenerationTimes),
    verification: calculateDetailedStats(results.verificationTimes),
    gasEstimation: calculateDetailedStats(results.gasEstimates),
    gasUsed: calculateDetailedStats(results.gasUsed)
  };
  
  // Print results in a nice table
  console.log("\n Benchmark Results");
  console.log("===================");
  
  const proofGenTable = new Table({
    head: ['Metric', 'Avg', 'Min', 'Max', 'Median', 'StdDev', 'Total']
  });
  
  proofGenTable.push(
    ['Proof Generation (ms)', 
      stats.proofGeneration.avg.toFixed(2), 
      stats.proofGeneration.min, 
      stats.proofGeneration.max, 
      stats.proofGeneration.median,
      stats.proofGeneration.stdDev.toFixed(2),
      stats.proofGeneration.total
    ],
    ['Verification Time (ms)', 
      stats.verification.avg.toFixed(2), 
      stats.verification.min, 
      stats.verification.max,
      stats.verification.median,
      stats.verification.stdDev.toFixed(2),
      stats.verification.total
    ],
    ['Gas Estimation', 
      stats.gasEstimation.avg.toFixed(2), 
      stats.gasEstimation.min, 
      stats.gasEstimation.max,
      stats.gasEstimation.median,
      stats.gasEstimation.stdDev.toFixed(2),
      stats.gasEstimation.total
    ],
    ['Gas Used', 
      stats.gasUsed.avg.toFixed(2), 
      stats.gasUsed.min, 
      stats.gasUsed.max,
      stats.gasUsed.median,
      stats.gasUsed.stdDev.toFixed(2),
      stats.gasUsed.total
    ]
  );
  
  console.log(proofGenTable.toString());
  
  // Calculate and display cost estimates in USD (based on average gas price)
  // Assuming 50 gwei gas price and $2,500 ETH price (adjust as needed)
  const gasPrice = 50;  // gwei
  const ethPrice = 2500; // USD
  const gasToEth = (gas) => (gas * gasPrice * 1e-9);
  const gasToUsd = (gas) => (gasToEth(gas) * ethPrice);
  
  console.log("\n Cost Estimates (assuming 50 gwei gas price)");
  console.log("=============================================");
  console.log(`Average cost per verification: ${gasToEth(stats.gasUsed.avg).toFixed(6)} ETH ($${gasToUsd(stats.gasUsed.avg).toFixed(2)} USD)`);
  console.log(`Total cost for ${iterations} verifications: ${gasToEth(stats.gasUsed.total).toFixed(6)} ETH ($${gasToUsd(stats.gasUsed.total).toFixed(2)} USD)`);
  
  // Save results to file for thesis in a way that handles BigInt serialization
  const resultsPath = path.join(__dirname, "../benchmark-results.json");
  fs.writeFileSync(resultsPath, JSON.stringify({
    date: new Date().toISOString(),
    iterations,
    environment: {
      network: hre.network.name,
      verifierAddress
    },
    rawData: {
      proofGenerationTimes: results.proofGenerationTimes,
      verificationTimes: results.verificationTimes,
      gasEstimates: results.gasEstimates,
      gasUsed: results.gasUsed,
      txHashes: results.txHashes
    },
    statistics: {
      proofGeneration: stats.proofGeneration,
      verification: stats.verification,
      gasEstimation: stats.gasEstimation,
      gasUsed: stats.gasUsed
    },
    costEstimates: {
      assumptions: {
        gasPrice: `${gasPrice} gwei`,
        ethPrice: `$${ethPrice} USD`
      },
      averageCostPerVerification: {
        eth: gasToEth(stats.gasUsed.avg),
        usd: gasToUsd(stats.gasUsed.avg)
      },
      totalCost: {
        eth: gasToEth(stats.gasUsed.total),
        usd: gasToUsd(stats.gasUsed.total)
      }
    }
  }, null, 2));
  
  console.log(`\n Results saved to ${resultsPath}`);
}

// Enhanced statistics calculation function
function calculateDetailedStats(array) {
  if (array.length === 0) return { 
    avg: 0, min: 0, max: 0, median: 0, stdDev: 0, total: 0 
  };
  
  // Sort array for calculating median
  const sorted = [...array].sort((a, b) => a - b);
  
  const sum = array.reduce((a, b) => a + b, 0);
  const avg = sum / array.length;
  
  // Calculate median
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 
    ? (sorted[mid - 1] + sorted[mid]) / 2 
    : sorted[mid];
  
  // Calculate standard deviation
  const squaredDifferences = array.map(value => Math.pow(value - avg, 2));
  const avgSquaredDiff = squaredDifferences.reduce((a, b) => a + b, 0) / array.length;
  const stdDev = Math.sqrt(avgSquaredDiff);
  
  return {
    avg,
    min: Math.min(...array),
    max: Math.max(...array),
    median,
    stdDev,
    total: sum
  };
}

main().catch((error) => {
  console.error("Benchmarking failed:", error);
  process.exitCode = 1;
});
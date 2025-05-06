require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.19",
  defaultNetwork: "localhost",
  networks: {
    hardhat: {
      blockGasLimit: 100000000,
      gas: 100000000,
    },
    localhost: {
      url: "http://127.0.0.1:8545", // Local Hardhat Node
      chainId: 31337,
      blockGasLimit: 100000000,
      gas: 100000000,
      allowUnlimitedContractSize: true
    },
    polygonZkEVMTestnet: {
      url: "https://rpc.public.zkevm-test.net",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 31337,
    }
  },
  etherscan: {
    apiKey: {
      polygonZkEVMTestnet: process.env.POLYGONSCAN_API_KEY || "",
    },
  },
};

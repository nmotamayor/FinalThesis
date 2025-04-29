require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.19",
  defaultNetwork: "localhost",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545", // Local Hardhat Node
      chainId: 31337,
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

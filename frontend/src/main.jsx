import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

import {
  RainbowKitProvider,
  getDefaultWallets,
  darkTheme
} from '@rainbow-me/rainbowkit';

import {
  createConfig,
  WagmiConfig,
  http
} from 'wagmi';

import {
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query';

import '@rainbow-me/rainbowkit/styles.css';

// 👇 Define your custom Hardhat chain
const hardhatLocalhost = {
  id: 31337,
  name: 'Hardhat',
  network: 'localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:8545'],
    },
  },
};

const chains = [hardhatLocalhost];

// 👇 Wallet connectors
const { connectors } = getDefaultWallets({
  appName: 'HealthID',
  projectId: 'healthid-demo',
  chains,
});

const rpc = http('http://127.0.0.1:8545'); // 👈 create client once

const config = createConfig({
  chains,
  publicClient: rpc, // 👈 REQUIRED for wagmi hooks like useWaitForTransactionReceipt
  transports: {
    [hardhatLocalhost.id]: rpc,
  },
  connectors,
  ssr: false,
});

// 👇 React Query client
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <WagmiConfig config={config}>
        <RainbowKitProvider chains={chains} theme={darkTheme()}>
          <App />
        </RainbowKitProvider>
      </WagmiConfig>
    </QueryClientProvider>
  </React.StrictMode>
);

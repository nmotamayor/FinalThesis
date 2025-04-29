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

import { localhost } from 'wagmi/chains';

import {
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query'; // ✅ Import React Query

import '@rainbow-me/rainbowkit/styles.css';

const chains = [localhost];
const { connectors } = getDefaultWallets({
  appName: 'HealthID',
  projectId: 'healthid-demo',
  chains,
});

const config = createConfig({
  chains,
  transports: {
    [localhost.id]: http(import.meta.env.VITE_RPC_URL || 'http://localhost:8545'),
  },
  connectors,
  ssr: false,
});

// ✅ Initialize React Query client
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

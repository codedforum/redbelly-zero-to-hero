require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || '';
const RPC = process.env.REDBELLY_RPC || 'https://governors.testnet.redbelly.network';

module.exports = {
  solidity: {
    version: '0.8.24',
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: 'shanghai' },
  },
  networks: {
    // Redbelly Testnet · Chain ID 153. RPC confirmed live 2026-06; the
    // docs-listed rpc-testnet.redbelly.network was unreachable, governors.* works.
    redbellyTestnet: {
      url: RPC,
      chainId: 153,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
  },
  // Routescan explorer (Etherscan-compatible verify endpoint)
  etherscan: {
    apiKey: { redbellyTestnet: "redbelly" },
    customChains: [
      {
        network: "redbellyTestnet",
        chainId: 153,
        urls: {
          apiURL: "https://api.routescan.io/v2/network/testnet/evm/153/etherscan",
          browserURL: "https://redbelly.testnet.routescan.io",
        },
      },
    ],
  },
};

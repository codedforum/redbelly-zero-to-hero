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
    redbellyTestnet: { url: RPC, chainId: 153, accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [] },
  },
};

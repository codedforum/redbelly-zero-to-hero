const { ethers, network } = require('hardhat');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Network:  ${network.name} (chainId ${network.config.chainId})`);
  console.log(`Deployer: ${deployer.address}`);

  const c = await (await ethers.getContractFactory("AssetRegistry")).deploy();
  await c.waitForDeployment();
  const addr = await c.getAddress();
  console.log(`\nAssetRegistry deployed to: ${addr}`);
  console.log(`Explorer: https://redbelly.testnet.routescan.io/address/${addr}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

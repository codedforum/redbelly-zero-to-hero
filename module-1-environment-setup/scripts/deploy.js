const { ethers, network } = require('hardhat');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Network:  ${network.name} (chainId ${network.config.chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance:  ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} RBNT`);

  const c = await (await ethers.getContractFactory("SetupCheck")).deploy();
  await c.waitForDeployment();
  const addr = await c.getAddress();

  console.log(`\nSetupCheck deployed to: ${addr}`);
  console.log(`Status:   ${await c.ready()}`);
  console.log(`Explorer: https://redbelly.testnet.routescan.io/address/${addr}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

const { ethers, network } = require('hardhat');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Network:  ${network.name} (chainId ${network.config.chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  const bal = await ethers.provider.getBalance(deployer.address);
  console.log(`Balance:  ${ethers.formatEther(bal)} RBNT`);

  const factory = await ethers.getContractFactory("HelloRedbelly");
  const contract = await factory.deploy("Hello, Redbelly!");
  await contract.waitForDeployment();

  const addr = await contract.getAddress();
  console.log(`\nHelloRedbelly deployed to: ${addr}`);
  console.log(`Explorer: https://redbelly.testnet.routescan.io/address/${addr}`);
  console.log(`Greeting: ${await contract.greet()}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

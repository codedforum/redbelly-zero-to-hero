const { ethers, network } = require('hardhat');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Network:  ${network.name} (chainId ${network.config.chainId})`);
  console.log(`Deployer: ${deployer.address}`);

  // A tokenized US Treasury Bill: 2 decimals, 1,000,000 initial units.
  const c = await (await ethers.getContractFactory("TokenizedAsset")).deploy(
    "Tokenized T-Bill", "tTBILL", "US Treasury Bill", 2, 1_000_000n
  );
  await c.waitForDeployment();
  const addr = await c.getAddress();

  console.log(`\nTokenizedAsset deployed to: ${addr}`);
  console.log(`Name/Symbol: ${await c.name()} / ${await c.symbol()}  (assetClass: ${await c.assetClass()})`);
  console.log(`Total supply: ${ethers.formatUnits(await c.totalSupply(), await c.decimals())}`);
  console.log(`Explorer: https://redbelly.testnet.routescan.io/address/${addr}`);
  console.log(`\nNext: put this address into web/app.js (TOKEN_ADDRESS) and run "npm run web".`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

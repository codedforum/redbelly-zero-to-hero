const { ethers, network } = require('hardhat');

async function main() {
  const [admin] = await ethers.getSigners();
  console.log(`Network:  ${network.name} (chainId ${network.config.chainId})`);
  console.log(`Admin:    ${admin.address}`);

  const c = await (await ethers.getContractFactory("CompliantToken"))
    .deploy("Compliant Asset", "cASSET", admin.address);
  await c.waitForDeployment();
  const addr = await c.getAddress();

  console.log(`\nCompliantToken deployed to: ${addr}`);
  console.log(`Admin verified? ${await c.isVerified(admin.address)}`);
  console.log(`Explorer: https://redbelly.testnet.routescan.io/address/${addr}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

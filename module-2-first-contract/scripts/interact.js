const { ethers } = require("hardhat");

// CONTRACT=0x... npx hardhat run scripts/interact.js --network redbellyTestnet
async function main() {
  const address = process.env.CONTRACT;
  if (!address) throw new Error("Set CONTRACT=0x... to your deployed HelloRedbelly address");
  const c = await ethers.getContractAt("HelloRedbelly", address);

  console.log("before:", await c.greet());
  const tx = await c.setGreeting("gm from a script");
  await tx.wait();
  console.log("after: ", await c.greet());
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

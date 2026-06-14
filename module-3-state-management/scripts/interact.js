const { ethers } = require('hardhat');

// Usage: CONTRACT=0x... npx hardhat run scripts/interact.js --network redbellyTestnet
async function main() {
  const address = process.env.CONTRACT;
  if (!address) throw new Error("Set CONTRACT=0x... to your deployed AssetRegistry");
  const c = await ethers.getContractAt("AssetRegistry", address);

  console.log("Registering an asset...");
  const tx = await c.registerAsset("US Treasury Bill #1", 100000);
  const rc = await tx.wait();
  console.log("  tx:", rc?.hash);

  const total = await c.totalAssets();
  const ids = await c.allIds();
  console.log("Total assets:", total.toString(), "| ids:", ids.map((i) => i.toString()));

  const a = await c.getAsset(ids[ids.length - 1]);
  console.log("Latest asset:", { id: a.id.toString(), name: a.name, valueUsd: a.valueUsd.toString() });

  console.log("Updating its value...");
  await (await c.updateValue(a.id, 105000)).wait();
  console.log("New value:", (await c.getAsset(a.id)).valueUsd.toString());
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

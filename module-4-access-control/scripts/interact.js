const { ethers } = require('hardhat');

// CONTRACT=0x... [RECIPIENT=0x...] npx hardhat run scripts/interact.js --network redbellyTestnet
async function main() {
  const address = process.env.CONTRACT;
  if (!address) throw new Error("Set CONTRACT=0x... to your deployed CompliantToken");
  const [admin] = await ethers.getSigners();
  const c = await ethers.getContractAt("CompliantToken", address);

  // a throwaway recipient to demonstrate the gate
  const recipient = process.env.RECIPIENT || ethers.Wallet.createRandom().address;
  console.log("Recipient:", recipient);

  console.log("\n1) Mint 1000 cASSET to the admin (admin is verified)...");
  await (await c.mint(admin.address, ethers.parseUnits("1000", 18))).wait();
  console.log("   admin balance:", ethers.formatUnits(await c.balanceOf(admin.address), 18));

  console.log("\n2) Try to transfer to an UNVERIFIED wallet (should revert)...");
  try {
    await (await c.transfer(recipient, ethers.parseUnits("10", 18))).wait();
    console.log("   transfer succeeded (unexpected)");
  } catch (e) {
    console.log("   blocked as expected:", e.shortMessage || "recipient not verified");
  }

  console.log("\n3) Verify the recipient, then transfer (should succeed)...");
  await (await c.setVerified(recipient, true)).wait();
  await (await c.transfer(recipient, ethers.parseUnits("10", 18))).wait();
  console.log("   recipient balance:", ethers.formatUnits(await c.balanceOf(recipient), 18));
}

main().catch((e) => { console.error(e); process.exitCode = 1; });

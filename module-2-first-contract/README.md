# Module 2 · First Contract

> **Goal:** write a real smart contract, deploy it to Redbelly Testnet, verify its source on the explorer, and call its functions · both reads (free) and writes (cost gas).

**Live on Redbelly Testnet:** [`0x6D2320b168707026C8639cDBb825B56ddc49B1db`](https://redbelly.testnet.routescan.io/address/0x6D2320b168707026C8639cDBb825B56ddc49B1db) · the exact contract this module deploys, already verified on-chain.

**Prerequisites:** a working environment from [Module 1](../module-1-environment-setup) · Node 20/22, a credentialed wallet with test RBNT, and the testnet configured. This module is **self-contained**; you can also run it standalone by repeating the wallet/faucet steps from Module 1.

**Time:** ~20 minutes.

---

## What you'll build

`HelloRedbelly` stores a greeting string. Anyone can **read** it for free; anyone can **change** it by sending a transaction (which costs gas and emits an event). It teaches the three things every contract has: **state**, **functions**, and **events**.

```solidity
contract HelloRedbelly {
    string private greeting;                 // state
    event GreetingChanged(address indexed by, string newGreeting);   // event

    function greet() external view returns (string memory) { ... }   // read  (free)
    function setGreeting(string calldata g) external { ... }         // write (gas)
}
```

- `greet()` is a **`view`** function: it only reads state, so calling it costs nothing.
- `setGreeting()` **writes** state, so it is a transaction · it costs gas and produces an event you can see on the explorer.

See [`contracts/HelloRedbelly.sol`](contracts/HelloRedbelly.sol).

---

## Step 1 · Install and configure

```bash
npm install
cp .env.example .env      # paste your PRIVATE_KEY
```

Your `.env`:

```
PRIVATE_KEY=0xyour_course_wallet_key
REDBELLY_RPC=https://governors.testnet.redbelly.network
```

The network is already configured in [`hardhat.config.js`](hardhat.config.js): **chain 153**, Solidity **0.8.24**, EVM target `shanghai` (safely within Redbelly's Prague EVM).

---

## Step 2 · Compile

```bash
npm run compile
```

Hardhat compiles `HelloRedbelly.sol` and generates the contract artifacts. Expect `Compiled 1 Solidity file successfully`.

---

## Step 3 · Deploy to Redbelly Testnet

```bash
npm run deploy
```

The deploy script ([`scripts/deploy.js`](scripts/deploy.js)) prints your address, balance, the new contract address, and an explorer link:

```
HelloRedbelly deployed to: 0xABC...
Explorer: https://redbelly.testnet.routescan.io/address/0xABC...
Greeting: Hello, Redbelly!
```

Open the explorer link · your contract is on-chain. **Copy the address; you'll need it below.**

---

## Step 4 · Verify the source on the explorer

Verification publishes your Solidity source so anyone can read and trust the deployed bytecode. Redbelly's explorer is **Routescan** (Etherscan-compatible).

```bash
npx hardhat verify --network redbellyTestnet <CONTRACT_ADDRESS> "Hello, Redbelly!"
```

> The constructor argument (`"Hello, Redbelly!"`) must match what you deployed with. After verification, the explorer shows a green check and a **Read/Write Contract** tab. If automated verify is unavailable on the current explorer build, use the explorer's "Verify & Publish" UI with: compiler `0.8.24`, optimizer **on / 200 runs**, EVM version **shanghai**.

---

## Step 5 · Interact

You can call the contract three ways:

**A. From the explorer** · open your contract → **Read Contract** → call `greet()` (instant, free). Then **Write Contract** → connect MetaMask → `setGreeting("gm Redbelly")` → confirm. Re-read `greet()` to see the change, and check the **Events** tab for `GreetingChanged`.

**B. From a script** · this module ships `scripts/interact.js` (run it with `npm run interact`):

```js
const { ethers } = require("hardhat");

async function main() {
  const address = process.env.CONTRACT;              // export CONTRACT=0x...
  if (!address) throw new Error("Set CONTRACT=0x... to your deployed HelloRedbelly address");
  const c = await ethers.getContractAt("HelloRedbelly", address);
  console.log("before:", await c.greet());
  const tx = await c.setGreeting("gm from a script");
  await tx.wait();
  console.log("after: ", await c.greet());
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
```

```bash
CONTRACT=0xYourAddress npx hardhat run scripts/interact.js --network redbellyTestnet
```

**C. From the Hardhat console**

```bash
npx hardhat console --network redbellyTestnet
> const c = await ethers.getContractAt("HelloRedbelly", "0xYourAddress")
> await c.greet()
> await (await c.setGreeting("hello again")).wait()
```

---

## What you learned

- The anatomy of a contract: **state, functions, events**.
- The difference between a **`view`** read (free) and a **state-changing** write (a gas transaction).
- Deploying with Hardhat, **verifying** source on Routescan, and **interacting** three different ways.

## What's next

**Module 3 · State Management** · store structured data (mappings, structs, arrays), emit and query events, and build a small on-chain registry.

---

*Part of the Redbelly Zero-to-Hero Developer Onboarding Kit · MIT licensed.*

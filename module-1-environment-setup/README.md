# Module 1 · Environment Setup

> **Goal:** go from a blank machine to a working Redbelly development setup, and prove it by deploying a tiny contract to Redbelly Testnet. No prior blockchain experience assumed.

**Live on Redbelly Testnet:** [`0x6aba8Eb226Bc7F7E41Ba8951FCC111A802DE95a3`](https://redbelly.testnet.routescan.io/address/0x6aba8Eb226Bc7F7E41Ba8951FCC111A802DE95a3) · the exact contract this module deploys, already verified on-chain.

By the end you will have: the tools installed, a wallet that is allowed to use Redbelly, the testnet added, some test RBNT, and one contract (`SetupCheck`) live on-chain.

**Time:** ~30-45 minutes (most of it is the one-time identity step).

---

## What makes Redbelly different (read this first)

Redbelly is **EVM-compatible** · you write Solidity and use the same tools (Hardhat, MetaMask, Remix) as Ethereum. Two things are different, and they matter for setup:

1. **Write access is permissioned.** On most chains, any fresh wallet can send transactions. On Redbelly, a wallet can *read* freely, but before it can *deploy or transact* it must claim a one-time **Access Credential** (a quick identity check). This is by design · Redbelly is built for real-world assets where every participant is a known, verified entity.
2. **Gas is priced in US dollars.** A simple transfer costs a fixed **US$0.01** worth of RBNT, regardless of the RBNT market price. Fees are predictable.

You only do the identity step once. After that it feels like any EVM chain.

---

## Step 1 · Install Node.js and the toolchain

You need **Node.js 20 or 22 (LTS)**. Check what you have:

```bash
node -v
```

If it is not 20.x or 22.x, install an LTS version from <https://nodejs.org> (or use `nvm`). Hardhat · the framework we use · officially supports Node 18/20/22.

You do not install Hardhat globally; each module project carries its own copy. You will install it in Step 6.

---

## Step 2 · Get a wallet (MetaMask)

Install the **MetaMask** browser extension from <https://metamask.io> and create a wallet. Write down the seed phrase and keep it offline.

> **Tip:** create a **fresh wallet dedicated to this course**. You will export its private key for Hardhat in Step 6, and you should never do that with a wallet holding real funds.

---

## Step 3 · Claim your Redbelly Access Credential (one time)

This is the Redbelly-specific step. Until your wallet holds an Access Credential it cannot deploy.

1. Go to **<https://access.redbelly.network/>**.
2. Connect the MetaMask wallet from Step 2.
3. Follow the prompts to verify your identity (a government photo ID via a network-accredited issuer) and bind the credential to your wallet.

Once complete, your wallet has **write access** to Redbelly. Reads work without it; deploys and transactions do not.

> Why: Redbelly tokenises regulated real-world assets, so the network only lets verified participants transact. You will use this same identity layer *inside a contract* in Module 4.

---

## Step 4 · Add Redbelly Testnet to MetaMask

In MetaMask → **Networks → Add a network → Add manually**, enter:

| Field | Value |
|---|---|
| Network name | `Redbelly Testnet` |
| RPC URL | `https://governors.testnet.redbelly.network` |
| Chain ID | `153` |
| Currency symbol | `RBNT` |
| Block explorer | `https://redbelly.testnet.routescan.io/` |

> **Heads up:** some older tutorials list `rpc-testnet.redbelly.network` or a "DevNet" on chain `152`/`161`. Those are **deprecated** · use the values above (testnet, chain **153**).

Save, then switch MetaMask to **Redbelly Testnet**.

---

## Step 5 · Get test RBNT from the faucet

1. Go to **<https://redbelly.faucetme.pro/>**.
2. Follow the on-page prompt to request testnet RBNT: paste your wallet address, request, and wait a moment for it to arrive.
3. Back in MetaMask (on Redbelly Testnet) you should see an RBNT balance.

That balance pays the (tiny, USD-fixed) gas for your deployments.

---

## Step 6 · Set up this project

From this `module-1-environment-setup/` folder:

```bash
npm install
cp .env.example .env
```

Open `.env` and paste the **private key** of your course wallet (MetaMask → Account details → Show private key):

```
PRIVATE_KEY=0xyour_private_key_here
REDBELLY_RPC=https://governors.testnet.redbelly.network
```

> `.env` is **gitignored** · it is never committed. Never share or commit a private key.

---

## Step 7 · Compile and deploy

Compile the contract:

```bash
npm run compile
```

You should see `Compiled 1 Solidity file successfully`.

Deploy it to Redbelly Testnet:

```bash
npm run deploy
```

Expected output:

```
Network:  redbellyTestnet (chainId 153)
Deployer: 0x....
Balance:  500.0 RBNT
SetupCheck deployed to: 0x....
Status:   Your Redbelly environment is set up correctly.
Explorer: https://redbelly.testnet.routescan.io/address/0x....
```

Open the explorer link. If your contract is there, **your environment is fully working.** 🎉

---

## The contract you just deployed

`contracts/SetupCheck.sol` is intentionally the smallest useful contract · it records who deployed it and when, and returns a "ready" message. Its only job is to prove your toolchain, wallet, credential, network, and funds all line up. We explore real Solidity in the next modules.

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `insufficient funds for gas` | Your wallet has no RBNT · repeat Step 5 (faucet). |
| Deploy hangs or `could not detect network` | Wrong RPC. Confirm `REDBELLY_RPC=https://governors.testnet.redbelly.network` and chain `153`. |
| `sender doesn't have permission` / reverts on send | The wallet has not claimed its Access Credential · redo Step 3. |
| `invalid account: private key too short` | Your `PRIVATE_KEY` is missing or malformed; copy it exactly from MetaMask. |
| Hardhat warns about your Node version | Use Node 20 or 22 LTS (Step 1). |

---

## What's next

**Module 2 · First Contract** · write a real contract you can read from and write to, deploy it, verify the source on the explorer, and call its functions.

---

*Part of the Redbelly Zero-to-Hero Developer Onboarding Kit · MIT licensed.*

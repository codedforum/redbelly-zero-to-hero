# Module 5 · Real-World Integration

> **Goal:** ship the realistic shape of a Redbelly product · a **tokenized real-world asset** (an ERC-20 built on audited OpenZeppelin code) and a **minimal dApp front end** that connects a wallet, reads the token, and transfers it.

**Live on Redbelly Testnet:** [`0xA96d23904D3fE58Be09acC134E96386b313747CE`](https://redbelly.testnet.routescan.io/address/0xA96d23904D3fE58Be09acC134E96386b313747CE) · the exact contract this module deploys, already verified on-chain.

**Prerequisites:** a credentialed wallet with test RBNT and the testnet configured (see [Module 1](../module-1-environment-setup)). This module is **self-contained**.

**Time:** ~30 minutes.

---

## Why this module exists

Redbelly is purpose-built for **tokenizing regulated real-world assets** · treasuries, bonds, private credit, carbon credits. The previous modules taught the mechanics; this one assembles them into the thing you'd actually deploy: a compliant-ready asset token plus a UI a user touches.

You'll build a **tokenized US Treasury Bill** (`tTBILL`) · a standard ERC-20 with a custom `decimals`, an `assetClass` label, and owner-only minting for when more of the underlying asset is custodied.

```solidity
contract TokenizedAsset is ERC20, Ownable {
    string public assetClass;                 // "US Treasury Bill"
    function decimals() public view override returns (uint8);   // e.g. 2
    function mint(address to, uint256 amount) external onlyOwner;
}
```

We build on **OpenZeppelin** rather than hand-rolling ERC-20 · it's the audited, industry-standard implementation, and "no deprecated libraries" is a quality bar you should always meet. See [`contracts/TokenizedAsset.sol`](contracts/TokenizedAsset.sol).

---

## Part A · Deploy the token

```bash
npm install
cp .env.example .env        # paste your PRIVATE_KEY
npm run compile
npm run deploy
```

Output:

```
TokenizedAsset deployed to: 0xTOKEN...
Name/Symbol: Tokenized T-Bill / tTBILL  (assetClass: US Treasury Bill)
Total supply: 1000000.0
Explorer: https://redbelly.testnet.routescan.io/address/0xTOKEN...
```

The full initial supply (1,000,000 units) is minted to your deployer wallet. **Copy the contract address.**

> Tip: verify it on the explorer (`npx hardhat verify --network redbellyTestnet 0xTOKEN... "Tokenized T-Bill" "tTBILL" "US Treasury Bill" 2 1000000`) so the **Read/Write Contract** tabs work in the browser.

---

## Part B · Run the dApp

1. Open [`web/app.js`](web/app.js) and replace the `PASTE_DEPLOYED_TOKEN_ADDRESS_HERE` placeholder with the address you just deployed:
   ```js
   const TOKEN_ADDRESS = "0xYourDeployedTokenAddress";
   ```
2. Serve the page:
   ```bash
   npm run web
   ```
   This serves `web/` at `http://localhost:3000`.
3. Open it, click **Connect wallet**. The app will prompt MetaMask to **add/switch to Redbelly Testnet** automatically (using the network params in `app.js`), then show the token name, your account, and your balance.
4. **Transfer:** paste any recipient address and an amount, click **Send**, confirm in MetaMask. The app links the transaction on Routescan and refreshes your balance when it confirms.

---

## What the front end demonstrates

- **`ethers.BrowserProvider`** wrapping MetaMask (`window.ethereum`) to get a signer.
- **`wallet_switchEthereumChain` / `wallet_addEthereumChain`** · programmatically putting the user on Redbelly Testnet (chain `0x99` = 153) so they never have to add it by hand.
- A minimal **ABI** (only the functions you call) + `ethers.Contract` for reads (`balanceOf`, `name`) and a write (`transfer`).
- **`formatUnits` / `parseUnits`** to convert between human amounts and the token's `decimals`.

This is the entire shape of a real dApp: a wallet, a provider, a contract, reads, and a signed write.

---

## Where this goes next (RWA on Redbelly)

A production real-world-asset token usually adds:
- **Transfer restrictions** so only KYC-verified holders can receive it · this is exactly what **Module 4 · Access Control** teaches with Redbelly's native identity credentials. Combine Module 4's eligibility gate with this module's token and you have a **compliant** asset that physically cannot move to an unverified wallet.
- Off-chain attestations of the underlying asset, a redemption flow, and an oracle for NAV.

Redbelly gives you the identity and compliance rails to build those without leaving the EVM.

---

## What you learned

- Building a token on **audited OpenZeppelin** contracts (ERC-20 + Ownable + custom decimals + owner mint).
- Wiring a **browser dApp** to a deployed contract with ethers v6 and MetaMask.
- Programmatically getting users onto Redbelly Testnet.
- The realistic anatomy of a **tokenized real-world asset** and how it connects to Redbelly's compliance layer.

---

*Part of the Redbelly Zero-to-Hero Developer Onboarding Kit · MIT licensed.*

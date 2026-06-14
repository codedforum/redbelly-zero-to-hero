# Module 4 · Access Control

> **Goal:** control **who can do what**. Learn ownership, role-based access (`AccessControl`), `onlyRole` guards, and a transfer gate · by building a **permissioned token that only verified wallets can hold**. This is the core pattern behind every compliant real-world asset.

**Live on Redbelly Testnet:** [`0xb2d8D43fff3e60b5E17F5ab70241a36bEF1682D6`](https://redbelly.testnet.routescan.io/address/0xb2d8D43fff3e60b5E17F5ab70241a36bEF1682D6) · the exact contract this module deploys, already verified on-chain.

**Prerequisites:** a credentialed wallet with test RBNT and the testnet configured (see [Module 1](../module-1-environment-setup)). This module is **self-contained**.

**Time:** ~30 minutes.

---

## What you'll build

`CompliantToken` is an ERC-20 with two access-control layers:

1. **Roles** decide who can *administer* the token (`VERIFIER_ROLE` can approve wallets, `MINTER_ROLE` can mint).
2. A **verification gate** decides who can *hold* the token · every transfer requires both sender and recipient to be on the verified list.

```solidity
contract CompliantToken is ERC20, AccessControl {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant MINTER_ROLE   = keccak256("MINTER_ROLE");
    mapping(address => bool) public isVerified;

    function setVerified(address w, bool v) external onlyRole(VERIFIER_ROLE) { ... }
    function mint(address to, uint256 a)    external onlyRole(MINTER_ROLE)   { ... }
    function _update(address from, address to, uint256 v) internal override { /* gate */ }
}
```

See [`contracts/CompliantToken.sol`](contracts/CompliantToken.sol).

---

## The access-control toolkit

### `Ownable` · one privileged address
The simplest pattern (used in Module 5): a single `owner`, and `onlyOwner` functions. Great for "the deployer can mint." Limited when you need *different* people doing *different* privileged things.

### `AccessControl` · many roles
OpenZeppelin's `AccessControl` gives you named roles (just `bytes32` identifiers). A function guarded by `onlyRole(VERIFIER_ROLE)` reverts unless the caller holds that role. The `DEFAULT_ADMIN_ROLE` can grant and revoke roles. This is how real systems separate duties · a compliance officer verifies wallets, a treasury role mints, and neither can do the other's job.

### The transfer gate (`_update`)
In OpenZeppelin **v5**, every mint, transfer, and burn flows through one internal function: `_update(from, to, value)`. Override it once and you control **all** token movement:

```solidity
function _update(address from, address to, uint256 value) internal override {
    if (from != address(0)) require(isVerified[from], "sender not verified");   // skip on mint
    if (to   != address(0)) require(isVerified[to],   "recipient not verified"); // skip on burn
    super._update(from, to, value);
}
```

`from == address(0)` means a **mint**; `to == address(0)` means a **burn**. We let those through and gate everything else. The result: this token **physically cannot move to an unverified wallet** · the defining property of a compliant asset.

---

## Step 1 · Install, configure, compile, deploy

```bash
npm install
cp .env.example .env       # paste your PRIVATE_KEY
npm run compile
npm run deploy
# CompliantToken deployed to: 0x...
```

The deployer becomes admin and is auto-verified, so they can hold tokens from the start.

## Step 2 · See the gate work

```bash
CONTRACT=0xYourAddress npm run interact
```

The script proves the whole model in three steps:

```
1) Mint 1000 cASSET to the admin (admin is verified)...
   admin balance: 1000.0
2) Try to transfer to an UNVERIFIED wallet (should revert)...
   blocked as expected: recipient not verified
3) Verify the recipient, then transfer (should succeed)...
   recipient balance: 10.0
```

A transfer to a stranger is **rejected**; after the verifier approves them, the same transfer **succeeds**.

---

## Upgrade path: Redbelly's native identity (Receptor)

The `isVerified` mapping is a portable, self-contained stand-in so this module deploys anywhere with no special access. On Redbelly you replace the **manual allowlist** with the chain's **native, KYC-backed identity** · so verification isn't something an admin toggles, it's the wallet's real, network-issued credential.

Redbelly's identity layer is **Receptor**: wallets claim a verifiable **Access Credential** (the same one you claimed in Module 1), and a contract can check eligibility **on-chain** by inheriting `VCVerifierBase` from the `receptor-standardvc-sc` package and calling its verifier instead of reading a local mapping. Conceptually:

```solidity
// Production Redbelly version (requires the Receptor package + API key + issuer DIDs)
import { VCVerifierBase } from "receptor-standardvc-sc/contracts/VCVerifierBase.sol";

contract CompliantTokenRB is ERC20, VCVerifierBase {
    function _update(address from, address to, uint256 value) internal override {
        if (from != address(0)) require(_hasValidCredential(from), "sender not credentialed");
        if (to   != address(0)) require(_hasValidCredential(to),   "recipient not credentialed");
        super._update(from, to, value);
    }
}
```

Why this matters: with Receptor, **every holder is a verified, real-world entity**, and the verification is privacy-preserving (zero-knowledge selective disclosure · the PII never goes on-chain). That is what makes Redbelly suitable for regulated assets. Getting set up needs a Redbelly **API key** and **issuer/sender DIDs** (request via Redbelly support / Discord); the [Receptor docs](https://docs.redbelly.network/pages/receptor/) and the [`receptor-verifier-contract-example`](https://github.com/redbellynetwork/receptor-verifier-contract-example) repo are the references.

**Start with the allowlist in this module to learn the pattern; switch the gate to Receptor when you build for production.**

---

## What you learned

- **`Ownable` vs `AccessControl`** and when to reach for roles.
- Defining roles, guarding functions with **`onlyRole`**, and admin role management.
- The OZ v5 **`_update` hook** as the single choke point for all token movement.
- Building a **permissioned / compliant token** and how the allowlist maps onto Redbelly's native **Receptor** identity for production.

## What's next

**Module 5 · Real-World Integration** · wrap a token like this in a real dApp front end and ship a tokenized real-world asset end to end.

---

*Part of the Redbelly Zero-to-Hero Developer Onboarding Kit · MIT licensed.*

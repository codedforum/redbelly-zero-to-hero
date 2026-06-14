# Module 3 · State Management

> **Goal:** store and update **structured data** on-chain. Learn mappings, structs, dynamic arrays, events, `require` checks, and the crucial difference between `storage` and `memory` · by building a small **asset registry**.

**Live on Redbelly Testnet:** [`0xd64d78C71d278cdF837fF571dB96D06d09006081`](https://redbelly.testnet.routescan.io/address/0xd64d78C71d278cdF837fF571dB96D06d09006081) · the exact contract this module deploys, already verified on-chain.

**Prerequisites:** a credentialed wallet with test RBNT and the testnet configured (see [Module 1](../module-1-environment-setup)). This module is **self-contained**.

**Time:** ~25 minutes.

---

## What you'll build

`AssetRegistry` lets anyone register an asset (a name + a declared USD value), update its value, and read it back. It is the on-chain equivalent of a small database table · and it sets up the real-world-asset theme we finish in Module 5.

```solidity
struct Asset { uint256 id; string name; uint256 valueUsd; address registeredBy; uint256 registeredAt; bool exists; }

mapping(uint256 => Asset) private _assets;   // id => record
uint256[] private _ids;                      // iterable list of ids
```

See [`contracts/AssetRegistry.sol`](contracts/AssetRegistry.sol).

---

## The four concepts this teaches

### 1. `struct` · group related fields
A `struct` is a custom record type. `Asset` bundles six fields into one value you can store, pass, and return.

### 2. `mapping` · key/value storage
`mapping(uint256 => Asset)` is a hash table: give it an `id`, get an `Asset`. Mappings are cheap and the default way to store keyed data. **Caveat:** you cannot iterate a mapping, and an unknown key returns a zero-filled struct · which is why each `Asset` carries an `exists` flag and we keep a separate `_ids` array to list everything.

### 3. `storage` vs `memory` · references vs copies
```solidity
Asset storage a = _assets[id];   // a LIVE reference - writing to `a` changes the chain
a.valueUsd = newValueUsd;        // mutates state, costs gas

return _assets[id];              // returns a `memory` COPY - cheap, read-only
```
Getting this distinction right is the single most common beginner bug. `storage` = the real thing; `memory` = a throwaway copy.

### 4. `event` · a cheap, queryable log
```solidity
emit AssetRegistered(id, name, valueUsd, msg.sender);
```
Events are far cheaper than storage and are how front ends and indexers learn that something happened. The `indexed` keyword makes a field filterable. We never read events from inside a contract · they exist for the outside world.

---

## Step 1 · Install, configure, compile

```bash
npm install
cp .env.example .env       # paste your PRIVATE_KEY
npm run compile
```

## Step 2 · Deploy

```bash
npm run deploy
# AssetRegistry deployed to: 0x...
```

Copy the address.

## Step 3 · Interact

The included script registers an asset, lists ids, reads one back, and updates its value · exercising every concept above:

```bash
CONTRACT=0xYourAddress npm run interact
```

Expected:

```
Registering an asset...
  tx: 0x...
Total assets: 1 | ids: [ '1' ]
Latest asset: { id: '1', name: 'US Treasury Bill #1', valueUsd: '100000' }
Updating its value...
New value: 105000
```

You can also do all of this from the explorer's **Read/Write Contract** tabs, and watch the `AssetRegistered` / `AssetValueUpdated` entries appear under **Events**.

---

## Gas note (Redbelly specific)

Each write you just did cost a small, **US-dollar-fixed** amount of RBNT. Writing a new struct (Step 3's `registerAsset`) costs more than updating one field (`updateValue`) because it allocates new storage slots. A good habit on any EVM chain: store the minimum you need on-chain, and emit events for everything else.

---

## What you learned

- Modelling data with **structs** and **mappings**, and why you keep a parallel **array** to enumerate.
- The **`storage` vs `memory`** distinction (live reference vs copy).
- Emitting and reading **events**; using `indexed` for filtering.
- Guarding writes with **`require`**.

## What's next

**Module 4 · Access Control** · restrict who can call which functions, using ownership, roles, and Redbelly's native identity credentials so only verified wallets can act.

---

*Part of the Redbelly Zero-to-Hero Developer Onboarding Kit · MIT licensed.*

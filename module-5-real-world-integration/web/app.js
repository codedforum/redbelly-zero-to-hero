// Redbelly RWA dApp · connect a wallet, read a tokenized-asset ERC-20, mint (owner) and transfer.
// 1. Deploy contracts/TokenizedAsset.sol (npm run deploy).
// 2. Paste the deployed address into TOKEN_ADDRESS below.
// 3. npm run web, open the page, connect MetaMask on Redbelly Testnet.

const TOKEN_ADDRESS = "0xA96d23904D3fE58Be09acC134E96386b313747CE";

// Redbelly Testnet network params (used to add/switch the chain in MetaMask).
const REDBELLY_TESTNET = {
  chainId: "0x99", // 153
  chainName: "Redbelly Testnet",
  nativeCurrency: { name: "Redbelly", symbol: "RBNT", decimals: 18 },
  rpcUrls: ["https://governors.testnet.redbelly.network"],
  blockExplorerUrls: ["https://redbelly.testnet.routescan.io/"],
};
const EXPLORER = "https://redbelly.testnet.routescan.io";

// Just the functions this UI uses, plus the contract's custom assetClass() and owner().
const ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function assetClass() view returns (string)",
  "function owner() view returns (address)",
  "function balanceOf(address) view returns (uint256)",
  "function mint(address to, uint256 amount)",
  "function transfer(address to, uint256 amount) returns (bool)",
];

const $ = (id) => document.getElementById(id);
let provider, signer, token, decimals, account, symbol;

const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);

function setBadge(state, text) {
  const b = $("badge");
  b.className = "badge" + (state ? " " + state : "");
  $("badgeText").textContent = text;
}

function configured() {
  return typeof TOKEN_ADDRESS === "string" && TOKEN_ADDRESS.startsWith("0x") && TOKEN_ADDRESS.length === 42;
}

async function ensureRedbelly(eth) {
  try {
    await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: REDBELLY_TESTNET.chainId }] });
  } catch (e) {
    if (e && e.code === 4001) throw e; // user dismissed the switch; do not nag
    // Chain not added yet. The "unrecognized chain" error is usually code 4902,
    // but some wallets nest it or only put it in the message, so add on any
    // non-rejection failure, then make sure we are switched onto it.
    await eth.request({ method: "wallet_addEthereumChain", params: [REDBELLY_TESTNET] });
    try { await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: REDBELLY_TESTNET.chainId }] }); } catch (_) {}
  }
}

async function connect() {
  if (!window.ethereum) {
    $("status").innerHTML = '<span class="err">MetaMask not found.</span> Install it from <a href="https://metamask.io" target="_blank" rel="noopener">metamask.io</a>, then reload.';
    return;
  }
  if (!configured()) {
    $("status").innerHTML = '<span class="warn">This demo has no token wired yet.</span> Deploy TokenizedAsset.sol and set TOKEN_ADDRESS in app.js.';
    return;
  }
  try {
    $("status").textContent = "Connecting…";
    setBadge("", "Connecting…");
    await window.ethereum.request({ method: "eth_requestAccounts" });
    await ensureRedbelly(window.ethereum);

    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    account = await signer.getAddress();
    token = new ethers.Contract(TOKEN_ADDRESS, ABI, signer);

    const [name, sym, dec, assetClass, owner] = await Promise.all([
      token.name(), token.symbol(), token.decimals(), token.assetClass(), token.owner(),
    ]);
    decimals = dec; symbol = sym;

    $("hTitle").textContent = name;
    $("hClass").textContent = assetClass;
    $("hChip").style.display = "inline-flex";
    $("tName").textContent = name;
    $("tSym").textContent = sym;
    $("tClass").textContent = assetClass;
    $("symBig").textContent = " " + sym;
    $("tAddr").firstChild.textContent = short(TOKEN_ADDRESS);
    $("acct").firstChild.textContent = short(account);
    $("explorerLink").href = `${EXPLORER}/token/${TOKEN_ADDRESS}`;

    await refreshBalance();

    // Reveal the owner-only mint panel only when the connected wallet owns the contract.
    if (owner && owner.toLowerCase() === account.toLowerCase()) {
      $("mintCard").style.display = "block";
    }

    $("connectCard").style.display = "none";
    $("balanceCard").style.display = "block";
    $("tokenCard").style.display = "block";
    $("sendCard").style.display = "block";
    setBadge("on", `${short(account)} · Redbelly`);
  } catch (e) {
    $("status").innerHTML = '<span class="err">' + (e.shortMessage || e.message || "Connection failed") + "</span>";
    setBadge("", "Not connected");
  }
}

async function refreshBalance() {
  const raw = await token.balanceOf(account);
  $("bal").textContent = ethers.formatUnits(raw, decimals);
}

async function mint() {
  const amt = $("mintAmt").value.trim();
  if (!amt || Number(amt) <= 0) { $("mintStatus").innerHTML = '<span class="err">Enter an amount.</span>'; return; }
  try {
    $("mintBtn").disabled = true;
    $("mintStatus").textContent = "Minting…";
    const tx = await token.mint(account, ethers.parseUnits(amt, decimals));
    $("mintStatus").innerHTML = `Submitted · <a href="${EXPLORER}/tx/${tx.hash}" target="_blank" rel="noopener">view tx</a>. Waiting…`;
    await tx.wait();
    await refreshBalance();
    $("mintStatus").innerHTML = '<span class="ok">Minted. Balance updated.</span>';
    $("mintAmt").value = "";
  } catch (e) {
    $("mintStatus").innerHTML = '<span class="err">' + (e.shortMessage || e.message) + "</span>";
  } finally {
    $("mintBtn").disabled = false;
  }
}

async function send() {
  const to = $("to").value.trim();
  const amt = $("amt").value.trim();
  if (!ethers.isAddress(to)) { $("sendStatus").innerHTML = '<span class="err">Invalid recipient address.</span>'; return; }
  if (!amt || Number(amt) <= 0) { $("sendStatus").innerHTML = '<span class="err">Enter an amount.</span>'; return; }
  try {
    $("sendBtn").disabled = true;
    $("sendStatus").textContent = "Sending…";
    const tx = await token.transfer(to, ethers.parseUnits(amt, decimals));
    $("sendStatus").innerHTML = `Submitted · <a href="${EXPLORER}/tx/${tx.hash}" target="_blank" rel="noopener">view tx</a>. Waiting…`;
    await tx.wait();
    await refreshBalance();
    $("sendStatus").innerHTML = '<span class="ok">Done. Balance updated.</span>';
    $("to").value = ""; $("amt").value = "";
  } catch (e) {
    $("sendStatus").innerHTML = '<span class="err">' + (e.shortMessage || e.message) + "</span>";
  } finally {
    $("sendBtn").disabled = false;
  }
}

async function addToMetaMask() {
  try {
    await window.ethereum.request({
      method: "wallet_watchAsset",
      params: { type: "ERC20", options: { address: TOKEN_ADDRESS, symbol: (symbol || "TOKEN").slice(0, 11), decimals: Number(decimals) } },
    });
  } catch (_) { /* user dismissed */ }
}

function copy(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent; btn.textContent = "✓"; setTimeout(() => (btn.textContent = old), 1100);
  });
}

// react to wallet account / network changes
if (window.ethereum) {
  window.ethereum.on?.("accountsChanged", () => location.reload());
  window.ethereum.on?.("chainChanged", () => location.reload());
}

$("connectBtn").addEventListener("click", connect);
$("mintBtn").addEventListener("click", mint);
$("sendBtn").addEventListener("click", send);
$("addTokenBtn").addEventListener("click", addToMetaMask);
$("copyAddr").addEventListener("click", (e) => copy(TOKEN_ADDRESS, e.target));
$("copyAcct").addEventListener("click", (e) => copy(account, e.target));

// If the page loads with no token wired, tell the visitor up front.
if (!configured()) {
  $("status").innerHTML = '<span class="warn">Demo token not deployed yet.</span> The contract address will be wired in once Module 5 is deployed to Redbelly Testnet.';
}

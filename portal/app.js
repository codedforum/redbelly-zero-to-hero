// Redbelly Zero-to-Hero Academy · interactive course portal.
// Renders each module's Markdown lesson, embeds the walkthrough video, tracks
// progress (module + per-step), shows a live wallet/setup checklist, connects
// to Redbelly Testnet, and runs the Module 5 dApp.

// ---- course config ----
// `min` = minimum engaged-reading minutes before "Mark complete" unlocks.
// Tune these freely; they are the only place the time-gate is defined.
const MODULES = [
  { id: 1, title: "Environment Setup",      time: "30-45 min", min: 25, file: "content/m1.md",
    short: "Install the tools, get a credentialed wallet, and deploy a tiny contract." },
  { id: 2, title: "First Contract",         time: "30 min",    min: 18, file: "content/m2.md",
    short: "Write, deploy and verify a real contract you can call." },
  { id: 3, title: "State Management",        time: "30 min",    min: 18, file: "content/m3.md",
    short: "Structs, mappings, arrays and events that live on-chain." },
  { id: 4, title: "Access Control",          time: "35 min",    min: 22, file: "content/m4.md",
    short: "Roles, permissions and compliant, gated transfers." },
  { id: 5, title: "Real-World Integration",  time: "40 min",    min: 25, file: "content/m5.md",
    short: "Tokenize an asset and drive it from this live dApp." },
];

const PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLQ36wUd0HHcchJgYPBneMFbQVYnukdroJ";
// One walkthrough video can cover more than one module. YouTube primary, self-hosted MP4 fallback.
const VIDEO = {
  1: { part: "Part 1 · Setup & First Contract", yt: "gtXjpGGLbko", src: "videos/part-1.mp4", poster: "videos/part-1.jpg" },
  2: { part: "Part 1 · Setup & First Contract", yt: "gtXjpGGLbko", src: "videos/part-1.mp4", poster: "videos/part-1.jpg" },
  3: { part: "Part 2 · State Management",       yt: "qV7miRuGwlQ", src: "videos/part-2.mp4", poster: "videos/part-2.jpg" },
  4: { part: "Part 3 · Access Control",         yt: "1ZKUF7H_xYI", src: "videos/part-3.mp4", poster: "videos/part-3.jpg" },
  5: { part: "Part 4 · Real-World Integration", yt: "WsYdUd_2Y40", src: "videos/part-4.mp4", poster: "videos/part-4.jpg" },
};

const TERMS = [
  ["Blockchain testnet", "A free practice version of a blockchain. It works exactly like the real network but uses valueless test tokens (here, test RBNT), so you can learn and make mistakes at zero cost."],
  ["Smart contract", "A small program that lives on the blockchain. Once you deploy it, it gets an address, anyone can call its functions, and no one can secretly alter it."],
  ["Deploy", "Publishing your contract to the network so it goes live and gets its own address. The big moment this course builds toward."],
  ["Gas", "The small fee every write transaction costs. On Redbelly it is priced in US dollars (about $0.01 for a simple action), so fees are predictable."],
  ["RPC URL", "The web address your tools use to talk to the network. For Redbelly testnet it is governors.testnet.redbelly.network."],
  ["Private key", "The secret that controls a wallet, like a master password. Never share or commit it. For this course, always use a fresh throwaway wallet."],
  ["Access Credential (KYC)", "Redbelly is permissioned: a wallet must pass a one-time identity check before it can deploy or transact. Reading the chain is open to everyone. You do this once in Module 1."],
];

// ---- Module 5 dApp config ----
const TOKEN_ADDRESS = "0xA96d23904D3fE58Be09acC134E96386b313747CE";
const REDBELLY_TESTNET = {
  chainId: "0x99", // 153
  chainName: "Redbelly Testnet",
  nativeCurrency: { name: "Redbelly", symbol: "RBNT", decimals: 18 },
  rpcUrls: ["https://governors.testnet.redbelly.network"],
  blockExplorerUrls: ["https://redbelly.testnet.routescan.io/"],
};
const EXPLORER = "https://redbelly.testnet.routescan.io";
const TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function assetClass() view returns (string)",
  "function owner() view returns (address)",
  "function balanceOf(address) view returns (uint256)",
  "function mint(address to, uint256 amount)",
  "function transfer(address to, uint256 amount) returns (bool)",
];

// ---- state ----
const $ = (s, r = document) => r.querySelector(s);
const PROG_KEY = "rb_z2h_progress";
let provider, signer, account;
let token, tokenDecimals, tokenSymbol;
const cache = {};
let spy = null;
let statsTimer = null;

const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);
const tokenConfigured = () => typeof TOKEN_ADDRESS === "string" && TOKEN_ADDRESS.startsWith("0x") && TOKEN_ADDRESS.length === 42;

// ---- toast notifications ----
function toast(msg, type = "") {
  const wrap = $("#toasts"); if (!wrap) return;
  const t = document.createElement("div");
  t.className = "toast" + (type ? " " + type : "");
  t.innerHTML = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.style.transition = "opacity .3s, transform .3s"; t.style.opacity = "0"; t.style.transform = "translateY(8px)"; setTimeout(() => t.remove(), 320); }, 3400);
}

// ---- confetti celebration ----
function confetti() {
  const colors = ["#e23b54", "#ff5570", "#7db0ff", "#a855f7", "#f5a623", "#2ecc71"];
  for (let i = 0; i < 90; i++) {
    const d = document.createElement("div");
    d.className = "confetti";
    d.style.left = Math.random() * 100 + "vw";
    d.style.background = colors[i % colors.length];
    d.style.animationDuration = (1.6 + Math.random() * 1.7) + "s";
    d.style.animationDelay = (Math.random() * 0.4) + "s";
    d.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3800);
  }
}

// ---- module progress ----
function getDone() { try { return JSON.parse(localStorage.getItem(PROG_KEY)) || []; } catch { return []; } }
function isDone(id) { return getDone().includes(id); }
function setDone(id, done) {
  let d = getDone();
  if (done && !d.includes(id)) d.push(id);
  if (!done) d = d.filter((x) => x !== id);
  localStorage.setItem(PROG_KEY, JSON.stringify(d));
  paintProgress();
}
function paintProgress() {
  const n = getDone().filter((x) => x >= 1 && x <= 5).length;
  $("#pgNum").textContent = n;
  $("#pgBar").style.width = (n / MODULES.length) * 100 + "%";
  buildNav();
}

// ---- step progress (per heading within a module) ----
const stepKey = (id, i) => `rb_step_${id}_${i}`;
const stepChecked = (id, i) => localStorage.getItem(stepKey(id, i)) === "1";
function setStep(id, i, on) { localStorage.setItem(stepKey(id, i), on ? "1" : "0"); }

// ---- time gate (must spend real reading time before completing) ----
const READ_KEY = (id) => "rb_time_" + id;
const getRead = (id) => parseInt(localStorage.getItem(READ_KEY(id)) || "0", 10);
const gateSecs = (id) => (MODULES.find((m) => m.id === id)?.min || 10) * 60;
let gateTimer = null;
function stopGate() { if (gateTimer) { clearInterval(gateTimer); gateTimer = null; } }
function startGate(id) {
  stopGate();
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const update = () => {
    const mb = $("#markBtn"); if (!mb) return;
    if (isDone(id)) { mb.disabled = false; mb.textContent = "✓ Completed · undo"; return; }
    const left = gateSecs(id) - getRead(id);
    if (left > 0) { mb.disabled = true; mb.textContent = `Keep reading · ${fmt(left)} left`; }
    else { mb.disabled = false; mb.textContent = "Mark module complete"; }
  };
  update();
  gateTimer = setInterval(() => {
    if (currentModuleId() === id && document.visibilityState === "visible" && !isDone(id) && getRead(id) < gateSecs(id)) {
      localStorage.setItem(READ_KEY(id), String(getRead(id) + 1));
    }
    update();
  }, 1000);
}

// ---- nav ----
function buildNav() {
  const cur = currentView();
  const items = [`<a data-view="overview" class="${cur === "overview" ? "active" : ""}">
      <span class="st">★</span><span class="mt">Overview</span></a>`];
  for (const m of MODULES) {
    const done = isDone(m.id);
    const active = cur === "m" + m.id;
    items.push(`<a data-view="m${m.id}" class="${done ? "done " : ""}${active ? "active" : ""}">
      <span class="st">${done ? "✓" : m.id}</span>
      <span><span class="mn">Module ${m.id}</span><span class="mt">${m.title}</span></span></a>`);
  }
  const nav = $("#nav");
  nav.innerHTML = items.join("");
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => go(a.dataset.view)));
}

// ---- routing ----
function currentView() {
  const h = (location.hash || "#overview").slice(1).split("?")[0];
  if (h === "overview") return "overview";
  if (/^m[1-5]$/.test(h)) return h;
  return "overview";
}
const currentModuleId = () => { const v = currentView(); return v.startsWith("m") ? parseInt(v.slice(1), 10) : null; };
function go(view) { location.hash = view; document.body.classList.remove("nav-open"); }
window.addEventListener("hashchange", render);

// ---- render ----
function render() {
  const v = currentView();
  buildNav();
  window.scrollTo(0, 0);
  if (v === "overview") return renderOverview();
  renderModule(parseInt(v.slice(1), 10));
}

function renderOverview() {
  stopGate();
  const done = getDone().filter((x) => x >= 1 && x <= 5).length;
  const startId = (MODULES.find((m) => !isDone(m.id)) || MODULES[0]).id;
  const hero = done >= 5
    ? `<div class="hero"><h1>You are a Redbelly Hero 🎉</h1><p class="lead">You finished all five modules and deployed real contracts to Redbelly. Revisit any module any time below.</p><div class="cta"><a class="btn ghost" href="${PLAYLIST_URL}" target="_blank" rel="noopener">▶ Watch on YouTube</a></div></div>`
    : `<div class="hero">
        <h1>Zero to Hero on Redbelly</h1>
        <p class="lead">A friendly, hands-on course that takes you from a blank computer to your first smart contract live on Redbelly, step by step. No prior blockchain experience needed. Everything is explained in plain English, and your progress is saved as you go.</p>
        <div class="cta">
          <button class="btn" id="startBtn">${done ? "Continue" : "Start the course"} · Module ${startId}</button>
          <button class="btn ghost" id="ovConnect">Connect wallet</button>
          <a class="btn ghost" href="${PLAYLIST_URL}" target="_blank" rel="noopener">▶ Watch on YouTube</a>
        </div>
      </div>`;
  const cards = MODULES.map((m) => `
    <div class="mcard" data-view="m${m.id}">
      <div class="n">MODULE ${m.id} · ${m.time}${isDone(m.id) ? " · ✓ done" : ""}</div>
      <div class="t">${m.title}</div>
      <div class="d">${m.short}</div>
    </div>`).join("");

  const howto = `
    <h2 class="section-h">How this course works</h2>
    <div class="section-sub">Four simple moves, repeated each module until you have deployed real contracts.</div>
    <div class="howto">
      <div class="s"><div class="num">1</div><div class="t">Read the lesson</div><div class="d">Short, plain-English steps. The "On this page" list on the right lets you jump around and tick off each step.</div></div>
      <div class="s"><div class="num">2</div><div class="t">Copy the code</div><div class="d">Every code block has a Copy button. Paste it straight into your project, no retyping.</div></div>
      <div class="s"><div class="num">3</div><div class="t">Run it</div><div class="d">Deploy to Redbelly Testnet with one command and watch it appear on the live block explorer.</div></div>
      <div class="s"><div class="num">4</div><div class="t">Check it off</div><div class="d">Mark the module complete. The sidebar tracks how far you are, all the way to Hero.</div></div>
    </div>`;

  const glossary = `
    <h2 class="section-h">Key terms, in plain English</h2>
    <div class="section-sub">New to this? Skim these once. They will click as you go, and you can come back any time.</div>
    ${TERMS.map(([t, d]) => `<details class="term"><summary>${t}</summary><div class="body">${d}</div></details>`).join("")}`;

  // moving logo + feature marquee
  const feats = ["EVM-compatible", "Chain 153 · 0x99", "Gas ~$0.01 USD", "RWA tokenization", "Receptor identity", "Solidity 0.8.x", "Prague EVM", "Hardhat ready", "Routescan explorer", "Fork-proof L1"];
  const logoPill = `<span class="mq"><img src="img/rbnt.jpg" alt="RBNT"/> Redbelly Network</span>`;
  const run = logoPill + feats.map((f, i) => `<span class="mqpill"><span class="d"></span>${f}</span>` + (i === 4 ? logoPill : "")).join("");
  const marquee = `<div class="marquee"><div class="mqtrack">${run}${run}</div></div>`;

  // live network + token stats
  const stats = `<div class="stats">
    <div class="stat"><div class="sv" id="stPrice">$…</div><div class="sl">RBNT price <span id="stChg"></span></div></div>
    <div class="stat"><div class="sv" id="stBlock">…<span class="live"></span></div><div class="sl">Latest testnet block</div></div>
    <div class="stat"><div class="sv">153</div><div class="sl">Chain ID · 0x99</div></div>
    <div class="stat"><div class="sv">~$0.01</div><div class="sl">Gas per tx · USD-fixed</div></div>
    <div class="stat"><div class="sv" id="stMcap">…</div><div class="sl">RBNT market cap</div></div>
  </div>`;

  const about = `
    <h2 class="section-h">About Redbelly</h2>
    <div class="section-sub">The network this course deploys to, and why it is built differently.</div>
    <div class="about">
      <div class="atext">
        <img class="alogo" src="img/rbnt.jpg" alt="Redbelly Network"/>
        <p>Redbelly Network is a public Layer 1 blockchain purpose-built for <b>real-world asset (RWA) tokenization</b> in regulated markets. It is fully EVM-compatible, fast and fork-proof, with predictable, USD-priced fees and accountability built into the protocol.</p>
        <ul>
          <li>Born at the University of Sydney (Prof. Vincent Gramoli) and developed with CSIRO; commercialised in 2021.</li>
          <li>Native, privacy-preserving identity (Receptor), so every participant is a verified entity.</li>
          <li>Write access is permissioned via a one-time credential; reading the chain is open to all.</li>
          <li>Gas is fixed in US dollars, about $0.01 per simple transaction.</li>
        </ul>
        <div class="alinks">
          <a class="btn ghost sm" href="https://redbelly.network" target="_blank" rel="noopener">redbelly.network</a>
          <a class="btn ghost sm" href="https://www.youtube.com/channel/UCa9PULe16RSN1mH9epsMkBw" target="_blank" rel="noopener">YouTube</a>
          <a class="btn ghost sm" href="https://docs.redbelly.network" target="_blank" rel="noopener">Docs</a>
        </div>
      </div>
      <div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/uqgFF36iSbE" title="About Redbelly Network" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>
    </div>`;

  const statsHead = `<h2 class="section-h">Network, live</h2><div class="section-sub">Straight from Redbelly Testnet and the market, updating in real time.</div>`;
  const gridHead = `<h2 class="section-h">The course · five modules</h2><div class="section-sub">Each module is a self-contained Hardhat project you deploy to Redbelly Testnet. Prefer video? <a href="${PLAYLIST_URL}" target="_blank" rel="noopener" style="color:#9fd0ff;text-decoration:none">Watch the full playlist on YouTube ▶</a></div>`;
  $("#content").innerHTML = hero + marquee + statsHead + stats + about + gridHead + `<div class="grid">${cards}</div>` + howto + glossary;
  $("#content").querySelectorAll(".mcard").forEach((c) => c.addEventListener("click", () => go(c.dataset.view)));
  const sb = $("#startBtn"); if (sb) sb.addEventListener("click", () => go("m" + startId));
  const oc = $("#ovConnect"); if (oc) oc.addEventListener("click", () => connect(false));
  initStats();
}

// ---- live stats (RBNT price + latest testnet block) ----
async function initStats() {
  try {
    const r = await (await fetch("https://api.coingecko.com/api/v3/simple/price?ids=redbelly-network-token&vs_currencies=usd&include_24hr_change=true&include_market_cap=true")).json();
    const d = r["redbelly-network-token"];
    if (d) {
      const pe = $("#stPrice"); if (pe) pe.textContent = "$" + Number(d.usd).toFixed(5);
      const ce = $("#stChg");
      if (ce && typeof d.usd_24h_change === "number") { ce.textContent = (d.usd_24h_change >= 0 ? "▲ " : "▼ ") + Math.abs(d.usd_24h_change).toFixed(2) + "%"; ce.className = d.usd_24h_change >= 0 ? "up" : "down"; }
      const mc = $("#stMcap"); if (mc) mc.textContent = "$" + (d.usd_market_cap / 1e6).toFixed(2) + "M";
    }
  } catch {}
  const pollBlock = async () => {
    try {
      const r = await (await fetch("https://governors.testnet.redbelly.network", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }) })).json();
      const be = $("#stBlock"); if (be && r.result) be.innerHTML = parseInt(r.result, 16).toLocaleString() + '<span class="live"></span>';
    } catch {}
  };
  pollBlock();
  if (statsTimer) clearInterval(statsTimer);
  statsTimer = setInterval(() => { if (currentView() === "overview" && document.visibilityState === "visible") pollBlock(); }, 12000);
}

async function renderModule(id) {
  const m = MODULES.find((x) => x.id === id);
  const el = $("#content");
  el.innerHTML = `
    <div class="mcover">
      <div class="mcover-badge">${m.id}</div>
      <div>
        <div class="crumb">Module ${m.id} · ${m.time}</div>
        <h1>${m.title}</h1>
        <div class="mcover-desc">${m.short}</div>
      </div>
    </div>
    <div class="modgrid">
      <div class="mmain">
        <div id="goal"></div>
        ${videoHTML(id)}
        <div id="setup"></div>
        ${id === 5 ? dappHTML() : ""}
        <div class="md" id="md"><p style="color:var(--t3)">Loading lesson…</p></div>
        ${modfootHTML(id)}
      </div>
      <aside class="toc" id="toc"></aside>
    </div>`;
  wireModfoot(id);
  setupHelper(id);
  startGate(id);
  if (id === 5) initDapp();

  try {
    if (!cache[id]) cache[id] = await (await fetch(m.file, { cache: "no-cache" })).text();
    const md = $("#md");
    md.innerHTML = window.DOMPurify ? DOMPurify.sanitize(marked.parse(cache[id])) : marked.parse(cache[id]);
    md.querySelectorAll("pre code").forEach((c) => { try { hljs.highlightElement(c); } catch {} });
    md.querySelectorAll("pre").forEach(addCopy);
    rewriteLinks(md);
    liftGoal();
    buildToc(id);
    decorateLesson(md);
  } catch (e) {
    $("#md").innerHTML = `<p class="err">Could not load this lesson. <a href="${m.file}">Open the raw text</a>.</p>`;
  }
}

// pull the first "Goal" blockquote out of the lesson into a prominent banner
function liftGoal() {
  const bq = $("#md blockquote");
  if (bq && /goal/i.test(bq.textContent)) {
    $("#goal").innerHTML = `<div class="mgoal">🎯 ${bq.innerHTML}</div>`;
    bq.remove();
  }
}

// build the "On this page" navigator from the lesson's section headings
function buildToc(id) {
  const toc = $("#toc");
  const heads = [...$("#md").querySelectorAll("h2")];
  if (!heads.length) { toc.style.display = "none"; return; }
  toc.style.display = "";
  heads.forEach((h, i) => (h.id = "s" + i));
  const items = heads.map((h, i) => `<a data-i="${i}" class="${stepChecked(id, i) ? "checked" : ""}" href="#s${i}">
      <span class="tbox">${stepChecked(id, i) ? "✓" : ""}</span><span class="tlabel">${h.textContent}</span></a>`).join("");
  toc.innerHTML = `<h4>On this page</h4>
    <div class="steps"><span id="stepN">${heads.filter((_, i) => stepChecked(id, i)).length}</span> of ${heads.length} done</div>
    <div class="tocbar"><i id="tocBar"></i></div>${items}`;
  const updateBar = () => {
    const n = heads.filter((_, i) => stepChecked(id, i)).length;
    $("#stepN").textContent = n;
    $("#tocBar").style.width = (n / heads.length) * 100 + "%";
  };
  updateBar();
  toc.querySelectorAll("a").forEach((a) => {
    const i = +a.dataset.i;
    a.querySelector(".tbox").addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const now = !stepChecked(id, i);
      setStep(id, i, now);
      a.classList.toggle("checked", now);
      a.querySelector(".tbox").textContent = now ? "✓" : "";
      updateBar();
    });
    a.addEventListener("click", (e) => { e.preventDefault(); document.getElementById("s" + i)?.scrollIntoView({ behavior: "smooth", block: "start" }); });
  });
  if (spy) spy.disconnect();
  spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) {
      const i = en.target.id.slice(1);
      toc.querySelectorAll("a").forEach((x) => x.classList.toggle("active", x.dataset.i === i));
    }});
  }, { rootMargin: "0px 0px -75% 0px" });
  heads.forEach((h) => spy.observe(h));
}

function videoHTML(id) {
  const v = VIDEO[id];
  if (v && v.yt) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${v.yt}" title="${v.part}" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div><div class="vcap">▶ ${v.part} · <a href="https://youtu.be/${v.yt}" target="_blank" rel="noopener">watch on YouTube</a></div>`;
  if (v && v.src) return `<div class="video"><video controls preload="metadata" playsinline poster="${v.poster || ""}" title="${v.part}"><source src="${v.src}" type="video/mp4"></video></div><div class="vcap">▶ ${v.part} · video walkthrough</div>`;
  return `<div class="video"><div class="ph"><div class="pic">▶</div>
    <div><b>${v ? v.part : "Walkthrough video"}</b></div>
    <div style="font-size:12.5px">Video walkthrough · publishing soon</div></div></div>`;
}

function modfootHTML(id) {
  const m = MODULES.find((x) => x.id === id);
  const prev = id > 1 ? `<button class="btn ghost sm" data-go="m${id - 1}">← Module ${id - 1}</button>` : `<span></span>`;
  const next = id < 5 ? `<button class="btn ghost sm" data-go="m${id + 1}">Next · Module ${id + 1} →</button>` : `<button class="btn ghost sm" data-go="overview">Back to overview</button>`;
  const mark = `<button class="btn sm" id="markBtn" disabled>Mark module complete</button>`;
  return `<div class="modfoot">${prev}${mark}${next}</div>
    <div class="gatehint">Take your time · completing unlocks after about ${m.min} minutes of reading (the timer pauses when you switch tabs).</div>`;
}
function wireModfoot(id) {
  $("#content").querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
  const mb = $("#markBtn");
  if (mb) mb.addEventListener("click", () => {
    const nowDone = !isDone(id);
    setDone(id, nowDone);
    mb.textContent = nowDone ? "✓ Completed · undo" : "Mark module complete";
    if (nowDone) {
      const total = getDone().filter((x) => x >= 1 && x <= 5).length;
      if (total >= 5) { toast("All modules complete · you are a Redbelly Hero!", "ok"); confetti(); }
      else toast(`Module ${id} complete · ${total} of 5 done`, "ok");
    }
    if (nowDone && id < 5) setTimeout(() => go("m" + (id + 1)), 500);
    if (nowDone && id === 5) setTimeout(() => go("overview"), 500);
  });
}

function addCopy(pre) {
  const btn = document.createElement("button");
  btn.className = "copyc"; btn.textContent = "Copy";
  btn.addEventListener("click", () => {
    navigator.clipboard.writeText(pre.innerText.replace(/\nCopy$/, "")).then(() => {
      btn.textContent = "Copied!"; setTimeout(() => (btn.textContent = "Copy"), 1200);
    });
  });
  pre.appendChild(btn);
}

function rewriteLinks(root) {
  root.querySelectorAll("a[href]").forEach((a) => {
    const mtch = a.getAttribute("href").match(/module-([1-5])/);
    if (mtch) { a.href = "#m" + mtch[1]; a.addEventListener("click", (e) => { e.preventDefault(); go("m" + mtch[1]); }); }
    else if (a.href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  });
}

// premium lesson polish: numbered Step/Part heading badges + code language labels
function decorateLesson(root) {
  root.querySelectorAll("h2").forEach((h) => {
    const m = h.textContent.match(/^(?:Step|Part)\s+([0-9A-Za-z]+)\s*[·:.\-]?\s*(.+)$/);
    if (m) h.innerHTML = `<span class="stepnum">${m[1]}</span><span>${m[2]}</span>`;
  });
  root.querySelectorAll("pre code[class*='language-']").forEach((c) => {
    const lang = (c.className.match(/language-([\w-]+)/) || [])[1];
    if (!lang) return;
    const tag = document.createElement("span");
    tag.className = "lang";
    tag.textContent = lang === "bash" ? "shell" : lang;
    c.parentElement.appendChild(tag);
  });
}

// ---- wallet ----
// Discover wallets via EIP-6963, then fall back to window.ethereum (and its
// providers array when several wallets are installed).
const eip6963 = [];
window.addEventListener("eip6963:announceProvider", (e) => {
  if (!eip6963.some((p) => p.info.uuid === e.detail.info.uuid)) eip6963.push(e.detail);
});
try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch {}
function getInjected() {
  if (eip6963.length) return (eip6963.find((p) => /metamask/i.test(p.info.name)) || eip6963[0]).provider;
  const eth = window.ethereum;
  if (!eth) return null;
  if (eth.providers?.length) return eth.providers.find((p) => p.isMetaMask) || eth.providers[0];
  return eth;
}
let injected = null;
function setNet(state, text) { const b = $("#netbadge"); b.className = "netbadge" + (state ? " " + state : ""); $("#netText").textContent = text; }
async function ensureRedbelly(eth) {
  try {
    await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: REDBELLY_TESTNET.chainId }] });
  } catch (e) {
    if (e && e.code === 4001) throw e; // user dismissed the switch; do not nag
    // Chain not added yet. The "unrecognized chain" error is usually code 4902
    // but some wallets nest it or surface it only in the message, so we add on
    // any non-rejection failure, then make sure we are switched onto it.
    await eth.request({ method: "wallet_addEthereumChain", params: [REDBELLY_TESTNET] });
    try { await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: REDBELLY_TESTNET.chainId }] }); } catch (_) {}
  }
}
async function connect(silent) {
  silent = silent === true; // tolerate being used directly as a click handler
  const eth = getInjected();
  if (!eth) {
    if (!silent) { toast('No wallet detected. Install <a href="https://metamask.io" target="_blank" rel="noopener">MetaMask</a>, then reload.', "warn"); setNet("warn", "No wallet"); }
    return;
  }
  injected = eth;
  try {
    if (!silent) setNet("", "Connecting…");
    const accs = await eth.request({ method: silent ? "eth_accounts" : "eth_requestAccounts" });
    if (!accs || !accs.length) { if (!silent) toast("No account was authorized.", "warn"); return; }
    await ensureRedbelly(eth);
    provider = new ethers.BrowserProvider(eth);
    signer = await provider.getSigner();
    account = await signer.getAddress();
    const bal = ethers.formatUnits(await provider.getBalance(account), 18);
    setNet("on", `${short(account)} · ${(+bal).toFixed(2)} RBNT`);
    $("#connectBtn").textContent = short(account);
    if (!silent) toast("Wallet connected", "ok");
    const id = currentModuleId();
    if (id) { setupHelper(id); if (id === 5) initDapp(); }
  } catch (e) {
    const m = e.code === 4001 ? "You rejected the connection request." : (e.shortMessage || e.message || "Connection failed");
    if (!silent) { toast(m, "err"); setNet("warn", "Not connected"); }
  }
}

// ---- "Your Redbelly setup" checklist ----
async function setupHelper(id) {
  const box = $("#setup"); if (!box) return;
  if (!account) {
    box.innerHTML = `<div class="setup">
      <h3>Your Redbelly setup</h3>
      <div class="sub">Connect a wallet to check you are ready to deploy. You can also just read along first.</div>
      <button class="btn sm" id="setupConnect">Connect wallet</button>
    </div>`;
    $("#setupConnect").addEventListener("click", connect);
    return;
  }
  let chainOk = false, bal = "0", txCount = 0;
  try { chainOk = (await provider.getNetwork()).chainId === 153n; } catch {}
  try { bal = (+ethers.formatUnits(await provider.getBalance(account), 18)).toFixed(2); } catch {}
  try { txCount = await provider.getTransactionCount(account); } catch {}
  const hasRbnt = parseFloat(bal) > 0;
  // On Redbelly a wallet cannot send a transaction without the access credential,
  // so any on-chain activity (nonce > 0) proves the wallet is credentialed.
  const credentialed = txCount > 0;
  const row = (state, label, action) => `<div class="chk">
      <span class="ic ${state}">${state === "ok" ? "✓" : state === "no" ? "!" : "?"}</span>
      <span>${label}</span>${action ? `<span class="act">${action}</span>` : ""}</div>`;
  box.innerHTML = `<div class="setup">
    <h3>Your Redbelly setup</h3>
    <div class="sub">A quick check that you are ready to deploy.</div>
    ${row("ok", `Wallet connected · <span class="mono">${short(account)}</span>`)}
    ${row(chainOk ? "ok" : "no", chainOk ? "On Redbelly Testnet (chain 153)" : "Switch to Redbelly Testnet", chainOk ? "" : `<button class="btn ghost sm" id="swNet">Switch</button>`)}
    ${row(hasRbnt ? "ok" : "no", hasRbnt ? `Test RBNT balance · ${bal} RBNT` : "No test RBNT yet", hasRbnt ? "" : `<a class="btn ghost sm" href="https://redbelly.faucetme.pro/" target="_blank" rel="noopener">Get RBNT</a>`)}
    ${credentialed
      ? row("ok", `Access Credential active · ${txCount} on-chain ${txCount === 1 ? "transaction" : "transactions"} from this wallet`)
      : row("idle", "Access Credential (one-time KYC) needed before you can deploy", `<a class="btn ghost sm" href="https://access.redbelly.network/" target="_blank" rel="noopener">Claim / check</a>`)}
  </div>`;
  const sw = $("#swNet");
  if (sw) sw.addEventListener("click", async () => { try { await ensureRedbelly(window.ethereum); } catch {} setupHelper(id); });
}

// ---- Module 5 dApp ----
function dappHTML() {
  return `<div class="dapp" id="dapp">
    <h3>Hands-on · the live dApp</h3>
    <div class="sub">This is the exact frontend you build in this module, running live against Redbelly Testnet. Connect your wallet to read the token, then mint or transfer it.</div>
    <div id="dappBody"></div>
  </div>`;
}
async function initDapp() {
  const body = $("#dappBody"); if (!body) return;
  if (!tokenConfigured()) {
    body.innerHTML = `<div class="note warnt">The course token is being deployed to Redbelly Testnet. The live controls light up here once its address is wired in. Meanwhile, follow the lesson below to deploy your own.</div>`;
    return;
  }
  if (!account) {
    body.innerHTML = `<button class="btn" id="dappConnect">Connect wallet to try it</button>`;
    $("#dappConnect").addEventListener("click", connect);
    return;
  }
  try {
    token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
    const [name, sym, dec, cls, owner] = await Promise.all([token.name(), token.symbol(), token.decimals(), token.assetClass(), token.owner()]);
    tokenDecimals = dec; tokenSymbol = sym;
    const raw = await token.balanceOf(account);
    const isOwner = owner.toLowerCase() === account.toLowerCase();
    body.innerHTML = `
      <div class="big"><span id="dBal">${ethers.formatUnits(raw, dec)}</span> ${sym}</div>
      <div class="note" style="text-align:center;margin-bottom:12px">your balance</div>
      <div class="row"><span class="k">Token</span><span>${name} (${sym})</span></div>
      <div class="row"><span class="k">Asset class</span><span>${cls}</span></div>
      <div class="row"><span class="k">Contract</span><span class="mono"><a href="${EXPLORER}/token/${TOKEN_ADDRESS}" target="_blank" rel="noopener">${short(TOKEN_ADDRESS)}</a></span></div>
      ${isOwner ? `<div style="margin-top:14px"><input id="mintAmt" placeholder="amount to mint to yourself" inputmode="decimal"/>
        <button class="btn sm" id="mintBtn" style="width:100%;margin-top:6px">Mint (owner)</button><div class="note" id="mintMsg"></div></div>` : ""}
      <div style="margin-top:14px">
        <input id="toAddr" placeholder="recipient 0x..."/>
        <input id="sendAmt" placeholder="amount" inputmode="decimal"/>
        <button class="btn sm" id="sendBtn" style="width:100%;margin-top:6px">Transfer</button>
        <div class="note" id="sendMsg"></div>
      </div>`;
    if (isOwner) $("#mintBtn").addEventListener("click", doMint);
    $("#sendBtn").addEventListener("click", doSend);
  } catch (e) {
    body.innerHTML = `<div class="note err">Could not load the token: ${e.shortMessage || e.message}</div>`;
  }
}
async function doMint() {
  const amt = $("#mintAmt").value.trim(); const msg = $("#mintMsg");
  if (!amt || +amt <= 0) { msg.innerHTML = '<span class="err">Enter an amount.</span>'; return; }
  try {
    $("#mintBtn").disabled = true; msg.textContent = "Minting…";
    const tx = await token.mint(account, ethers.parseUnits(amt, tokenDecimals));
    msg.innerHTML = `Submitted · <a href="${EXPLORER}/tx/${tx.hash}" target="_blank" rel="noopener">view</a>…`;
    await tx.wait(); $("#dBal").textContent = ethers.formatUnits(await token.balanceOf(account), tokenDecimals);
    msg.innerHTML = '<span class="ok">Minted.</span>'; $("#mintAmt").value = "";
  } catch (e) { msg.innerHTML = '<span class="err">' + (e.shortMessage || e.message) + "</span>"; }
  finally { $("#mintBtn").disabled = false; }
}
async function doSend() {
  const to = $("#toAddr").value.trim(); const amt = $("#sendAmt").value.trim(); const msg = $("#sendMsg");
  if (!ethers.isAddress(to)) { msg.innerHTML = '<span class="err">Invalid address.</span>'; return; }
  if (!amt || +amt <= 0) { msg.innerHTML = '<span class="err">Enter an amount.</span>'; return; }
  try {
    $("#sendBtn").disabled = true; msg.textContent = "Sending…";
    const tx = await token.transfer(to, ethers.parseUnits(amt, tokenDecimals));
    msg.innerHTML = `Submitted · <a href="${EXPLORER}/tx/${tx.hash}" target="_blank" rel="noopener">view</a>…`;
    await tx.wait(); $("#dBal").textContent = ethers.formatUnits(await token.balanceOf(account), tokenDecimals);
    msg.innerHTML = '<span class="ok">Done.</span>'; $("#toAddr").value = ""; $("#sendAmt").value = "";
  } catch (e) { msg.innerHTML = '<span class="err">' + (e.shortMessage || e.message) + "</span>"; }
  finally { $("#sendBtn").disabled = false; }
}

// ---- animated network-particle background ----
function initBg() {
  try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch {}
  const cv = document.getElementById("bgcanvas"); if (!cv) return;
  const ctx = cv.getContext("2d"); if (!ctx) return;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let w, h, nodes;
  function resize() {
    w = cv.width = window.innerWidth * DPR; h = cv.height = window.innerHeight * DPR;
    cv.style.width = window.innerWidth + "px"; cv.style.height = window.innerHeight + "px";
    const count = Math.max(18, Math.min(48, Math.floor(window.innerWidth / 32)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.18 * DPR, vy: (Math.random() - 0.5) * 0.18 * DPR,
    }));
  }
  resize();
  window.addEventListener("resize", resize);
  const max = 130 * DPR;
  function frame() {
    requestAnimationFrame(frame);
    if (document.visibilityState !== "visible") return;
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) { n.x += n.vx; n.y += n.vy; if (n.x < 0 || n.x > w) n.vx *= -1; if (n.y < 0 || n.y > h) n.vy *= -1; }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, dist = Math.hypot(dx, dy);
        if (dist < max) { ctx.strokeStyle = `rgba(226,59,84,${(1 - dist / max) * 0.16})`; ctx.lineWidth = DPR; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    ctx.fillStyle = "rgba(226,59,84,.55)";
    for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, 1.7 * DPR, 0, 6.3); ctx.fill(); }
  }
  requestAnimationFrame(frame);
}

// ---- boot ----
if (window.hljs && window.hljsDefineSolidity) { try { hljs.registerLanguage("solidity", window.hljsDefineSolidity); } catch {} }
initBg();
$("#connectBtn").addEventListener("click", () => connect(false));
$("#menuBtn").addEventListener("click", () => document.body.classList.toggle("nav-open"));
$("#scrim").addEventListener("click", () => document.body.classList.remove("nav-open"));
const _inj = getInjected();
if (_inj?.on) { _inj.on("accountsChanged", () => location.reload()); _inj.on("chainChanged", () => location.reload()); }
// scroll progress bar
const _sp = $("#scrollprog");
const onScroll = () => { const h = document.documentElement.scrollHeight - window.innerHeight; if (_sp) _sp.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%"; };
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
paintProgress();
render();
onScroll();
connect(true); // silently reconnect if the wallet is already authorized

(() => {
  const DEPLOYER = "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2";
  const LOCAL_DEPLOYER = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
  const RPC_TIMEOUT_MS = 8000;
  const INDEXER = "https://indexer.gno.land/graphql/query";
  // First block that contains any MintMark code on mainnet.
  const FIRST_BLOCK = 2450900;

  // Wallets we control. They are reported apart from everyone else.
  const TEAM = {
    g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2: "Our deploy wallet",
    g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2: "Our Adena wallet",
    g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd: "Our shop payout wallet",
  };

  const NETWORKS = {
    mainnet: { chainId: "gnoland-1", rpc: "https://rpc.gno.land:443", web: "https://gno.land", name: "Gno.land mainnet" },
    local: { chainId: "dev", rpc: "http://127.0.0.1:26657", web: "http://127.0.0.1:8888", name: "Local gnodev" },
  };

  // Plain-language names for the series we created. Others use their on-chain title.
  const PLAIN = {
    brew: { name: "Drink voucher", blurb: "A sponsor paid half. Only shops can cash it in.", item: "water" },
    freigeld: { name: "Community voucher", blurb: "Loses value slowly, so people spend it.", item: "coffee" },
    grant: { name: "Workshop voucher", blurb: "Full value until its end date.", item: "forge" },
  };
  const ORDER = ["brew", "freigeld", "grant"];

  // Every mainnet transaction we have sent: what it did, block, gas used, hash.
  const TXS = [
    ["Bought Cup of Water: 10 brew burned, 10,000 ugnot paid to the shop", 2453718, 16405540, "szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4="],
    ["Minted 20 brew, half paid by the sponsor pool", 2453716, 11564373, "t3fu3reeGTab5uUwLVY/Rffe0xifuojkOxWEImOiLMs="],
    ["Minted 100 freigeld", 2453715, 11863798, "xXEFo5AjiIYNCEAHDqbhGxmkl9ZWxgs7SdnJWA7X36E="],
    ["Minted 100 grant", 2453713, 11286274, "VxeZwt0fWDZ3gQahNCrt4AvRqA0hfPvcbfWGmOK8lrc="],
    ["Listed Commons Espresso", 2453711, 10078581, "kJI0NQ/EC56COVJF/PqbWTUllmR6P0lrQldj4iQg4xk="],
    ["Listed Forge Workshop Pass", 2453709, 9304078, "umxF6NIQMJMmWZN+TRCz8SuTGp1YiDtHy63l/PDWzU0="],
    ["Listed Cup of Water", 2453707, 8923981, "Yw42LC7i19jShla8GUD8bjokBZ1nUWMfxl3lgifPa9o="],
    ["Listed Honey Mead", 2453705, 8604893, "OfO6B2R23x49/d1peSiOmgie1pRNlGq7hl4GV6sMk+w="],
    ["Bound the shop payout for brew", 2453703, 7408526, "1Cv74LTnEKhI8kMNb5mDuklZ712PKDqiwP74F6u8YCA="],
    ["Bound the shop payout for freigeld", 2453702, 5824376, "O46foPYgejy29tp/K4QJc9jIZHhDfvpfAJXEGmDu7+M="],
    ["Bound the shop payout for grant", 2453700, 5677231, "Gh3oV4JnqRTzP+69uKEG5XJZskr6E7sXnP6EzGUXyMs="],
    ["Created the brew voucher and funded its sponsor pool", 2453698, 10490738, "O8zXejXs4yxKQfz9+g16Df9g3UXh9iwG2YsC+i1cLr0="],
    ["Created the freigeld voucher", 2453696, 8075312, "PwyQ0bZn3+7DKtSSIPX1OtXmnjhGNcyNPa8bbugYCmA="],
    ["Created the grant voucher", 2453695, 7518336, "fcB3vA+xRlIQfknKcKHOfS5589UC7X8RQ0eNo/PFh+0="],
    ["Published the shop realm", 2450911, 35384644, "wp0/f8aa9qnXAxS0Exs+/C/jS3OBxg4Ub7u0cr9fvGE="],
    ["Published the mintmark realm", 2450909, 120562174, "E7pThGUJjmu/3pFl3k7tTZXc8YeJNaubaXp03AI4OWE="],
    ["Published the banknote package", 2450907, 63025748, "sCaOBnHwmWiGKjI+BfmlSbyhkmnSPrW7B8A5QWakxrE="],
  ];

  const state = {
    network: "mainnet",
    deployer: DEPLOYER,
    mm: null,
    kk: null,
    blockSeconds: 3.9,
    pick: "brew",
    days: 0,
    wallet: null,
    readSeq: 0,
  };

  const $ = (id) => document.getElementById(id);
  const net = () => NETWORKS[state.network];
  const mmPkg = () => `gno.land/r/${state.deployer}/mintmark/v2`;
  const kkPkg = () => `gno.land/r/${state.deployer}/mintmark_kiosk/v2`;

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }

  function fmtInt(n) {
    return BigInt(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  // Exact ugnot to GNOT, with no float rounding.
  function gnot(ugnot) {
    const v = BigInt(ugnot);
    const frac = (v % 1000000n).toString().padStart(6, "0").replace(/0+$/, "");
    return `${fmtInt(v / 1000000n)}${frac ? `.${frac}` : ""}`;
  }

  function money(ugnot) {
    return `${gnot(ugnot)} GNOT <small>${fmtInt(ugnot)} ugnot</small>`;
  }

  const pct = (bps) => `${(Number(bps) / 100).toFixed(2).replace(/\.?0+$/, "")}%`;
  const short = (a) => `${a.slice(0, 8)}...${a.slice(-5)}`;
  const txURL = (hash) =>
    `https://gnoscan.io/transactions/details?txhash=${encodeURIComponent(hash)}&chainId=${NETWORKS.mainnet.chainId}`;
  const webURL = (pkg, suffix = "") => `${net().web}/${pkg.replace(/^gno\.land\//, "")}${suffix}`;
  const link = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;

  function plainName(s) {
    return PLAIN[s.symbol]?.name || s.title;
  }

  function seriesList() {
    const rank = (s) => (ORDER.includes(s.symbol) ? ORDER.indexOf(s.symbol) : ORDER.length);
    return [...(state.mm?.series || [])].sort((a, b) => rank(a) - rank(b));
  }

  const findSeries = (symbol) => seriesList().find((s) => s.symbol === symbol) || null;

  // Mirrors banknote.RateBps and banknote.Quote: same integers, same rounding.
  function quote(s, units, height) {
    const gross = BigInt(units) * BigInt(s.backingPerUnit);
    const h = BigInt(height);
    const start = BigInt(s.startHeight);
    const end = BigInt(s.expiryHeight);
    const floor = BigInt(s.floorBps);
    let rate = 10000n;
    if (s.mode === 2) {
      if (h >= end) rate = floor;
      else if (h > start) rate = 10000n - ((10000n - floor) * (h - start)) / (end - start);
      if (rate < floor) rate = floor;
    } else if (end > 0n && h >= end) {
      return { gross, holder: 0n, commons: 0n, rate: 0n, expired: true };
    }
    const holder = (gross * rate) / 10000n;
    return { gross, holder, commons: gross - holder, rate, expired: false };
  }

  // What one buyer pays to mint, rounded up like banknote.MintCost.
  function mintCost(s, units, height) {
    const face = BigInt(units) * BigInt(s.backingPerUnit);
    if (s.mode === 3) {
      const sponsor = (BigInt(s.backingPerUnit) * BigInt(s.matchBps)) / 10000n;
      return (BigInt(s.backingPerUnit) - sponsor) * BigInt(units);
    }
    return (face * quote(s, 1, height).rate + 9999n) / 10000n;
  }

  // RPC

  async function fetchJSON(url, options) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), RPC_TIMEOUT_MS);
    try {
      const res = await fetch(url, { ...options, signal: ctl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (ctl.signal.aborted) throw new Error("timed out");
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  const post = (url, body) =>
    fetchJSON(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  async function abci(path, data) {
    const bytes = new TextEncoder().encode(data);
    const res = await post(net().rpc, {
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: { path, data: btoa(String.fromCharCode(...bytes)) },
    });
    const base = res?.result?.response?.ResponseBase;
    if (!base || base.Error) throw new Error(base?.Error?.value || "empty answer");
    const raw = atob(base.Data || "");
    return new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
  }

  const renderJSON = async (pkg) => JSON.parse(await abci("vm/qrender", `${pkg}:api/state`));

  // Runs the realm's own Quote function on the node. Read-only: no wallet, no gas.
  async function askQuote(symbol, units) {
    const out = await abci("vm/qeval", `${mmPkg()}.Quote(${JSON.stringify(symbol)}, ${units})`);
    const [holder, commons, rate] = [...out.matchAll(/\((-?\d+) int64\)/g)].map((m) => BigInt(m[1]));
    if (rate === undefined) throw new Error("unexpected answer");
    return { holder, commons, rate, expired: /\(true bool\)/.test(out) };
  }

  async function measureBlockTime(height) {
    const span = 10000;
    if (height <= span) return;
    const at = async (h) => {
      const r = await fetchJSON(`${net().rpc}/block?height=${h}`);
      return Date.parse(r.result.block_meta.header.time) / 1000;
    };
    const [a, b] = await Promise.all([at(height - span), at(height - 1)]);
    const pace = (b - a) / (span - 1);
    if (pace > 0.1 && pace < 60) state.blockSeconds = pace;
  }

  const blocksIn = (days) => Math.round((days * 86400) / state.blockSeconds);

  function whenBlock(target) {
    const secs = (target - state.mm.height) * state.blockSeconds;
    const d = new Date(Date.now() + secs * 1000);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function endText(s) {
    if (!(s.expiryHeight > 0)) return "No end date";
    const past = state.mm.height >= s.expiryHeight;
    if (s.mode === 2) {
      return past ? `At its ${pct(s.floorBps)} floor for good` : `Settles at ${pct(s.floorBps)} around ${whenBlock(s.expiryHeight)}`;
    }
    return past ? "Ended" : `Ends around ${whenBlock(s.expiryHeight)}`;
  }

  // Trial

  function trialItem(s) {
    const items = (state.kk?.items || []).filter((i) => i.symbol === s.symbol);
    return items.find((i) => i.id === PLAIN[s.symbol]?.item) || items[0] || { name: "Anything", priceUnits: 10 };
  }

  function trialNow() {
    const s = findSeries(state.pick) || seriesList()[0];
    if (!s) return null;
    const item = trialItem(s);
    const height = state.mm.height + blocksIn(state.days);
    return { s, item, height, q: quote(s, item.priceUnits, height) };
  }

  function renderPicks() {
    $("pickRows").innerHTML = seriesList()
      .map((s) => {
        const on = s.symbol === state.pick;
        return `<label class="pick${on ? " on" : ""}"><input type="radio" name="pick" value="${esc(s.symbol)}"${on ? " checked" : ""} />
          <span><strong>${esc(plainName(s))}</strong> <code>${esc(s.symbol)}</code><br />${esc(PLAIN[s.symbol]?.blurb || s.modeLabel)}</span></label>`;
      })
      .join("");
  }

  function renderTrial() {
    const t = trialNow();
    if (!t) return;
    const { s, item, height, q } = t;
    const bps = Number(q.rate);
    $("coinValue").style.strokeDasharray = `${bps / 100} 100`;
    $("coin").classList.toggle("spent", q.expired);
    $("coinAmount").textContent = gnot(q.holder);
    $("coinRate").textContent = q.expired ? "expired" : `${pct(bps)} of face value`;
    $("waitOut").textContent = state.days === 1 ? "1 day" : `${state.days} days`;
    $("waitNote").textContent =
      state.days === 0
        ? `${fmtInt(item.priceUnits)} ${s.symbol} today, at block ${fmtInt(height)}. ${endText(s)}.`
        : `About ${whenBlock(height)}, near block ${fmtInt(height)}. ${endText(s)}.`;
    $("spendBtn").textContent = `3. Spend ${fmtInt(item.priceUnits)} ${s.symbol} on ${item.name}`;
  }

  function clearSlip() {
    $("slip").innerHTML = `<p class="slip-hint">Press the button and the shop's receipt prints here.</p>`;
  }

  function slipRow(label, value) {
    return `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  }

  async function spendTrial() {
    const t = trialNow();
    if (!t) return;
    const { s, item, q } = t;
    const today = state.days === 0;
    const btn = $("spendBtn");
    let paid = q;
    let source = `Worked out in your browser with the contract's own rounding, for about ${whenBlock(t.height)}.`;
    if (today) {
      btn.disabled = true;
      try {
        paid = await askQuote(s.symbol, item.priceUnits);
        source = `This figure came from the live contract on ${net().chainId} just now.`;
      } catch (err) {
        source = `The network did not answer (${err.message}), so this uses the last saved reading.`;
      } finally {
        btn.disabled = false;
      }
    }
    if (paid.expired) {
      $("slip").innerHTML = `<h3>${esc(item.name)}</h3><p>This voucher would have ended by then. The shop would refuse it, and the unspent GNOT goes back to whoever issued it.</p><p class="fine">${esc(source)}</p>`;
      return;
    }
    const cost = s.mode === 3 ? mintCost(s, item.priceUnits, state.mm.height) : null;
    $("slip").innerHTML = `<h3>${esc(item.name)}</h3><dl>
      ${slipRow("Burned", `${fmtInt(item.priceUnits)} ${esc(s.symbol)}`)}
      ${slipRow("Paid to the shop", money(paid.holder))}
      ${paid.commons > 0n ? slipRow("To the community fund", money(paid.commons)) : ""}
      ${cost !== null ? slipRow("Of which the sponsor covered", money(q.gross - cost)) : ""}
      ${slipRow("Transactions", "1")}
      </dl><p class="fine">${esc(source)} This is a trial: nothing was signed or sent.</p>`;
  }

  // Live page

  function renderFacts() {
    const list = seriesList();
    const sum = (f) => list.reduce((n, s) => n + BigInt(f(s)), 0n);
    const pool = sum((s) => s.matchPoolUgnot || 0);
    const vault = sum((s) => s.vaultUgnot);
    const owed = sum((s) => s.liabilityUgnot);
    $("factVault").innerHTML = money(vault);
    $("factOwed").innerHTML = money(owed);
    $("factPaid").innerHTML = money(state.kk?.totalSettledUgnot || 0);
    const ok = list.every((s) => BigInt(s.vaultUgnot) >= BigInt(s.liabilityUgnot));
    $("factCover").innerHTML = ok
      ? `Every vault covered <small>${gnot(pool)} GNOT is sponsor money</small>`
      : `A vault is short <small>see the list below</small>`;
  }

  function renderVaults() {
    $("vaultRows").innerHTML = seriesList()
      .map((s) => {
        const vault = BigInt(s.vaultUgnot);
        const owed = BigInt(s.liabilityUgnot);
        const worth = quote(s, 1, state.mm.height);
        return `<article class="row">
          <div class="row-main"><h3>${esc(plainName(s))} <code>${esc(s.symbol)}</code></h3><p>${esc(endText(s))}. ${link(webURL(mmPkg(), `:s/${s.symbol}`), "Open on gno.land")}</p></div>
          <dl><div><dt>In circulation</dt><dd>${fmtInt(s.liveSupply)}</dd></div>
          <div><dt>Worth now, each</dt><dd>${money(worth.holder)}</dd></div>
          <div><dt>Vault holds</dt><dd>${money(vault)}</dd></div>
          <div><dt>Owed to holders</dt><dd>${money(owed)}</dd></div>
          <div><dt>Covered</dt><dd>${vault >= owed ? "Yes" : "No"}</dd></div></dl>
        </article>`;
      })
      .join("");
  }

  function mintChoice() {
    const s = findSeries($("mintSeries").value) || seriesList()[0];
    const units = Math.min(100000, Math.max(1, Math.floor(Number($("mintUnits").value) || 1)));
    return { s, units };
  }

  // Why this mint would be rejected on chain, or "" when it should go through.
  function mintBlocked(s, units) {
    if (s.reclaimed || (s.expiryHeight > 0 && state.mm.height >= s.expiryHeight)) return "This series has ended, so no more can be minted.";
    if (BigInt(s.liveSupply) + BigInt(units) > BigInt(s.maxSupply)) return `Only ${fmtInt(s.maxSupply - s.liveSupply)} more can be minted in this series.`;
    if (s.mode === 3) {
      const perUnit = (BigInt(s.backingPerUnit) * BigInt(s.matchBps)) / 10000n;
      const left = perUnit > 0n ? BigInt(s.matchPoolUgnot) / perUnit : 0n;
      if (BigInt(units) > left) return `The sponsor pool can match ${fmtInt(left)} more ${s.symbol}.`;
    }
    return "";
  }

  function mintCall(s, units) {
    const cofund = s.mode === 3;
    return {
      func: cofund ? "CoFundMint" : "Mint",
      args: cofund ? [s.symbol, ""] : [s.symbol, "", String(units)],
      send: `${mintCost(s, units, state.mm.height)}ugnot`,
    };
  }

  function renderMint() {
    const sel = $("mintSeries");
    const keep = sel.value || state.pick;
    sel.innerHTML = seriesList()
      .map((s) => `<option value="${esc(s.symbol)}">${esc(plainName(s))} (${esc(s.symbol)})</option>`)
      .join("");
    if (findSeries(keep)) sel.value = keep;
    const { s, units } = mintChoice();
    if (!s) return;
    const blocked = mintBlocked(s, units);
    const cost = mintCost(s, units, state.mm.height);
    $("mintCost").innerHTML = blocked
      ? esc(blocked)
      : `You pay ${money(cost)}${s.mode === 3 ? `, the sponsor adds ${money(BigInt(units) * BigInt(s.backingPerUnit) - cost)}` : ""}. Network fees are extra.`;
    $("mintBtn").disabled = Boolean(blocked);
    const c = mintCall(s, units);
    $("cliText").textContent = [
      "gnokey maketx call",
      `-pkgpath "${mmPkg()}"`,
      `-func "${c.func}"`,
      ...c.args.map((a) => `-args "${a}"`),
      `-send "${c.send}"`,
      "-gas-fee 100000ugnot -gas-wanted 25000000",
      "-broadcast",
      `-chainid "${net().chainId}" -remote "${net().rpc}"`,
      "YOUR_KEY",
    ].join(" \\\n  ");
  }

  function renderShop() {
    const items = state.kk?.items || [];
    $("shopRows").innerHTML = items.length
      ? items
          .map((i) => {
            const s = findSeries(i.symbol);
            const q = s ? quote(s, i.priceUnits, state.mm.height) : null;
            const closed = !q || q.expired;
            return `<article class="row">
              <div class="row-main"><h3>${esc(i.name)}</h3><p>${closed ? "Its voucher has ended." : `The shop receives ${money(q.holder)}.`}</p></div>
              <button class="btn" type="button" data-buy="${esc(i.id)}"${closed ? " disabled" : ""}>Pay ${fmtInt(i.priceUnits)} ${esc(i.symbol)}</button>
            </article>`;
          })
          .join("")
      : `<p class="empty">This shop has no items.</p>`;
    const receipts = state.kk?.receipts || [];
    $("receiptRows").innerHTML = receipts.length
      ? receipts
          .map((r) => {
            const tx = state.network === "mainnet" && TXS.find((t) => t[1] === r.height);
            const who = TEAM[r.buyer] || short(r.buyer);
            return `<article class="row"><div class="row-main"><h3>${esc(r.itemName)}</h3><p>Receipt ${r.id}, block ${fmtInt(r.height)}, bought by ${esc(who)}. ${tx ? link(txURL(tx[3]), "See the transaction") : ""}</p></div>
              <dl><div><dt>Burned</dt><dd>${fmtInt(r.unitsPaid)} ${esc(r.symbol)}</dd></div><div><dt>Shop received</dt><dd>${money(r.ugnotSettled)}</dd></div></dl></article>`;
          })
          .join("")
      : `<p class="empty">No purchases yet.</p>`;
  }

  function renderProof() {
    $("proofRows").innerHTML = TXS.map(
      ([what, height, gas, hash]) =>
        `<article class="row row-tight"><div class="row-main"><h3>${esc(what)}</h3><p>Block ${fmtInt(height)}, ${fmtInt(gas)} gas</p></div>
        ${link(txURL(hash), "GnoScan")}</article>`
    ).join("");
  }

  function renderAll() {
    if (!seriesList().length) return;
    renderPicks();
    renderTrial();
    renderFacts();
    renderVaults();
    renderMint();
    renderShop();
    $("gnowebLink").href = webURL(mmPkg());
  }

  function setLive(kind, text) {
    $("liveDot").className = `dot ${kind}`;
    $("liveText").textContent = text;
  }

  async function refresh() {
    const seq = ++state.readSeq;
    setLive("busy", `Reading ${net().name}`);
    try {
      const [mm, kk] = await Promise.all([renderJSON(mmPkg()), renderJSON(kkPkg())]);
      if (seq !== state.readSeq) return;
      state.mm = mm;
      state.kk = kk;
      await measureBlockTime(mm.height).catch(() => {});
      if (seq !== state.readSeq) return;
      renderAll();
      setLive("ok", `Live from ${net().name} (${mm.chainId}), block ${fmtInt(mm.height)}`);
    } catch (err) {
      if (seq !== state.readSeq) return;
      const saved = state.mm ? ` Showing the reading from block ${fmtInt(state.mm.height)}.` : "";
      setLive("bad", `${net().name} did not answer (${err.message}).${saved}`);
    }
  }

  // Usage, counted from the public indexer

  async function loadUsage() {
    const ours = [mmPkg(), kkPkg()];
    const fields = `{ hash block_height success messages { value { __typename ... on MsgCall { caller pkg_path func } ... on MsgRun { caller } } } }`;
    const ask = (where) => `getTransactions(where: { block_height: { gt: ${FIRST_BLOCK} }, ${where} }) ${fields}`;
    const direct = (p) => ask(`messages: { value: { MsgCall: { pkg_path: { eq: "${p}" } } } }`);
    // Also finds people who reach MintMark through another realm.
    const viaEvents = ask(`response: { events: { GnoEvent: { pkg_path: { eq: "${mmPkg()}" } } } }`);
    const res = await post(INDEXER, { query: `{ a: ${direct(ours[0])} b: ${direct(ours[1])} c: ${viaEvents} }` });
    if (!res?.data) throw new Error(res?.errors?.[0]?.message || "empty answer");
    const byHash = new Map();
    const add = (tx, fromEvents) => {
      if (!tx.success) return;
      const values = tx.messages.map((m) => m.value);
      // The indexer sometimes returns unrelated calls, so check each path here.
      const call = values.find((v) => ours.includes(v.pkg_path));
      if (!call && !fromEvents) return;
      const msg = call || values.find((v) => v.caller);
      if (msg?.caller) byHash.set(tx.hash, { hash: tx.hash, height: tx.block_height, caller: msg.caller, func: msg.func || "script" });
    };
    [...(res.data.a || []), ...(res.data.b || [])].forEach((tx) => add(tx, false));
    (res.data.c || []).forEach((tx) => add(tx, true));
    const all = [...byHash.values()].sort((x, y) => y.height - x.height);
    return { team: all.filter((t) => TEAM[t.caller]), outside: all.filter((t) => !TEAM[t.caller]) };
  }

  async function renderUsage() {
    if (state.network !== "mainnet" || state.deployer !== DEPLOYER) {
      ["useOutside", "useOutsideTx", "useTeamTx"].forEach((id) => ($(id).textContent = "-"));
      $("useNote").textContent = "Usage is only counted for our mainnet deployment.";
      $("useRows").innerHTML = "";
      return;
    }
    $("useNote").textContent = "Counting";
    try {
      const { team, outside } = await loadUsage();
      const people = new Set(outside.map((t) => t.caller));
      $("useOutside").textContent = fmtInt(people.size);
      $("useOutsideTx").textContent = fmtInt(outside.length);
      $("useTeamTx").textContent = fmtInt(team.length);
      $("useNote").textContent = `${people.size === 0 ? "Nobody outside our team has used it yet. " : ""}Successful transactions since block ${fmtInt(FIRST_BLOCK)}. Our wallets: ${Object.keys(TEAM).join(", ")}.`;
      $("useRows").innerHTML = (outside.length ? outside : team)
        .slice(0, 6)
        .map(
          (t) => `<article class="row row-tight"><div class="row-main"><h3>${esc(t.func)}</h3><p>${esc(TEAM[t.caller] || short(t.caller))}, block ${fmtInt(t.height)}</p></div>${link(txURL(t.hash), "GnoScan")}</article>`
        )
        .join("");
    } catch (err) {
      $("useNote").textContent = `The indexer did not answer (${err.message}), so no count is shown.`;
    }
  }

  // Adena wallet

  const NO_ADENA = "Adena is not installed in this browser. Get it at adena.app, or use the gnokey command.";

  async function walletAccount() {
    const acc = await window.adena.GetAccount();
    if (!acc?.data?.address) throw new Error(acc?.message || "no account");
    return acc.data;
  }

  // Connects, then refuses to continue unless Adena is on the chain this page reads.
  async function ensureWallet() {
    if (!window.adena) throw new Error(NO_ADENA);
    await window.adena.AddEstablish("MintMark");
    let acc = await walletAccount();
    const want = net().chainId;
    if (acc.chainId !== want) {
      await window.adena.SwitchNetwork(want);
      acc = await walletAccount();
      if (acc.chainId !== want) {
        throw new Error(`Adena is on ${acc.chainId || "another network"}. Switch it to ${want} and try again.`);
      }
    }
    state.wallet = acc.address;
    $("connectBtn").textContent = short(acc.address);
    loadBalances();
    return acc.address;
  }

  async function loadBalances() {
    if (!state.wallet) return;
    try {
      const coins = JSON.parse((await abci(`bank/balances/${state.wallet}`, "")) || '""').split(",").filter(Boolean);
      const held = coins.flatMap((c) => {
        const [, n, denom] = c.match(/^(\d+)(.+)$/) || [];
        if (denom === "ugnot") return [`${gnot(n)} GNOT`];
        const s = seriesList().find((x) => x.denom === denom || x.denom.replace(/^\//, "") === denom);
        return s ? [`${fmtInt(n)} ${s.symbol}`] : [];
      });
      $("walletLine").textContent = held.length ? `You hold ${held.join(", ")}.` : "This wallet holds no GNOT or vouchers yet.";
    } catch (err) {
      $("walletLine").textContent = `Could not read your balance (${err.message}).`;
    }
  }

  async function sendCall(noteEl, pkg, call, doneText) {
    noteEl.textContent = "Waiting for Adena";
    try {
      const caller = await ensureWallet();
      const res = await window.adena.DoContract({
        messages: [{ type: "/vm.m_call", value: { caller, send: call.send, pkg_path: pkg, func: call.func, args: call.args } }],
        gasFee: 100000,
        gasWanted: 25000000,
        memo: "MintMark",
      });
      if (res?.status !== "success") throw new Error(res?.message || "Adena did not send it");
      noteEl.textContent = doneText;
      setTimeout(() => {
        refresh();
        loadBalances();
        renderUsage();
      }, 5000);
    } catch (err) {
      noteEl.textContent = `Not sent. ${err.message}`;
    }
  }

  // Events

  $("pickRows").addEventListener("change", (e) => {
    state.pick = e.target.value;
    renderPicks();
    $("pickRows").querySelector("input:checked")?.focus();
    renderTrial();
    clearSlip();
  });
  $("waitDays").addEventListener("input", (e) => {
    state.days = Number(e.target.value);
    renderTrial();
    clearSlip();
  });
  $("spendBtn").addEventListener("click", spendTrial);
  $("refreshBtn").addEventListener("click", refresh);
  $("mintSeries").addEventListener("change", renderMint);
  $("mintUnits").addEventListener("input", renderMint);
  $("copyCli").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("cliText").textContent);
      $("copyCli").textContent = "Copied";
    } catch {
      $("copyCli").textContent = "Select the text to copy it";
    }
    setTimeout(() => ($("copyCli").textContent = "Copy"), 1600);
  });
  $("connectBtn").addEventListener("click", async () => {
    try {
      await ensureWallet();
    } catch (err) {
      $("walletLine").textContent = err.message;
      $("shop").scrollIntoView();
    }
  });
  $("mintBtn").addEventListener("click", () => {
    const { s, units } = mintChoice();
    if (s) sendCall($("mintNote"), mmPkg(), mintCall(s, units), "Minted. Your balance updates in a few seconds.");
  });
  $("shopRows").addEventListener("click", (e) => {
    const id = e.target.closest("[data-buy]")?.dataset.buy;
    const item = state.kk?.items.find((i) => i.id === id);
    if (!item) return;
    const call = { func: "Buy", args: [item.id], send: `${item.priceUnits}${item.denom}` };
    sendCall($("shopNote"), kkPkg(), call, `Paid for ${item.name}. The receipt appears in a few seconds.`);
  });

  function changeSource() {
    state.mm = null;
    state.kk = null;
    refresh();
    renderUsage();
  }
  $("networkSelect").addEventListener("change", (e) => {
    state.network = e.target.value;
    state.deployer = state.network === "local" ? LOCAL_DEPLOYER : DEPLOYER;
    $("deployAddrInput").value = state.deployer;
    changeSource();
  });
  $("deployAddrInput").addEventListener("change", (e) => {
    const addr = e.target.value.trim();
    if (!/^g1[a-z0-9]{38}$/.test(addr)) return;
    state.deployer = addr;
    changeSource();
  });

  // Start: ?network=local&addr=..., /metrics, and links from the previous version of this page.
  const params = new URLSearchParams(location.search);
  if (params.get("network") === "local") {
    state.network = "local";
    state.deployer = LOCAL_DEPLOYER;
  }
  if (/^g1[a-z0-9]{38}$/.test(params.get("addr") || "")) state.deployer = params.get("addr");
  $("networkSelect").value = state.network;
  $("deployAddrInput").value = state.deployer;

  clearSlip();
  renderProof();
  if (state.network === "mainnet" && state.deployer === DEPLOYER && window.MINTMARK_SNAPSHOT) {
    state.mm = window.MINTMARK_SNAPSHOT.mm;
    state.kk = window.MINTMARK_SNAPSHOT.kk;
    renderAll();
  }
  refresh();
  renderUsage();

  const moved = { "#lab": "vouchers", "#kiosk": "shop", "#proofs": "proof" }[location.hash];
  const target = location.pathname === "/metrics" ? "usage" : moved;
  if (target) $(target).scrollIntoView();
})();

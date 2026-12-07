(() => {
  const NETWORKS = {
    onyx: {
      chainId: "onyx-1",
      rpc: "https://rpc.onyx.testnets.gno.land:443",
      gnoweb: "https://onyx.testnets.gno.land",
    },
    local: {
      chainId: "dev",
      rpc: "http://127.0.0.1:26657",
      gnoweb: "http://127.0.0.1:8888",
    },
  };

  // Fallback snapshot used only if the live RPC has not yet been seeded for a custom namespace.
  const DEMO_SNAPSHOT = {
    chainId: "onyx-1",
    height: 1686000,
    pkgPath: "gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark",
    totals: { vaultUgnot: 4250000, commonsPaidUgnot: 75, kioskSettledUgnot: 749925 },
    series: [
      {
        symbol: "freigeld",
        title: "Tavern Commons Freigeld",
        mode: 2,
        modeName: "demurrage",
        modeLabel: "Gesell Demurrage",
        denom: "/gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark:freigeld",
        issuer: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
        subAddr: "isolated-sub-vault",
        commonsAddr: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
        backingPerUnit: 1000,
        startHeight: 1685900,
        expiryHeight: 1705900,
        floorBps: 6000,
        matchBps: 0,
        merchantOnly: false,
        maxSupply: 100000,
        liveSupply: 750,
        vaultUgnot: 750000,
        liabilityUgnot: 750000,
        matchPoolUgnot: 0,
        currentRateBps: 9980,
        expired: false,
        reclaimed: false,
        totalCommonsPaid: 75,
        totalKioskSettled: 249925,
        solvent: true,
        merchants: [],
      },
      {
        symbol: "brew",
        title: "Tavern Co-Funded Brew",
        mode: 3,
        modeName: "cofunded",
        modeLabel: "Co-Funded Merchant",
        denom: "/gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark:brew",
        issuer: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
        subAddr: "isolated-sub-vault",
        commonsAddr: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
        backingPerUnit: 1000,
        startHeight: 1685900,
        expiryHeight: 0,
        floorBps: 0,
        matchBps: 5000,
        merchantOnly: true,
        maxSupply: 100000,
        liveSupply: 500,
        vaultUgnot: 2000000,
        liabilityUgnot: 500000,
        matchPoolUgnot: 1500000,
        currentRateBps: 10000,
        expired: false,
        reclaimed: false,
        totalCommonsPaid: 0,
        totalKioskSettled: 500000,
        solvent: true,
        merchants: [],
      },
      {
        symbol: "grant",
        title: "Builder Stipend Grant",
        mode: 1,
        modeName: "expiring",
        modeLabel: "Expiring Grant",
        denom: "/gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark:grant",
        issuer: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
        subAddr: "isolated-sub-vault",
        commonsAddr: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
        backingPerUnit: 1000,
        startHeight: 1685900,
        expiryHeight: 1735900,
        floorBps: 0,
        matchBps: 0,
        merchantOnly: false,
        maxSupply: 100000,
        liveSupply: 1500,
        vaultUgnot: 1500000,
        liabilityUgnot: 1500000,
        matchPoolUgnot: 0,
        currentRateBps: 10000,
        expired: false,
        reclaimed: false,
        totalCommonsPaid: 0,
        totalKioskSettled: 0,
        solvent: true,
        merchants: [],
      },
    ],
  };

  const state = {
    network: "onyx",
    deployAddr: "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7",
    mmData: null,
    kioskData: null,
    selectedSymbol: "freigeld",
    simHeight: 0,
    simUnits: 100,
    adenaAddr: null,
  };

  const $ = (id) => document.getElementById(id);

  function fmtInt(n) {
    return BigInt(n).toLocaleString("en-US");
  }

  function fmtBps(bps) {
    const b = BigInt(bps);
    const whole = b / 100n;
    const tenth = (b % 100n) / 10n;
    return `${whole}.${tenth < 0n ? -tenth : tenth}%`;
  }

  function escXML(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Exact BigInt mirror of p/banknote/math.gno Quote().
  function quoteBigInt(series, units, height) {
    const u = BigInt(Math.max(1, Math.floor(units)));
    const backing = BigInt(series.backingPerUnit);
    const gross = u * backing;
    const h = BigInt(height);
    const start = BigInt(series.startHeight);
    const exp = BigInt(series.expiryHeight);

    if (exp > 0n && h >= exp) {
      return { gross, holder: 0n, commons: 0n, rateBps: 0n, expired: true };
    }
    if (series.mode !== 2 || h <= start) {
      return { gross, holder: gross, commons: 0n, rateBps: 10000n, expired: false };
    }
    const elapsed = h - start;
    const duration = exp - start;
    const floor = BigInt(series.floorBps);
    const decayRange = 10000n - floor;
    const decayedBps = (decayRange * elapsed) / duration;
    let rateBps = 10000n - decayedBps;
    if (rateBps < floor) rateBps = floor;
    const holder = (gross * rateBps) / 10000n;
    const commons = gross - holder;
    return { gross, holder, commons, rateBps, expired: false };
  }

  async function abciRender(rpcUrl, pkgPath, route) {
    const raw = `${pkgPath}:${route}`;
    const b64 = btoa(unescape(encodeURIComponent(raw)));
    const res = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "abci_query",
        params: { path: "vm/qrender", data: b64 },
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const base = payload?.result?.response?.ResponseBase;
    if (!base || base.Error || !base.Data) {
      throw new Error(base?.Error?.value || "empty ABCI response");
    }
    const decoded = decodeURIComponent(escape(atob(base.Data)));
    return JSON.parse(decoded);
  }

  function palette(mode) {
    if (mode === 2) return { bg: "#0c221b", panel: "#123228", accent: "#e4a348", dim: "#2d6a56", ink: "#f5f2e8", muted: "#a5c4b8" };
    if (mode === 3) return { bg: "#25111b", panel: "#351927", accent: "#dfb25c", dim: "#6f344d", ink: "#faf3e8", muted: "#cfa7b7" };
    return { bg: "#101c2e", panel: "#172942", accent: "#d8ae54", dim: "#2f4e77", ink: "#f4f6fa", muted: "#9fb5d1" };
  }

  function buildNoteSVG(s, height) {
    const p = palette(s.mode);
    const q = quoteBigInt(s, 1, height);
    const rateTxt = q.expired ? "EXPIRED" : fmtBps(q.rateBps);
    const badgeFill = q.expired ? "#9a3412" : s.solvent ? "#1f7a4d" : "#991b1b";
    const badgeTxt = q.expired ? "EXPIRED" : s.solvent ? "SOLVENT 100%+" : "SHORTFALL";
    const progW =
      s.expiryHeight > s.startHeight
        ? Math.max(0, Math.min(644, Math.floor((644 * Math.max(0, height - s.startHeight)) / (s.expiryHeight - s.startHeight))))
        : 0;
    const denomDisp = s.denom.length > 74 ? `${s.denom.slice(0, 71)}...` : s.denom;
    const ruleLabel = s.mode === 2 ? "FLOOR / EXPIRY" : s.mode === 3 ? "SPONSOR MATCH" : "BLOCKS LEFT";
    const rem = Math.max(0, s.expiryHeight - height);
    const ruleVal =
      s.mode === 2
        ? `${fmtBps(s.floorBps)} / ${fmtInt(rem)} blk`
        : s.mode === 3
        ? `${fmtBps(s.matchBps)} matched`
        : `${fmtInt(rem)} blk`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 320">
      <style>text{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}</style>
      <rect x="0" y="0" width="760" height="320" rx="14" fill="${p.bg}"/>
      <rect x="12" y="12" width="736" height="296" rx="10" fill="none" stroke="${p.accent}" stroke-width="2"/>
      <rect x="20" y="20" width="720" height="280" rx="6" fill="${p.panel}" stroke="${p.dim}" stroke-width="1"/>
      <path d="M28 165 Q120 120 212 165 T396 165 T580 165 T732 165" fill="none" stroke="${p.dim}" stroke-width="1.2" opacity="0.65"/>
      <path d="M28 180 Q120 225 212 180 T396 180 T580 180 T732 180" fill="none" stroke="${p.accent}" stroke-width="0.9" opacity="0.35"/>
      <path d="M28 195 Q120 150 212 195 T396 195 T580 195 T732 195" fill="none" stroke="${p.dim}" stroke-width="1" opacity="0.5"/>
      ${[[38, 38], [722, 38], [38, 282], [722, 282]]
        .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="10" fill="none" stroke="${p.accent}" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="4" fill="${p.accent}" opacity="0.7"/>`)
        .join("")}
      <text x="58" y="54" fill="${p.accent}" style="font-size:12px;font-weight:700;letter-spacing:2px">MINTMARK NATIVE BANKNOTE</text>
      <rect x="510" y="34" width="192" height="26" rx="13" fill="${p.bg}" stroke="${p.accent}" stroke-width="1"/>
      <text x="526" y="51" fill="${p.ink}" style="font-size:11px;font-weight:700">${escXML(s.modeLabel.toUpperCase())}</text>
      <text x="58" y="96" fill="${p.ink}" style="font-size:26px;font-weight:700">${escXML(s.title)}</text>
      <text x="525" y="118" fill="${p.accent}" opacity="0.28" style="font-size:32px;font-weight:700;letter-spacing:3px">${escXML(s.symbol.toUpperCase())}</text>
      <text x="58" y="138" fill="${p.muted}" style="font-size:14px">1 ${escXML(s.symbol)} = ${fmtInt(s.backingPerUnit)} ugnot backing (rate ${rateTxt})</text>
      <rect x="510" y="128" width="192" height="28" rx="6" fill="${badgeFill}"/>
      <text x="526" y="146" fill="#ffffff" style="font-size:12px;font-weight:700">${badgeTxt}</text>
      ${s.merchantOnly ? `<text x="514" y="174" fill="${p.accent}" style="font-size:11px;font-weight:700">MERCHANT-ONLY SETTLEMENT</text>` : ""}
      <rect x="58" y="194" width="206" height="56" rx="6" fill="${p.bg}" stroke="${p.dim}"/>
      <text x="70" y="214" fill="${p.muted}" style="font-size:10px;letter-spacing:1px">ISOLATED VAULT</text>
      <text x="70" y="236" fill="${p.ink}" style="font-size:13px;font-weight:700">${fmtInt(s.vaultUgnot)} ugnot</text>
      <rect x="276" y="194" width="206" height="56" rx="6" fill="${p.bg}" stroke="${p.dim}"/>
      <text x="288" y="214" fill="${p.muted}" style="font-size:10px;letter-spacing:1px">NATIVE SUPPLY</text>
      <text x="288" y="236" fill="${p.ink}" style="font-size:13px;font-weight:700">${fmtInt(s.liveSupply)} / ${fmtInt(s.maxSupply)}</text>
      <rect x="494" y="194" width="206" height="56" rx="6" fill="${p.bg}" stroke="${p.dim}"/>
      <text x="506" y="214" fill="${p.muted}" style="font-size:10px;letter-spacing:1px">${ruleLabel}</text>
      <text x="506" y="236" fill="${p.ink}" style="font-size:13px;font-weight:700">${escXML(ruleVal)}</text>
      ${s.expiryHeight > s.startHeight ? `<rect x="58" y="260" width="644" height="8" rx="4" fill="${p.bg}"/><rect x="58" y="260" width="${progW}" height="8" rx="4" fill="${p.accent}"/>` : ""}
      <text x="58" y="288" fill="${p.muted}" style="font-size:11px">DENOM: ${escXML(denomDisp)}</text>
    </svg>`;
  }

  function buildDecaySVG(s, simHeight) {
    const x0 = 58, y0 = 40, w = 580, h = 132;
    const isDem = s.mode === 2;
    const floorBps = isDem ? s.floorBps : 10000;
    const floorY = y0 + h - Math.floor((h * floorBps) / 10000);
    const dur = Math.max(1, (s.expiryHeight || s.startHeight + 20000) - s.startHeight);
    const el = Math.max(0, Math.min(dur, simHeight - s.startHeight));
    const curX = x0 + Math.floor((w * el) / dur);
    const q = quoteBigInt(s, 1, simHeight);
    const curY = y0 + h - Math.floor((h * Number(q.rateBps)) / 10000);

    const legendText = isDem
      ? `Block #${fmtInt(simHeight)}: Holder ${fmtBps(q.rateBps)} | Commons ${q.expired ? "Reclaim Split" : fmtBps(10000n - q.rateBps)}`
      : s.mode === 3
      ? `Block #${fmtInt(simHeight)}: Holder ${fmtBps(q.rateBps)} | Merchant-Only Settlement`
      : `Block #${fmtInt(simHeight)}: Holder ${fmtBps(q.rateBps)}${q.expired ? " (Expired — Issuer Reclaimable)" : " until Expiry"}`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 670 215">
      <style>text{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}</style>
      <rect x="0" y="0" width="670" height="215" rx="10" fill="#0f172a"/>
      <text x="20" y="26" fill="#f8fafc" style="font-size:12px;font-weight:700">${isDem ? `GESELL DEMURRAGE: 100% -> ${fmtBps(floorBps)} FLOOR` : `${escXML(s.modeLabel.toUpperCase())}: 100% FLAT UNTIL EXPIRY`}</text>
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#1e293b" stroke="#334155"/>
      ${isDem ? `<polygon points="${x0},${y0} ${x0 + w},${y0} ${x0 + w},${floorY}" fill="#d97706" opacity="0.30"/>` : ""}
      <polygon points="${x0},${y0} ${x0 + w},${floorY} ${x0 + w},${y0 + h} ${x0},${y0 + h}" fill="#10b981" opacity="0.22"/>
      <polyline points="${x0},${y0} ${x0 + w},${floorY}" fill="none" stroke="#34d399" stroke-width="3"/>
      <line x1="${curX}" y1="${y0}" x2="${curX}" y2="${y0 + h}" stroke="#f8fafc" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="${curX}" cy="${curY}" r="5" fill="#fbbf24" stroke="#0f172a" stroke-width="1.5"/>
      <text x="14" y="${y0 + 10}" fill="#94a3b8" style="font-size:10px">100%</text>
      <text x="14" y="${floorY + 4}" fill="#34d399" style="font-size:10px">${fmtBps(floorBps)}</text>
      <text x="24" y="${y0 + h}" fill="#94a3b8" style="font-size:10px">0%</text>
      <text x="${x0}" y="192" fill="#94a3b8" style="font-size:10px">Start #${fmtInt(s.startHeight)}</text>
      <text x="500" y="192" fill="#94a3b8" style="font-size:10px">${s.expiryHeight > 0 ? `Expiry #${fmtInt(s.expiryHeight)}` : "Perpetual"}</text>
      <text x="20" y="207" fill="#fbbf24" style="font-size:11px;font-weight:700">${escXML(legendText)}</text>
    </svg>`;
  }

  function selectedSeries() {
    const list = state.mmData?.series || [];
    return list.find((x) => x.symbol === state.selectedSymbol) || list[0] || null;
  }

  function renderAll() {
    const net = NETWORKS[state.network];
    const mm = state.mmData;
    const kk = state.kioskData;
    if (!mm) return;

    $("gnowebHomeLink").href = `${net.gnoweb}/r/${state.deployAddr}/mintmark`;
    $("gnowebKioskLink").href = `${net.gnoweb}/r/${state.deployAddr}/mintmark_kiosk`;

    $("kpiVault").textContent = `${fmtInt(mm.totals.vaultUgnot)} ugnot`;
    $("kpiVaultSub").textContent = `Across ${mm.series.length} isolated cur.Sub vaults`;
    const active = mm.series.filter((s) => !s.expired && !s.reclaimed).length;
    $("kpiSeries").textContent = `${active} / ${mm.series.length}`;
    $("kpiBlockSub").textContent = `Block #${fmtInt(mm.height)} (${mm.chainId})`;
    $("kpiSettled").textContent = `${fmtInt(mm.totals.kioskSettledUgnot)} ugnot`;
    $("kpiCommons").textContent = `${fmtInt(mm.totals.commonsPaidUgnot)} ugnot`;

    const allSolvent = mm.series.every((s) => s.solvent);
    $("solvencyPill").textContent = allSolvent ? "ALL VAULTS 100%+ SOLVENT" : "SHORTFALL DETECTED";
    $("solvencyPill").className = `pill ${allSolvent ? "pill-ok" : "pill-warn"}`;

    // Tabs
    const tabsEl = $("seriesTabs");
    tabsEl.innerHTML = "";
    mm.series.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `series-tab ${s.symbol === state.selectedSymbol ? "active" : ""}`;
      btn.textContent = `${s.symbol} (${s.modeName})`;
      btn.onclick = () => {
        state.selectedSymbol = s.symbol;
        syncSliderToSeries();
        renderSelected();
      };
      tabsEl.appendChild(btn);
    });

    renderSelected();
    renderKiosk(kk, net);
  }

  function syncSliderToSeries() {
    const s = selectedSeries();
    if (!s) return;
    const mm = state.mmData;
    const start = s.startHeight;
    const end = s.expiryHeight > start ? s.expiryHeight + Math.max(100, Math.floor((s.expiryHeight - start) * 0.05)) : start + 20000;
    const slider = $("simBlockSlider");
    slider.min = String(start);
    slider.max = String(end);
    state.simHeight = Math.max(start, Math.min(end, mm.height));
    slider.value = String(state.simHeight);
    $("simStartBound").textContent = `Start #${fmtInt(start)}`;
    $("simNowBound").textContent = `Now #${fmtInt(mm.height)}`;
    $("simEndBound").textContent = s.expiryHeight > 0 ? `Expiry #${fmtInt(s.expiryHeight)}` : `+20k blk`;
  }

  function renderSelected() {
    const s = selectedSeries();
    const mm = state.mmData;
    const net = NETWORKS[state.network];
    if (!s) return;

    document.querySelectorAll(".series-tab").forEach((el) => {
      el.classList.toggle("active", el.textContent.startsWith(`${s.symbol} `));
    });

    $("notePreviewWrap").innerHTML = buildNoteSVG(s, state.simHeight);
    $("decayChartWrap").innerHTML = buildDecaySVG(s, state.simHeight);
    $("gnowebSeriesLink").href = `${net.gnoweb}/r/${state.deployAddr}/mintmark:s/${s.symbol}`;

    const rows = [
      ["Native Coin Denom", s.denom, true],
      ["Isolated Vault (cur.Sub)", s.subAddr, true],
      ["Actual Bank Vault", `${fmtInt(s.vaultUgnot)} ugnot`, true],
      ["Circulating Supply", `${fmtInt(s.liveSupply)} ${s.symbol} (liability ${fmtInt(s.liabilityUgnot)} ugnot)`, true],
      ["Match Pool", s.mode === 3 ? `${fmtInt(s.matchPoolUgnot)} ugnot (${fmtBps(s.matchBps)} sponsor match)` : "N/A", false],
      ["Commons Vault", `${s.commonsAddr} (${fmtInt(s.totalCommonsPaid)} ugnot paid)`, true],
      ["Settlement Rule", s.merchantOnly ? "Merchant-Only (RedeemWithBanker; EOA Redeem blocked)" : "Open (EOA Redeem or Kiosk 1-Tx)", false],
    ];
    $("auditRows").innerHTML = rows
      .map(([k, v, mono]) => `<tr><th>${escXML(k)}</th><td class="${mono ? "mono" : ""}">${escXML(v)}</td></tr>`)
      .join("");

    // Simulator quote
    const q = quoteBigInt(s, state.simUnits, state.simHeight);
    $("simBlockLabel").textContent = `#${fmtInt(state.simHeight)}`;
    $("simGross").textContent = `${fmtInt(q.gross)} ugnot`;
    $("simHolder").textContent = `${fmtInt(q.holder)} ugnot`;
    $("simCommons").textContent = `${fmtInt(q.commons)} ugnot`;
    $("simRate").textContent = q.expired ? "EXPIRED" : fmtBps(q.rateBps);
    $("simInvariant").textContent = q.expired
      ? s.mode === 2
        ? "Expired: direct redemption blocked; ReclaimExpired protects Commons decay share."
        : "Expired: direct redemption blocked; issuer may reclaim unredeemed backing."
      : `Invariant verified: ${fmtInt(q.holder)} + ${fmtInt(q.commons)} == ${fmtInt(q.gross)} ugnot (0 dust)`;

    // CLI snippet (exact BigInt arithmetic)
    const pkg = mm.pkgPath || `gno.land/r/${state.deployAddr}/mintmark`;
    const unitsBig = BigInt(Math.max(1, Math.floor(state.simUnits)));
    const backingBig = BigInt(s.backingPerUnit);
    let cli = "";
    if (s.mode === 3) {
      const unitSponsor = (backingBig * BigInt(s.matchBps)) / 10000n;
      const unitUser = backingBig - unitSponsor;
      const pay = unitUser * unitsBig;
      cli = `gnokey maketx call -pkgpath "${pkg}" -func CoFundMint -args "${s.symbol}" -args "" -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      $("adenaMintBtn").textContent = `Co-Fund Mint ${state.simUnits} ${s.symbol} via Adena`;
    } else {
      const pay = backingBig * unitsBig;
      cli = `gnokey maketx call -pkgpath "${pkg}" -func Mint -args "${s.symbol}" -args "" -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>\n# 1-Tx direct redeem (zero approve):\ngnokey maketx call -pkgpath "${pkg}" -func Redeem -args "${s.symbol}" -send "${unitsBig.toString()}${s.denom}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      $("adenaMintBtn").textContent = `Mint ${state.simUnits} ${s.symbol} via Adena`;
    }
    $("cliSnippet").querySelector("code").textContent = cli;
  }

  function renderKiosk(kk, net) {
    const menuEl = $("kioskMenu");
    const recEl = $("receiptRows");
    if (!kk || !kk.items || kk.items.length === 0) {
      menuEl.innerHTML = `<p class="hint">Connect to a seeded MintMark Kiosk realm to view live 1-Tx menu items.</p>`;
      recEl.innerHTML = `<tr><td colspan="6" class="hint">No receipts loaded yet.</td></tr>`;
      return;
    }

    menuEl.innerHTML = kk.items
      .map((it) => {
        const sendVal = `${it.priceUnits}${it.denom}`;
        const cliCmd = `gnokey maketx call -pkgpath "${kk.pkgPath}" -func Buy -args "${it.id}" -send "${sendVal}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
        return `<article class="kiosk-card">
          <h4>${escXML(it.name)}</h4>
          <p>${escXML(it.description)}</p>
          <div class="kiosk-price">${fmtInt(it.priceUnits)} ${escXML(it.symbol)} &rarr; ${fmtInt(it.holderOut)} ugnot</div>
          <div class="kiosk-meta">Rate: ${fmtBps(it.rateBps)}${it.commonsOut > 0 ? ` | Commons +${fmtInt(it.commonsOut)} ugnot` : ""} | Sales: ${it.salesCount}</div>
          <button class="btn btn-secondary btn-small copy-kiosk-btn" data-cmd="${escXML(cliCmd)}" type="button">Copy 1-Tx Buy Command</button>
        </article>`;
      })
      .join("");

    menuEl.querySelectorAll(".copy-kiosk-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(btn.getAttribute("data-cmd"));
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = prev), 1400);
      });
    });

    if (!kk.receipts || kk.receipts.length === 0) {
      recEl.innerHTML = `<tr><td colspan="6" class="hint">No 1-Tx receipts recorded yet.</td></tr>`;
    } else {
      recEl.innerHTML = [...kk.receipts]
        .reverse()
        .map(
          (r) => `<tr>
            <td class="mono">${r.id}</td>
            <td class="mono">#${fmtInt(r.height)}</td>
            <td>${escXML(r.itemName)}</td>
            <td class="mono">${escXML(r.buyer.slice(0, 10))}...${escXML(r.buyer.slice(-6))}</td>
            <td class="num">${fmtInt(r.unitsPaid)} ${escXML(r.symbol)}</td>
            <td class="num"><strong>${fmtInt(r.ugnotSettled)} ugnot</strong></td>
          </tr>`
        )
        .join("");
    }
  }

  async function loadLive() {
    const net = NETWORKS[state.network];
    state.deployAddr = $("deployAddrInput").value.trim() || state.deployAddr;
    const mmPkg = `gno.land/r/${state.deployAddr}/mintmark`;
    const kkPkg = `gno.land/r/${state.deployAddr}/mintmark_kiosk`;

    $("rpcDot").className = "dot dot-idle";
    $("rpcStatus").textContent = `Querying ${net.rpc} (${mmPkg}:api/state)...`;

    try {
      const mmData = await abciRender(net.rpc, mmPkg, "api/state");
      let kkData = null;
      try {
        kkData = await abciRender(net.rpc, kkPkg, "api/state");
      } catch (_) {}
      state.mmData = mmData;
      state.kioskData = kkData;
      if (mmData.series?.length && !mmData.series.some((s) => s.symbol === state.selectedSymbol)) {
        state.selectedSymbol = mmData.series[0].symbol;
      }
      $("rpcDot").className = "dot dot-live";
      $("rpcStatus").textContent = `Live ${mmData.chainId} · Block #${fmtInt(mmData.height)} · ${mmData.series.length} series loaded directly from ABCI vm/qrender`;
    } catch (err) {
      state.mmData = DEMO_SNAPSHOT;
      state.kioskData = null;
      $("rpcDot").className = "dot dot-warn";
      $("rpcStatus").textContent = `Offline preview mode (${err.message}). Simulator remains 100% interactive.`;
    }
    syncSliderToSeries();
    renderAll();
  }

  async function connectAdena() {
    if (!window.adena) {
      $("adenaNotice").textContent = "Adena browser extension not detected. Install Adena or use the 1-click gnokey CLI commands above.";
      return;
    }
    try {
      await window.adena.AddEstablish("MintMark");
      const acc = await window.adena.GetAccount();
      state.adenaAddr = acc?.data?.address || null;
      $("walletBadge").textContent = state.adenaAddr ? `Wallet: ${state.adenaAddr.slice(0, 12)}...${state.adenaAddr.slice(-6)}` : "Wallet: Connected";
      $("adenaBtn").textContent = state.adenaAddr ? `${state.adenaAddr.slice(0, 8)}...` : "Connected";
    } catch (err) {
      $("adenaNotice").textContent = `Adena connection cancelled: ${err.message}`;
    }
  }

  async function executeAdenaMint() {
    const s = selectedSeries();
    if (!s) return;
    if (!window.adena) {
      $("adenaNotice").textContent = "Adena extension not installed — copy the gnokey CLI command above for instant execution.";
      return;
    }
    if (!state.adenaAddr) await connectAdena();
    if (!state.adenaAddr) return;

    const pkg = state.mmData?.pkgPath || `gno.land/r/${state.deployAddr}/mintmark`;
    const isCoFund = s.mode === 3;
    const backingBig = BigInt(s.backingPerUnit);
    const unitsBig = BigInt(Math.max(1, Math.floor(state.simUnits)));
    const unitCost = isCoFund ? backingBig - (backingBig * BigInt(s.matchBps)) / 10000n : backingBig;
    const sendUgnot = `${(unitCost * unitsBig).toString()}ugnot`;

    try {
      const res = await window.adena.DoContract({
        messages: [
          {
            type: "/vm.m_call",
            value: {
              caller: state.adenaAddr,
              send: sendUgnot,
              pkg_path: pkg,
              func: isCoFund ? "CoFundMint" : "Mint",
              args: [s.symbol, ""],
            },
          },
        ],
        gasFee: 100000,
        gasWanted: 25000000,
        memo: `MintMark ${s.symbol}`,
      });
      $("adenaNotice").textContent = `Submitted via Adena: ${JSON.stringify(res?.status || res)}`;
      setTimeout(loadLive, 3500);
    } catch (err) {
      $("adenaNotice").textContent = `Adena transaction failed: ${err.message}`;
    }
  }

  $("networkSelect").addEventListener("change", (e) => {
    state.network = e.target.value;
    if (state.network === "local") {
      $("deployAddrInput").value = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
    } else {
      $("deployAddrInput").value = "g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7";
    }
    loadLive();
  });
  $("refreshBtn").addEventListener("click", loadLive);
  $("deployAddrInput").addEventListener("change", loadLive);
  $("simBlockSlider").addEventListener("input", (e) => {
    state.simHeight = Number(e.target.value);
    renderSelected();
  });
  $("simUnitsInput").addEventListener("input", (e) => {
    const v = parseInt(e.target.value, 10);
    state.simUnits = Number.isFinite(v) && v > 0 ? v : 1;
    renderSelected();
  });
  $("copyCliBtn").addEventListener("click", async () => {
    const text = $("cliSnippet").querySelector("code").textContent;
    await navigator.clipboard.writeText(text);
    $("copyCliBtn").textContent = "Copied!";
    setTimeout(() => ($("copyCliBtn").textContent = "Copy"), 1400);
  });
  $("adenaBtn").addEventListener("click", connectAdena);
  $("adenaMintBtn").addEventListener("click", executeAdenaMint);

  const params = new URLSearchParams(window.location.search);
  if (params.get("network") === "local") {
    state.network = "local";
    $("networkSelect").value = "local";
    state.deployAddr = params.get("addr") || "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
    $("deployAddrInput").value = state.deployAddr;
  } else if (params.get("addr")) {
    state.deployAddr = params.get("addr");
    $("deployAddrInput").value = state.deployAddr;
  }

  loadLive();
})();

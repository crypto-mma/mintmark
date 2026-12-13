(() => {
  const DEFAULT_V2_ADDR = "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2";
  const RPC_TIMEOUT_MS = 6000;
  const SNAPSHOT_TIMESTAMP = "2026-12-10 15:26 UTC";

  const NETWORKS = {
    onyx: {
      chainId: "onyx-1",
      rpc: "https://rpc.onyx.testnets.gno.land:443",
      gnoweb: "https://onyx.testnets.gno.land",
      gnoscan: "https://gnoscan.io",
    },
    local: {
      chainId: "dev",
      rpc: "http://127.0.0.1:26657",
      gnoweb: "http://127.0.0.1:8888",
      gnoscan: "https://gnoscan.io",
    },
  };

  // Verified onyx-1 v2 on-chain state (queried at block #1,760,791 after live Chrome Adena TXs).
  // Rendered immediately at 0ms while live RPC refreshes in the background.
  const VERIFIED_MM_SNAPSHOT = {
    chainId: "onyx-1",
    height: 1760791,
    pkgPath: `gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2`,
    totals: {
      vaultUgnot: 4419970,
      commonsPaidUgnot: 184850,
      kioskSettledUgnot: 1250000,
    },
    series: [
      {
        symbol: "freigeld",
        title: "Tavern Commons Freigeld",
        mode: 2,
        modeName: "demurrage",
        modeLabel: "Gesell Demurrage",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:freigeld`,
        issuer: DEFAULT_V2_ADDR,
        subAddr: "g1d5vezr6kuap6xfddwvxd4y2z79zw3aze3nlavx",
        commonsAddr: "g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864",
        backingPerUnit: 1000,
        startHeight: 1745611,
        expiryHeight: 2245611,
        floorBps: 6000,
        matchBps: 0,
        merchantOnly: false,
        maxSupply: 100000,
        liveSupply: 850,
        vaultUgnot: 839970,
        liabilityUgnot: 839715,
        matchPoolUgnot: 0,
        currentRateBps: 9879,
        expired: false,
        reclaimed: false,
        closed: false,
        totalCommonsPaid: 8850,
        totalKioskSettled: 250000,
        solvent: true,
        merchants: ["g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7"],
      },
      {
        symbol: "brew",
        title: "Tavern Co-Funded Brew",
        mode: 3,
        modeName: "cofunded",
        modeLabel: "Co-Funded Merchant",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:brew`,
        issuer: DEFAULT_V2_ADDR,
        subAddr: "g1ka7wsx50ew29mf9xf34w7jj2uyc2yypqavnp0z",
        commonsAddr: "g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864",
        backingPerUnit: 1000,
        startHeight: 1745612,
        expiryHeight: 0,
        floorBps: 0,
        matchBps: 5000,
        merchantOnly: true,
        maxSupply: 100000,
        liveSupply: 600,
        vaultUgnot: 1800000,
        liabilityUgnot: 600000,
        matchPoolUgnot: 1200000,
        currentRateBps: 10000,
        expired: false,
        reclaimed: false,
        closed: false,
        totalCommonsPaid: 0,
        totalKioskSettled: 1000000,
        solvent: true,
        merchants: ["g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7"],
      },
      {
        symbol: "grant",
        title: "Builder Stipend Grant",
        mode: 1,
        modeName: "expiring",
        modeLabel: "Expiring Grant",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:grant`,
        issuer: DEFAULT_V2_ADDR,
        subAddr: "g1uslrfh0f26zufez8dzj33dd9uwqr955hwcekzv",
        commonsAddr: "g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864",
        backingPerUnit: 1000,
        startHeight: 1745610,
        expiryHeight: 2445610,
        floorBps: 0,
        matchBps: 0,
        merchantOnly: false,
        maxSupply: 100000,
        liveSupply: 1600,
        vaultUgnot: 1600000,
        liabilityUgnot: 1600000,
        matchPoolUgnot: 0,
        currentRateBps: 10000,
        expired: false,
        reclaimed: false,
        closed: false,
        totalCommonsPaid: 0,
        totalKioskSettled: 0,
        solvent: true,
        merchants: ["g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7"],
      },
      {
        symbol: "flash",
        title: "Flash Demurrage Proof",
        mode: 2,
        modeName: "demurrage",
        modeLabel: "Gesell Demurrage",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:flash`,
        issuer: DEFAULT_V2_ADDR,
        subAddr: "g1fu6q9y9jlhxvdh0xfr7454unmtns6u0fwhuqgl",
        commonsAddr: "g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864",
        backingPerUnit: 1000,
        startHeight: 1745626,
        expiryHeight: 1745646,
        floorBps: 6000,
        matchBps: 0,
        merchantOnly: false,
        maxSupply: 10000,
        liveSupply: 300,
        vaultUgnot: 180000,
        liabilityUgnot: 180000,
        matchPoolUgnot: 0,
        currentRateBps: 6000,
        expired: false,
        reclaimed: false,
        closed: false,
        totalCommonsPaid: 176000,
        totalKioskSettled: 0,
        solvent: true,
        merchants: [],
      },
    ],
  };

  const VERIFIED_KIOSK_SNAPSHOT = {
    kioskAddr: "g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7",
    pkgPath: `gno.land/r/${DEFAULT_V2_ADDR}/mintmark_kiosk/v2`,
    receiptCount: 3,
    totalSettledUgnot: 1250000,
    items: [
      {
        id: "mead",
        name: "Honey Mead",
        description: "Spiced tavern honey mead, half paid by the sponsor via brew notes",
        symbol: "brew",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:brew`,
        priceUnits: 500,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        holderOut: 500000,
        commonsOut: 0,
        rateBps: 10000,
        expired: false,
        salesCount: 2,
      },
      {
        id: "water",
        name: "Cup of Water",
        description: "Cheapest thing on the menu: try a checkout for 5,000 ugnot of your own",
        symbol: "brew",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:brew`,
        priceUnits: 10,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        holderOut: 10000,
        commonsOut: 0,
        rateBps: 10000,
        expired: false,
        salesCount: 0,
      },
      {
        id: "forge",
        name: "Forge Workshop Pass",
        description: "Full-day builder bench pass paid in grant notes",
        symbol: "grant",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:grant`,
        priceUnits: 1000,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        holderOut: 1000000,
        commonsOut: 0,
        rateBps: 10000,
        expired: false,
        salesCount: 0,
      },
      {
        id: "coffee",
        name: "Commons Espresso",
        description: "House espresso paid in freigeld; decay funds the commons",
        symbol: "freigeld",
        denom: `/gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2:freigeld`,
        priceUnits: 250,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        holderOut: 246975,
        commonsOut: 3025,
        rateBps: 9879,
        expired: false,
        salesCount: 1,
      },
    ],
    receipts: [
      {
        id: 1,
        itemId: "mead",
        itemName: "Honey Mead",
        buyer: DEFAULT_V2_ADDR,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        symbol: "brew",
        unitsPaid: 500,
        ugnotSettled: 500000,
        height: 1745624,
        txHash: "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=",
      },
      {
        id: 2,
        itemId: "coffee",
        itemName: "Commons Espresso",
        buyer: DEFAULT_V2_ADDR,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        symbol: "freigeld",
        unitsPaid: 250,
        ugnotSettled: 250000,
        height: 1745625,
        txHash: "uYFxg5F1yKOQWy+rwakvCyqRPuO86AhfJ5BSo702mso=",
      },
      {
        id: 3,
        itemId: "mead",
        itemName: "Honey Mead",
        buyer: DEFAULT_V2_ADDR,
        merchant: "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd",
        symbol: "brew",
        unitsPaid: 500,
        ugnotSettled: 500000,
        height: 1745704,
        txHash: "RvRJtJucdCU8gNIvkMgeot1ydT+jd6Kstyu+rH9sM/c=",
      },
    ],
  };

  const VERIFIED_PROOFS = [
    {
      label: "Adena Mint(\"freigeld\", 100)",
      height: 1760402,
      outcome: "Paid exact demurrage price 98,820 ugnot (0 refund) and swept 8,850 ugnot accrued decay to commons",
      txHash: "n+F86KTAlpL75IeJqRZmLurnc+f0RrOTD1IlTDp8SFU=",
    },
    {
      label: "Adena Mint(\"grant\", 100)",
      height: 1760407,
      outcome: "Paid 100,000 ugnot into grant sub-vault and minted 100 native grant notes to Chrome Adena wallet",
      txHash: "COlga9tG8nO7xS/2ErcwazU7SSN+DaF3gSxEw5dhCy0=",
    },
    {
      label: "Adena CoFundMint(\"brew\", 100)",
      height: 1760410,
      outcome: "Paid 50,000 ugnot + 50,000 ugnot sponsor match from brew pool, minting 100 merchant-only brew notes",
      txHash: "sw22ip2PuYgsB9HSsFcYVO+jV0yxtbvCDmzVDcGyszA=",
    },
    {
      label: "1-Tx Kiosk Buy(\"mead\")",
      height: 1745624,
      outcome: "500 brew burned and 500,000 ugnot settled to issuer-bound shop address in 1 TX (0 approve calls)",
      txHash: "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=",
    },
    {
      label: "Late Demurrage Mint(\"flash\", 100)",
      height: 1745637,
      outcome: "Kept 78,000 ugnot current backing, refunded 22,000 ugnot change, swept 100,000 ugnot decay to commons",
      txHash: "TfKb021ffLCQLAA2ApdPKu84fCfDvjv+wEP2dle0780=",
    },
    {
      label: "Post-Expiry Floor Redeem(\"flash\", 100)",
      height: 1745648,
      outcome: "Paid 60,000 ugnot at permanent 60% floor after expiry and swept 64,000 ugnot decay to commons",
      txHash: "DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U=",
    },
  ];

  const RECEIPT_TX_MAP = {
    1745624: "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=",
    1745625: "uYFxg5F1yKOQWy+rwakvCyqRPuO86AhfJ5BSo702mso=",
    1745704: "RvRJtJucdCU8gNIvkMgeot1ydT+jd6Kstyu+rH9sM/c=",
  };

  const state = {
    network: "onyx",
    deployAddr: DEFAULT_V2_ADDR,
    mmData: null,
    kioskData: null,
    selectedSymbol: "freigeld",
    simHeight: VERIFIED_MM_SNAPSHOT.height,
    simUnits: 100,
    userMovedSlider: false,
    adenaAddr: null,
    mmPkg: `gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2`,
    kkPkg: `gno.land/r/${DEFAULT_V2_ADDR}/mintmark_kiosk/v2`,
    isV2: true,
    isLive: false,
    loadSeq: 0,
  };

  const $ = (id) => document.getElementById(id);

  function webURL(net, pkgPath, route) {
    const base = `${net.gnoweb}/${pkgPath.replace(/^gno\.land\//, "")}`;
    return route ? `${base}:${route}` : base;
  }

  function gnoScanTxURL(txHash) {
    return `https://gnoscan.io/transactions/details?txhash=${encodeURIComponent(txHash)}&chainId=onyx-1`;
  }

  function gnoScanAcctURL(addr) {
    return `https://gnoscan.io/accounts/${encodeURIComponent(addr)}?chainId=onyx-1`;
  }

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
      if (state.isV2 && series.mode === 2) {
        const floorRate = BigInt(series.floorBps);
        const holder = (gross * floorRate) / 10000n;
        return { gross, holder, commons: gross - holder, rateBps: floorRate, expired: false, atFloor: true };
      }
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

  function mintCostBigInt(series, units, height) {
    const u = BigInt(Math.max(1, Math.floor(units)));
    const face = u * BigInt(series.backingPerUnit);
    if (!state.isV2) return face;
    const q = quoteBigInt(series, 1, height);
    return (face * q.rateBps + 9999n) / 10000n;
  }

  async function fetchWithTimeout(url, options, timeoutMs = RPC_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("RPC timeout")), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (err) {
      if (err && (err.name === "AbortError" || controller.signal.aborted)) {
        const e = new Error(`RPC timed out after ${Math.round(timeoutMs / 1000)}s`);
        e.isNetwork = true;
        throw e;
      }
      err.isNetwork = true;
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function abciQuery(rpcUrl, path, dataStr) {
    const res = await fetchWithTimeout(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "abci_query",
        params: { path, data: dataStr ? btoa(unescape(encodeURIComponent(dataStr))) : "" },
      }),
    });
    if (!res.ok) {
      const e = new Error(`HTTP ${res.status}`);
      e.isNetwork = res.status >= 500;
      throw e;
    }
    const payload = await res.json();
    const base = payload?.result?.response?.ResponseBase;
    if (!base || base.Error) throw new Error(base?.Error?.value || "empty ABCI response");
    return base.Data ? decodeURIComponent(escape(atob(base.Data))) : "";
  }

  async function abciRender(rpcUrl, pkgPath, route) {
    const raw = `${pkgPath}:${route}`;
    const b64 = btoa(unescape(encodeURIComponent(raw)));
    const res = await fetchWithTimeout(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "abci_query",
        params: { path: "vm/qrender", data: b64 },
      }),
    });
    if (!res.ok) {
      const e = new Error(`HTTP ${res.status}`);
      e.isNetwork = res.status >= 500;
      throw e;
    }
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
    const badgeTxt = q.expired
      ? "EXPIRED"
      : q.atFloor
      ? `FLOOR ${fmtBps(s.floorBps)} FOREVER`
      : s.solvent
      ? "SOLVENT 100%+"
      : "SHORTFALL";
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
      <text x="524" y="146" fill="#ffffff" style="font-size:11px;font-weight:700">${badgeTxt}</text>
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
      : `Block #${fmtInt(simHeight)}: Holder ${fmtBps(q.rateBps)}${q.expired ? " (Expired, issuer reclaimable)" : " until Expiry"}`;

    const chartTitle = isDem
      ? `GESELL DEMURRAGE: 100% -> ${fmtBps(floorBps)} FLOOR`
      : s.expiryHeight === 0
      ? `${escXML(s.modeLabel.toUpperCase())}: 100% FLAT (PERPETUAL)`
      : `${escXML(s.modeLabel.toUpperCase())}: 100% FLAT UNTIL EXPIRY`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 670 215">
      <style>text{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}</style>
      <rect x="0" y="0" width="670" height="215" rx="10" fill="#0f172a"/>
      <text x="20" y="26" fill="#f8fafc" style="font-size:12px;font-weight:700">${chartTitle}</text>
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

  function renderProofs() {
    const el = $("proofRows");
    if (!el) return;
    el.innerHTML = VERIFIED_PROOFS.map(
      (p) => `<tr>
        <td><strong>${escXML(p.label)}</strong></td>
        <td class="mono">#${fmtInt(p.height)}</td>
        <td>${escXML(p.outcome)}</td>
        <td class="num"><a class="inline-link" href="${gnoScanTxURL(p.txHash)}" target="_blank" rel="noopener">GnoScan &nearr;</a></td>
      </tr>`
    ).join("");
  }

  function renderAll() {
    const net = NETWORKS[state.network];
    const mm = state.mmData;
    const kk = state.kioskData;
    if (!mm) return;

    $("gnowebHomeLink").href = webURL(net, state.mmPkg);
    $("gnowebKioskLink").href = webURL(net, state.kkPkg);
    if ($("gnoscanLink")) {
      $("gnoscanLink").href = gnoScanAcctURL(state.deployAddr);
    }

    $("kpiVault").textContent = `${fmtInt(mm.totals.vaultUgnot)} ugnot`;
    const active = mm.series.filter(
      (s) => !s.reclaimed && !s.expired && !(s.expiryHeight > 0 && mm.height >= s.expiryHeight)
    ).length;
    const atFloorCount = mm.series.filter(
      (s) => state.isV2 && s.mode === 2 && !s.reclaimed && s.expiryHeight > 0 && mm.height >= s.expiryHeight
    ).length;
    const floorNote = atFloorCount > 0 ? ` (${atFloorCount} at 60% floor)` : "";
    $("kpiVaultSub").textContent = `Backed across ${mm.series.length} separate sub-account vaults on ${mm.chainId} (block #${fmtInt(mm.height)}). Every note is a native bank coin that pays shops in one transaction.`;
    $("kpiSeries").textContent = `${active} / ${mm.series.length}`;
    $("kpiBlockSub").textContent = `${mm.chainId} #${fmtInt(mm.height)}${floorNote}`;
    $("kpiSettled").textContent = `${fmtInt(mm.totals.kioskSettledUgnot)} ugnot`;
    $("kpiCommons").textContent = `${fmtInt(mm.totals.commonsPaidUgnot)} ugnot`;

    const allSolvent = mm.series.every((s) => s.solvent);
    $("solvencyPill").textContent = allSolvent
      ? `All ${mm.series.length} vaults 100%+ solvent`
      : "Shortfall detected";
    $("solvencyPill").className = `solvency-tag ${allSolvent ? "solvency-ok" : "solvency-warn"}`;

    if ($("dataSourceBadge")) {
      $("dataSourceBadge").textContent = state.isLive
        ? `Live RPC #${fmtInt(mm.height)}`
        : `Snapshot #${fmtInt(mm.height)}`;
    }

    const tabsEl = $("seriesTabs");
    tabsEl.innerHTML = "";
    mm.series.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `series-tab ${s.symbol === state.selectedSymbol ? "active" : ""}`;
      btn.textContent = `${s.symbol} (${s.modeName})`;
      btn.onclick = () => {
        state.selectedSymbol = s.symbol;
        state.userMovedSlider = false;
        syncSliderToSeries();
        renderSelected();
      };
      tabsEl.appendChild(btn);
    });

    renderSelected();
    renderProofs();
    renderKiosk(kk, net);
  }

  function syncSliderToSeries() {
    const s = selectedSeries();
    if (!s) return;
    const mm = state.mmData;
    const start = s.startHeight;
    const end = s.expiryHeight > start
      ? s.expiryHeight + Math.max(100, Math.floor((s.expiryHeight - start) * 0.05))
      : start + 20000;
    const slider = $("simBlockSlider");
    slider.min = String(start);
    slider.max = String(end);
    if (!state.userMovedSlider) {
      state.simHeight = Math.max(start, Math.min(end, mm.height));
    } else {
      state.simHeight = Math.max(start, Math.min(end, state.simHeight));
    }
    slider.value = String(state.simHeight);
    $("simStartBound").textContent = `Start #${fmtInt(start)}`;
    $("simNowBound").textContent = `Now #${fmtInt(mm.height)}`;
    $("simEndBound").textContent = s.expiryHeight > 0 ? `Expiry #${fmtInt(s.expiryHeight)}` : "+20k blk";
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
    $("gnowebSeriesLink").href = webURL(net, state.mmPkg, `s/${s.symbol}`);

    const rows = [
      ["Native Coin Denom", s.denom, true],
      ["Series Vault (own sub-account)", s.subAddr, true],
      ["Actual Bank Vault", `${fmtInt(s.vaultUgnot)} ugnot`, true],
      ["Circulating Supply", `${fmtInt(s.liveSupply)} ${s.symbol} (owed to holders now: ${fmtInt(s.liabilityUgnot)} ugnot)`, true],
      ["Match Pool", s.mode === 3 ? `${fmtInt(s.matchPoolUgnot)} ugnot (${fmtBps(s.matchBps)} sponsor match)` : "None", false],
      ["Commons Vault", `${s.commonsAddr} (${fmtInt(s.totalCommonsPaid)} ugnot paid)`, true],
      ["Settlement Rule", s.merchantOnly ? "Merchant-only: spend at an allowlisted shop; direct Redeem is blocked" : "Open: Redeem directly or spend at an allowlisted shop", false],
    ];
    $("auditRows").innerHTML = rows
      .map(([k, v, mono]) => `<tr><th>${escXML(k)}</th><td class="${mono ? "mono" : ""}">${escXML(v)}</td></tr>`)
      .join("");

    const q = quoteBigInt(s, state.simUnits, state.simHeight);
    $("simBlockLabel").textContent = `#${fmtInt(state.simHeight)}`;
    $("simGross").textContent = `${fmtInt(q.gross)} ugnot`;
    $("simHolder").textContent = `${fmtInt(q.holder)} ugnot`;
    $("simCommons").textContent = `${fmtInt(q.commons)} ugnot`;
    $("simRate").textContent = q.expired ? "EXPIRED" : fmtBps(q.rateBps) + (q.atFloor ? " (floor)" : "");
    const cost = q.expired ? null : mintCostBigInt(s, state.simUnits, state.simHeight);
    $("simInvariant").textContent = q.expired
      ? "Expired: the stipend is over; the issuer can take back unspent backing."
      : `${fmtInt(q.holder)} to the holder + ${fmtInt(q.commons)} already decayed to the commons = ${fmtInt(q.gross)} ugnot face value.` +
        (state.isV2 && s.mode !== 3 && !q.atFloor ? ` Minting ${fmtInt(state.simUnits)} at this block costs ${fmtInt(cost)} ugnot.` : "");

    const pkg = state.mmPkg;
    const unitsBig = BigInt(Math.max(1, Math.floor(state.simUnits)));
    const backingBig = BigInt(s.backingPerUnit);
    const mintClosed = s.reclaimed || (s.expiryHeight > 0 && mm.height >= s.expiryHeight);
    const mintBtn = $("adenaMintBtn");
    let cli = "";
    if (mintClosed) {
      mintBtn.disabled = true;
      if (state.isV2 && s.mode === 2 && !s.reclaimed) {
        mintBtn.textContent = "Minting closed (at 60% floor)";
        cli = `# Minting closed after ExpiryHeight; holders can still redeem at the ${fmtBps(s.floorBps)} floor forever:\ngnokey maketx call -pkgpath "${pkg}" -func Redeem -args "${s.symbol}" -send "${unitsBig.toString()}${s.denom}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      } else {
        mintBtn.textContent = s.reclaimed ? "Series reclaimed" : "Series expired";
        cli = s.reclaimed
          ? `# Series ${s.symbol} has been reclaimed.`
          : `# Series ${s.symbol} has expired; issuer can reclaim unspent backing:\ngnokey maketx call -pkgpath "${pkg}" -func ReclaimExpired -args "${s.symbol}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <issuer-key>`;
      }
    } else if (s.mode === 3) {
      mintBtn.disabled = false;
      const unitSponsor = (backingBig * BigInt(s.matchBps)) / 10000n;
      const unitUser = backingBig - unitSponsor;
      const pay = unitUser * unitsBig;
      cli = `gnokey maketx call -pkgpath "${pkg}" -func CoFundMint -args "${s.symbol}" -args "" -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      mintBtn.textContent = `Co-Fund Mint ${state.simUnits} ${s.symbol} via Adena`;
    } else {
      mintBtn.disabled = false;
      const pay = mintCostBigInt(s, state.simUnits, state.simHeight);
      const unitsArg = state.isV2 ? ` -args "${unitsBig.toString()}"` : "";
      cli = `gnokey maketx call -pkgpath "${pkg}" -func Mint -args "${s.symbol}" -args ""${unitsArg} -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>\n# Redeem notes for GNOT directly (one transaction, no approve):\ngnokey maketx call -pkgpath "${pkg}" -func Redeem -args "${s.symbol}" -send "${unitsBig.toString()}${s.denom}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      mintBtn.textContent = `Mint ${state.simUnits} ${s.symbol} via Adena`;
    }
    $("cliSnippet").querySelector("code").textContent = cli;
  }

  function renderKiosk(kk, net) {
    const menuEl = $("kioskMenu");
    const recEl = $("receiptRows");
    if (!kk || !kk.items || kk.items.length === 0) {
      menuEl.innerHTML = `<p class="hint">Kiosk menu unavailable for this namespace. Switch to Onyx Testnet to inspect the live menu.</p>`;
      recEl.innerHTML = `<tr><td colspan="6" class="hint">No receipts loaded for this namespace.</td></tr>`;
      return;
    }

    const cheapest = [...kk.items].sort((a, b) => a.holderOut - b.holderOut)[0];
    const cs = (state.mmData?.series || []).find((x) => x.symbol === cheapest.symbol);
    if (cs) {
      const bpu = BigInt(cs.backingPerUnit);
      const units = BigInt(cheapest.priceUnits);
      const cost = cs.mode === 3
        ? (bpu - (bpu * BigInt(cs.matchBps)) / 10000n) * units
        : mintCostBigInt(cs, cheapest.priceUnits, state.mmData.height);
      const sponsor = cs.mode === 3
        ? ` A sponsor pays ${cs.matchBps / 100}% of the backing, so you pay ${fmtInt(cost)} ugnot.`
        : ` It costs ${fmtInt(cost)} ugnot.`;
      $("tourStep1").innerHTML = `<strong>Get notes.</strong> Select <em>${escXML(cs.symbol)}</em>, set ${fmtInt(cheapest.priceUnits)} units and press <em>Mint via Adena</em>.${sponsor}`;
      $("tourStep2").innerHTML = `<strong>Spend them.</strong> Press <em>Pay ${fmtInt(cheapest.priceUnits)} ${escXML(cheapest.symbol)} with Adena</em> on "${escXML(cheapest.name)}". One transaction: your notes burn and the shop receives ${fmtInt(cheapest.holderOut)} ugnot.`;
    }

    menuEl.innerHTML = kk.items
      .map((it) => {
        const sendVal = `${it.priceUnits}${it.denom}`;
        const cliCmd = `gnokey maketx call -pkgpath "${kk.pkgPath}" -func Buy -args "${it.id}" -send "${sendVal}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
        const series = (state.mmData?.series || []).find((x) => x.symbol === it.symbol);
        let cofundLine = "";
        if (series && series.mode === 3) {
          const bpu = BigInt(series.backingPerUnit);
          const units = BigInt(it.priceUnits);
          const sponsorShare = ((bpu * BigInt(series.matchBps)) / 10000n) * units;
          const userShare = bpu * units - sponsorShare;
          cofundLine = `<div class="kiosk-meta">Minting ${fmtInt(it.priceUnits)} ${escXML(it.symbol)}: you pay ${fmtInt(userShare)} ugnot + sponsor matches ${fmtInt(sponsorShare)} ugnot</div>`;
        }
        return `<article class="kiosk-card">
          <h4>${escXML(it.name)}</h4>
          <p>${escXML(it.description)}</p>
          <div class="kiosk-price">${fmtInt(it.priceUnits)} ${escXML(it.symbol)} &rarr; ${fmtInt(it.holderOut)} ugnot</div>
          ${cofundLine}
          <div class="kiosk-meta">Rate: ${fmtBps(it.rateBps)}${it.commonsOut > 0 ? ` | Already decayed: ${fmtInt(it.commonsOut)} ugnot` : ""} | Sales: ${it.salesCount}</div>
          <div class="kiosk-actions">
            <button class="btn btn-primary btn-small pay-kiosk-btn" data-item="${escXML(it.id)}" data-send="${escXML(sendVal)}" type="button">Pay ${fmtInt(it.priceUnits)} ${escXML(it.symbol)} with Adena</button>
            <button class="btn btn-secondary btn-small copy-kiosk-btn" data-cmd="${escXML(cliCmd)}" type="button">Copy gnokey command</button>
          </div>
        </article>`;
      })
      .join("");

    menuEl.querySelectorAll(".pay-kiosk-btn").forEach((btn) => {
      btn.addEventListener("click", () => executeAdenaBuy(btn.getAttribute("data-item"), btn.getAttribute("data-send")));
    });
    menuEl.querySelectorAll(".copy-kiosk-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(btn.getAttribute("data-cmd"));
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = prev), 1400);
      });
    });

    if (!kk.receipts || kk.receipts.length === 0) {
      recEl.innerHTML = `<tr><td colspan="6" class="hint">No receipts yet.</td></tr>`;
    } else {
      recEl.innerHTML = [...kk.receipts]
        .reverse()
        .map((r) => {
          const series = (state.mmData?.series || []).find((x) => x.symbol === r.symbol);
          const rateNote = series
            ? `<span class="receipt-rate">${fmtBps(quoteBigInt(series, r.unitsPaid, r.height).rateBps)} at purchase</span>`
            : "";
          const txHash = r.txHash || RECEIPT_TX_MAP[r.height];
          const blockCell = txHash
            ? `<a class="inline-link" href="${gnoScanTxURL(txHash)}" target="_blank" rel="noopener">#${fmtInt(r.height)} &nearr;</a>`
            : `#${fmtInt(r.height)}`;
          return `<tr>
            <td class="mono">${r.id}</td>
            <td class="mono">${blockCell}</td>
            <td>${escXML(r.itemName)}</td>
            <td class="mono">${escXML(r.buyer.slice(0, 10))}...${escXML(r.buyer.slice(-6))}</td>
            <td class="num">${fmtInt(r.unitsPaid)} ${escXML(r.symbol)}</td>
            <td class="num"><strong>${fmtInt(r.ugnotSettled)} ugnot</strong>${rateNote}</td>
          </tr>`;
        })
        .join("");
    }
  }

  function applyVerifiedSnapshot() {
    state.mmPkg = `gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2`;
    state.kkPkg = `gno.land/r/${DEFAULT_V2_ADDR}/mintmark_kiosk/v2`;
    state.isV2 = true;
    state.isLive = false;
    state.mmData = VERIFIED_MM_SNAPSHOT;
    state.kioskData = VERIFIED_KIOSK_SNAPSHOT;
    if (!state.mmData.series.some((s) => s.symbol === state.selectedSymbol)) {
      state.selectedSymbol = state.mmData.series[0].symbol;
    }
    syncSliderToSeries();
    renderAll();
  }

  async function refreshLiveRPC() {
    const seq = ++state.loadSeq;
    const net = NETWORKS[state.network];
    state.deployAddr = $("deployAddrInput").value.trim() || DEFAULT_V2_ADDR;
    const isDefaultOnyx = state.network === "onyx" && state.deployAddr === DEFAULT_V2_ADDR;

    if (isDefaultOnyx && !state.mmData) {
      applyVerifiedSnapshot();
    }

    $("rpcDot").className = "dot dot-sync";
    $("rpcStatus").textContent = isDefaultOnyx
      ? `Verified onyx-1 snapshot (#${fmtInt(VERIFIED_MM_SNAPSHOT.height)} \u00b7 ${SNAPSHOT_TIMESTAMP}) \u00b7 refreshing live RPC...`
      : `Querying ${net.rpc} (6s timeout)...`;

    try {
      let mmData = null;
      let lastErr = null;
      for (const suffix of ["/v2", ""]) {
        const mmPkg = `gno.land/r/${state.deployAddr}/mintmark${suffix}`;
        try {
          mmData = await abciRender(net.rpc, mmPkg, "api/state");
          if (seq !== state.loadSeq) return;
          state.mmPkg = mmPkg;
          state.kkPkg = `gno.land/r/${state.deployAddr}/mintmark_kiosk${suffix}`;
          state.isV2 = suffix === "/v2";
          break;
        } catch (e) {
          lastErr = e;
          // Do not burn a second timeout retrying v1 when the RPC itself timed out or is unreachable.
          if (e && e.isNetwork) break;
        }
      }
      if (!mmData) throw lastErr || new Error("realm not found");
      if (seq !== state.loadSeq) return;

      let kkData = null;
      try {
        kkData = await abciRender(net.rpc, state.kkPkg, "api/state");
      } catch (_) {
        if (isDefaultOnyx) kkData = VERIFIED_KIOSK_SNAPSHOT;
      }
      if (seq !== state.loadSeq) return;

      state.mmData = mmData;
      state.kioskData = kkData;
      state.isLive = true;
      if (mmData.series?.length && !mmData.series.some((s) => s.symbol === state.selectedSymbol)) {
        state.selectedSymbol = mmData.series[0].symbol;
      }
      $("rpcDot").className = "dot dot-live";
      $("rpcStatus").textContent = `Live ${mmData.chainId} block #${fmtInt(mmData.height)} \u00b7 ${mmData.series.length} series read from ${state.mmPkg.replace(/^gno\.land\/r\/g1[0-9a-z]+\//, "")}`;
      syncSliderToSeries();
      renderAll();
      if (state.adenaAddr) loadBalances();
    } catch (err) {
      if (seq !== state.loadSeq) return;
      if (!state.mmData || isDefaultOnyx) {
        applyVerifiedSnapshot();
      }
      $("rpcDot").className = "dot dot-warn";
      $("rpcStatus").textContent = isDefaultOnyx
        ? "Live RPC unreachable from browser \u00b7 showing verified onyx-1 snapshot (with Explorer links)"
        : `Live RPC unreachable (${err.message}) \u00b7 showing verified onyx-1 snapshot (with Explorer links)`;
    }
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
      loadBalances();
    } catch (err) {
      $("adenaNotice").textContent = `Adena connection cancelled: ${err.message}`;
    }
  }

  async function loadBalances() {
    const el = $("walletBalances");
    if (!el || !state.adenaAddr) return;
    try {
      const raw = await abciQuery(NETWORKS[state.network].rpc, `bank/balances/${state.adenaAddr}`, "");
      const coins = (JSON.parse(raw || '""') || "").split(",").filter(Boolean);
      const series = state.mmData?.series || [];
      const parts = coins.map((c) => {
        const m = c.match(/^(\d+)(.+)$/);
        if (!m) return c;
        if (m[2] === "ugnot") return `${(Number(m[1]) / 1e6).toFixed(2)} GNOT`;
        const s = series.find((x) => x.denom === m[2]);
        return s ? `${fmtInt(m[1])} ${s.symbol}` : null;
      }).filter(Boolean);
      el.textContent = parts.length ? `Your wallet: ${parts.join(" \u00b7 ")}` : "Your wallet holds no GNOT or MintMark notes yet.";
    } catch (err) {
      el.textContent = `Could not read wallet balances (${err.message}).`;
    }
  }

  async function sendAdenaCall(pkg, func, args, send, memo) {
    if (!window.adena) {
      $("adenaNotice").textContent = "Adena wallet extension not found. Install Adena, or copy the gnokey command instead.";
      return null;
    }
    if (!state.adenaAddr) await connectAdena();
    if (!state.adenaAddr) return null;
    return await window.adena.DoContract({
      messages: [{ type: "/vm.m_call", value: { caller: state.adenaAddr, send, pkg_path: pkg, func, args } }],
      gasFee: 100000,
      gasWanted: 25000000,
      memo,
    });
  }

  async function executeAdenaBuy(itemID, send) {
    const note = $("kioskNotice");
    try {
      const res = await sendAdenaCall(state.kkPkg, "Buy", [itemID], send, `MintMark kiosk ${itemID}`);
      if (!res) return;
      note.textContent = res.status === "success" ? "Paid. Your receipt appears below after the next block." : `Adena: ${res.message || res.status}`;
      setTimeout(refreshLiveRPC, 3500);
    } catch (err) {
      note.textContent = `Payment failed: ${err.message}`;
    }
  }

  async function executeAdenaMint() {
    const s = selectedSeries();
    if (!s) return;
    if (s.reclaimed || (s.expiryHeight > 0 && (state.mmData?.height || 0) >= s.expiryHeight)) {
      $("adenaNotice").textContent = "Minting is closed for this series.";
      return;
    }
    if (!window.adena) {
      $("adenaNotice").textContent = "Adena extension not installed. Copy the gnokey CLI command above for instant execution.";
      return;
    }
    if (!state.adenaAddr) await connectAdena();
    if (!state.adenaAddr) return;

    const pkg = state.mmPkg;
    const isCoFund = s.mode === 3;
    const backingBig = BigInt(s.backingPerUnit);
    const unitsBig = BigInt(Math.max(1, Math.floor(state.simUnits)));
    const height = state.mmData?.height || state.simHeight;
    const total = isCoFund
      ? (backingBig - (backingBig * BigInt(s.matchBps)) / 10000n) * unitsBig
      : mintCostBigInt(s, state.simUnits, height);
    const args = isCoFund || !state.isV2 ? [s.symbol, ""] : [s.symbol, "", unitsBig.toString()];

    try {
      const res = await sendAdenaCall(pkg, isCoFund ? "CoFundMint" : "Mint", args, `${total.toString()}ugnot`, `MintMark ${s.symbol}`);
      if (!res) return;
      $("adenaNotice").textContent = res.status === "success" ? "Minted. Balances refresh after the next block." : `Adena: ${res.message || res.status}`;
      setTimeout(refreshLiveRPC, 3500);
    } catch (err) {
      $("adenaNotice").textContent = `Adena transaction failed: ${err.message}`;
    }
  }

  $("networkSelect").addEventListener("change", (e) => {
    state.network = e.target.value;
    state.userMovedSlider = false;
    if (state.network === "local") {
      $("deployAddrInput").value = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
    } else {
      $("deployAddrInput").value = DEFAULT_V2_ADDR;
    }
    refreshLiveRPC();
  });
  $("refreshBtn").addEventListener("click", refreshLiveRPC);
  $("deployAddrInput").addEventListener("change", () => {
    state.userMovedSlider = false;
    refreshLiveRPC();
  });
  $("simBlockSlider").addEventListener("input", (e) => {
    state.userMovedSlider = true;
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

  // Render verified snapshot immediately (0ms), then refresh live RPC in background.
  if (state.network === "onyx" && state.deployAddr === DEFAULT_V2_ADDR) {
    applyVerifiedSnapshot();
  }
  refreshLiveRPC();
})();

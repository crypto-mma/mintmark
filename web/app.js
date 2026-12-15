(() => {
  const DEFAULT_V2_ADDR = "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2";
  const RPC_TIMEOUT_MS = 6000;
  const SNAPSHOT_TIMESTAMP = "2026-12-10 15:26 UTC";
  const PREFERRED_ORDER = ["freigeld", "brew", "grant", "flash"];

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
      label: 'Adena Mint("freigeld", 100)',
      height: 1760402,
      outcome: "Paid exact demurrage price 98,820 ugnot (0 refund) and swept 8,850 ugnot accrued decay to commons",
      txHash: "n+F86KTAlpL75IeJqRZmLurnc+f0RrOTD1IlTDp8SFU=",
    },
    {
      label: 'Adena Mint("grant", 100)',
      height: 1760407,
      outcome: "Paid 100,000 ugnot into grant sub-vault and minted 100 native grant notes to Chrome Adena wallet",
      txHash: "COlga9tG8nO7xS/2ErcwazU7SSN+DaF3gSxEw5dhCy0=",
    },
    {
      label: 'Adena CoFundMint("brew", 100)',
      height: 1760410,
      outcome: "Paid 50,000 ugnot + 50,000 ugnot sponsor match from brew pool, minting 100 merchant-only brew notes",
      txHash: "sw22ip2PuYgsB9HSsFcYVO+jV0yxtbvCDmzVDcGyszA=",
    },
    {
      label: '1-Tx Kiosk Buy("mead")',
      height: 1745624,
      outcome: "500 brew burned and 500,000 ugnot settled to issuer-bound shop address in 1 TX (0 approve calls)",
      txHash: "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=",
    },
    {
      label: 'Late Demurrage Mint("flash", 100)',
      height: 1745637,
      outcome: "Kept 78,000 ugnot current backing, refunded 22,000 ugnot change, swept 100,000 ugnot decay to commons",
      txHash: "TfKb021ffLCQLAA2ApdPKu84fCfDvjv+wEP2dle0780=",
    },
    {
      label: 'Post-Expiry Floor Redeem("flash", 100)',
      height: 1745648,
      outcome: "Paid 60,000 ugnot at permanent 60% floor after expiry and swept 64,000 ugnot decay to commons",
      txHash: "DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U=",
    },
  ];

  const DEPLOYED_V2_PACKAGES = [
    {
      pkgPath: `gno.land/p/${DEFAULT_V2_ADDR}/banknote/v2`,
      height: 1745579,
      gasUsed: 63025651,
      tests: "16 / 16 PASS",
      txHash: "QzRQxGIvXP9seKDBM+IRrBguABWaIAf2oSm7ijlRtq8=",
    },
    {
      pkgPath: `gno.land/r/${DEFAULT_V2_ADDR}/mintmark/v2`,
      height: 1745581,
      gasUsed: 119887804,
      tests: "31 / 31 PASS",
      txHash: "E636F3Y9JwxvcDBUkRvKdOPaCXezwsGPMhJI7JHacA0=",
    },
    {
      pkgPath: `gno.land/r/${DEFAULT_V2_ADDR}/mintmark_kiosk/v2`,
      height: 1745582,
      gasUsed: 35402425,
      tests: "10 / 10 PASS",
      txHash: "AfuRGR7F55CjZGabNaFdiSq85BnSime/jZReudWBRgg=",
    },
  ];

  const RECEIPT_TX_MAP = {
    1745624: "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=",
    1745625: "uYFxg5F1yKOQWy+rwakvCyqRPuO86AhfJ5BSo702mso=",
    1745704: "RvRJtJucdCU8gNIvkMgeot1ydT+jd6Kstyu+rH9sM/c=",
  };

  const state = {
    activeTab: "vaults",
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

  function escHTML(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function orderedSeries(seriesList) {
    return [...(seriesList || [])].sort((a, b) => {
      const ia = PREFERRED_ORDER.indexOf(a.symbol);
      const ib = PREFERRED_ORDER.indexOf(b.symbol);
      const ra = ia === -1 ? 99 : ia;
      const rb = ib === -1 ? 99 : ib;
      return ra - rb;
    });
  }

  function solvencyRatioLabel(s) {
    if (!s.liabilityUgnot || s.liabilityUgnot <= 0) {
      return s.solvent ? "100.0%+" : "0.0%";
    }
    const pct = (s.vaultUgnot / s.liabilityUgnot) * 100;
    if (s.mode === 3 && s.matchPoolUgnot > 0) {
      return `${pct.toFixed(1)}% (incl. pool)`;
    }
    return `${pct.toFixed(1)}%`;
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below.
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } finally {
      document.body.removeChild(ta);
    }
    return true;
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
      return { gross, holder: 0n, commons: 0n, rateBps: 0n, expired: true, atFloor: false };
    }
    if (series.mode !== 2 || h <= start) {
      return { gross, holder: gross, commons: 0n, rateBps: 10000n, expired: false, atFloor: false };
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
    return { gross, holder, commons, rateBps, expired: false, atFloor: false };
  }

  function mintCostBigInt(series, units, height) {
    const u = BigInt(Math.max(1, Math.floor(units)));
    const face = u * BigInt(series.backingPerUnit);
    if (!state.isV2) return face;
    const q = quoteBigInt(series, 1, height);
    return (face * q.rateBps + 9999n) / 10000n;
  }

  function sliderRangeForSeries(s) {
    const start = s.startHeight;
    const end =
      s.expiryHeight > start
        ? s.expiryHeight + Math.max(100, Math.floor((s.expiryHeight - start) * 0.05))
        : start + 20000;
    return { start, end };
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

  function selectedSeries() {
    const list = state.mmData?.series || [];
    return list.find((x) => x.symbol === state.selectedSymbol) || list[0] || null;
  }

  function setActiveTab(tabName) {
    const valid = ["vaults", "lab", "kiosk", "proofs"];
    const next = valid.includes(tabName) ? tabName : "vaults";
    state.activeTab = next;
    const main = $("appMain");
    if (main) main.setAttribute("data-active-tab", next);

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const active = btn.getAttribute("data-tab") === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (next === "vaults" || next === "lab") {
      requestAnimationFrame(() => drawDecayChart());
    }
  }

  function drawDecayChart() {
    const canvas = $("decayChart");
    const s = selectedSeries();
    if (!canvas || !s) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const pad = { top: 18, right: 18, bottom: 28, left: 46 };
    const plotW = Math.max(40, w - pad.left - pad.right);
    const plotH = Math.max(40, h - pad.top - pad.bottom);

    ctx.clearRect(0, 0, w, h);

    const { start, end } = sliderRangeForSeries(s);
    const span = Math.max(1, end - start);
    const minRate = s.mode === 2 ? Math.max(0, s.floorBps - 1500) : 0;
    const maxRate = 10000;
    const rateRange = Math.max(1, maxRate - minRate);

    const yForRate = (rateBps) => {
      const clamped = Math.max(minRate, Math.min(maxRate, Number(rateBps)));
      return pad.top + ((maxRate - clamped) / rateRange) * plotH;
    };

    const xForHeight = (blk) => {
      const clamped = Math.max(start, Math.min(end, blk));
      return pad.left + ((clamped - start) / span) * plotW;
    };

    // Subtle horizontal grid lines
    const yTicks = s.mode === 2 ? [10000, s.floorBps, minRate] : [10000, 5000, 0];
    ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    yTicks.forEach((tick) => {
      const y = yForRate(tick);
      ctx.beginPath();
      if (s.mode === 2 && tick === s.floorBps) {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(182, 137, 56, 0.55)";
      } else {
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(196, 204, 196, 0.5)";
      }
      ctx.lineWidth = 1;
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = s.mode === 2 && tick === s.floorBps ? "#7d5704" : "#646e66";
      ctx.fillText(`${Math.round(tick / 100)}%`, pad.left - 8, y);
    });

    // Sample points using exact BigInt math
    const steps = 90;
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const blk = Math.round(start + (i / steps) * span);
      const q = quoteBigInt(s, 1, blk);
      points.push({
        x: xForHeight(blk),
        y: yForRate(q.rateBps),
        blk,
        rateBps: Number(q.rateBps),
      });
    }

    // Subtle brass decayed carry-fee wedge above curve (demurrage series)
    if (s.mode === 2) {
      const topY = yForRate(10000);
      ctx.beginPath();
      ctx.moveTo(points[0].x, topY);
      points.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, topY);
      ctx.closePath();
      ctx.fillStyle = "rgba(182, 137, 56, 0.10)";
      ctx.fill();
    }

    // Emerald-to-warm-parchment area fill below curve
    const grad = ctx.createLinearGradient(0, pad.top, 0, h - pad.bottom);
    grad.addColorStop(0, "rgba(15, 81, 50, 0.20)");
    grad.addColorStop(1, "rgba(182, 137, 56, 0.03)");

    ctx.beginPath();
    ctx.moveTo(points[0].x, h - pad.bottom);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, h - pad.bottom);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Primary emerald curve stroke
    ctx.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = "#0f5132";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Expiry vertical indicator if within range
    if (s.expiryHeight > start && s.expiryHeight < end) {
      const expX = xForHeight(s.expiryHeight);
      ctx.beginPath();
      ctx.setLineDash([2, 3]);
      ctx.moveTo(expX, pad.top);
      ctx.lineTo(expX, h - pad.bottom);
      ctx.strokeStyle = "rgba(112, 121, 113, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Current slider block vertical dashed marker + brass dot
    const curQ = quoteBigInt(s, 1, state.simHeight);
    const curX = xForHeight(state.simHeight);
    const curY = yForRate(curQ.rateBps);

    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.moveTo(curX, pad.top);
    ctx.lineTo(curX, h - pad.bottom);
    ctx.strokeStyle = "#7d5704";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#7d5704";
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // X-axis labels
    ctx.fillStyle = "#646e66";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(`#${fmtInt(start)}`, pad.left, h - pad.bottom + 8);
    ctx.textAlign = "right";
    ctx.fillText(s.expiryHeight > 0 ? `Expiry #${fmtInt(s.expiryHeight)}` : `+20k blocks`, w - pad.right, h - pad.bottom + 8);
  }

  function renderProofs() {
    const el = $("proofRows");
    if (el) {
      el.innerHTML = VERIFIED_PROOFS.map(
        (p) => `<tr>
          <td><strong>${escHTML(p.label)}</strong></td>
          <td class="mono-nowrap">#${fmtInt(p.height)}</td>
          <td>${escHTML(p.outcome)}</td>
          <td class="num"><a class="inline-link" href="${gnoScanTxURL(p.txHash)}" target="_blank" rel="noopener">GnoScan &nearr;</a></td>
        </tr>`
      ).join("");
    }

    const pkgEl = $("packageRows");
    if (pkgEl) {
      pkgEl.innerHTML = DEPLOYED_V2_PACKAGES.map(
        (p) => `<tr>
          <td class="mono-break">${escHTML(p.pkgPath)}</td>
          <td class="num">#${fmtInt(p.height)}</td>
          <td class="num">${fmtInt(p.gasUsed)}</td>
          <td class="num">${escHTML(p.tests)}</td>
          <td class="num"><a class="inline-link" href="${gnoScanTxURL(p.txHash)}" target="_blank" rel="noopener">GnoScan &nearr;</a></td>
        </tr>`
      ).join("");
    }
  }

  function renderSeriesSelectors(mm) {
    const listEl = $("seriesList");
    const labPillsEl = $("labSeriesPills");
    const list = mm.series || [];

    if (listEl) {
      listEl.innerHTML = "";
      list.forEach((s) => {
        const selected = s.symbol === state.selectedSymbol;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `series-item ${selected ? "is-selected" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", selected ? "true" : "false");
        btn.setAttribute("data-symbol", s.symbol);

        const qNow = quoteBigInt(s, 1, mm.height);
        const rateTxt = qNow.expired ? "Expired" : qNow.atFloor ? `${fmtBps(qNow.rateBps)} floor` : fmtBps(qNow.rateBps);
        const metaTxt = `${s.modeLabel} · ${fmtInt(s.liveSupply)} live · Rate ${rateTxt}`;
        const ratioTxt = solvencyRatioLabel(s);
        const fillPct = s.solvent ? 100 : Math.min(100, Math.round((s.vaultUgnot / Math.max(1, s.liabilityUgnot)) * 100));

        btn.innerHTML = `
          <div class="series-item-top">
            <span class="series-item-name">${escHTML(s.symbol)} &middot; ${escHTML(s.title)}</span>
            <span class="series-item-vault">${fmtInt(s.vaultUgnot)} ugnot</span>
          </div>
          <div class="solvency-track">
            <div class="solvency-fill" style="width: ${fillPct}%"></div>
          </div>
          <div class="series-item-bottom">
            <span class="series-item-meta">${escHTML(metaTxt)}</span>
            <span class="series-item-ratio">Solvency ${escHTML(ratioTxt)}</span>
          </div>
        `;
        btn.addEventListener("click", () => selectSeries(s.symbol));
        listEl.appendChild(btn);
      });
    }

    if (labPillsEl) {
      labPillsEl.innerHTML = "";
      list.forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `series-pill-btn ${s.symbol === state.selectedSymbol ? "is-active" : ""}`;
        btn.setAttribute("data-symbol", s.symbol);
        btn.textContent = `${s.symbol} (${s.modeName})`;
        btn.addEventListener("click", () => selectSeries(s.symbol));
        labPillsEl.appendChild(btn);
      });
    }
  }

  function selectSeries(symbol) {
    state.selectedSymbol = symbol;
    state.userMovedSlider = false;
    syncSliderToSeries();
    renderSeriesSelectors(state.mmData);
    renderSelected();
  }

  function renderAll() {
    const net = NETWORKS[state.network];
    const mm = state.mmData;
    const kk = state.kioskData;
    if (!mm) return;

    const allSolvent = mm.series.every((s) => s.solvent);
    const solventCount = mm.series.filter((s) => s.solvent).length;

    $("gnowebHomeLink").href = webURL(net, state.mmPkg);
    $("gnowebKioskLink").href = webURL(net, state.kkPkg);
    if ($("gnoscanLink")) $("gnoscanLink").href = gnoScanAcctURL(state.deployAddr);

    $("kpiVault").textContent = `${fmtInt(mm.totals.vaultUgnot)} ugnot`;
    $("solvencyPill").textContent = allSolvent
      ? `100%+ (${solventCount}/${mm.series.length})`
      : `Shortfall (${solventCount}/${mm.series.length})`;
    $("kpiSeries").textContent = `${mm.series.length} Series`;
    $("kpiProofs").textContent = `${VERIFIED_PROOFS.length} GnoScan TXs`;
    $("seriesTotalVault").textContent = `${fmtInt(mm.totals.vaultUgnot)} ugnot`;
    $("seriesChainLabel").textContent = `${mm.chainId} #${fmtInt(mm.height)}`;

    const settledUgnot = kk?.totalSettledUgnot ?? mm.totals.kioskSettledUgnot;
    const receiptCount = kk?.receiptCount ?? (kk?.receipts?.length || 0);
    const itemCount = kk?.items?.length || 0;

    $("kpiSettled").textContent = `${fmtInt(settledUgnot)} ugnot`;
    $("kpiCommons").textContent = `${fmtInt(mm.totals.commonsPaidUgnot)} ugnot`;
    $("kioskKpiItems").textContent = `${itemCount} Items`;
    $("kioskKpiReceipts").textContent = `${receiptCount} Receipts`;
    $("receiptTotalMeta").textContent = `${fmtInt(settledUgnot)} ugnot settled`;

    $("headerNetText").innerHTML = allSolvent
      ? `${escHTML(mm.chainId)} &middot; 100%<span class="hide-xs"> Solvent</span>`
      : `${escHTML(mm.chainId)} &middot; Check<span class="hide-xs"> Solvency</span>`;
    $("networkStatusPill").classList.toggle("is-warn", !allSolvent);

    $("dataSourceBadge").textContent = state.isLive
      ? `Live RPC #${fmtInt(mm.height)}`
      : `Verified snapshot #${fmtInt(mm.height)}`;

    renderSeriesSelectors(mm);
    renderSelected();
    renderProofs();
    renderKiosk(kk, net);
  }

  function syncSliderToSeries() {
    const s = selectedSeries();
    if (!s || !state.mmData) return;
    const mm = state.mmData;
    const { start, end } = sliderRangeForSeries(s);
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
    $("simEndBound").textContent = s.expiryHeight > 0 ? `Expiry #${fmtInt(s.expiryHeight)}` : "+20k blocks";
  }

  function renderLabMatrices(mm, s) {
    const matrixEl = $("labSeriesMatrixRows");
    if (matrixEl) {
      matrixEl.innerHTML = (mm.series || [])
        .map((item) => {
          const qNow = quoteBigInt(item, 1, mm.height);
          const rateStr = qNow.expired ? "EXPIRED" : fmtBps(qNow.rateBps) + (qNow.atFloor ? " (floor)" : "");
          return `<tr>
            <td><strong>${escHTML(item.symbol)}</strong></td>
            <td>${escHTML(item.modeLabel)}</td>
            <td class="num">${fmtInt(item.vaultUgnot)} ugnot</td>
            <td class="num">${escHTML(rateStr)}</td>
            <td class="num">${fmtInt(item.totalCommonsPaid)} ugnot</td>
          </tr>`;
        })
        .join("");
    }

    const msHeading = $("milestoneHeading");
    if (msHeading) msHeading.textContent = `Block Milestone Schedule: ${s.symbol}`;

    const msEl = $("labMilestoneRows");
    if (msEl) {
      const start = s.startHeight;
      const exp = s.expiryHeight > start ? s.expiryHeight : start + 20000;
      const mid = Math.floor((start + exp) / 2);
      const after = exp + 100;
      const points = [
        { label: "Series Start", height: start },
        { label: "Selected Block", height: state.simHeight },
        { label: "Window Midpoint", height: mid },
        { label: s.expiryHeight > 0 ? "Expiry Height" : "+20k Blocks", height: exp },
        { label: s.mode === 2 ? "Post-Expiry Floor" : "After Expiry", height: after },
      ];
      msEl.innerHTML = points
        .map((pt) => {
          const q = quoteBigInt(s, state.simUnits, pt.height);
          const rateTxt = q.expired ? "EXPIRED" : fmtBps(q.rateBps) + (q.atFloor ? " (floor)" : "");
          return `<tr>
            <td>${escHTML(pt.label)}</td>
            <td class="num">#${fmtInt(pt.height)}</td>
            <td class="num">${escHTML(rateTxt)}</td>
            <td class="num">${fmtInt(q.holder)} ugnot</td>
            <td class="num">${fmtInt(q.commons)} ugnot</td>
          </tr>`;
        })
        .join("");
    }
  }

  function renderSelected() {
    const s = selectedSeries();
    const mm = state.mmData;
    const net = NETWORKS[state.network];
    if (!s || !mm) return;

    const q = quoteBigInt(s, state.simUnits, state.simHeight);
    const rateTxt = q.expired ? "EXPIRED" : fmtBps(q.rateBps) + (q.atFloor ? " (floor)" : "");

    // Update Featured Guilloche Banknote Card
    $("featuredNoteEyebrow").textContent = `${s.modeLabel} \u00b7 ${s.symbol}`;
    $("featuredNoteTitle").textContent = s.title;
    $("featuredValueLabel").textContent = `Redeemable (${fmtInt(state.simUnits)} ${s.symbol})`;
    $("featuredNoteValue").textContent = `${fmtInt(q.holder)} ugnot`;
    $("featuredFaceMeta").textContent = `Face ${fmtInt(q.gross)} ugnot \u00b7 Rate ${rateTxt}`;
    $("featuredVaultMeta").textContent = `Vault ${fmtInt(s.vaultUgnot)} ugnot \u00b7 ${fmtInt(s.liveSupply)} live`;

    $("featuredBadgeBacking").innerHTML = `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>${
      s.solvent ? "100% GNOT Backed" : "Reserve Shortfall"
    }`;

    const ruleSummary =
      s.mode === 2
        ? q.atFloor
          ? `Permanent ${fmtBps(s.floorBps)} Floor Active`
          : `${fmtBps(s.floorBps)} Floor \u00b7 Linear Decay`
        : s.mode === 3
        ? `${fmtBps(s.matchBps)} Sponsor Match \u00b7 Merchant-Only`
        : `100% Backing until #${fmtInt(s.expiryHeight)}`;

    $("featuredBadgeRule").innerHTML = `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>${escHTML(
      ruleSummary
    )}`;

    $("gnowebSeriesLink").href = webURL(net, state.mmPkg, `s/${s.symbol}`);

    // Update Simulator Header & Readouts
    const delta = state.simHeight - s.startHeight;
    $("simBlockBadge").textContent = `#${fmtInt(state.simHeight)} (+${fmtInt(Math.max(0, delta))} blk)`;
    $("simSubtitle").textContent =
      s.mode === 2
        ? `${s.title}: linear decay from 100% to ${fmtBps(s.floorBps)} permanent floor (p/banknote/math.gno)`
        : s.mode === 3
        ? `${s.title}: 100% perpetual backing with ${fmtBps(s.matchBps)} sponsor match pool`
        : `${s.title}: 100% flat backing until expiry at block #${fmtInt(s.expiryHeight)}`;

    $("simHolder").textContent = `${fmtInt(q.holder)} ugnot`;
    $("simRateSub").textContent = `Effective rate: ${rateTxt} of ${fmtInt(q.gross)} ugnot face`;
    $("simCommons").textContent = `${fmtInt(q.commons)} ugnot`;
    $("simCommonsSub").textContent =
      s.mode === 2
        ? `Cumulative swept on chain: ${fmtInt(s.totalCommonsPaid)} ugnot`
        : s.mode === 3
        ? `Remaining sponsor match pool: ${fmtInt(s.matchPoolUgnot)} ugnot`
        : "Zero demurrage; unspent backing reclaimable after expiry";

    const cost = q.expired ? null : mintCostBigInt(s, state.simUnits, state.simHeight);
    if (q.expired) {
      $("simInvariant").textContent =
        "Expired: stipend window ended; issuer may reclaim unspent backing.";
    } else if (s.mode === 3) {
      const unitSponsor = (BigInt(s.backingPerUnit) * BigInt(s.matchBps)) / 10000n;
      const unitsBig = BigInt(Math.max(1, Math.floor(state.simUnits)));
      const userPay = (BigInt(s.backingPerUnit) - unitSponsor) * unitsBig;
      const matchPay = unitSponsor * unitsBig;
      $("simInvariant").textContent = `Co-Funded 50:50: user pays ${fmtInt(userPay)} ugnot + sponsor matches ${fmtInt(matchPay)} ugnot = ${fmtInt(q.gross)} ugnot merchant-only backing.`;
    } else {
      $("simInvariant").textContent =
        `${fmtInt(q.holder)} to holder + ${fmtInt(q.commons)} decayed to commons = ${fmtInt(q.gross)} ugnot face value.` +
        (state.isV2 && !q.atFloor ? ` Minting ${fmtInt(state.simUnits)} at this block costs ${fmtInt(cost)} ugnot.` : "");
    }

    // Update gnokey CLI & Adena Mint button
    const pkg = state.mmPkg;
    const unitsBig = BigInt(Math.max(1, Math.floor(state.simUnits)));
    const backingBig = BigInt(s.backingPerUnit);
    const mintClosed = s.reclaimed || (s.expiryHeight > 0 && mm.height >= s.expiryHeight);
    const mintBtn = $("adenaMintBtn");
    let cli = "";

    if (mintClosed) {
      mintBtn.disabled = true;
      if (state.isV2 && s.mode === 2 && !s.reclaimed) {
        mintBtn.textContent = "Minting Closed (60% Floor)";
        cli = `# Minting closed after ExpiryHeight; holders can redeem at the ${fmtBps(s.floorBps)} floor forever:\ngnokey maketx call -pkgpath "${pkg}" -func Redeem -args "${s.symbol}" -send "${unitsBig.toString()}${s.denom}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      } else {
        mintBtn.textContent = s.reclaimed ? "Series Reclaimed" : "Series Expired";
        cli = s.reclaimed
          ? `# Series ${s.symbol} has been reclaimed.`
          : `# Series ${s.symbol} has expired; issuer can reclaim unspent backing:\ngnokey maketx call -pkgpath "${pkg}" -func ReclaimExpired -args "${s.symbol}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <issuer-key>`;
      }
    } else if (s.mode === 3) {
      mintBtn.disabled = false;
      const unitSponsor = (backingBig * BigInt(s.matchBps)) / 10000n;
      const pay = (backingBig - unitSponsor) * unitsBig;
      cli = `gnokey maketx call -pkgpath "${pkg}" -func CoFundMint -args "${s.symbol}" -args "" -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      mintBtn.textContent = `Co-Fund Mint ${fmtInt(state.simUnits)} ${s.symbol}`;
    } else {
      mintBtn.disabled = false;
      const pay = mintCostBigInt(s, state.simUnits, state.simHeight);
      const unitsArg = state.isV2 ? ` -args "${unitsBig.toString()}"` : "";
      cli = `gnokey maketx call -pkgpath "${pkg}" -func Mint -args "${s.symbol}" -args ""${unitsArg} -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>\n# Redeem directly for GNOT (1 TX, zero approve):\ngnokey maketx call -pkgpath "${pkg}" -func Redeem -args "${s.symbol}" -send "${unitsBig.toString()}${s.denom}" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid ${net.chainId} -remote ${net.rpc} <key>`;
      mintBtn.textContent = `Mint ${fmtInt(state.simUnits)} ${s.symbol} via Adena`;
    }
    $("cliSnippet").querySelector("code").textContent = cli;

    // Selected Vault Audit Table
    $("auditHeading").textContent = `Selected Vault Audit: ${s.symbol} (${s.title})`;
    const auditRows = [
      ["Native Coin Denom", s.denom, true],
      ["Isolated Sub-Account Vault", s.subAddr, true],
      ["Actual Bank Vault Balance", `${fmtInt(s.vaultUgnot)} ugnot (solvency ${solvencyRatioLabel(s)})`, true],
      ["Circulating Supply", `${fmtInt(s.liveSupply)} / ${fmtInt(s.maxSupply)} ${s.symbol} (current liability: ${fmtInt(s.liabilityUgnot)} ugnot)`, true],
      ["Sponsor Match Pool", s.mode === 3 ? `${fmtInt(s.matchPoolUgnot)} ugnot (${fmtBps(s.matchBps)} match)` : "None", false],
      ["Commons Treasury", `${s.commonsAddr} (${fmtInt(s.totalCommonsPaid)} ugnot swept)`, true],
      ["Settlement Policy", s.merchantOnly ? "Merchant-only: spend at allowlisted kiosk; direct EOA Redeem rejected" : "Open: direct Redeem or 1-TX kiosk settlement", false],
    ];
    $("auditRows").innerHTML = auditRows
      .map(([k, v, mono]) => `<tr><th>${escHTML(k)}</th><td class="${mono ? "mono-break" : ""}">${escHTML(v)}</td></tr>`)
      .join("");

    renderLabMatrices(mm, s);
    drawDecayChart();
  }

  function renderKiosk(kk, net) {
    const menuEl = $("kioskMenu");
    const recEl = $("receiptRows");
    if (!menuEl || !recEl) return;

    if (!kk || !kk.items || kk.items.length === 0) {
      menuEl.innerHTML = `<div class="card"><p class="card-sub">Kiosk menu unavailable for this namespace. Switch to Onyx Testnet to inspect the live menu.</p></div>`;
      recEl.innerHTML = `<tr><td colspan="6">No receipts loaded for this namespace.</td></tr>`;
      return;
    }

    const cheapest = [...kk.items].sort((a, b) => a.holderOut - b.holderOut)[0];
    const cs = (state.mmData?.series || []).find((x) => x.symbol === cheapest.symbol);
    if (cs) {
      const bpu = BigInt(cs.backingPerUnit);
      const units = BigInt(cheapest.priceUnits);
      const cost =
        cs.mode === 3
          ? (bpu - (bpu * BigInt(cs.matchBps)) / 10000n) * units
          : mintCostBigInt(cs, cheapest.priceUnits, state.mmData.height);
      const sponsor =
        cs.mode === 3
          ? ` A sponsor pays ${cs.matchBps / 100}% of the backing, so you pay ${fmtInt(cost)} ugnot.`
          : ` It costs ${fmtInt(cost)} ugnot.`;
      $("tourStep1").innerHTML = `<span class="tour-step-num">1</span><strong>Get notes.</strong> Select <em>${escHTML(cs.symbol)}</em>, set ${fmtInt(cheapest.priceUnits)} units and press <em>Mint via Adena</em>.${sponsor}`;
      $("tourStep2").innerHTML = `<span class="tour-step-num">2</span><strong>Spend in 1 TX.</strong> Press <em>Pay ${fmtInt(cheapest.priceUnits)} ${escHTML(cheapest.symbol)} with Adena</em> on "${escHTML(cheapest.name)}". Your notes burn and the shop receives ${fmtInt(cheapest.holderOut)} ugnot.`;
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
          cofundLine = `<div class="kiosk-meta">Co-funded mint: you pay ${fmtInt(userShare)} ugnot + sponsor matches ${fmtInt(sponsorShare)} ugnot</div>`;
        }
        return `<article class="kiosk-card">
          <div class="kiosk-card-top">
            <h3>${escHTML(it.name)}</h3>
            <span class="badge-pill badge-neutral mono">${escHTML(it.symbol)}</span>
          </div>
          <p>${escHTML(it.description)}</p>
          <div class="kiosk-price">${fmtInt(it.priceUnits)} ${escHTML(it.symbol)} &rarr; ${fmtInt(it.holderOut)} ugnot</div>
          ${cofundLine}
          <div class="kiosk-meta">Rate ${fmtBps(it.rateBps)}${it.commonsOut > 0 ? ` \u00b7 Commons ${fmtInt(it.commonsOut)} ugnot` : ""} \u00b7 Sales: ${it.salesCount}</div>
          <div class="kiosk-actions">
            <button class="btn btn-primary btn-sm pay-kiosk-btn" data-item="${escHTML(it.id)}" data-send="${escHTML(sendVal)}" type="button">Pay ${fmtInt(it.priceUnits)} ${escHTML(it.symbol)} with Adena</button>
            <button class="btn btn-outline btn-sm copy-kiosk-btn" data-cmd="${escHTML(cliCmd)}" type="button">Copy gnokey CLI</button>
          </div>
        </article>`;
      })
      .join("");

    menuEl.querySelectorAll(".pay-kiosk-btn").forEach((btn) => {
      btn.addEventListener("click", () =>
        executeAdenaBuy(btn.getAttribute("data-item"), btn.getAttribute("data-send"))
      );
    });
    menuEl.querySelectorAll(".copy-kiosk-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await copyText(btn.getAttribute("data-cmd"));
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = prev;
        }, 1400);
      });
    });

    if (!kk.receipts || kk.receipts.length === 0) {
      recEl.innerHTML = `<tr><td colspan="6">No receipts recorded yet.</td></tr>`;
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
            <td class="mono-nowrap">${r.id}</td>
            <td class="mono-nowrap">${blockCell}</td>
            <td><strong>${escHTML(r.itemName)}</strong></td>
            <td class="mono-nowrap">${escHTML(r.buyer.slice(0, 10))}...${escHTML(r.buyer.slice(-6))}</td>
            <td class="num">${fmtInt(r.unitsPaid)} ${escHTML(r.symbol)}</td>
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
    state.mmData = {
      ...VERIFIED_MM_SNAPSHOT,
      series: orderedSeries(VERIFIED_MM_SNAPSHOT.series),
    };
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

    $("rpcDot").className = "pulse-dot is-sync";
    $("rpcStatus").textContent = isDefaultOnyx
      ? `Verified onyx-1 snapshot (#${fmtInt(VERIFIED_MM_SNAPSHOT.height)} \u00b7 ${SNAPSHOT_TIMESTAMP}) \u00b7 1,250,000 ugnot settled (3 receipts) \u00b7 184,850 ugnot commons \u00b7 refreshing RPC...`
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

      mmData.series = orderedSeries(mmData.series);
      state.mmData = mmData;
      state.kioskData = kkData;
      state.isLive = true;
      if (mmData.series?.length && !mmData.series.some((s) => s.symbol === state.selectedSymbol)) {
        state.selectedSymbol = mmData.series[0].symbol;
      }
      $("rpcDot").className = "pulse-dot";
      const settledVal = kkData?.totalSettledUgnot ?? mmData.totals.kioskSettledUgnot;
      const receiptCnt = kkData?.receiptCount ?? (kkData?.receipts?.length || 0);
      $("rpcStatus").textContent = `Live ${mmData.chainId} #${fmtInt(mmData.height)} \u00b7 ${fmtInt(settledVal)} ugnot paid to shops (${receiptCnt} receipts) \u00b7 ${fmtInt(mmData.totals.commonsPaidUgnot)} ugnot swept to commons`;
      syncSliderToSeries();
      renderAll();
      if (state.adenaAddr) loadBalances();
    } catch (err) {
      if (seq !== state.loadSeq) return;
      if (!state.mmData || isDefaultOnyx) {
        applyVerifiedSnapshot();
      }
      $("rpcDot").className = "pulse-dot is-warn";
      $("rpcStatus").textContent = isDefaultOnyx
        ? "Verified onyx-1 snapshot (#1,760,791) \u00b7 1,250,000 ugnot paid to shops (3 receipts) \u00b7 184,850 ugnot swept to commons"
        : `Live RPC unreachable (${err.message}) \u00b7 showing verified onyx-1 snapshot`;
    }
  }

  async function connectAdena() {
    if (!window.adena) {
      $("adenaNotice").textContent =
        "Adena browser extension not detected. Install Adena or copy the gnokey CLI command below.";
      return;
    }
    try {
      await window.adena.AddEstablish("MintMark");
      const acc = await window.adena.GetAccount();
      state.adenaAddr = acc?.data?.address || null;
      const shortAddr = state.adenaAddr
        ? `${state.adenaAddr.slice(0, 10)}...${state.adenaAddr.slice(-5)}`
        : "Connected";
      $("walletBadge").textContent = `Wallet: ${shortAddr}`;
      $("adenaBtn").textContent = state.adenaAddr ? `${state.adenaAddr.slice(0, 8)}...` : "Connected";
      if ($("kioskConnectBtn")) $("kioskConnectBtn").textContent = shortAddr;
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
      const parts = coins
        .map((c) => {
          const m = c.match(/^(\d+)(.+)$/);
          if (!m) return c;
          if (m[2] === "ugnot") return `${(Number(m[1]) / 1e6).toFixed(2)} GNOT`;
          const s = series.find((x) => x.denom === m[2]);
          return s ? `${fmtInt(m[1])} ${s.symbol}` : null;
        })
        .filter(Boolean);
      el.textContent = parts.length
        ? `Your wallet: ${parts.join(" \u00b7 ")}`
        : "Your wallet holds no GNOT or MintMark notes yet.";
    } catch (err) {
      el.textContent = `Could not read wallet balances (${err.message}).`;
    }
  }

  async function sendAdenaCall(pkg, func, args, send, memo) {
    if (!window.adena) {
      $("adenaNotice").textContent =
        "Adena wallet extension not found. Install Adena, or copy the gnokey CLI command instead.";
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
      note.textContent =
        res.status === "success"
          ? "Paid. Your receipt appears below after the next block."
          : `Adena: ${res.message || res.status}`;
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
      $("adenaNotice").textContent =
        "Adena extension not installed. Copy the gnokey CLI command below for instant execution.";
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
      const res = await sendAdenaCall(
        pkg,
        isCoFund ? "CoFundMint" : "Mint",
        args,
        `${total.toString()}ugnot`,
        `MintMark ${s.symbol}`
      );
      if (!res) return;
      $("adenaNotice").textContent =
        res.status === "success"
          ? "Minted. Balances refresh after the next block."
          : `Adena: ${res.message || res.status}`;
      setTimeout(refreshLiveRPC, 3500);
    } catch (err) {
      $("adenaNotice").textContent = `Adena transaction failed: ${err.message}`;
    }
  }

  // Event Listeners
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      setActiveTab(tab);
      if (history.replaceState) {
        history.replaceState(null, "", `#${tab}`);
      }
    });
  });

  $("brandHomeLink").addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("vaults");
    if (history.replaceState) {
      history.replaceState(null, "", "#vaults");
    }
  });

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
  $("refreshBtnQuick").addEventListener("click", refreshLiveRPC);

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
    await copyText(text);
    $("copyCliBtn").textContent = "Copied!";
    setTimeout(() => {
      $("copyCliBtn").textContent = "Copy CLI";
    }, 1400);
  });

  $("adenaBtn").addEventListener("click", connectAdena);
  if ($("kioskConnectBtn")) $("kioskConnectBtn").addEventListener("click", connectAdena);
  $("adenaMintBtn").addEventListener("click", executeAdenaMint);
  window.addEventListener("resize", drawDecayChart);

  // URL params & hash initialization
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

  const hashTab = (window.location.hash || "").replace(/^#/, "");
  if (["vaults", "lab", "kiosk", "proofs"].includes(hashTab)) {
    setActiveTab(hashTab);
  }

  // Render verified snapshot immediately (0ms), then refresh live RPC in background.
  if (state.network === "onyx" && state.deployAddr === DEFAULT_V2_ADDR) {
    applyVerifiedSnapshot();
  }
  refreshLiveRPC();
})();

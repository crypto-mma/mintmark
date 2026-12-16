(() => {
  const DEFAULT_V2_ADDR = "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2";
  const RPC_TIMEOUT_MS = 6000;
  const SNAPSHOT_TIMESTAMP = "2026-12-10 15:26 UTC";
  const PREFERRED_ORDER = ["freigeld", "brew", "grant", "flash"];

  const SERIES_META = {
    freigeld: { code: "01", ledgerTag: "DEMURRAGE ACTIVE" },
    brew: { code: "02", ledgerTag: "CO-FUNDED RESERVE" },
    grant: { code: "03", ledgerTag: "CIVIC STIPEND" },
    flash: { code: "04", ledgerTag: "60% FLOOR ACTIVE" },
  };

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
      id: "adena-freigeld",
      label: 'Adena Mint("freigeld", 100)',
      height: 1760402,
      gasUsed: 13925433,
      storageFee: "120,200 ugnot",
      outcome: "Paid exact demurrage price 98,820 ugnot (0 refund) and swept 8,850 ugnot accrued decay to commons",
      txHash: "n+F86KTAlpL75IeJqRZmLurnc+f0RrOTD1IlTDp8SFU=",
      defaultOpen: false,
      events: [
        {
          kind: "realm",
          name: "MintMarkNotesMinted",
          pkg: "mintmark/v2",
          attrs: [
            ["symbol", "freigeld"],
            ["recipient", "g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2"],
            ["units", "100"],
            ["backing", "98,820 ugnot"],
            ["refund", "0 ugnot"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Vault Deposit)",
          pkg: "bank",
          attrs: [
            ["coins", "98,820 ugnot"],
            ["from", "g1a65hl...w39a2 -> mintmark/v2 (g17s7j...n4pj)"],
            ["vault", 'cur.Sub("s/freigeld") g1d5vezr6kuap6xfddwvxd4y2z79zw3aze3nlavx'],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Commons Sweep)",
          pkg: "bank",
          attrs: [
            ["coins", "8,850 ugnot"],
            ["from", 'cur.Sub("s/freigeld") g1d5vez...nlavx'],
            ["to", "commons g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864"],
          ],
        },
      ],
    },
    {
      id: "adena-grant",
      label: 'Adena Mint("grant", 100)',
      height: 1760407,
      gasUsed: 13277454,
      storageFee: "120,200 ugnot",
      outcome: "Paid 100,000 ugnot into grant sub-vault and minted 100 native grant notes to Chrome Adena wallet",
      txHash: "COlga9tG8nO7xS/2ErcwazU7SSN+DaF3gSxEw5dhCy0=",
      defaultOpen: false,
      events: [
        {
          kind: "realm",
          name: "MintMarkNotesMinted",
          pkg: "mintmark/v2",
          attrs: [
            ["symbol", "grant"],
            ["recipient", "g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2"],
            ["units", "100"],
            ["backing", "100,000 ugnot"],
            ["refund", "0 ugnot"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Vault Deposit)",
          pkg: "bank",
          attrs: [
            ["coins", "100,000 ugnot"],
            ["from", "g1a65hl...w39a2 -> mintmark/v2 (g17s7j...n4pj)"],
            ["vault", 'cur.Sub("s/grant") g1uslrfh0f26zufez8dzj33dd9uwqr955hwcekzv'],
          ],
        },
      ],
    },
    {
      id: "adena-brew",
      label: 'Adena CoFundMint("brew", 100)',
      height: 1760410,
      gasUsed: 13396206,
      storageFee: "120,000 ugnot",
      outcome: "Paid 50,000 ugnot + 50,000 ugnot sponsor match from brew pool, minting 100 merchant-only brew notes",
      txHash: "sw22ip2PuYgsB9HSsFcYVO+jV0yxtbvCDmzVDcGyszA=",
      defaultOpen: false,
      events: [
        {
          kind: "realm",
          name: "MintMarkNotesCoFunded",
          pkg: "mintmark/v2",
          attrs: [
            ["symbol", "brew"],
            ["recipient", "g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2"],
            ["units", "100"],
            ["user_paid", "50,000 ugnot"],
            ["sponsor_match", "50,000 ugnot"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Vault Deposit)",
          pkg: "bank",
          attrs: [
            ["coins", "50,000 ugnot"],
            ["from", "g1a65hl...w39a2 -> mintmark/v2 (g17s7j...n4pj)"],
            ["vault", 'cur.Sub("s/brew") g1ka7wsx50ew29mf9xf34w7jj2uyc2yypqavnp0z'],
          ],
        },
      ],
    },
    {
      id: "kiosk-buy-mead",
      label: '1-Tx Kiosk Buy("mead")',
      height: 1745624,
      gasUsed: 16426170,
      storageFee: "294,700 ugnot",
      outcome: "500 brew burned and 500,000 ugnot settled to issuer-bound shop address in 1 TX (0 approve calls)",
      txHash: "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=",
      defaultOpen: true,
      events: [
        {
          kind: "bank",
          name: "/bank.TransferEvent (1-TX Note Attach & Burn Return)",
          pkg: "bank",
          attrs: [
            ["coins", "500/gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:brew"],
            ["route", "buyer g1exf7...m8a2 -> kiosk g1eknp...dgl7 -> mintmark/v2 g17s7j...n4pj (RemoveCoin)"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Issuer-Bound Shop Payout)",
          pkg: "bank",
          attrs: [
            ["coins", "500,000 ugnot"],
            ["from", 'cur.Sub("s/brew") g1ka7wsx50ew29mf9xf34w7jj2uyc2yypqavnp0z'],
            ["payout_to", "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd"],
          ],
        },
        {
          kind: "realm",
          name: "MintMarkMerchantSettled",
          pkg: "mintmark/v2",
          attrs: [
            ["symbol", "brew"],
            ["merchant_realm", "g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7"],
            ["payout_to", "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd"],
            ["units", "500"],
            ["payout", "500,000 ugnot"],
            ["commons", "0 ugnot"],
          ],
        },
        {
          kind: "realm",
          name: "MintMarkKioskPurchase",
          pkg: "mintmark_kiosk/v2",
          attrs: [
            ["receipt_id", "1"],
            ["item_id", "mead"],
            ["buyer", "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2"],
            ["merchant", "g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd"],
            ["symbol", "brew"],
            ["units", "500"],
            ["ugnot_settled", "500,000 ugnot"],
          ],
        },
      ],
    },
    {
      id: "late-mint-flash",
      label: 'Late Demurrage Mint("flash", 100)',
      height: 1745637,
      gasUsed: 13718523,
      storageFee: "119,900 ugnot",
      outcome: "Kept 78,000 ugnot current backing, refunded 22,000 ugnot change, swept 100,000 ugnot decay to commons",
      txHash: "TfKb021ffLCQLAA2ApdPKu84fCfDvjv+wEP2dle0780=",
      defaultOpen: false,
      events: [
        {
          kind: "realm",
          name: "MintMarkNotesMinted",
          pkg: "mintmark/v2",
          attrs: [
            ["symbol", "flash"],
            ["recipient", "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2"],
            ["units", "100"],
            ["backing", "78,000 ugnot"],
            ["refund", "22,000 ugnot"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Current-Value Backing + Instant Refund)",
          pkg: "bank",
          attrs: [
            ["sent", "100,000 ugnot"],
            ["locked_vault", '78,000 ugnot -> cur.Sub("s/flash") g1fu6q9y9jlhxvdh0xfr7454unmtns6u0fwhuqgl'],
            ["refund_to_caller", "22,000 ugnot -> g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (Commons Sweep)",
          pkg: "bank",
          attrs: [
            ["coins", "100,000 ugnot"],
            ["from", 'cur.Sub("s/flash") g1fu6q9...huqgl'],
            ["to", "commons g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864"],
          ],
        },
      ],
    },
    {
      id: "floor-redeem-flash",
      label: 'Post-Expiry Floor Redeem("flash", 100)',
      height: 1745648,
      gasUsed: 13237234,
      storageFee: "120,100 ugnot",
      outcome: "Paid 60,000 ugnot at permanent 60% floor after expiry and swept 64,000 ugnot decay to commons",
      txHash: "DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U=",
      defaultOpen: false,
      events: [
        {
          kind: "bank",
          name: "/bank.TransferEvent (Note Burn Return)",
          pkg: "bank",
          attrs: [
            ["coins", "100/gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:flash"],
            ["from", "g1exf7...m8a2 -> mintmark/v2 g17s7j...n4pj (RemoveCoin)"],
          ],
        },
        {
          kind: "bank",
          name: "/bank.TransferEvent (60% Floor Payout + Commons Sweep)",
          pkg: "bank",
          attrs: [
            ["holder_payout", "60,000 ugnot -> g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2"],
            ["commons_sweep", "64,000 ugnot -> g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864"],
            ["vault", 'cur.Sub("s/flash") g1fu6q9y9jlhxvdh0xfr7454unmtns6u0fwhuqgl'],
          ],
        },
        {
          kind: "realm",
          name: "MintMarkNotesRedeemed",
          pkg: "mintmark/v2",
          attrs: [
            ["symbol", "flash"],
            ["holder", "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2"],
            ["units", "100"],
            ["payout", "60,000 ugnot"],
            ["commons", "64,000 ugnot"],
            ["rate_bps", "6000 (60.0% floor)"],
          ],
        },
      ],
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
    refreshResetTimer: null,
    proofDrawerOpen: Object.fromEntries(VERIFIED_PROOFS.map((p) => [p.id, Boolean(p.defaultOpen)])),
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

  function seriesCodeFor(symbol, idx) {
    if (SERIES_META[symbol]) return SERIES_META[symbol].code;
    return String(idx + 1).padStart(2, "0");
  }

  function seriesLedgerTag(s, qNow) {
    if (s.mode === 2) {
      return qNow.atFloor ? `${fmtBps(s.floorBps)} FLOOR ACTIVE` : "DEMURRAGE ACTIVE";
    }
    if (s.mode === 3) return "CO-FUNDED RESERVE";
    return qNow.expired ? "WINDOW EXPIRED" : "CIVIC STIPEND";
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

  function shortAddr(addr) {
    if (!addr || addr.length < 14) return addr || "";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`.toUpperCase();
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

    document.querySelectorAll(".footer-link").forEach((link) => {
      const active = link.getAttribute("data-tab") === next;
      link.classList.toggle("is-active", active);
    });
  }

  // Precision Dark-Stage SVG Curve matching Stitch 01-mintmark.png with exact BigInt quotes.
  function renderDecaySvg() {
    const svg = $("decaySvg");
    const s = selectedSeries();
    if (!svg || !s) return;

    const { start, end } = sliderRangeForSeries(s);
    const span = Math.max(1, end - start);

    const xLeft = 38;
    const xRight = 386;
    const yTop = 20;
    const yFloor = 110;
    const yBase = 138;

    const isDemurrage = s.mode === 2;
    const minRate = isDemurrage ? s.floorBps : 0;
    const maxRate = 10000;
    const rateSpan = Math.max(1, maxRate - minRate);

    const xForHeight = (blk) => {
      const clamped = Math.max(start, Math.min(end, blk));
      return xLeft + ((clamped - start) / span) * (xRight - xLeft);
    };

    const yForRate = (rateBps) => {
      const clamped = Math.max(minRate, Math.min(maxRate, Number(rateBps)));
      return yTop + ((maxRate - clamped) / rateSpan) * (yFloor - yTop);
    };

    const steps = 64;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const blk = Math.round(start + (i / steps) * span);
      const q = quoteBigInt(s, 1, blk);
      pts.push({
        x: xForHeight(blk),
        y: yForRate(q.rateBps),
      });
    }

    const lineD = pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L ${xRight.toFixed(1)} ${yBase} L ${xLeft.toFixed(1)} ${yBase} Z`;

    const curQ = quoteBigInt(s, 1, state.simHeight);
    const curX = xForHeight(state.simHeight);
    const curY = yForRate(curQ.rateBps);

    const yMid = (yTop + yFloor) / 2;
    const midLabel = isDemurrage ? `${Math.round((10000 + s.floorBps) / 200)}%` : "50%";
    const botLabel = isDemurrage ? `${Math.round(s.floorBps / 100)}%` : "0%";

    let expiryLine = "";
    if (s.expiryHeight > start && s.expiryHeight < end) {
      const expX = xForHeight(s.expiryHeight).toFixed(1);
      expiryLine = `<line x1="${expX}" x2="${expX}" y1="${yTop}" y2="${yBase}" stroke="#707973" stroke-dasharray="2 3" stroke-width="1" />`;
    }

    svg.innerHTML = `
      <line x1="${xLeft}" x2="${xRight}" y1="${yTop}" y2="${yTop}" stroke="#3f4241" stroke-dasharray="3 3" stroke-width="1" />
      <line x1="${xLeft}" x2="${xRight}" y1="${yMid}" y2="${yMid}" stroke="#3f4241" stroke-dasharray="3 3" stroke-width="1" />
      <line x1="${xLeft}" x2="${xRight}" y1="${yFloor}" y2="${yFloor}" stroke="${isDemurrage ? "#ebc16e" : "#3f4241"}" stroke-dasharray="${isDemurrage ? "4 2" : "3 3"}" stroke-width="1" />
      <line x1="${xLeft}" x2="${xRight}" y1="${yBase}" y2="${yBase}" stroke="#525755" stroke-width="1" />
      <text x="4" y="${yTop + 4}" fill="#e1e3e1" font-family="JetBrains Mono, monospace" font-size="9.5">100%</text>
      <text x="4" y="${yMid + 4}" fill="#e1e3e1" font-family="JetBrains Mono, monospace" font-size="9.5">${midLabel}</text>
      <text x="4" y="${yFloor + 4}" fill="${isDemurrage ? "#fdd17d" : "#e1e3e1"}" font-family="JetBrains Mono, monospace" font-size="9.5">${botLabel}</text>
      ${expiryLine}
      <path d="${areaD}" fill="#0e4a36" fill-opacity="0.52" />
      <path d="${lineD}" stroke="#9ad3b8" stroke-width="2.2" fill="none" />
      <line x1="${curX.toFixed(1)}" x2="${curX.toFixed(1)}" y1="${yTop}" y2="${yBase}" stroke="#fdd17d" stroke-dasharray="2 2" stroke-width="1.2" />
      <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="4.8" fill="#fdd17d" stroke="#003222" stroke-width="1.6" />
    `;
  }

  function renderProofs() {
    const el = $("proofRows");
    if (el) {
      el.innerHTML = VERIFIED_PROOFS.map((p) => {
        const isOpen = Boolean(state.proofDrawerOpen[p.id]);
        const evRows = (p.events || [])
          .map((ev) => {
            const attrsHtml = (ev.attrs || [])
              .map(
                ([k, v]) =>
                  `<span class="tx-attr-pair"><span class="tx-attr-k">${escHTML(k)}=</span><span class="tx-attr-v">${escHTML(v)}</span></span>`
              )
              .join("");
            return `<div class="tx-event-row ${ev.kind === "bank" ? "is-bank" : ""}">
              <div class="tx-event-head">
                <span class="tx-event-name">${escHTML(ev.name)}</span>
                <span class="tx-event-pkg">${escHTML(ev.pkg)}</span>
              </div>
              <div class="tx-event-attrs">${attrsHtml}</div>
            </div>`;
          })
          .join("");

        return `<article class="proof-item" data-proof-id="${escHTML(p.id)}">
          <div class="proof-row-main">
            <div class="proof-title-cell">
              <strong class="proof-name">${escHTML(p.label)}</strong>
              <span class="proof-gas-sub tabular-nums">Gas ${fmtInt(p.gasUsed)} &middot; Storage ${escHTML(p.storageFee)}</span>
            </div>
            <div class="proof-block-cell tabular-nums">#${fmtInt(p.height)}</div>
            <div class="proof-outcome-cell">${escHTML(p.outcome)}</div>
            <div class="proof-link-cell">
              <a class="inline-link" href="${gnoScanTxURL(p.txHash)}" target="_blank" rel="noopener">GnoScan &nearr;</a>
            </div>
          </div>
          <details class="tx-events-drawer" data-proof-id="${escHTML(p.id)}"${isOpen ? " open" : ""}>
            <summary class="tx-events-summary">
              <span class="tx-events-toggle-left">
                <span class="tx-events-caret" aria-hidden="true">&#9656;</span>
                <span>Inspect Events</span>
              </span>
              <span class="tx-events-count-pill tabular-nums">${(p.events || []).length} On-Chain Events</span>
            </summary>
            <div class="tx-events-body">
              <div class="tx-events-meta">
                <div class="tx-events-meta-left tabular-nums">
                  <span>Block #${fmtInt(p.height)}</span>
                  <span>TX: <code class="tx-hash-code">${escHTML(p.txHash)}</code></span>
                </div>
                <a class="inline-link" href="${gnoScanTxURL(p.txHash)}" target="_blank" rel="noopener">Verify on GnoScan &nearr;</a>
              </div>
              <div class="tx-events-list">${evRows}</div>
            </div>
          </details>
        </article>`;
      }).join("");

      el.querySelectorAll(".tx-events-drawer").forEach((drawer) => {
        drawer.addEventListener("toggle", () => {
          const id = drawer.getAttribute("data-proof-id");
          if (id) state.proofDrawerOpen[id] = drawer.open;
        });
      });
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
      list.forEach((s, idx) => {
        const selected = s.symbol === state.selectedSymbol;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `ledger-row ${selected ? "is-selected" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", selected ? "true" : "false");
        btn.setAttribute("data-symbol", s.symbol);

        const qNow = quoteBigInt(s, 1, mm.height);
        const code = seriesCodeFor(s.symbol, idx);
        const tag = seriesLedgerTag(s, qNow);
        const ratioTxt = solvencyRatioLabel(s);

        btn.innerHTML = `
          <div class="ledger-row-left">
            <div class="ledger-row-title">${escHTML(s.symbol)} &middot; ${escHTML(s.title)}</div>
            <div class="ledger-row-sub">SERIES ${escHTML(code)} &middot; ${escHTML(tag)} &middot; ${fmtInt(s.liveSupply)} LIVE</div>
          </div>
          <div class="ledger-row-right">
            <div class="ledger-row-vault tabular-nums">${fmtInt(s.vaultUgnot)} ugnot</div>
            <div class="ledger-row-solvency tabular-nums">Solvency ${escHTML(ratioTxt)}</div>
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
      ? "100%+"
      : `${solventCount}/${mm.series.length}`;
    $("kpiSeries").textContent = String(mm.series.length);
    $("kpiProofs").textContent = String(VERIFIED_PROOFS.length);
    $("ledgerUpdatedBlock").textContent = `Updated Block #${fmtInt(mm.height)}`;

    const settledUgnot = kk?.totalSettledUgnot ?? mm.totals.kioskSettledUgnot;
    const receiptCount = kk?.receiptCount ?? (kk?.receipts?.length || 0);
    const itemCount = kk?.items?.length || 0;

    $("kpiSettled").textContent = `${fmtInt(settledUgnot)} ugnot`;
    $("kpiCommons").textContent = `${fmtInt(mm.totals.commonsPaidUgnot)} ugnot`;
    $("kioskKpiItems").textContent = String(itemCount);
    $("kioskKpiReceipts").textContent = String(receiptCount);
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

    const list = mm.series || [];
    const idx = Math.max(0, list.findIndex((x) => x.symbol === s.symbol));
    const code = seriesCodeFor(s.symbol, idx);
    const serialSupply = String(s.liveSupply).padStart(5, "0");

    const q = quoteBigInt(s, state.simUnits, state.simHeight);
    const rateTxt = q.expired ? "EXPIRED" : fmtBps(q.rateBps) + (q.atFloor ? " (floor)" : "");

    // Update Engraved Sovereign Bearer Certificate
    $("featuredNoteEyebrow").textContent = `Bearer Certificate \u00b7 Gno.land`;
    $("featuredNoteTitle").textContent = `${s.title} \u00b7 Series ${code}`;
    $("featuredSerial").textContent = `MM-${code}-${serialSupply}`;
    $("featuredBackingTag").textContent = s.solvent ? "100% GNOT BACKED" : "CHECK SOLVENCY";
    $("featuredValueLabel").textContent =
      state.simUnits === 100
        ? "Live Redeemable Value"
        : `Live Redeemable Value (${fmtInt(state.simUnits)} ${s.symbol})`;
    $("featuredNoteValue").textContent = `${fmtInt(q.holder)} ugnot`;
    $("featuredFaceMeta").textContent = `Face ${fmtInt(q.gross)} ugnot \u00b7 Rate ${rateTxt} \u00b7 100% GNOT Backed`;

    $("sealSeriesNum").textContent = code;
    $("sealStatus").textContent = s.solvent ? "SOLVENT" : "AUDIT";
    const issuerEl = $("featuredIssuerMeta");
    issuerEl.textContent = "";
    const issuerParts = [
      "ISSUER: GNO.LAND/",
      "R/",
      `${shortAddr(state.deployAddr)}/`,
      `MINTMARK${state.isV2 ? "/V2" : ""}`,
      ` \u00b7 S/${s.symbol.toUpperCase()}`,
    ];
    issuerParts.forEach((part, idx) => {
      if (idx > 0 && idx < 4) issuerEl.appendChild(document.createElement("wbr"));
      issuerEl.appendChild(document.createTextNode(part));
    });
    $("featuredBlockMeta").textContent = `BLOCK #${fmtInt(state.simHeight)}`;

    $("gnowebSeriesLink").href = webURL(net, state.mmPkg, `s/${s.symbol}`);

    // Update Deep Pine Demurrage Simulator
    $("simEyebrow").textContent =
      s.mode === 2
        ? "Gesell Velocity Curve"
        : s.mode === 3
        ? "Co-Funded Merchant Reserve"
        : "Expiring Stipend Curve";
    $("simFloorLabel").textContent = s.mode === 2 ? "FLOOR" : s.mode === 3 ? "MATCH" : "BACKING";
    $("simFloorVal").textContent =
      s.mode === 2
        ? fmtBps(s.floorBps)
        : s.mode === 3
        ? fmtBps(s.matchBps)
        : "100.0%";

    $("simBlockValue").textContent = `#${fmtInt(state.simHeight)}`;
    $("simRateValue").textContent = q.expired ? "0.0%" : fmtBps(q.rateBps);

    $("simHolder").textContent = `${fmtInt(q.holder)} ugnot`;
    $("simRateSub").textContent = `${rateTxt} of ${fmtInt(q.gross)} face`;
    $("simCommons").textContent = `${fmtInt(q.commons)} ugnot`;
    $("simCommonsSub").textContent =
      s.mode === 2
        ? `${fmtInt(s.totalCommonsPaid)} swept (${s.symbol})`
        : s.mode === 3
        ? `Pool ${fmtInt(s.matchPoolUgnot)} ugnot`
        : "Zero demurrage";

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
        cli = [
          `# Minting closed after ExpiryHeight; redeem at ${fmtBps(s.floorBps)} floor forever:`,
          `gnokey maketx call \\`,
          `  -pkgpath "${pkg}" \\`,
          `  -func Redeem -args "${s.symbol}" \\`,
          `  -send "${unitsBig.toString()}${s.denom}" \\`,
          `  -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast \\`,
          `  -chainid ${net.chainId} -remote ${net.rpc} <key>`,
        ].join("\n");
      } else {
        mintBtn.textContent = s.reclaimed ? "Series Reclaimed" : "Series Expired";
        cli = s.reclaimed
          ? `# Series ${s.symbol} has been reclaimed.`
          : [
              `# Series ${s.symbol} expired; issuer can reclaim unspent backing:`,
              `gnokey maketx call \\`,
              `  -pkgpath "${pkg}" \\`,
              `  -func ReclaimExpired -args "${s.symbol}" \\`,
              `  -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast \\`,
              `  -chainid ${net.chainId} -remote ${net.rpc} <issuer-key>`,
            ].join("\n");
      }
    } else if (s.mode === 3) {
      mintBtn.disabled = false;
      const unitSponsor = (backingBig * BigInt(s.matchBps)) / 10000n;
      const pay = (backingBig - unitSponsor) * unitsBig;
      cli = [
        `gnokey maketx call \\`,
        `  -pkgpath "${pkg}" \\`,
        `  -func CoFundMint -args "${s.symbol}" -args "" \\`,
        `  -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 \\`,
        `  -broadcast -chainid ${net.chainId} \\`,
        `  -remote ${net.rpc} <key>`,
      ].join("\n");
      mintBtn.textContent = `Co-Fund Mint ${fmtInt(state.simUnits)} ${s.symbol} via Adena`;
    } else {
      mintBtn.disabled = false;
      const pay = mintCostBigInt(s, state.simUnits, state.simHeight);
      const unitsArg = state.isV2 ? ` -args "${unitsBig.toString()}"` : "";
      cli = [
        `gnokey maketx call \\`,
        `  -pkgpath "${pkg}" \\`,
        `  -func Mint -args "${s.symbol}" -args ""${unitsArg} \\`,
        `  -send ${pay.toString()}ugnot -gas-fee 100000ugnot -gas-wanted 25000000 \\`,
        `  -broadcast -chainid ${net.chainId} \\`,
        `  -remote ${net.rpc} <key>`,
      ].join("\n");
      mintBtn.textContent = `Mint ${fmtInt(state.simUnits)} ${s.symbol} via Adena`;
    }
    $("cliSnippet").querySelector("code").textContent = cli;

    // Selected Vault Audit Table
    $("auditHeading").textContent = `Selected Vault Audit: ${s.symbol}`;
    const auditRows = [
      ["Isolated Sub-Vault", s.subAddr, true],
      ["Native Coin Denom", s.denom, true],
      ["Vault Balance", `${fmtInt(s.vaultUgnot)} ugnot (solvency ${solvencyRatioLabel(s)})`, true],
      ["Circulating Supply", `${fmtInt(s.liveSupply)} / ${fmtInt(s.maxSupply)} ${s.symbol} (liability ${fmtInt(s.liabilityUgnot)} ugnot)`, true],
      ["Commons Swept", `${fmtInt(s.totalCommonsPaid)} ugnot \u00b7 ${s.commonsAddr}`, true],
      ["Settlement Policy", s.merchantOnly ? "Merchant-only (allowlisted kiosk; direct EOA Redeem blocked)" : "Open (direct Redeem or 1-TX kiosk settlement)", false],
    ];
    $("auditRows").innerHTML = auditRows
      .map(([k, v, mono]) => `<tr><th>${escHTML(k)}</th><td class="${mono ? "mono-break" : ""}">${escHTML(v)}</td></tr>`)
      .join("");

    renderLabMatrices(mm, s);
    renderDecaySvg();
  }

  function renderKiosk(kk, net) {
    const menuEl = $("kioskMenu");
    const recEl = $("receiptRows");
    if (!menuEl || !recEl) return;

    if (!kk || !kk.items || kk.items.length === 0) {
      menuEl.innerHTML = `<div class="editorial-card"><p class="section-sub">Kiosk menu unavailable for this namespace. Switch to Onyx Testnet to inspect the live menu.</p></div>`;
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
            <span class="kiosk-symbol-tag">${escHTML(it.symbol)}</span>
          </div>
          <p>${escHTML(it.description)}</p>
          <div class="kiosk-price tabular-nums">${fmtInt(it.priceUnits)} ${escHTML(it.symbol)} &rarr; ${fmtInt(it.holderOut)} ugnot</div>
          ${cofundLine}
          <div class="kiosk-meta tabular-nums">Rate ${fmtBps(it.rateBps)}${it.commonsOut > 0 ? ` \u00b7 Commons ${fmtInt(it.commonsOut)} ugnot` : ""} \u00b7 Sales: ${it.salesCount}</div>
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

  function setRefreshButtonsState(mode, chainId, height) {
    const quickBtn = $("refreshBtnQuick");
    const mainBtn = $("refreshBtn");
    if (state.refreshResetTimer) {
      clearTimeout(state.refreshResetTimer);
      state.refreshResetTimer = null;
    }
    if (mode === "loading") {
      if (quickBtn) {
        quickBtn.disabled = true;
        quickBtn.textContent = `Refreshing ${chainId}...`;
      }
      if (mainBtn) {
        mainBtn.disabled = true;
        mainBtn.textContent = `Refreshing ${chainId}...`;
      }
    } else if (mode === "synced") {
      const tag = `Synced #${fmtInt(height)}`;
      if (quickBtn) {
        quickBtn.disabled = false;
        quickBtn.textContent = tag;
      }
      if (mainBtn) {
        mainBtn.disabled = false;
        mainBtn.textContent = tag;
      }
      state.refreshResetTimer = setTimeout(() => {
        if (quickBtn) quickBtn.textContent = "Refresh RPC";
        if (mainBtn) mainBtn.textContent = "Refresh Live RPC";
        state.refreshResetTimer = null;
      }, 2600);
    } else {
      if (quickBtn) {
        quickBtn.disabled = false;
        quickBtn.textContent = "Refresh RPC";
      }
      if (mainBtn) {
        mainBtn.disabled = false;
        mainBtn.textContent = "Refresh Live RPC";
      }
    }
  }

  async function refreshLiveRPC(isManual = false) {
    const seq = ++state.loadSeq;
    const net = NETWORKS[state.network];
    state.deployAddr = $("deployAddrInput").value.trim() || DEFAULT_V2_ADDR;
    const isDefaultOnyx = state.network === "onyx" && state.deployAddr === DEFAULT_V2_ADDR;

    if (isDefaultOnyx && !state.mmData) {
      applyVerifiedSnapshot();
    }

    if (isManual) {
      setRefreshButtonsState("loading", net.chainId, 0);
    }

    $("rpcDot").className = "status-dot is-sync";
    $("rpcStatus").textContent = isManual
      ? `Refreshing ${net.chainId}...`
      : isDefaultOnyx
      ? `Verified onyx-1 #${fmtInt(VERIFIED_MM_SNAPSHOT.height)} (${SNAPSHOT_TIMESTAMP}) \u00b7 1,250,000 ugnot settled (3 receipts) \u00b7 184,850 ugnot commons \u00b7 syncing RPC...`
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
      $("rpcDot").className = "status-dot";
      const settledVal = kkData?.totalSettledUgnot ?? mmData.totals.kioskSettledUgnot;
      const receiptCnt = kkData?.receiptCount ?? (kkData?.receipts?.length || 0);
      $("rpcStatus").textContent = `Live ${mmData.chainId} #${fmtInt(mmData.height)} \u00b7 ${fmtInt(settledVal)} ugnot settled (${receiptCnt} receipts) \u00b7 ${fmtInt(mmData.totals.commonsPaidUgnot)} ugnot commons`;
      setRefreshButtonsState(isManual ? "synced" : "idle", mmData.chainId, mmData.height);
      syncSliderToSeries();
      renderAll();
      if (state.adenaAddr) loadBalances();
    } catch (err) {
      if (seq !== state.loadSeq) return;
      if (!state.mmData || isDefaultOnyx) {
        applyVerifiedSnapshot();
      }
      setRefreshButtonsState("idle", net.chainId, 0);
      $("rpcDot").className = "status-dot is-warn";
      $("rpcStatus").textContent = isDefaultOnyx
        ? "Verified onyx-1 #1,760,791 \u00b7 1,250,000 ugnot paid to shops (3 receipts) \u00b7 184,850 ugnot commons"
        : `Live RPC unreachable (${err.message}) \u00b7 showing verified onyx-1 snapshot`;
    }
  }

  async function connectAdena() {
    if (!window.adena) {
      $("adenaNotice").textContent =
        "Adena browser extension not detected. Install Adena or copy the gnokey CLI command in the simulator.";
      return;
    }
    try {
      await window.adena.AddEstablish("MintMark");
      const acc = await window.adena.GetAccount();
      state.adenaAddr = acc?.data?.address || null;
      const shortA = state.adenaAddr
        ? `${state.adenaAddr.slice(0, 10)}...${state.adenaAddr.slice(-5)}`
        : "Connected";
      $("walletBadge").textContent = `Wallet: ${shortA}`;
      $("adenaBtn").textContent = state.adenaAddr ? `${state.adenaAddr.slice(0, 8)}...` : "Connected";
      if ($("kioskConnectBtn")) $("kioskConnectBtn").textContent = shortA;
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
        "Adena extension not installed. Copy the gnokey CLI command in the simulator for instant execution.";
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
  function bindTabSwitch(el) {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const tab = el.getAttribute("data-tab");
      setActiveTab(tab);
      if (history.replaceState) {
        history.replaceState(null, "", `#${tab}`);
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  document.querySelectorAll(".nav-tab").forEach(bindTabSwitch);
  document.querySelectorAll(".footer-link").forEach(bindTabSwitch);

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

  $("refreshBtn").addEventListener("click", () => refreshLiveRPC(true));
  $("refreshBtnQuick").addEventListener("click", () => refreshLiveRPC(true));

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

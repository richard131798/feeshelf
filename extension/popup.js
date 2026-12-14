/* FeeShelf MV3 Popup — 100% Local 2026 Fee Engine (Matches src/data/marketplaces.ts SSOT) */
(function () {
  'use strict';

  const MARKETPLACES = [
    { id: 'depop', name: 'Depop', calcPath: '/depop-fee-calculator/', color: '#EF4444' },
    { id: 'shopify', name: 'Shopify', calcPath: '/shopify-fee-calculator/', color: '#00875A' },
    { id: 'mercari', name: 'Mercari', calcPath: '/mercari-fee-calculator/', color: '#635BFF' },
    { id: 'etsy', name: 'Etsy', calcPath: '/etsy-fee-calculator/', color: '#F56400' },
    { id: 'ebay', name: 'eBay', calcPath: '/ebay-fee-calculator/', color: '#0064D2' },
    { id: 'amazon', name: 'Amazon', calcPath: '/amazon-fee-calculator/', color: '#FF9900' },
    { id: 'poshmark', name: 'Poshmark', calcPath: '/poshmark-fee-calculator/', color: '#9F1239' },
  ];

  const MONTHLY_ORDERS_DEFAULT = 20;

  let mode = 'forward'; // 'forward' | 'reverse'
  let detectedPlatform = '';

  const els = {
    modeForward: document.getElementById('mode-forward'),
    modeReverse: document.getElementById('mode-reverse'),
    detectBanner: document.getElementById('detect-banner'),
    detectText: document.getElementById('detect-text'),
    primaryLabel: document.getElementById('primary-label'),
    inpPrimary: document.getElementById('inp-primary'),
    inpCogs: document.getElementById('inp-cogs'),
    inpShip: document.getElementById('inp-ship'),
    inpTax: document.getElementById('inp-tax'),
    optEtsyOffsite: document.getElementById('opt-etsy-offsite'),
    optEbaySneakers: document.getElementById('opt-ebay-sneakers'),
    optAmazonPro: document.getElementById('opt-amazon-pro'),
    optPoshShip: document.getElementById('opt-posh-ship'),
    resultsTitle: document.getElementById('results-title'),
    resultsSpread: document.getElementById('results-spread'),
    resultsList: document.getElementById('results-list'),
    openFullLink: document.getElementById('open-full-link'),
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtUsd(n, showPlus) {
    const neg = n < 0;
    const prefix = neg ? '-$' : (showPlus && n > 0 ? '+$' : '$');
    return prefix + Math.abs(n).toFixed(2);
  }

  function evalQuickProfit(id, input) {
    const salePrice = Math.max(0, input.salePrice);
    const buyerShipping = 0;
    const sellerShippingCost = Math.max(0, input.sellerShippingCost || 0);
    const cogs = Math.max(0, input.cogs || 0);
    const taxMult = 1 + Math.max(0, Math.min(15, input.salesTaxPct || 0)) / 100;
    const monthlyOrders = MONTHLY_ORDERS_DEFAULT;

    const gross = salePrice + buyerShipping;
    const taxGross = gross * taxMult;
    let fees = 0;

    if (id === 'ebay') {
      const pct = input.ebaySneakers && salePrice >= 150 ? 0.08 : 0.136;
      fees = taxGross * pct + (taxGross <= 10 ? 0.3 : 0.4);
    } else if (id === 'etsy') {
      fees = 0.2 + gross * 0.065 + taxGross * 0.03 + 0.25 + (input.etsyOffsiteAds ? Math.min(100, gross * 0.15) : 0);
    } else if (id === 'poshmark') {
      fees = salePrice < 15 ? 2.95 : salePrice * 0.2;
    } else if (id === 'mercari') {
      fees = gross * 0.1;
    } else if (id === 'depop') {
      fees = taxGross * 0.033 + 0.45;
    } else if (id === 'amazon') {
      fees = Math.max(0.3, gross * 0.15) + (input.amazonProPlan ? 39.99 / monthlyOrders : 0.99);
    } else if (id === 'shopify') {
      fees = taxGross * 0.029 + 0.3 + 39 / monthlyOrders;
    }

    const effShip = id === 'poshmark' && input.poshmarkBuyerPaysShip ? 0 : sellerShippingCost;
    return gross - fees - effShip - cogs;
  }

  function solveTargetPrice(id, input, targetProfit) {
    let lo = 0;
    let hi = Math.max(100, (input.cogs + input.sellerShippingCost + targetProfit) * 3 + 50);
    for (let i = 0; i < 36; i++) {
      const mid = (lo + hi) / 2;
      const test = evalQuickProfit(id, { ...input, salePrice: mid });
      if (test < targetProfit) lo = mid;
      else hi = mid;
    }
    return round2(hi);
  }

  function calcMarketplace(m, input) {
    const salePrice = Math.max(0, Number(input.salePrice) || 0);
    const sellerShippingCost = Math.max(0, Number(input.sellerShippingCost) || 0);
    const cogs = Math.max(0, Number(input.cogs) || 0);
    const salesTaxPct = Math.max(0, Math.min(15, Number(input.salesTaxPct) || 0));
    const monthlyOrders = MONTHLY_ORDERS_DEFAULT;

    const grossCollected = round2(salePrice);
    const salesTaxAmount = round2(grossCollected * (salesTaxPct / 100));
    const buyerTotalWithTax = round2(grossCollected + salesTaxAmount);

    let totalFees = 0;
    let taxFeeDrag = 0;

    if (m.id === 'ebay') {
      const fvfPct = input.ebaySneakers && salePrice >= 150 ? 8.0 : 13.6;
      const fixed = buyerTotalWithTax <= 10 ? 0.3 : 0.4;
      const fvf = round2(buyerTotalWithTax * (fvfPct / 100));
      taxFeeDrag = round2(salesTaxAmount * (fvfPct / 100));
      totalFees = fvf + fixed;
    } else if (m.id === 'etsy') {
      const listing = 0.2;
      const txnFee = round2(grossCollected * 0.065);
      const payPctFee = round2(buyerTotalWithTax * 0.03);
      const payFixed = 0.25;
      taxFeeDrag = round2(salesTaxAmount * 0.03);
      totalFees = listing + txnFee + payPctFee + payFixed;
      if (input.etsyOffsiteAds) {
        totalFees += Math.min(100, round2(grossCollected * 0.15));
      }
    } else if (m.id === 'poshmark') {
      totalFees = salePrice < 15 ? 2.95 : round2(salePrice * 0.2);
    } else if (m.id === 'mercari') {
      totalFees = round2(grossCollected * 0.1);
    } else if (m.id === 'depop') {
      totalFees = round2(buyerTotalWithTax * 0.033 + 0.45);
      taxFeeDrag = round2(salesTaxAmount * 0.033);
    } else if (m.id === 'amazon') {
      const refFee = Math.max(0.3, round2(grossCollected * 0.15));
      const planFee = input.amazonProPlan ? round2(39.99 / monthlyOrders) : 0.99;
      totalFees = refFee + planFee;
    } else if (m.id === 'shopify') {
      const cardFee = round2(buyerTotalWithTax * 0.029 + 0.3);
      const subShare = round2(39 / monthlyOrders);
      taxFeeDrag = round2(salesTaxAmount * 0.029);
      totalFees = cardFee + subShare;
    }

    totalFees = round2(totalFees);
    const effShip = m.id === 'poshmark' && input.poshmarkBuyerPaysShip ? 0 : sellerShippingCost;
    const netPayout = round2(grossCollected - totalFees - effShip);
    const netProfit = round2(netPayout - cogs);
    const effectiveFeePct = grossCollected > 0 ? round2((totalFees / grossCollected) * 100) : 0;
    const profitMarginPct = grossCollected > 0 ? round2((netProfit / grossCollected) * 100) : 0;
    const breakEvenPrice = solveTargetPrice(m.id, input, 0);

    return {
      m,
      totalFees,
      effectiveFeePct,
      taxFeeDrag,
      netPayout,
      netProfit,
      profitMarginPct,
      breakEvenPrice,
    };
  }

  function readInputs() {
    return {
      primary: Math.max(0, parseFloat(els.inpPrimary.value) || 0),
      cogs: Math.max(0, parseFloat(els.inpCogs.value) || 0),
      sellerShippingCost: Math.max(0, parseFloat(els.inpShip.value) || 0),
      salesTaxPct: Math.max(0, Math.min(15, parseFloat(els.inpTax.value) || 0)),
      etsyOffsiteAds: Boolean(els.optEtsyOffsite.checked),
      ebaySneakers: Boolean(els.optEbaySneakers.checked),
      amazonProPlan: Boolean(els.optAmazonPro.checked),
      poshmarkBuyerPaysShip: Boolean(els.optPoshShip && els.optPoshShip.checked),
    };
  }

  function buildFeeShelfUrl(path, inp, platformId) {
    const params = new URLSearchParams();
    params.set('price', (mode === 'forward' ? inp.primary : Math.max(20, inp.primary + inp.cogs + inp.sellerShippingCost)).toFixed(2));
    params.set('cogs', inp.cogs.toFixed(2));
    params.set('ship', inp.sellerShippingCost.toFixed(2));
    params.set('tax', inp.salesTaxPct.toFixed(2));
    if (inp.poshmarkBuyerPaysShip) params.set('poshShip', '1');
    if (platformId) params.set('platform', platformId);
    params.set('src', 'ext');
    return 'https://feeshelf.com' + path + '?' + params.toString();
  }

  function render() {
    const inp = readInputs();
    const listEl = els.resultsList;
    listEl.textContent = '';

    if (mode === 'forward') {
      els.resultsTitle.textContent = 'Ranked by Net Profit';
      const rows = MARKETPLACES.map((m) =>
        calcMarketplace(m, { ...inp, salePrice: inp.primary })
      ).sort((a, b) => b.netProfit - a.netProfit || a.totalFees - b.totalFees);

      const spread = rows.length >= 2 ? round2(rows[0].netProfit - rows[rows.length - 1].netProfit) : 0;
      els.resultsSpread.textContent = spread > 0 ? fmtUsd(spread) + ' spread' : '';

      rows.forEach((r, idx) => {
        const a = document.createElement('a');
        a.className = 'result-row' + (idx === 0 ? ' is-best' : '') + (detectedPlatform === r.m.id ? ' is-current-site' : '');
        a.href = buildFeeShelfUrl(r.m.calcPath, inp, r.m.id);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        const left = document.createElement('div');
        left.className = 'row-left';

        const nameLine = document.createElement('div');
        nameLine.className = 'row-name-line';

        const rank = document.createElement('span');
        rank.className = 'rank-num';
        rank.textContent = '#' + (idx + 1);

        const dot = document.createElement('span');
        dot.className = 'plat-dot';
        dot.style.background = r.m.color;

        const name = document.createElement('span');
        name.className = 'plat-name';
        name.textContent = r.m.name;

        nameLine.append(rank, dot, name);

        if (idx === 0) {
          const pill = document.createElement('span');
          pill.className = 'tag-pill tag-best';
          pill.textContent = 'Best';
          nameLine.appendChild(pill);
        }
        if (detectedPlatform === r.m.id) {
          const tabPill = document.createElement('span');
          tabPill.className = 'tag-pill tag-tab';
          tabPill.textContent = 'Tab';
          nameLine.appendChild(tabPill);
        }

        const meta = document.createElement('div');
        meta.className = 'row-meta';
        meta.textContent =
          'Fee ' + fmtUsd(r.totalFees) + ' (' + r.effectiveFeePct.toFixed(1) + '%) · BE ' + fmtUsd(r.breakEvenPrice);

        left.append(nameLine, meta);

        const right = document.createElement('div');
        right.className = 'row-right';

        const mainVal = document.createElement('div');
        mainVal.className = 'metric-main ' + (r.netProfit >= 0 ? 'is-pos' : 'is-neg');
        mainVal.textContent = fmtUsd(r.netProfit, true);

        const subVal = document.createElement('div');
        subVal.className = 'metric-sub';
        subVal.textContent = r.profitMarginPct.toFixed(1) + '% margin';

        right.append(mainVal, subVal);
        a.append(left, right);
        listEl.appendChild(a);
      });
    } else {
      els.resultsTitle.textContent = 'Min List Price to Net ' + fmtUsd(inp.primary);
      const rows = MARKETPLACES.map((m) => {
        const reqPrice = solveTargetPrice(m.id, { ...inp, salePrice: 0 }, inp.primary);
        const atReq = calcMarketplace(m, { ...inp, salePrice: reqPrice });
        return { m, reqPrice, totalFees: atReq.totalFees, effectiveFeePct: atReq.effectiveFeePct };
      }).sort((a, b) => a.reqPrice - b.reqPrice);

      const spread = rows.length >= 2 ? round2(rows[rows.length - 1].reqPrice - rows[0].reqPrice) : 0;
      els.resultsSpread.textContent = spread > 0 ? fmtUsd(spread) + ' price gap' : '';

      rows.forEach((r, idx) => {
        const a = document.createElement('a');
        a.className = 'result-row' + (idx === 0 ? ' is-best' : '') + (detectedPlatform === r.m.id ? ' is-current-site' : '');
        a.href = buildFeeShelfUrl(r.m.calcPath, { ...inp, primary: r.reqPrice }, r.m.id);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        const left = document.createElement('div');
        left.className = 'row-left';

        const nameLine = document.createElement('div');
        nameLine.className = 'row-name-line';

        const rank = document.createElement('span');
        rank.className = 'rank-num';
        rank.textContent = '#' + (idx + 1);

        const dot = document.createElement('span');
        dot.className = 'plat-dot';
        dot.style.background = r.m.color;

        const name = document.createElement('span');
        name.className = 'plat-name';
        name.textContent = r.m.name;

        nameLine.append(rank, dot, name);
        if (idx === 0) {
          const pill = document.createElement('span');
          pill.className = 'tag-pill tag-best';
          pill.textContent = 'Lowest';
          nameLine.appendChild(pill);
        }
        if (detectedPlatform === r.m.id) {
          const tabPill = document.createElement('span');
          tabPill.className = 'tag-pill tag-tab';
          tabPill.textContent = 'Tab';
          nameLine.appendChild(tabPill);
        }

        const meta = document.createElement('div');
        meta.className = 'row-meta';
        meta.textContent = 'Est. fee ' + fmtUsd(r.totalFees) + ' (' + r.effectiveFeePct.toFixed(1) + '%)';

        left.append(nameLine, meta);

        const right = document.createElement('div');
        right.className = 'row-right';

        const mainVal = document.createElement('div');
        mainVal.className = 'metric-main';
        mainVal.textContent = fmtUsd(r.reqPrice);

        const subVal = document.createElement('div');
        subVal.className = 'metric-sub';
        subVal.textContent = 'list price';

        right.append(mainVal, subVal);
        a.append(left, right);
        listEl.appendChild(a);
      });
    }

    els.openFullLink.href = buildFeeShelfUrl('/', inp, detectedPlatform || 'ebay');
  }

  function setMode(nextMode) {
    if (mode === nextMode) return;
    mode = nextMode;
    els.modeForward.classList.toggle('is-active', mode === 'forward');
    els.modeForward.setAttribute('aria-selected', String(mode === 'forward'));
    els.modeReverse.classList.toggle('is-active', mode === 'reverse');
    els.modeReverse.setAttribute('aria-selected', String(mode === 'reverse'));

    if (mode === 'forward') {
      els.primaryLabel.textContent = 'Sale Price ($)';
      if (parseFloat(els.inpPrimary.value) === 25) els.inpPrimary.value = '60';
    } else {
      els.primaryLabel.textContent = 'Target Profit ($)';
      els.inpPrimary.value = '25';
    }
    render();
  }

  async function tryExtractActiveTab() {
    try {
      if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) return;
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || !tab.id || !tab.url || !/^https?:\/\//i.test(tab.url)) return;

      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content-extract.js'],
      });
      const data = res && res[0] && res[0].result;
      if (data && data.detected && typeof data.price === 'number' && data.price > 0) {
        detectedPlatform = data.platform || '';
        if (mode === 'forward') {
          els.inpPrimary.value = data.price.toFixed(2);
        }
        els.detectBanner.classList.remove('is-manual');
        els.detectBanner.classList.add('is-detected');
        const label = data.platformLabel || 'Listing';
        const snippet = data.title ? ' · ' + data.title : '';
        els.detectText.textContent = 'Detected ' + label + ' ' + fmtUsd(data.price) + snippet;
        render();
      }
    } catch {
      // Gracefully stay in manual mode on chrome://, Chrome Web Store, or restricted tabs
    }
  }

  els.modeForward.addEventListener('click', () => setMode('forward'));
  els.modeReverse.addEventListener('click', () => setMode('reverse'));
  [
    els.inpPrimary,
    els.inpCogs,
    els.inpShip,
    els.inpTax,
    els.optEtsyOffsite,
    els.optEbaySneakers,
    els.optAmazonPro,
    els.optPoshShip,
  ].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  render();
  tryExtractActiveTab();
})();
